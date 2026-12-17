import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: { type: String, required: true },
    boughtCreations: [{ type: String }],
    boughtCreationsCount: {
      type: Number,
      default: 0,
    },
    wishlist: [{ type: String }],
    wishlistCount: {
      type: Number,
      default: 0,
    },
    like: [{ type: String }],
    likeCount: {
      type: Number,
      default: 0,
    },
    uploadCount: {
      type: Number,
      default: 0,
    },
    profilePicture: {
      type: String,
      default: "/assets/default-user.png",
    },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
