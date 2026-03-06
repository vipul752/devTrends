import mongoose from "mongoose";

const articleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  summary: {
    type: String,
    default: "",
  },
  url: {
    type: String,
    required: true,
    unique: true,
  },
  image: String,
  source: {
    type: String,
    required: true,
  },
  tags: [String],
  publishedAt: {
    type: Date,
  },
});

export default mongoose.model("Article", articleSchema);
