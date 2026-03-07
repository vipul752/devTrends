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
  content: {
    type: String,
    default: null,
  },
  author: {
    type: String,
    default: null,
  },
  contentScraped: {
    type: Boolean,
    default: false,
  },
  publishedAt: {
    type: Date,
  },
  // Engagement metrics
  clicks: {
    type: Number,
    default: 0,
  },
  bookmarkCount: {
    type: Number,
    default: 0,
  },
  shares: {
    type: Number,
    default: 0,
  },
  // Computed score for ranking
  trendingScore: {
    type: Number,
    default: 0,
  },
  lastScoreUpdate: {
    type: Date,
    default: null,
  },
});

// Index for efficient sorting by score
articleSchema.index({ trendingScore: -1, publishedAt: -1 });

export default mongoose.model("Article", articleSchema);
