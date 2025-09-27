import cloudinary from "../config/cloudinatyConfig.js";
import { Readable } from "stream";

/**
 * Upload nội dung VTT trực tiếp lên Cloudinary
 * @param {String} vttContent - nội dung file VTT
 * @param {String} videoId
 * @param {String} lang
 * @returns {Promise<String>} subtitleUrl
 */
export async function uploadSubtitleContent(vttContent, videoId, lang) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `subtitles/${videoId}`,
        public_id: lang,
        resource_type: "raw",
        format: "vtt",
      },
      (error, result) => {
        if (error) {
          console.error("❌ Upload subtitle error:", error.message);
          reject(error);
        } else {
          console.log("✅ Subtitle uploaded:", result.secure_url);
          resolve(result.secure_url);
        }
      }
    );

    // convert string -> stream
    Readable.from([vttContent]).pipe(uploadStream);
  });
}
