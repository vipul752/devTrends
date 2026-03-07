import Article from "../models/Article.js";
import { scrapeArticle, extractAuthor } from "../services/scrapeArticle.js";
import {
  getTrendingArticles,
  getArticlesByCategory,
  getHeroArticle,
  detectTrendingTopics,
  calculateArticleScore,
  updateAllScores,
} from "../services/scoringService.js";

export const getArticles = async (req, res) => {
  const { source, limit = 50, sortBy = "trending" } = req.query;

  const query = source ? { source: new RegExp(source, "i") } : {};
  
  // Sort by trending score or publish date
  const sortOption = sortBy === "latest" 
    ? { publishedAt: -1 } 
    : { trendingScore: -1, publishedAt: -1 };
  
  const articles = await Article.find(query)
    .select("-content") // Exclude content for listing
    .sort(sortOption)
    .limit(parseInt(limit));

  res.json(articles);
};

// Get single article by ID
export const getArticleById = async (req, res) => {
  try {
    const { id } = req.params;

    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    // If content not scraped yet, scrape it now
    if (!article.contentScraped && article.url) {
      const content = await scrapeArticle(article.url);
      const author = await extractAuthor(article.url);

      if (content) {
        article.content = content;
        article.contentScraped = true;
      }
      if (author) {
        article.author = author;
      }

      await article.save();
    }

    res.json(article);
  } catch (err) {
    console.error("Error fetching article:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get trending articles
export const getTrending = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const articles = await getTrendingArticles(parseInt(limit));
    res.json(articles);
  } catch (err) {
    console.error("Error fetching trending:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get hero article (top trending with image)
export const getHero = async (req, res) => {
  try {
    const article = await getHeroArticle();
    res.json(article);
  } catch (err) {
    console.error("Error fetching hero:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get articles by category
export const getByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 10 } = req.query;
    const articles = await getArticlesByCategory(category, parseInt(limit));
    res.json(articles);
  } catch (err) {
    console.error("Error fetching category:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get trending topics
export const getTrendingTopics = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const topics = await detectTrendingTopics(parseInt(limit));
    res.json(topics);
  } catch (err) {
    console.error("Error fetching trending topics:", err);
    res.status(500).json({ error: err.message });
  }
};

// Track article click
export const trackClick = async (req, res) => {
  try {
    const { id } = req.params;
    
    const article = await Article.findByIdAndUpdate(
      id,
      { $inc: { clicks: 1 } },
      { new: true }
    );
    
    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }
    
    // Recalculate score
    const newScore = calculateArticleScore(article);
    await Article.updateOne({ _id: id }, { trendingScore: newScore });
    
    res.json({ success: true, clicks: article.clicks });
  } catch (err) {
    console.error("Error tracking click:", err);
    res.status(500).json({ error: err.message });
  }
};

// Manually trigger score update (admin endpoint)
export const refreshScores = async (req, res) => {
  try {
    const count = await updateAllScores();
    res.json({ success: true, updated: count });
  } catch (err) {
    console.error("Error refreshing scores:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get feed data (combined endpoint for homepage)
export const getFeed = async (req, res) => {
  try {
    const [hero, trending, topics] = await Promise.all([
      getHeroArticle(),
      getTrendingArticles(20),
      detectTrendingTopics(5),
    ]);
    
    res.json({
      hero,
      trending,
      topics,
    });
  } catch (err) {
    console.error("Error fetching feed:", err);
    res.status(500).json({ error: err.message });
  }
};
