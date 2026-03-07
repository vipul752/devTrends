import axios from "axios";

export const API = axios.create({
  baseURL: "http://localhost:3001",
});

// Articles
export async function getArticles(source = "", limit = 50) {
  const params = {};
  if (source) params.source = source;
  if (limit) params.limit = limit;

  const res = await API.get("/articles", { params });
  return res.data;
}

// Get single article by ID (with full content)
export async function getArticleById(id) {
  const res = await API.get(`/articles/${id}`);
  return res.data;
}

// Auth
export async function registerUser(name, email, password) {
  const res = await API.post("/users/register", { name, email, password });
  return res.data;
}

export async function loginUser(email, password) {
  const res = await API.post("/users/login", { email, password });
  return res.data;
}

// Bookmarks
export async function getBookmarks(userId) {
  const res = await API.get(`/bookmarks/${userId}`);
  return res.data;
}

export async function addBookmark(userId, articleId) {
  const res = await API.post("/bookmarks", { userId, articleId });
  return res.data;
}

// Trending & Feed
export async function getFeed() {
  const res = await API.get("/articles/feed");
  return res.data;
}

export async function getTrending(limit = 20) {
  const res = await API.get("/articles/trending", { params: { limit } });
  return res.data;
}

export async function getHeroArticle() {
  const res = await API.get("/articles/hero");
  return res.data;
}

export async function getTrendingTopics(limit = 5) {
  const res = await API.get("/articles/topics", { params: { limit } });
  return res.data;
}

export async function getArticlesByCategory(category, limit = 10) {
  const res = await API.get(`/articles/category/${category}`, {
    params: { limit },
  });
  return res.data;
}

// Track click
export async function trackArticleClick(articleId) {
  const res = await API.post(`/articles/${articleId}/click`);
  return res.data;
}
