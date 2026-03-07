"use client";

import { useEffect, useState } from "react";
import { getArticles, addBookmark } from "@/services/api";
import Navbar from "@/components/Navbar";
import HeroArticle from "@/components/HeroArticle";
import RecommendedSidebar from "@/components/RecommendedSidebar";
import ArticleSlider from "@/components/ArticleSlider";

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      // Map categories to sources
      let source = "";
      if (selectedCategory === "News") source = "HackerNews";
      else if (selectedCategory === "Guides") source = "FreeCodeCamp";
      else if (selectedCategory === "Trending") source = "Reddit";
      else if (selectedCategory === "GitHub") source = "Dev.to";

      const data = await getArticles(source, 100);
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

  const handleSearch = (query) => {
    setSearchQuery(query);
    // Filter articles by search query
    if (query) {
      const filtered = articles.filter(
        (a) =>
          a.title.toLowerCase().includes(query.toLowerCase()) ||
          a.summary?.toLowerCase().includes(query.toLowerCase()),
      );
      setArticles(filtered);
    } else {
      fetchArticles();
    }
  };

  // Get hero article (most recent with image)
  const heroArticle = articles.find((a) => a.image) || articles[0];

  // Get recommended articles (different from hero)
  const recommendedArticles = articles
    .filter((a) => a._id !== heroArticle?._id)
    .slice(0, 5);

  // Get trending articles (from HackerNews or Reddit)
  const trendingArticles = articles
    .filter(
      (a) => a.source?.includes("HackerNews") || a.source?.includes("Reddit"),
    )
    .slice(0, 4);

  // Get slider articles
  const sliderArticles = articles
    .filter((a) => a._id !== heroArticle?._id)
    .slice(5, 15);

  // Get articles by source for additional sliders
  const devToArticles = articles
    .filter((a) => a.source === "Dev.to")
    .slice(0, 10);
  const mediumArticles = articles
    .filter((a) => a.source === "Medium")
    .slice(0, 10);

  if (loading) {
    return (
      <>
        <Navbar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onSearch={handleSearch}
        />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-600 font-medium">
              Loading articles...
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onSearch={handleSearch}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column - Hero + Sliders */}
          <div className="lg:col-span-8 space-y-8">
            {/* Hero Article */}
            {heroArticle && <HeroArticle article={heroArticle} />}

            {/* Article Slider */}
            <ArticleSlider articles={sliderArticles} title="Latest Articles" />

            {/* Dev.to Articles */}
            {devToArticles.length > 0 && (
              <ArticleSlider articles={devToArticles} title="From Dev.to" />
            )}

            {/* Medium Articles */}
            {mediumArticles.length > 0 && (
              <ArticleSlider articles={mediumArticles} title="From Medium" />
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-4">
            <RecommendedSidebar
              articles={recommendedArticles}
              trendingArticles={trendingArticles}
              onBookmark={handleBookmark}
            />
          </div>
        </div>
      </div>
    </>
  );
}
