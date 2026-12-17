import express from "express";
import Cart from "../models/Cart.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const cartRouter = express.Router();

// POST /api/cart — toggle or add item to cart
cartRouter.post("/", verifyToken, async (req, res) => {
  const { imageId } = req.body || {};
  const userId = req.userId;

  if (imageId === undefined || imageId === null || imageId === "") {
    return res.status(400).json({ message: "imageId is required" });
  }

  const targetId = String(imageId);

  try {
    const exists = await Cart.findOne({ userId, imageId: targetId });
    if (exists) {
      await Cart.deleteOne({ _id: exists._id });
      return res.status(200).json({ added: false, message: "Removed from cart" });
    }

    const newCartItem = await Cart.create({ userId, imageId: targetId });
    res.status(201).json({ added: true, item: newCartItem });
  } catch (err) {
    console.error("Error updating cart:", err);
    res.status(500).json({ error: "Failed to update cart" });
  }
});

// DELETE /api/cart/:imageId — remove item from cart
cartRouter.delete("/:imageId", verifyToken, async (req, res) => {
  const targetId = String(req.params.imageId);
  const userId = req.userId;

  try {
    const item = await Cart.findOneAndDelete({ userId, imageId: targetId });
    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }
    res.status(200).json({ added: false, message: "Removed from cart" });
  } catch (err) {
    console.error("Error removing from cart:", err);
    res.status(500).json({ error: "Failed to remove from cart" });
  }
});

// GET /api/cart/:imageId — check if item is in cart
cartRouter.get("/:imageId", verifyToken, async (req, res) => {
  const targetId = String(req.params.imageId);
  const userId = req.userId;

  try {
    const added = !!(await Cart.findOne({ userId, imageId: targetId }));
    res.json({ added });
  } catch (err) {
    console.error("Error checking cart status:", err);
    res.status(500).json({ error: "Failed to check cart status" });
  }
});

// GET /api/cart — get all cart items for current user
cartRouter.get("/", verifyToken, async (req, res) => {
  const userId = req.userId;

  try {
    const items = await Cart.find({ userId }).sort({ addedAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("Error fetching cart:", err);
    res.status(500).json({ error: "Failed to fetch cart" });
  }
});

export default cartRouter;
