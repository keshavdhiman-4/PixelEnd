import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  username: { type: String, default: "Anonymous" },
  imageId: { type: String, required: true },
  comment: { type: String, required: true, trim: true },
  timestamp: { type: Date, default: Date.now },
});

const Comment = mongoose.models.Comment || mongoose.model("Comment", commentSchema);
export default Comment;
