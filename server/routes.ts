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

// ===== 每日随机顺序工具（北京时间 0 点切换）=====
function getTodaySeedCN(): number {
  const now = new Date();
  // 用 UTC 时间 +8 来代表北京时间日期（避免本机时区干扰）
  const utc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const beijingMidnightUTC = new Date(utc.getTime() - 8 * 60 * 60 * 1000); // 北京 0 点对应的 UTC 时间点

  // 以“北京时间的年月日”做种子
  const beijingNow = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const y = beijingNow.getUTCFullYear();
  const m = beijingNow.getUTCMonth() + 1;
  const d = beijingNow.getUTCDate();
  void beijingMidnightUTC; // 保留变量，避免你以后要用到“0点”逻辑扩展
  return y * 10000 + m * 100 + d; // YYYYMMDD
}

function shuffleWithSeed<T>(array: T[], seed: number): T[] {
  const result = [...array];
  let random = seed;

  function seededRandom() {
    // 简单可复现的伪随机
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
function mapDailyIndexToRealKey(
  list: Record<string, string>,
  n: number,
): string | null {
  const keys = Object.keys(list).sort((a, b) => Number(a) - Number(b));
  const shuffledKeys = shuffleWithSeed(keys, getTodaySeedCN());
  if (!Number.isFinite(n) || n < 1 || n > shuffledKeys.length) return null;
  return shuffledKeys[n - 1];
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // GET /range
  app.get("/range", (req, res) => {
    const max = Math.max(0, Object.keys(songList).length || 0);
    res.json({ min: 1, max: max || 641 });
  });

  // GET /help
  app.get("/help", (req, res) => {
    const max = Math.max(0, Object.keys(songList).length || 0);
    const rangeText = max ? `编号范围 1-${max}。` : "编号范围 1-641。";
    res.send(
      `用法：发送弹幕 "点歌23" 或 "点歌 23" 来点播第23号歌曲。${rangeText}`,
    );
  });

  // GET /song
  // 例：/song?text=点歌23
  app.get("/song", (req, res) => {
    const textParam = req.query.text as string;

    if (!textParam) {
      return res.send("格式错误：请使用 点歌23 或 点歌 23");
    }

    const match = textParam.match(/^点歌\s*(\d+)$/);
    if (!match) {
      return res.send("格式错误：请使用 点歌23 或 点歌 23");
    }

    const songId = match[1];
    const songIdNum = parseInt(songId, 10);

    const realKey = mapDailyIndexToRealKey(songList, songIdNum);
    if (!realKey) {
      // 这里用 1~歌单长度 更准确
      const max = Object.keys(songList).length || 641;
      return res.send(`没有这个编号，请输入 1~${max}`);
    }

    const songName = songList[realKey];
    if (songName) {
      return res.send(`${songId} 号歌是《${songName}》`);
    }

    const max = Object.keys(songList).length || 641;
    return res.send(`没有这个编号，请输入 1~${max}`);
  });

  return httpServer;
}
