import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";

ffmpeg.setFfmpegPath(ffmpegPath);

export function extractAudio(videoPath, audioPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .noVideo()                  // bỏ phần hình ảnh
      .audioCodec("libmp3lame")   // chọn codec mp3
      .save(audioPath)
      .on("end", () => {
        console.log("🎵 Audio extracted:", audioPath);
        resolve(audioPath);
      })
      .on("error", reject);
  });
}
