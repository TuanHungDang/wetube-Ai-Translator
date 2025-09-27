import { extractAudioFromUrl } from "../services/extractAudioFromUrl.js";
import { transcribeAudio } from "../services/transcribeAudio.js";
import { translateTranscript } from "../services/translateTranscript.js";
import { generateVtt } from "../services/generateSubtitle.js";
import { uploadSubtitleContent } from "../services/uploadSubtitle.js";
import Translation from "../models/translation.js";
import axios from "axios";


// POST /api/translate/url
export const translateByUrlController = async (req, res, next) => {
  const { videoId, videoUrl, targetLang } = req.body;

  try {
    console.log("========== 🚀 START TRANSLATION PIPELINE ==========");

    // Step 1: Extract audio
    const audioPath = await extractAudioFromUrl(videoUrl);

    // Step 2: Transcribe
    const transcript = await transcribeAudio(audioPath);

    // Step 3: Translate
    const translatedSegments = await translateTranscript(transcript, targetLang);

    // Step 4: Generate VTT content (string)
    const vttContent = generateVtt(translatedSegments);

    // Step 5: Upload subtitle lên Cloudinary
    const subtitleUrl = await uploadSubtitleContent(vttContent, videoId, targetLang);

    // Step 6: Save to MongoDB
    const translation = new Translation({
      videoId,
      targetLang,
      segments: translatedSegments,
      audioUrl: audioPath,     // TODO: có thể upload audio lên Cloudinary sau
      subtitleUrl: subtitleUrl, // ✅ URL Cloudinary
      status: "completed",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await translation.save();

    // Step 7: Callback về Spring Boot backend
    try {
      await axios.post(`${process.env.BACKEND_URL}/api/videos/${videoId}/subtitles`, {
        language: targetLang,
        url: subtitleUrl,
      });
      console.log("✅ Callback sent to backend:", subtitleUrl);
    } catch (err) {
      console.error("❌ Callback failed:", err.message);
    }

    console.log("✅ Subtitle uploaded:", subtitleUrl);
    console.log("========== ✅ TRANSLATION PIPELINE DONE ==========");

    // ✅ Trả về response cho client
    return res.status(201).json({
      message: "Video translated successfully 🚀",
      translationId: translation._id,
      videoId: translation.videoId,
      targetLang: translation.targetLang,
      subtitleUrl: translation.subtitleUrl, // ✅ link Cloudinary
      status: translation.status,
      segments: translation.segments,
      createdAt: translation.createdAt,
      updatedAt: translation.updatedAt,
    });
  } catch (error) {
    console.error("❌ Pipeline error:", error.message);

    await Translation.create({
      videoId,
      targetLang,
      status: "failed",
      createdAt: new Date(),
      updatedAt: new Date(),
    }).catch(() => { });

    return res.status(500).json({
      message: "Translation failed ❌",
      videoId,
      targetLang,
      error: error.message,
    });
  }
};
