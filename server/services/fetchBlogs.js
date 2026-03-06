import axios from "axios";
import Parser from "rss-parser";
import Article from "../models/Article.js";

const parser = new Parser();

// Helper to save article
const saveArticle = async (articleData) => {
  try {
    await Article.updateOne({ url: articleData.url }, articleData, {
      upsert: true,
    });
  } catch (err) {
    console.error(`Error saving article: ${articleData.url}`, err.message);
  }
};

export const fetchDevBlogs = async () => {
  try {
    console.log("Fetching Dev.to articles...");
    const res = await axios.get(
      "https://dev.to/api/articles?tag=javascript&per_page=30",
    );

    for (const blog of res.data) {
      await saveArticle({
        title: blog.title,
        summary: blog.description || "",
        url: blog.url,
        image: blog.cover_image,
        source: "Dev.to",
        tags: blog.tag_list || [],
        publishedAt: blog.published_at,
      });
    }
    console.log(`✓ Dev.to: ${res.data.length} articles`);
  } catch (err) {
    console.error("Dev.to fetch error:", err.message);
  }
};

export const fetchMediumBlogs = async () => {
  try {
    console.log("Fetching Medium articles...");
    const feed = await parser.parseURL(
      "https://medium.com/feed/tag/programming",
    );

    for (const item of feed.items) {
      await saveArticle({
        title: item.title,
        summary: item.contentSnippet?.substring(0, 300) || "",
        url: item.link,
        image: null,
        source: "Medium",
        tags: item.categories || ["programming"],
        publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      });
    }
    console.log(`✓ Medium: ${feed.items.length} articles`);
  } catch (err) {
    console.error("Medium fetch error:", err.message);
  }
};

export const fetchHackerNews = async () => {
  try {
    console.log("Fetching HackerNews articles...");
    const res = await axios.get(
      "https://hacker-news.firebaseio.com/v0/topstories.json",
    );
    const topIds = res.data.slice(0, 30); // Get top 30 stories

    for (const id of topIds) {
      const storyRes = await axios.get(
        `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
      );
      const story = storyRes.data;

      if (story && story.url) {
        await saveArticle({
          title: story.title,
          summary: story.title,
          url: story.url,
          image: null,
          source: "HackerNews",
          tags: ["tech", "programming"],
          publishedAt: story.time ? new Date(story.time * 1000) : new Date(),
        });
      }
    }
    console.log(`✓ HackerNews: ${topIds.length} articles`);
  } catch (err) {
    console.error("HackerNews fetch error:", err.message);
  }
};

export const fetchRedditPosts = async () => {
  const subreddits = ["programming", "webdev", "javascript"];

  for (const subreddit of subreddits) {
    try {
      console.log(`Fetching r/${subreddit}...`);
      const res = await axios.get(
        `https://www.reddit.com/r/${subreddit}/hot.json?limit=20`,
        {
          headers: {
            "User-Agent": "DevTrends/1.0",
          },
        },
      );

      for (const post of res.data.data.children) {
        const data = post.data;
        if (data.url && !data.is_self) {
          await saveArticle({
            title: data.title,
            summary: data.selftext?.substring(0, 300) || data.title,
            url: data.url,
            image: data.thumbnail?.startsWith("http") ? data.thumbnail : null,
            source: `Reddit r/${subreddit}`,
            tags: [subreddit, "reddit"],
            publishedAt: new Date(data.created_utc * 1000),
          });
        }
      }
      console.log(`✓ r/${subreddit}: ${res.data.data.children.length} posts`);
    } catch (err) {
      console.error(`Reddit r/${subreddit} fetch error:`, err.message);
    }
  }
};

export const fetchHashnodeBlogs = async () => {
  try {
    console.log("Fetching Hashnode articles...");
    const feed = await parser.parseURL("https://hashnode.com/feed");

    for (const item of feed.items) {
      await saveArticle({
        title: item.title,
        summary: item.contentSnippet?.substring(0, 300) || "",
        url: item.link,
        image: null,
        source: "Hashnode",
        tags: item.categories || ["programming"],
        publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      });
    }
    console.log(`✓ Hashnode: ${feed.items.length} articles`);
  } catch (err) {
    console.error("Hashnode fetch error:", err.message);
  }
};

export const fetchFreeCodeCamp = async () => {
  try {
    console.log("Fetching FreeCodeCamp articles...");
    const feed = await parser.parseURL(
      "https://www.freecodecamp.org/news/rss/",
    );

    for (const item of feed.items) {
      await saveArticle({
        title: item.title,
        summary: item.contentSnippet?.substring(0, 300) || "",
        url: item.link,
        image: null,
        source: "FreeCodeCamp",
        tags: item.categories || ["programming", "tutorial"],
        publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      });
    }
    console.log(`✓ FreeCodeCamp: ${feed.items.length} articles`);
  } catch (err) {
    console.error("FreeCodeCamp fetch error:", err.message);
  }
};

export const fetchAllBlogs = async () => {
  console.log("\n📰 Starting blog aggregation...\n");

  await fetchDevBlogs();
  await fetchMediumBlogs();
  await fetchHackerNews();
  await fetchRedditPosts();
  await fetchHashnodeBlogs();
  await fetchFreeCodeCamp();

  console.log("\n✅ Blog aggregation complete!\n");
};
