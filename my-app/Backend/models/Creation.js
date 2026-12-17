import mongoose from "mongoose";

const creationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, required: true },
    imageType: { type: String, enum: ["art", "photo"], default: "art" },
    category: { type: String, default: "" },
    authorName: { type: String, default: "PixelEnd Artist" },
    price: { type: Number, default: 10 },
    artistId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.models.Creation || mongoose.model("Creation", creationSchema);
