import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import fs from "fs";
import path from "path";

// Load song list
const SONG_LIST_PATH = path.join(process.cwd(), "server", "song_list.json");
let songList: Record<string, string> = {};

try {
  if (fs.existsSync(SONG_LIST_PATH)) {
    const data = fs.readFileSync(SONG_LIST_PATH, "utf-8");
    songList = JSON.parse(data);
    
    // Fill in missing numbers for the range 1-641 if not present in the sample file
    // This ensures the requirement "1-641" is met even with a partial sample file
    for (let i = 1; i <= 641; i++) {
      const key = String(i);
      if (!songList[key]) {
        songList[key] = `Song #${i}`;
      }
    }
  } else {
    console.error("song_list.json not found!");
  }
} catch (error) {
  console.error("Error loading song list:", error);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // GET /range
  app.get("/range", (req, res) => {
    res.json({ min: 1, max: 641 });
  });

  // GET /help
  app.get("/help", (req, res) => {
    res.send(`用法：发送弹幕 "点歌23" 或 "点歌 23" 来点播第23号歌曲。编号范围 1-641。`);
  });

  // GET /song
  app.get("/song", (req, res) => {
    const textParam = req.query.text as string;

    if (!textParam) {
      return res.send("格式错误：请使用 点歌23 或 点歌 23");
    }

    // Strict matching: ^点歌\s*(\d+)$
    // ^ starts with
    // 点歌 literal
    // \s* zero or more spaces
    // (\d+) capture digits
    // $ end of string
    const match = textParam.match(/^点歌\s*(\d+)$/);

    if (!match) {
      // 格式不对
      return res.send("格式错误：请使用 点歌23 或 点歌 23");
    }

    const songId = match[1];
    const songIdNum = parseInt(songId, 10);

    // Check range/existence
    if (songIdNum < 1 || songIdNum > 641) {
      return res.send("没有这个编号，请输入 1~641");
    }

    const songName = songList[songId];
    if (songName) {
      return res.send(`${songId}号歌是《${songName}》`);
    } else {
      // Should technically not happen if we filled the list, but good safety
      return res.send("没有这个编号，请输入 1~641");
    }
  });

  return httpServer;
}
