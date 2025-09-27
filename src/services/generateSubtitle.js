import fs from "fs";
import path from "path";

/**
 * Convert segments thành nội dung VTT (string)
 * @param {Array} segments - [{ start, end, translatedText }]
 * @returns {String} vttContent
 */
export function generateVtt(segments) {
  if (!Array.isArray(segments)) {
    throw new Error("generateVtt expects an array of segments");
  }

  let vttContent = "WEBVTT\n\n";

  segments.forEach((seg) => {
    const start = formatTime(seg.start);
    const end = formatTime(seg.end);

    vttContent += `${start} --> ${end}\n`;
    vttContent += `${seg.translatedText || seg.text || ""}\n\n`;
  });

  return vttContent;
}

// Helper: convert seconds -> VTT timestamp
function formatTime(seconds) {
  if (!seconds && seconds !== 0) return "00:00:00.000";

  const date = new Date(seconds * 1000);
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  const secs = String(date.getUTCSeconds()).padStart(2, "0");
  const millis = String(date.getUTCMilliseconds()).padStart(3, "0");

  return `${hours}:${minutes}:${secs}.${millis}`;
}

