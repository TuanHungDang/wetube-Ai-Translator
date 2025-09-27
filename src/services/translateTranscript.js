import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

if (!process.env.OPENAI_API_KEY) {
    throw new Error("❌ Missing OPENAI_API_KEY in environment variables");
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Dịch transcript sang targetLang
 * @param {Array} transcriptSegments - [{ start, end, text }]
 * @param {String} targetLang
 * @returns {Array} [{ start, end, originalText, translatedText }]
 */
export async function translateTranscript(transcriptSegments, targetLang) {
    if (!Array.isArray(transcriptSegments) || transcriptSegments.length === 0) {
        throw new Error("Transcript segments must be a non-empty array");
    }

    try {
        // Gom tất cả segment thành 1 prompt để dịch cùng lúc
        const inputText = transcriptSegments
            .map((s, i) => `[${i}] ${s.text}`)
            .join("\n");

        const prompt = `
You are a professional subtitle translator.
Translate every line into ${targetLang}.
⚠️ Very important:
- Keep the [index] numbers exactly.
- Do not skip any line.
- If a line cannot be translated, copy the original text.

${inputText}
`;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.2,
        });

        const output = completion.choices[0].message.content.trim();
        console.log("📝 Raw translation output:\n", output);

        // Parse kết quả (giữ nguyên format [index] text)
        const lines = output.split("\n").filter(Boolean);

        const translatedSegments = transcriptSegments.map((segment, i) => {
            const line = lines.find((l) => l.startsWith(`[${i}]`));
            let translatedText = line ? line.replace(`[${i}]`, "").trim() : "";

            // fallback nếu GPT bỏ sót hoặc trả rỗng
            if (!translatedText) {
                translatedText = segment.text;
            }

            return {
                start: segment.start,
                end: segment.end,
                originalText: segment.text,
                translatedText,
            };
        });

        console.log(`🌍 Transcript translated into ${targetLang}`);
        return translatedSegments;
    } catch (error) {
        console.error("❌ Error translating transcript:", error);
        throw new Error("Translation failed: " + error.message);
    }
}
