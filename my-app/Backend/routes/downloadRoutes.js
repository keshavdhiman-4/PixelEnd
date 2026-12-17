import express from "express";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import Creation from "../models/Creation.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const downloadRouter = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// GET /api/download/:id — download an uploaded Creation or local static asset
downloadRouter.get("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const format = (req.query.format || "jpg").toLowerCase();

  try {
    // 1. Check MongoDB Creation if ID is a valid ObjectId
    if (mongoose.Types.ObjectId.isValid(id)) {
      const creation = await Creation.findById(id);
      if (creation && creation.imageUrl) {
        const match = creation.imageUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          const mimeType = match[1];
          const buffer = Buffer.from(match[2], "base64");
          const ext = mimeType.split("/")[1] || format;
          res.setHeader("Content-Type", mimeType);
          res.setHeader(
            "Content-Disposition",
            `attachment; filename="pixelend-${id}.${ext}"`
          );
          return res.send(buffer);
        }
      }
    }

    // 2. Fallback for local dev static assets
    const assetsDir = path.resolve(__dirname, "../../Frontend/public/assets");
    const candidateNames = [
      `image${id}.jpg`,
      `image-${id}.jpg`,
      `image${id}.png`,
    ];

    for (const fileName of candidateNames) {
      const filepath = path.join(assetsDir, fileName);
      if (fs.existsSync(filepath)) {
        res.setHeader("Content-Disposition", `attachment; filename="image-${id}.${format}"`);
        return res.sendFile(filepath);
      }
    }

    return res.status(404).json({ message: "Asset not found for download on server." });
  } catch (error) {
    console.error("Download error:", error);
    return res.status(500).json({ message: "Error downloading image" });
  }
});

export default downloadRouter;
