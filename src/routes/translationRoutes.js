import express from "express";
import { translateByUrlController } from "../controllers/translateByUrlController.js";

const router = express.Router();

router.post("/url", translateByUrlController);

export default router;
