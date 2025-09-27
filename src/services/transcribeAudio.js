import fs from "fs";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config(); // Load .env trước

if (!process.env.OPENAI_API_KEY) {
    throw new Error("❌ Missing OPENAI_API_KEY in environment variables");
}

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Transcribe audio file to segments using OpenAI Whisper
 * @param {string} audioPath - đường dẫn file audio đã tách ra từ video
 * @returns {Promise<Array>} - mảng [{ start, end, text }]
 */
export async function transcribeAudio(audioPath) {
    try {
        console.log("🎙️  Bắt đầu chuyển audio -> text:", audioPath);

        const resp = await openai.audio.transcriptions.create({
            file: fs.createReadStream(audioPath),
            model: "whisper-1",
            response_format: "verbose_json", // ⚡ quan trọng để lấy segments
        });

        console.log("✅ Transcript thành công");

        if (resp.segments && Array.isArray(resp.segments)) {
            return resp.segments.map((s) => ({
                start: s.start,
                end: s.end,
                text: s.text,
            }));
        }

        return [
            {
                start: 0,
                end: null,
                text: resp.text,
            },
        ];
    } catch (error) {
        console.error("❌ Lỗi khi transcribe audio:", error);
        throw new Error("Transcribe failed: " + error.message);
    }
}
