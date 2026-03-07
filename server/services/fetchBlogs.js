import axios from "axios";
import Parser from "rss-parser";
import Article from "../models/Article.js";

const parser = new Parser({
  timeout: 10000,
  headers: {
    "User-Agent": "DevTrends/1.0 (Blog Aggregator)",
  },
});

// ============================================
// AUTO-TAGGING SYSTEM
// ============================================
const TAG_KEYWORDS = {
  react: [
    "react",
    "reactjs",
    "react.js",
    "jsx",
    "hooks",
    "redux",
    "nextjs",
    "next.js",
  ],
  vue: ["vue", "vuejs", "vue.js", "nuxt", "vuex"],
  angular: ["angular", "angularjs", "rxjs"],
  javascript: ["javascript", "js", "es6", "es2023", "ecmascript", "vanilla js"],
  typescript: ["typescript", "ts", "typed"],
  node: ["node", "nodejs", "node.js", "express", "nestjs", "deno", "bun"],
  python: ["python", "django", "flask", "fastapi", "pytorch", "pandas"],
  ai: [
    "ai",
    "artificial intelligence",
    "machine learning",
    "ml",
    "deep learning",
    "neural",
    "gpt",
    "llm",
    "chatgpt",
    "openai",
    "copilot",
    "gemini",
    "claude",
  ],
  devops: [
    "devops",
    "ci/cd",
    "docker",
    "kubernetes",
    "k8s",
    "jenkins",
    "github actions",
    "terraform",
    "ansible",
  ],
  cloud: [
    "cloud",
    "aws",
    "azure",
    "gcp",
    "google cloud",
    "serverless",
    "lambda",
  ],
  database: [
    "database",
    "sql",
    "nosql",
    "mongodb",
    "postgres",
    "mysql",
    "redis",
    "prisma",
  ],
  frontend: [
    "frontend",
    "front-end",
    "css",
    "html",
    "ui",
    "ux",
    "tailwind",
    "sass",
    "animation",
  ],
  backend: ["backend", "back-end", "api", "rest", "graphql", "microservices"],
  mobile: [
    "mobile",
    "ios",
    "android",
    "react native",
    "flutter",
    "swift",
    "kotlin",
  ],
  security: [
    "security",
    "authentication",
    "oauth",
    "jwt",
    "encryption",
    "cybersecurity",
    "vulnerability",
  ],
  testing: [
    "testing",
    "test",
    "jest",
    "cypress",
    "playwright",
    "tdd",
    "unit test",
  ],
  performance: ["performance", "optimization", "speed", "caching", "cdn"],
  career: ["career", "interview", "job", "salary", "resume", "hiring"],
  tutorial: [
    "tutorial",
    "guide",
    "how to",
    "learn",
    "beginner",
    "introduction",
  ],
  news: ["release", "announcement", "update", "launched", "new version"],
  rust: ["rust", "rustlang", "cargo"],
  go: ["golang", "go programming"],
  java: ["java", "spring", "springboot", "jvm", "kotlin"],
  web3: ["web3", "blockchain", "crypto", "ethereum", "solidity", "nft", "defi"],
};

const autoTag = (title, summary, existingTags = []) => {
  const text = `${title} ${summary}`.toLowerCase();
  const tags = new Set(existingTags.map((t) => t.toLowerCase()));

  for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        tags.add(tag);
        break;
      }
    }
  }

  return Array.from(tags).slice(0, 8);
};

// ============================================
// DEDUPLICATION SYSTEM
// ============================================
const normalizeTitle = (title) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

const existingTitles = new Map();

const isDuplicate = async (title, url) => {
  const normalized = normalizeTitle(title);

  // Check URL exists
  const urlExists = await Article.findOne({ url }).lean();
  if (urlExists) return true;

  // Check similar title (cached)
  if (existingTitles.has(normalized)) return true;

  // Check similar title in DB
  const words = normalized.split(" ").filter((w) => w.length > 3);
  if (words.length >= 3) {
    const searchRegex = new RegExp(words.slice(0, 5).join("|"), "i");
    const similar = await Article.findOne({
      title: { $regex: searchRegex },
    }).lean();

    if (similar && normalizeTitle(similar.title) === normalized) {
      return true;
    }
  }

  existingTitles.set(normalized, true);
  return false;
};

