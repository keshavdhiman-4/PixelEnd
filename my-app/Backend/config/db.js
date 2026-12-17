import mongoose from "mongoose";

const cached =
  globalThis._mongooseCache ||
  (globalThis._mongooseCache = { conn: null, promise: null });

const connectWithRetry = async (uri, retries = 1) => {
  try {
    return await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      family: 4,
    });
  } catch (error) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      return connectWithRetry(uri, retries - 1);
    }
    throw error;
  }
};

const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const MONGO_URI =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    "mongodb://localhost:27017/pixelend";

  if (!cached.promise) {
    cached.promise = connectWithRetry(MONGO_URI)
      .then((mongooseInstance) => {
        console.log("Connected to MongoDB!");
        return mongooseInstance;
      })
      .catch((error) => {
        cached.promise = null;
        console.error("MongoDB connection error:", error);
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

export default connectDB;
