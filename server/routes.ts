import type { Express } from "express";
import { type Server } from "http";
import fs from "fs";
import path from "path";

// Load song list
const SONG_LIST_PATH = path.join(process.cwd(), "server", "song_list.json");
let songList: Record<string, string> = {};

try {
  if (fs.existsSync(SONG_LIST_PATH)) {
    const data = fs.readFileSync(SONG_LIST_PATH, "utf-8");
    songList = JSON.parse(data);
    console.log(
      `Loaded ${Object.keys(songList).length} songs from song_list.json`,
    );
  } else {
    console.error("song_list.json not found!");
  }
} catch (error) {
  console.error("Error loading song list:", error);
}

// =====================
// 每日随机顺序工具（北京时间 0 点切换）
// =====================

// 生成“北京时间日期”的 seed：YYYYMMDD
function getSeedCNWithOffset(dayOffset = 0): number {
  const now = new Date();
  // 转成“北京时间视角”的日期
  const beijing = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  // 只取日期（用 UTC 的 Year/Month/Date 来读 beijing 这个“+8后的时间”）
  const y = beijing.getUTCFullYear();
  const m = beijing.getUTCMonth(); // 0-based
  const d = beijing.getUTCDate();

  // 用 Date.UTC 构造一个“北京日期”的 00:00（在 UTC 体系里表达），再加 offset 天
  const base = new Date(Date.UTC(y, m, d));
  base.setUTCDate(base.getUTCDate() + dayOffset);

  const yy = base.getUTCFullYear();
  const mm = base.getUTCMonth() + 1;
  const dd = base.getUTCDate();
  return yy * 10000 + mm * 100 + dd; // YYYYMMDD
}

function shuffleWithSeed<T>(array: T[], seed: number): T[] {
  const result = [...array];
  let random = seed;

  function seededRandom() {
    random = (random * 9301 + 49297) % 233280;
    return random / 233280;
  }

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(seededRandom() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// 输入“点歌编号 n” → 映射到“当天随机顺序里的真实 key”
// 允许传 dayOffset（用于 debug 模拟明天/后天）
function mapDailyIndexToRealKey(
  list: Record<string, string>,
  n: number,
  dayOffset = 0,
): string | null {
  const keys = Object.keys(list).sort((a, b) => Number(a) - Number(b));
  const seed = getSeedCNWithOffset(dayOffset);
  const shuffledKeys = shuffleWithSeed(keys, seed);
  if (!Number.isFinite(n) || n < 1 || n > shuffledKeys.length) return null;
  return shuffledKeys[n - 1];
}

// =====================
// 「我的幸运歌」工具：每个人每天不同，但同一天固定
// =====================
function hashStringToNumber(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getPersonalDailySeed(uid: string, dayOffset = 0): number {
  const daySeed = getSeedCNWithOffset(dayOffset);
  const userHash = hashStringToNumber(uid);
  return daySeed ^ userHash; // 混合
}

function mapPersonalLuckyKey(
  list: Record<string, string>,
  uid: string,
  dayOffset = 0,
): string | null {
  const keys = Object.keys(list).sort((a, b) => Number(a) - Number(b));
  if (!keys.length) return null;

  const seed = getPersonalDailySeed(uid, dayOffset);
  const shuffledKeys = shuffleWithSeed(keys, seed);
  return shuffledKeys[0]; // 固定取第 1 首（但由于 seed 不同，每个人不同；每天也会变）
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // GET /range
  app.get("/range", (req, res) => {
    const max = Object.keys(songList).length || 641;
    res.json({ min: 1, max });
  });

  // GET /help
  app.get("/help", (req, res) => {
    const max = Object.keys(songList).length || 641;
    res.send(
      `用法：发送弹幕 "点歌23" 或 "点歌 23" 或 "随机点歌" 或 "我的幸运歌"。编号范围 1-${max}。`,
    );
  });

  // ✅ 调试接口：验证“每日随机是否真的按天变化”
  app.get("/debug-daily", (req, res) => {
    const total = Object.keys(songList).length;
    if (!total) return res.status(500).json({ error: "song list empty" });

    const iRaw = (req.query.i as string) ?? "";
    const offsetRaw = (req.query.offset as string) ?? "0";

    const i = Number(iRaw);
    const offset = Number(offsetRaw);

    if (!Number.isFinite(i) || i < 1 || i > total) {
      return res
        .status(400)
        .json({ error: `invalid i, should be 1..${total}` });
    }
    if (!Number.isFinite(offset) || Math.abs(offset) > 3660) {
      return res.status(400).json({ error: "invalid offset (too large)" });
    }

    const seed = getSeedCNWithOffset(offset);
    const realKey = mapDailyIndexToRealKey(songList, i, offset);
    const songName = realKey ? songList[realKey] : null;

    return res.json({
      beijingSeedYYYYMMDD: seed,
      totalSongs: total,
      testIndex: i,
      dayOffset: offset,
      mappedRealKey: realKey,
      mappedSongName: songName,
    });
  });

  // GET /song
  // 例：/song?text=点歌23
  app.get("/song", (req, res) => {
    const textParam = ((req.query.text as string) || "").trim();
    const total = Object.keys(songList).length || 0;

    if (!textParam) {
      return res.send(
        "格式错误：请使用 点歌23 / 点歌 23 / 随机点歌 / 我的幸运歌",
      );
    }
    if (total <= 0) {
      return res.send("歌单为空");
    }

    // ✅ 我的幸运歌（每个人不同、同一天固定）
    if (/^我的\s*幸运歌$/.test(textParam)) {
      const uid = ((req.query.uid as string) || "").trim();
      if (!uid) {
        return res.send("缺少用户信息：请通过机器人触发“我的幸运歌”");
      }
      const realKey = mapPersonalLuckyKey(songList, uid, 0);
      if (!realKey) return res.send("幸运歌生成失败，请稍后再试");

      const songName = songList[realKey] || "（未命名歌曲）";
      return res.send(`🍀 你的今日幸运歌是：《${songName}》`);
    }

    // ✅ 随机点歌
    if (/^随机\s*点歌$/.test(textParam)) {
      const n = Math.floor(Math.random() * total) + 1; // 1..total（当天编号）
      const realKey = mapDailyIndexToRealKey(songList, n, 0);
      if (!realKey) return res.send("随机失败，请再试一次");

      const songName = songList[realKey];
      return res.send(`🎲 随机为你点播：点歌${n} → 《${songName}》`);
    }

    // ✅ 点歌23 / 点歌 23
    const match = textParam.match(/^点歌\s*(\d+)$/);
    if (!match) {
      return res.send(
        "格式错误：请使用 点歌23 / 点歌 23 / 随机点歌 / 我的幸运歌",
      );
    }

    const songIdNum = Number(match[1]);
    if (!Number.isFinite(songIdNum) || songIdNum < 1 || songIdNum > total) {
      return res.send(`没有这个编号，请输入 1~${total}`);
    }

    const realKey = mapDailyIndexToRealKey(songList, songIdNum, 0);
    if (!realKey) {
      return res.send(`没有这个编号，请输入 1~${total}`);
    }

    const songName = songList[realKey];
    return res.send(`${songIdNum}号歌是《${songName}》`);
  });

  return httpServer;
}
