import Article from "../models/Article.js";

export const getArticles = async (req, res) => {
  const { source, limit = 50 } = req.query;
  
  const query = source ? { source: new RegExp(source, "i") } : {};
  const articles = await Article.find(query)
    .sort({ publishedAt: -1 })
    .limit(parseInt(limit));

  res.json(articles);
};
