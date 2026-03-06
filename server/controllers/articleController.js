import Article from "../models/Article.js";

export const getArticles = async (req, res) => {
  const articles = await Article.find().sort({ publishedAt: -1 }).limit(20);

  res.json(articles);
};
