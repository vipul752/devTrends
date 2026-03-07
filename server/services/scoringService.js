import Article from "../models/Article.js";

// Trending keywords - updated periodically based on tech trends
const TRENDING_KEYWORDS = [
  // AI & ML
  "ai agents", "llm", "gpt-4", "claude", "gemini", "openai", "anthropic",
  "machine learning", "neural network", "transformer", "langchain", "vector database",
  "rag", "fine-tuning", "prompt engineering", "copilot", "cursor",
  
  // Frameworks & Languages
  "react 19", "next.js 15", "vue 4", "svelte 5", "angular 18", "solid",
  "rust", "go", "zig", "bun", "deno", "node 22", "typescript 5",
  
  // DevOps & Infrastructure
  "kubernetes", "docker", "terraform", "pulumi", "vercel", "cloudflare",
  "edge computing", "serverless", "microservices", "grpc",
  
  // Databases
  "postgresql", "mongodb", "redis", "neon", "supabase", "planetscale", "turso",
  
  // Hot topics
  "web assembly", "wasm", "htmx", "astro", "performance", "security",
  "open source", "developer experience", "dx", "monorepo", "turborepo"
];

// Topic categories with weights
const TOPIC_WEIGHTS = {
  "ai": 1.5,
  "react": 1.3,
  "javascript": 1.2,
  "typescript": 1.2,
  "node": 1.1,
  "python": 1.2,
  "rust": 1.3,
  "devops": 1.1,
  "security": 1.2,
  "performance": 1.2
};

/**
 * Calculate freshness score based on publish time
 */
function calculateFreshnessScore(publishedAt) {
  if (!publishedAt) return 5;
  
  const hoursOld = (Date.now() - new Date(publishedAt).getTime()) / (1000 * 60 * 60);
  
  if (hoursOld < 6) return 40;
  if (hoursOld < 12) return 35;
  if (hoursOld < 24) return 30;
  if (hoursOld < 48) return 20;
  if (hoursOld < 72) return 15;
  if (hoursOld < 168) return 10; // 1 week
  return 5;
}

/**
 * Calculate popularity score based on engagement
 */
function calculatePopularityScore(article) {
  const clicks = article.clicks || 0;
  const bookmarks = article.bookmarkCount || 0;
  const shares = article.shares || 0;
  
  return (clicks * 2) + (bookmarks * 5) + (shares * 10);
}

/**
 * Calculate trending keyword match score
 */
function calculateTrendingScore(article) {
  const title = (article.title || "").toLowerCase();
  const summary = (article.summary || "").toLowerCase();
  const tags = (article.tags || []).map(t => t.toLowerCase());
  
  let score = 0;
  
  for (const keyword of TRENDING_KEYWORDS) {
    if (title.includes(keyword)) {
      score += 50; // High boost for title match
    } else if (summary.includes(keyword)) {
      score += 25; // Medium boost for summary match
    } else if (tags.some(tag => tag.includes(keyword))) {
      score += 30; // Good boost for tag match
    }
  }
  
  return Math.min(score, 150); // Cap at 150
}

/**
 * Calculate topic relevance score
 */
function calculateTopicScore(article) {
  const tags = (article.tags || []).map(t => t.toLowerCase());
  let multiplier = 1.0;
  
  for (const tag of tags) {
    for (const [topic, weight] of Object.entries(TOPIC_WEIGHTS)) {
      if (tag.includes(topic)) {
        multiplier = Math.max(multiplier, weight);
      }
    }
  }
  
  return multiplier;
}

/**
 * Calculate overall article score
 */
export function calculateArticleScore(article) {
  const freshnessScore = calculateFreshnessScore(article.publishedAt);
  const popularityScore = calculatePopularityScore(article);
  const trendingScore = calculateTrendingScore(article);
  const topicMultiplier = calculateTopicScore(article);
  
  // Weighted formula
  const score = (
    (freshnessScore * 0.25) +
    (popularityScore * 0.25) +
    (trendingScore * 0.50)
  ) * topicMultiplier;
  
  return Math.round(score * 100) / 100;
}

/**
 * Update scores for all articles (run periodically)
 */
export async function updateAllScores() {
  console.log("📊 Updating article scores...");
  
  const articles = await Article.find({}).select("_id title summary tags publishedAt clicks bookmarkCount shares");
  
  let updated = 0;
  for (const article of articles) {
    const newScore = calculateArticleScore(article);
    
    await Article.updateOne(
      { _id: article._id },
      { 
        trendingScore: newScore,
        lastScoreUpdate: new Date()
      }
    );
    updated++;
  }
  
  console.log(`✅ Updated scores for ${updated} articles`);
  return updated;
}

/**
 * Get trending articles by score
 */
export async function getTrendingArticles(limit = 20) {
  return Article.find({})
    .select("-content")
    .sort({ trendingScore: -1 })
    .limit(limit);
}

/**
 * Get articles grouped by category with scores
 */
export async function getArticlesByCategory(category, limit = 10) {
  const categoryKeywords = {
    "ai": ["ai", "machine learning", "llm", "gpt", "neural", "ml", "deep learning"],
    "react": ["react", "next.js", "nextjs", "jsx", "hooks"],
    "javascript": ["javascript", "js", "ecmascript", "es2024"],
    "node": ["node", "express", "backend", "server"],
    "devops": ["devops", "kubernetes", "docker", "ci/cd", "deployment"],
    "python": ["python", "django", "flask", "fastapi"],
    "rust": ["rust", "cargo", "wasm"],
    "security": ["security", "auth", "vulnerability", "hack"],
  };
  
  const keywords = categoryKeywords[category.toLowerCase()] || [category];
  
  // Build regex for matching
  const regex = new RegExp(keywords.join("|"), "i");
  
  return Article.find({
    $or: [
      { title: regex },
      { summary: regex },
      { tags: { $in: keywords.map(k => new RegExp(k, "i")) } }
    ]
  })
    .select("-content")
    .sort({ trendingScore: -1, publishedAt: -1 })
    .limit(limit);
}

/**
 * Get the hero article (top trending with image)
 */
export async function getHeroArticle() {
  return Article.findOne({ image: { $ne: null } })
    .select("-content")
    .sort({ trendingScore: -1 })
    .limit(1);
}

/**
 * Detect trending topics from recent articles
 */
export async function detectTrendingTopics(limit = 5) {
  const recentArticles = await Article.find({
    publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
  }).select("title tags");
  
  const topicCount = {};
  
  for (const article of recentArticles) {
    const tags = article.tags || [];
    for (const tag of tags) {
      const normalizedTag = tag.toLowerCase();
      topicCount[normalizedTag] = (topicCount[normalizedTag] || 0) + 1;
    }
  }
  
  // Sort by frequency
  const sortedTopics = Object.entries(topicCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([topic, count]) => ({ topic, count }));
  
  return sortedTopics;
}

export { TRENDING_KEYWORDS };
