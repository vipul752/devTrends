import { pool } from "../config/postgres.js";
import Article from "../models/Article.js";

export const addBookmark = async (req, res) => {
  const { userId, articleId } = req.body;

  try {
    // Check if bookmark already exists
    const existing = await pool.query(
      "SELECT * FROM bookmarks WHERE user_id=$1 AND article_id=$2",
      [userId, articleId],
    );

    if (existing.rows.length > 0) {
      return res.status(400).json("Already bookmarked");
    }

    await pool.query(
      "INSERT INTO bookmarks(user_id,article_id) VALUES($1,$2)",
      [userId, articleId],
    );

    res.json("Bookmarked");
  } catch (err) {
    console.error(err);
    res.status(500).json(err.message);
  }
};

export const getBookmarks = async (req, res) => {
  const { userId } = req.params;

  try {
    // Get bookmark records from PostgreSQL
    const result = await pool.query(
      "SELECT * FROM bookmarks WHERE user_id=$1 ORDER BY created_at DESC",
      [userId],
    );

    // Get article IDs
    const articleIds = result.rows.map((b) => b.article_id);

    // Fetch articles from MongoDB
    const articles = await Article.find({ _id: { $in: articleIds } });

    // Create a map for quick lookup
    const articleMap = {};
    articles.forEach((article) => {
      articleMap[article._id.toString()] = article;
    });

    // Combine bookmark data with article data
    const bookmarksWithArticles = result.rows.map((bookmark) => ({
      ...bookmark,
      article: articleMap[bookmark.article_id] || null,
    }));

    res.json(bookmarksWithArticles);
  } catch (err) {
    console.error(err);
    res.status(500).json(err.message);
  }
};
