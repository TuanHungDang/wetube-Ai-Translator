import path from "path";
import fs from "fs";
import { downloadVideo } from "./downloadVideo.js"; // tự import chính nó
import { extractAudio } from "./extractAudio.js";

export async function extractAudioFromUrl(videoUrl, outputDir = "tmp") {
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

  const videoPath = path.join(outputDir, `video_${Date.now()}.mp4`);
  const audioPath = path.join(outputDir, `audio_${Date.now()}.mp3`);

  // 1. Tải video
  await downloadVideo(videoUrl, videoPath);

  // 2. Tách audio
  return await extractAudio(videoPath, audioPath);
}
