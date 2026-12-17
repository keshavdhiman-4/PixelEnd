import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/user.js";
import creationRoutes from "./routes/creationRoutes.js";
import likeRouter from "./routes/likeRoutes.js";
import cartRouter from "./routes/cartRoutes.js";
import commentRouter from "./routes/commentRoutes.js";
import downloadRouter from "./routes/downloadRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Health check (does not fail if DB is still connecting, reports status)
app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    res.status(200).json({ ok: true, database: "connected" });
  } catch (error) {
    res.status(500).json({ ok: false, database: "disconnected", error: error.message });
  }
});

// Ensure MongoDB is connected before handling API routes (serverless-safe)
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection middleware error:", error);
    res.status(500).json({ message: "Database connection error" });
  }
});

// Routes
app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api/creations", creationRoutes);
app.use("/api/like", likeRouter);
app.use("/api/cart", cartRouter);
app.use("/api/comment", commentRouter);
app.use("/api/download", downloadRouter);

// Export app for Vercel Functions / Services
export default app;

// Start local HTTP server when not running in Vercel serverless environment
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Failed to start server due to MongoDB error:", err);
      process.exit(1);
    });
}
