import express from "express";
import multer from "multer";
import User from "../models/User.js";
import Creation from "../models/Creation.js";
import Like from "../models/Like.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

// GET /api/user/dashboard
router.get("/user/dashboard", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const uploadedCreations = await Creation.find({ artistId: req.userId })
      .sort({ createdAt: -1 })
      .select("title description imageUrl imageType category price createdAt");

    return res.status(200).json({
      boughtCreationsCount: user.boughtCreationsCount || 0,
      wishlistCount: user.wishlistCount || 0,
      likeCount: user.likeCount || 0,
      uploadCount: user.uploadCount || 0,
      boughtCreations: user.boughtCreations || [],
      wishlist: user.wishlist || [],
      like: user.like || [],
      uploadedCreations,
    });
  } catch (error) {
    console.error("Error fetching user dashboard data:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

// POST /api/user/buy
router.post("/user/buy", verifyToken, async (req, res) => {
  try {
    const { imageId } = req.body || {};
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (imageId !== undefined && imageId !== null && imageId !== "") {
      user.boughtCreations.push(String(imageId));
    }
    user.boughtCreationsCount += 1;
    await user.save();

    res.status(200).json({
      message: "Purchase successful!",
      boughtCreationsCount: user.boughtCreationsCount,
    });
  } catch (error) {
    console.error("Error processing purchase:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// GET /api/user/wishlist/:imageId
router.get("/user/wishlist/:imageId", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId, "wishlist");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    const targetId = String(req.params.imageId);
    res.status(200).json({ wishlisted: user.wishlist.includes(targetId) });
  } catch (error) {
    console.error("Error checking wishlist:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// POST /api/user/wishlist — toggle wishlist item
router.post("/user/wishlist", verifyToken, async (req, res) => {
  try {
    const { imageId } = req.body || {};
    if (imageId === undefined || imageId === null || imageId === "") {
      return res.status(400).json({ message: "imageId is required." });
    }

    const targetId = String(imageId);
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const alreadyWishlisted = user.wishlist.includes(targetId);

    if (alreadyWishlisted) {
      user.wishlist = user.wishlist.filter((id) => id !== targetId);
      user.wishlistCount = user.wishlist.length;
      await user.save();
      return res.status(200).json({
        wishlisted: false,
        wishlistCount: user.wishlistCount,
      });
    } else {
      user.wishlist.push(targetId);
      user.wishlistCount = user.wishlist.length;
      await user.save();
      return res.status(200).json({
        wishlisted: true,
        wishlistCount: user.wishlistCount,
      });
    }
  } catch (error) {
    console.error("Error processing wishlist:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// POST /api/user/like — toggle like (synced with Like collection)
router.post("/user/like", verifyToken, async (req, res) => {
  try {
    const { imageId } = req.body || {};
    if (imageId === undefined || imageId === null || imageId === "") {
      return res.status(400).json({ message: "imageId is required." });
    }

    const targetId = String(imageId);
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const existingLike = await Like.findOne({ imageId: targetId, userId: req.userId });

    if (existingLike) {
      await Like.deleteOne({ _id: existingLike._id });
      user.like = user.like.filter((id) => id !== targetId);
      user.likeCount = user.like.length;
      await user.save();
      return res.status(200).json({ liked: false, likeCount: user.likeCount });
    } else {
      await Like.create({ imageId: targetId, userId: req.userId });
      if (!user.like.includes(targetId)) {
        user.like.push(targetId);
      }
      user.likeCount = user.like.length;
      await user.save();
      return res.status(200).json({ liked: true, likeCount: user.likeCount });
    }
  } catch (error) {
    console.error("Error updating like:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

// POST /api/user/upload — handle multipart upload and persist Creation
router.post("/user/upload", verifyToken, (req, res) => {
  upload.single("image")(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File size exceeds 2MB limit." });
      }
      return res.status(400).json({ message: uploadErr.message || "File upload failed." });
    }

    try {
      const user = await User.findById(req.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found." });
      }

      const { type, category, description, title } = req.body || {};
      if (!req.file) {
        return res.status(400).json({ message: "Image file is required." });
      }

      const base64DataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
      const creationTitle =
        title?.trim() ||
        req.file.originalname.replace(/\.[^/.]+$/, "") ||
        `${category || "Artwork"} Creation`;

      const creation = await Creation.create({
        title: creationTitle,
        description: description || "",
        imageUrl: base64DataUrl,
        imageType: type === "photo" ? "photo" : "art",
        category: category || "",
        authorName: user.name,
        price: 10,
        artistId: user._id,
      });

      user.uploadCount += 1;
      await user.save();

      res.status(200).json({
        message: "Image uploaded successfully!",
        uploadCount: user.uploadCount,
        creation,
      });
    } catch (error) {
      console.error("Error processing upload:", error);
      res.status(500).json({ message: "Internal server error." });
    }
  });
});

export default router;
