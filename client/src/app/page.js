"use client";

import { useEffect, useState } from "react";
import { getArticles, addBookmark } from "@/services/api";
import ArticleCard from "@/components/ArticleCard";

const SOURCES = [
  "All",
  "Dev.to",
  "Medium",
  "HackerNews",
  "Reddit",
  "Hashnode",
  "FreeCodeCamp",
];

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSource, setSelectedSource] = useState("All");

  useEffect(() => {
    fetchArticles();
  }, [selectedSource]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const source = selectedSource === "All" ? "" : selectedSource;
      const data = await getArticles(source, 50);
      setArticles(data);
    } catch (err) {
      console.error("Failed to fetch articles:", err);
    }
    setLoading(false);
  };

  const handleBookmark = async (articleId) => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please login to bookmark articles");
      return;
    }

    try {
      await addBookmark(userId, articleId);
      alert("Article bookmarked!");
    } catch (err) {
      console.error("Failed to bookmark:", err);
      alert("Failed to bookmark article");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-4">
          🔥 Trending Developer Articles
        </h1>
        <p className="text-gray-400">
          Stay updated with the latest from Dev.to, Medium, HackerNews, Reddit &
          more
        </p>
      </div>

      {/* Source Filter */}
      <div className="flex flex-wrap justify-center gap-3 mb-8">
        {SOURCES.map((source) => (
          <button
            key={source}
            onClick={() => setSelectedSource(source)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              selectedSource === source
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            {source}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading articles...</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400">No articles found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard
              key={article._id}
              article={article}
              onBookmark={handleBookmark}
            />
          ))}
        </div>
      )}
    </div>
  );
}
