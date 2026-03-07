"use client";

import { useEffect, useState } from "react";
import {
  getArticles,
  addBookmark,
  getFeed,
  trackArticleClick,
} from "@/services/api";
import Navbar from "@/components/Navbar";
import ArticleCard from "@/components/ArticleCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  TrendingUp,
  Flame,
  Github,
  ArrowRight,
  Sparkles,
  Clock,
} from "lucide-react";
import Link from "next/link";

const TAG_TO_SOURCE = {
  All: "",
  AI: "ai",
  React: "react",
  Node: "node",
  DevOps: "devops",
  Python: "python",
  Frontend: "frontend",
  Backend: "backend",
};

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [heroArticle, setHeroArticle] = useState(null);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchFeed();
  }, []);

  useEffect(() => {
    if (selectedCategory !== "All") {
      filterByCategory();
    }
  }, [selectedCategory]);

  const fetchFeed = async () => {
    setLoading(true);
    try {
      const feedData = await getFeed();
      setHeroArticle(feedData.hero);
      setArticles(feedData.trending || []);
      setTrendingTopics(feedData.topics || []);
    } catch (err) {
      console.error("Failed to fetch feed:", err);
      // Fallback to regular articles
      const data = await getArticles("", 100);
      setArticles(data);
    }
    setLoading(false);
  };

  const filterByCategory = async () => {
    setLoading(true);
    try {
      const data = await getArticles("", 100);
      setArticles(data);
    } catch (err) {
      console.error("Failed to fetch articles:", err);
    }
    setLoading(false);
  };

  const handleArticleClick = async (articleId) => {
    try {
      await trackArticleClick(articleId);
    } catch (err) {
      console.error("Failed to track click:", err);
    }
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
    if (query) {
      const filtered = articles.filter(
        (a) =>
          a.title.toLowerCase().includes(query.toLowerCase()) ||
          a.summary?.toLowerCase().includes(query.toLowerCase()),
      );
      setArticles(filtered);
    } else {
      fetchFeed();
    }
  };

  // Filter articles by selected category (tag)
  const categoryTag = TAG_TO_SOURCE[selectedCategory];
  const filteredArticles = categoryTag
    ? articles.filter((a) =>
        a.tags?.some((t) =>
          t.toLowerCase().includes(categoryTag.toLowerCase()),
        ),
      )
    : articles;

  // Use hero from feed or first article with image
  const featuredArticle =
    heroArticle || filteredArticles.find((a) => a.image) || filteredArticles[0];

  // Top trending for sidebar (first 5 with highest scores)
  const trendingArticles = articles.slice(0, 5);

  // Main feed (excluding featured)
  const feedArticles = filteredArticles
    .filter((a) => a._id !== featuredArticle?._id)
    .slice(0, 20);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onSearch={handleSearch}
        />
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading articles...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onSearch={handleSearch}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-8 space-y-6">
            {/* Featured Article */}
            {featuredArticle && (
              <Link href={`/article/${featuredArticle._id}`}>
                <Card className="overflow-hidden hover:shadow-xl transition-all group cursor-pointer border-0 shadow-lg">
                  <div className="relative h-64 md:h-80">
                    {featuredArticle.image ? (
                      <img
                        src={featuredArticle.image}
                        alt={featuredArticle.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                        <span className="text-6xl">📰</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <Badge className="mb-3 bg-purple-600">
                        {featuredArticle.source}
                      </Badge>
                      <h2 className="text-2xl md:text-3xl font-bold mb-2 group-hover:text-purple-300 transition-colors">
                        {featuredArticle.title}
                      </h2>
                      <p className="text-white/80 line-clamp-2 text-sm md:text-base">
                        {featuredArticle.summary}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            )}

            {/* Article Feed */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                {selectedCategory === "All"
                  ? "Trending Articles"
                  : selectedCategory}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {feedArticles.map((article) => (
                  <ArticleCard
                    key={article._id}
                    article={article}
                    onBookmark={handleBookmark}
                    onArticleClick={handleArticleClick}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Trending */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  Trending Now
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {trendingArticles.map((article, index) => (
                  <Link key={article._id} href={`/article/${article._id}`}>
                    <div className="flex gap-3 py-3 hover:bg-muted/50 rounded-lg px-2 -mx-2 transition-colors group">
                      <span className="text-2xl font-bold text-muted-foreground/30 group-hover:text-purple-600 transition-colors">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h4 className="font-medium text-sm line-clamp-2 group-hover:text-purple-600 transition-colors">
                          {article.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {article.source}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Trending Topics */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Sparkles className="h-5 w-5 text-yellow-500" />
                  Hot Topics Today
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {trendingTopics.length > 0
                    ? trendingTopics.map((topic) => (
                        <Badge
                          key={topic.topic}
                          variant="secondary"
                          className="cursor-pointer hover:bg-purple-100 hover:text-purple-700 transition-colors"
                          onClick={() =>
                            setSelectedCategory(
                              topic.topic.charAt(0).toUpperCase() +
                                topic.topic.slice(1),
                            )
                          }
                        >
                          #{topic.topic}
                          <span className="ml-1 text-xs text-muted-foreground">
                            ({topic.count})
                          </span>
                        </Badge>
                      ))
                    : [
                        "javascript",
                        "react",
                        "node",
                        "python",
                        "ai",
                        "devops",
                        "frontend",
                        "backend",
                        "typescript",
                        "cloud",
                      ].map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="cursor-pointer hover:bg-purple-100 hover:text-purple-700 transition-colors"
                          onClick={() =>
                            setSelectedCategory(
                              tag.charAt(0).toUpperCase() + tag.slice(1),
                            )
                          }
                        >
                          #{tag}
                        </Badge>
                      ))}
                </div>
              </CardContent>
            </Card>

            {/* GitHub */}
            <Card className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border-0">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg text-white">
                  <Github className="h-5 w-5" />
                  GitHub Trending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400 text-sm mb-4">
                  Discover trending repositories and projects
                </p>
                <a
                  href="https://github.com/trending"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm" className="w-full">
                    View on GitHub
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </a>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