// ============================================
// SAVE ARTICLE WITH DEDUP & AUTO-TAG
// ============================================
const saveArticle = async (articleData) => {
  try {
    if (await isDuplicate(articleData.title, articleData.url)) {
      return false;
    }

    articleData.tags = autoTag(
      articleData.title,
      articleData.summary,
      articleData.tags,
    );

    await Article.updateOne({ url: articleData.url }, articleData, {
      upsert: true,
    });
    return true;
  } catch (err) {
    if (err.code !== 11000) {
      console.error(`Error saving article: ${articleData.url}`, err.message);
    }
    return false;
  }
};

// ============================================
// RSS FEED SOURCES (50+)
// ============================================
const RSS_SOURCES = [
  // Developer Blogs
  { name: "Dev.to", url: "https://dev.to/feed", category: "developer" },
  { name: "Hashnode", url: "https://hashnode.com/feed", category: "developer" },
  {
    name: "FreeCodeCamp",
    url: "https://www.freecodecamp.org/news/rss/",
    category: "tutorial",
  },
  {
    name: "CSS-Tricks",
    url: "https://css-tricks.com/feed/",
    category: "frontend",
  },
  {
    name: "Smashing Magazine",
    url: "https://www.smashingmagazine.com/feed/",
    category: "frontend",
  },
  {
    name: "A List Apart",
    url: "https://alistapart.com/main/feed/",
    category: "frontend",
  },
  {
    name: "SitePoint",
    url: "https://www.sitepoint.com/feed/",
    category: "tutorial",
  },
  {
    name: "Codrops",
    url: "https://tympanus.net/codrops/feed/",
    category: "frontend",
  },

  // Tech News
  { name: "TechCrunch", url: "https://techcrunch.com/feed/", category: "news" },
  {
    name: "The Verge",
    url: "https://www.theverge.com/rss/index.xml",
    category: "news",
  },
  { name: "Wired", url: "https://www.wired.com/feed/rss", category: "news" },
  {
    name: "Ars Technica",
    url: "https://feeds.arstechnica.com/arstechnica/technology-lab",
    category: "news",
  },
  {
    name: "Hacker Noon",
    url: "https://hackernoon.com/feed",
    category: "developer",
  },

  // JavaScript & Frontend
  {
    name: "JavaScript Weekly",
    url: "https://javascriptweekly.com/rss/",
    category: "javascript",
  },
  {
    name: "React Status",
    url: "https://react.statuscode.com/rss/",
    category: "react",
  },
  { name: "Node Weekly", url: "https://nodeweekly.com/rss/", category: "node" },
  {
    name: "Frontend Focus",
    url: "https://frontendfoc.us/rss/",
    category: "frontend",
  },
  {
    name: "2ality",
    url: "https://2ality.com/feeds/posts.atom",
    category: "javascript",
  },
  {
    name: "David Walsh",
    url: "https://davidwalsh.name/feed",
    category: "frontend",
  },
  {
    name: "LogRocket",
    url: "https://blog.logrocket.com/feed/",
    category: "frontend",
  },
  { name: "Scotch.io", url: "https://scotch.io/feed", category: "tutorial" },

  // Backend & DevOps
  {
    name: "Martin Fowler",
    url: "https://martinfowler.com/feed.atom",
    category: "architecture",
  },
  {
    name: "The New Stack",
    url: "https://thenewstack.io/feed/",
    category: "devops",
  },
  { name: "DevOps.com", url: "https://devops.com/feed/", category: "devops" },
  {
    name: "Docker Blog",
    url: "https://www.docker.com/blog/feed/",
    category: "devops",
  },
  {
    name: "Kubernetes Blog",
    url: "https://kubernetes.io/feed.xml",
    category: "devops",
  },
  {
    name: "AWS News",
    url: "https://aws.amazon.com/blogs/aws/feed/",
    category: "cloud",
  },
  {
    name: "Google Cloud Blog",
    url: "https://cloud.google.com/blog/rss/",
    category: "cloud",
  },
  {
    name: "Azure Updates",
    url: "https://azure.microsoft.com/en-us/blog/feed/",
    category: "cloud",
  },

  // AI & Machine Learning
  { name: "OpenAI Blog", url: "https://openai.com/blog/rss/", category: "ai" },
  {
    name: "Google AI Blog",
    url: "https://ai.googleblog.com/feeds/posts/default",
    category: "ai",
  },
  {
    name: "MIT Tech Review AI",
    url: "https://www.technologyreview.com/topic/artificial-intelligence/feed/",
    category: "ai",
  },
  {
    name: "Towards Data Science",
    url: "https://towardsdatascience.com/feed",
    category: "ai",
  },
  {
    name: "Machine Learning Mastery",
    url: "https://machinelearningmastery.com/feed/",
    category: "ai",
  },
  {
    name: "Analytics Vidhya",
    url: "https://www.analyticsvidhya.com/feed/",
    category: "ai",
  },

  // Python
  {
    name: "Real Python",
    url: "https://realpython.com/atom.xml",
    category: "python",
  },
  {
    name: "Python Weekly",
    url: "https://www.pythonweekly.com/rss/",
    category: "python",
  },
  {
    name: "Planet Python",
    url: "https://planetpython.org/rss20.xml",
    category: "python",
  },
  {
    name: "PyBites",
    url: "https://pybit.es/feeds/all.rss.xml",
    category: "python",
  },

  // Mobile
  {
    name: "Ray Wenderlich",
    url: "https://www.raywenderlich.com/feed",
    category: "mobile",
  },
  {
    name: "Android Developers",
    url: "https://android-developers.googleblog.com/feeds/posts/default",
    category: "mobile",
  },
  {
    name: "Swift by Sundell",
    url: "https://www.swiftbysundell.com/rss",
    category: "mobile",
  },
  {
    name: "Flutter Dev",
    url: "https://medium.com/feed/flutter",
    category: "mobile",
  },

  // Security
  {
    name: "Krebs on Security",
    url: "https://krebsonsecurity.com/feed/",
    category: "security",
  },
  {
    name: "The Hacker News",
    url: "https://feeds.feedburner.com/TheHackersNews",
    category: "security",
  },
  {
    name: "Security Weekly",
    url: "https://securityweekly.com/feed/",
    category: "security",
  },
  {
    name: "OWASP Blog",
    url: "https://owasp.org/feed.xml",
    category: "security",
  },

  // Database
  {
    name: "Planet PostgreSQL",
    url: "https://planet.postgresql.org/rss20.xml",
    category: "database",
  },
  {
    name: "MongoDB Blog",
    url: "https://www.mongodb.com/blog/rss",
    category: "database",
  },
  {
    name: "Redis Blog",
    url: "https://redis.com/blog/feed/",
    category: "database",
  },

  // Rust & Go
  {
    name: "This Week in Rust",
    url: "https://this-week-in-rust.org/rss.xml",
    category: "rust",
  },
  {
    name: "Rust Blog",
    url: "https://blog.rust-lang.org/feed.xml",
    category: "rust",
  },
  { name: "Go Blog", url: "https://blog.golang.org/feed.atom", category: "go" },
  {
    name: "Golang Weekly",
    url: "https://golangweekly.com/rss/",
    category: "go",
  },

  // Medium Programming Tags
  {
    name: "Medium Programming",
    url: "https://medium.com/feed/tag/programming",
    category: "developer",
  },
  {
    name: "Medium JavaScript",
    url: "https://medium.com/feed/tag/javascript",
    category: "javascript",
  },
  {
    name: "Medium Web Dev",
    url: "https://medium.com/feed/tag/web-development",
    category: "frontend",
  },
  {
    name: "Medium AI",
    url: "https://medium.com/feed/tag/artificial-intelligence",
    category: "ai",
  },
  {
    name: "Medium DevOps",
    url: "https://medium.com/feed/tag/devops",
    category: "devops",
  },
];

