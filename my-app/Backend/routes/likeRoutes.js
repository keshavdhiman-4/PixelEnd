import express from "express";
import Like from "../models/Like.js";
import User from "../models/User.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const likeRouter = express.Router();

// POST /api/like — toggle like on/off and keep User.likeCount synced
likeRouter.post("/", verifyToken, async (req, res) => {
  const { imageId } = req.body || {};
  const userId = req.userId;

  if (imageId === undefined || imageId === null || imageId === "") {
    return res.status(400).json({ message: "imageId is required" });
  }

  const targetId = String(imageId);

  try {
    const existingLike = await Like.findOne({ imageId: targetId, userId });
    const user = await User.findById(userId);

    if (existingLike) {
      await Like.deleteOne({ _id: existingLike._id });
      if (user) {
        user.like = user.like.filter((id) => id !== targetId);
        user.likeCount = user.like.length;
        await user.save();
      }
      return res.status(200).json({ liked: false, likeCount: user?.likeCount ?? 0 });
    } else {
      await Like.create({ imageId: targetId, userId });
      if (user) {
        if (!user.like.includes(targetId)) {
          user.like.push(targetId);
        }
        user.likeCount = user.like.length;
        await user.save();
      }
      return res.status(200).json({ liked: true, likeCount: user?.likeCount ?? 1 });
    }
  } catch (err) {
    console.error("Error toggling like:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/like/:imageId — check like status for current user
likeRouter.get("/:imageId", verifyToken, async (req, res) => {
  try {
    const targetId = String(req.params.imageId);
    const existingLike = await Like.findOne({ imageId: targetId, userId: req.userId });
    res.status(200).json({ liked: !!existingLike });
  } catch (err) {
    console.error("Error fetching like status:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default likeRouter;
