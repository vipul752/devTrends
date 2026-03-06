import { pool } from "../config/postgres.js";

export const addBookmark = async (req, res) => {
  const { userId, articleId } = req.body;

  await pool.query("INSERT INTO bookmarks(user_id,article_id) VALUES($1,$2)", [
    userId,
    articleId,
  ]);

  res.json("Bookmarked");
};

export const getBookmarks = async (req, res) => {
  const { userId } = req.params;

  const result = await pool.query("SELECT * FROM bookmarks WHERE user_id=$1", [
    userId,
  ]);

  res.json(result.rows);
};
