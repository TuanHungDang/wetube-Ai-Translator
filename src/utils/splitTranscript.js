/**
 * Chia transcript text thành segments có timestamp kiểu YouTube
 * @param {string} text - transcript gốc
 * @param {number} totalDuration - tổng thời lượng video (giây)
 * @param {number} segmentDuration - thời lượng trung bình mỗi segment (giây, default 5)
 * @returns {Array} - [{ start, end, text }]
 */
export function splitTranscript(text, totalDuration, segmentDuration = 5) {
  if (!text || text.length === 0) return [];

  // Tách transcript theo dấu câu trước (., ?, !)
  const sentences = text.split(/(?<=[.?!])\s+/);

  const segments = [];
  let currentTime = 0;

  for (const sentence of sentences) {
    // Nếu câu quá dài, cắt nhỏ theo 40–50 ký tự
    const chunks = sentence.match(/.{1,45}(\s|$)/g) || [sentence];

    for (const chunk of chunks) {
      const start = currentTime;
      const end = Math.min(currentTime + segmentDuration, totalDuration);

      segments.push({
        start,
        end,
        text: chunk.trim(),
      });

      currentTime = end;

      // Nếu đã vượt quá thời lượng video thì dừng
      if (currentTime >= totalDuration) break;
    }
    if (currentTime >= totalDuration) break;
  }

  return segments;
}