// ============================================
// FETCH FUNCTIONS
// ============================================
const fetchRSSFeed = async (source) => {
  try {
    const feed = await parser.parseURL(source.url);
    let saved = 0;

    for (const item of feed.items.slice(0, 20)) {
      const wasSaved = await saveArticle({
        title: item.title || "",
        summary:
          item.contentSnippet?.substring(0, 300) ||
          item.content?.substring(0, 300) ||
          "",
        url: item.link || item.guid,
        image:
          item.enclosure?.url || extractImageFromContent(item.content) || null,
        source: source.name,
        tags: item.categories || [source.category],
        publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      });
      if (wasSaved) saved++;
    }

    if (saved > 0) {
      console.log(`✓ ${source.name}: ${saved} new articles`);
    }
    return saved;
  } catch (err) {
    console.error(`✗ ${source.name}: ${err.message}`);
    return 0;
  }
};

const extractImageFromContent = (content) => {
  if (!content) return null;
  const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
};

export const fetchDevBlogs = async () => {
  const endpoints = [
    "https://dev.to/api/articles?per_page=30",
    "https://dev.to/api/articles?tag=javascript&per_page=20",
    "https://dev.to/api/articles?tag=react&per_page=20",
    "https://dev.to/api/articles?tag=webdev&per_page=20",
    "https://dev.to/api/articles?tag=python&per_page=20",
    "https://dev.to/api/articles?tag=ai&per_page=20",
  ];

  let total = 0;
  for (const endpoint of endpoints) {
    try {
      const res = await axios.get(endpoint, { timeout: 10000 });
      let saved = 0;

      for (const blog of res.data) {
        const wasSaved = await saveArticle({
          title: blog.title,
          summary: blog.description || "",
          url: blog.url,
          image: blog.cover_image || blog.social_image,
          source: "Dev.to",
          tags: blog.tag_list || [],
          publishedAt: blog.published_at,
          author: blog.user?.name || null,
        });
        if (wasSaved) saved++;
      }
      total += saved;
    } catch (err) {
      console.error(`Dev.to API error:`, err.message);
    }
  }
  if (total > 0) console.log(`✓ Dev.to API: ${total} new articles`);
  return total;
};

