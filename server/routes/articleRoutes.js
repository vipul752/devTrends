import express from "express";

const articleRouter = express.Router();

import {
  getArticles,
  getArticleById,
  getTrending,
  getHero,
  getByCategory,
  getTrendingTopics,
  trackClick,
  refreshScores,
  getFeed,
} from "../controllers/articleController.js";

// Feed endpoints
articleRouter.get("/feed", getFeed);
articleRouter.get("/trending", getTrending);
articleRouter.get("/hero", getHero);
articleRouter.get("/topics", getTrendingTopics);
articleRouter.get("/category/:category", getByCategory);

// Article operations
articleRouter.get("/", getArticles);
articleRouter.get("/:id", getArticleById);
articleRouter.post("/:id/click", trackClick);

// Admin
articleRouter.post("/refresh-scores", refreshScores);

export default articleRouter;
