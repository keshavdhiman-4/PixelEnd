import express from "express";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const commentRouter = express.Router();

// POST /api/comment — add a comment
commentRouter.post("/", verifyToken, async (req, res) => {
  const { imageId, comment } = req.body || {};
  const userId = req.userId;

  if (imageId === undefined || imageId === null || imageId === "" || !comment?.trim()) {
    return res.status(400).json({ error: "imageId and comment are required" });
  }

  try {
    const user = await User.findById(userId, "name");
    const newComment = await Comment.create({
      userId,
      username: user?.name || "User",
      imageId: String(imageId),
      comment: comment.trim(),
    });
    res.status(201).json(newComment);
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(500).json({ error: "Failed to add comment" });
  }
});

// GET /api/comment/:imageId — get all comments for an image
commentRouter.get("/:imageId", async (req, res) => {
  const targetId = String(req.params.imageId);

  try {
    const comments = await Comment.find({ imageId: targetId }).sort({ timestamp: -1 });
    res.json(comments);
  } catch (err) {
    console.error("Error fetching comments:", err);
    res.status(500).json({ error: "Failed to fetch comments" });
  }
});

export default commentRouter;