export const fetchHackerNews = async () => {
  try {
    const res = await axios.get(
      "https://hacker-news.firebaseio.com/v0/topstories.json",
      { timeout: 10000 },
    );
    const topIds = res.data.slice(0, 50);
    let saved = 0;

    for (const id of topIds) {
      try {
        const storyRes = await axios.get(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
          { timeout: 5000 },
        );
        const story = storyRes.data;

        if (story && story.url && story.title) {
          const wasSaved = await saveArticle({
            title: story.title,
            summary: story.title,
            url: story.url,
            image: null,
            source: "HackerNews",
            tags: ["tech"],
            publishedAt: story.time ? new Date(story.time * 1000) : new Date(),
          });
          if (wasSaved) saved++;
        }
      } catch (e) {
        // Skip individual story errors
      }
    }
    if (saved > 0) console.log(`✓ HackerNews: ${saved} new articles`);
    return saved;
  } catch (err) {
    console.error("HackerNews fetch error:", err.message);
    return 0;
  }
};

export const fetchRedditPosts = async () => {
  const subreddits = [
    "programming",
    "webdev",
    "javascript",
    "reactjs",
    "node",
    "python",
    "devops",
    "machinelearning",
  ];
  let total = 0;

  for (const subreddit of subreddits) {
    try {
      const res = await axios.get(
        `https://www.reddit.com/r/${subreddit}/hot.json?limit=15`,
        {
          headers: { "User-Agent": "DevTrends/1.0" },
          timeout: 10000,
        },
      );

      let saved = 0;
      for (const post of res.data.data.children) {
        const data = post.data;
        if (data.url && !data.is_self && !data.url.includes("reddit.com")) {
          const wasSaved = await saveArticle({
            title: data.title,
            summary: data.selftext?.substring(0, 300) || data.title,
            url: data.url,
            image: data.thumbnail?.startsWith("http") ? data.thumbnail : null,
            source: `Reddit`,
            tags: [subreddit],
            publishedAt: new Date(data.created_utc * 1000),
          });
          if (wasSaved) saved++;
        }
      }
      total += saved;
    } catch (err) {
      console.error(`Reddit r/${subreddit} error:`, err.message);
    }
  }
  if (total > 0) console.log(`✓ Reddit: ${total} new articles`);
  return total;
};

// ============================================
// MAIN AGGREGATOR
// ============================================
export const fetchAllBlogs = async () => {
  console.log("\n" + "=".repeat(50));
  console.log("📰 DEVTRENDS CONTENT AGGREGATION");
  console.log("=".repeat(50) + "\n");

  const startTime = Date.now();
  let totalArticles = 0;

  existingTitles.clear();

  // 1. Fetch from APIs (better data)
  console.log("📡 Fetching from APIs...\n");
  totalArticles += await fetchDevBlogs();
  totalArticles += await fetchHackerNews();
  totalArticles += await fetchRedditPosts();

  // 2. Fetch from RSS feeds (parallel batches)
  console.log("\n📡 Fetching from RSS feeds...\n");

  const batchSize = 10;
  for (let i = 0; i < RSS_SOURCES.length; i += batchSize) {
    const batch = RSS_SOURCES.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map((source) => fetchRSSFeed(source)),
    );

    for (const result of results) {
      if (result.status === "fulfilled") {
        totalArticles += result.value;
      }
    }
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log("\n" + "=".repeat(50));
  console.log(`✅ AGGREGATION COMPLETE`);
  console.log(`   Sources: ${RSS_SOURCES.length + 3} (RSS + APIs)`);
  console.log(`   New Articles: ${totalArticles}`);
  console.log(`   Duration: ${duration}s`);
  console.log("=".repeat(50) + "\n");

  return totalArticles;
};
