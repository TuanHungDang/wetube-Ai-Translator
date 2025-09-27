import dotenv from "dotenv";
import express from "express";
import cors from "cors";

import connection from "./config/database.js";
import cloudinary from "./config/cloudinatyConfig.js";
import { errorHandler } from "./middleware/errorHandler.js";
import translationRoutes from "./routes/translationRoutes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 8888;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/translate", translationRoutes);
app.use(errorHandler);

// Hàm check Cloudinary
async function checkCloudinary() {
  try {
    const res = await cloudinary.api.ping();
    console.log("Cloudinary connected:", res.status);
  } catch (err) {
    console.error("Cloudinary connection failed:", err.message);
    process.exit(1); // dừng server nếu Cloudinary lỗi
  }
}

// Kết nối MongoDB và Cloudinary rồi start server
const startServer = async () => {
  try {
    await connection();           // MongoDB
    await checkCloudinary();      // Cloudinary
    app.listen(port, () => {
      console.log(`Backend Node.js App listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Cannot start server:", err.message);
    process.exit(1);
  }
};

startServer();
