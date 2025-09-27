import mongoose from "mongoose";

const segmentSchema = new mongoose.Schema({
  index: Number,
  start: Number,
  end: Number,
  originalText: String,
  translatedText: String,
});

const translationSchema = new mongoose.Schema({
  videoId: { type: String, required: true },
  targetLang: { type: String, required: true },
  segments: [segmentSchema],
  audioUrl: String,
  subtitleUrl: String, // URL của file .srt (bạn generate rồi có thể upload lên Firebase/S3 và lưu link ở đây)
  status: {
    type: String,
    enum: ["pending", "in_progress", "completed", "failed"],
    default: "pending",
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Translation", translationSchema);
