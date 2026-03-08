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
import EditorialCard from "@/components/EditorialCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useToasts } from "@/components/ui/toast";
import { MorphingSquare } from "@/components/ui/morphing-square";
import {
  TrendingUp,
  Flame,
  Github,
  ArrowRight,
  Sparkles,
  Clock,
  Cpu,
  Code2,
  Zap,
  Rocket,
  Search,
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
    .slice(0, 12);

  // Category-specific articles
  const aiArticles = articles
    .filter((a) =>
      a.tags?.some(
        (t) =>
          t.toLowerCase().includes("ai") || t.toLowerCase().includes("machine"),
      ),
    )
    .slice(0, 4);

  const reactArticles = articles
    .filter((a) =>
      a.tags?.some(
        (t) =>
          t.toLowerCase().includes("react") ||
          t.toLowerCase().includes("frontend"),
      ),
    )
    .slice(0, 4);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onSearch={handleSearch}
          articles={articles}
        />
        <div className="min-h-[60vh] flex items-center justify-center">
          <MorphingSquare message="Loading trending articles..." />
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
        articles={articles}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Chips + Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          {/* Category Chips */}
          <div className="flex flex-wrap gap-2">
            {Object.keys(TAG_TO_SOURCE).map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  selectedCategory === category
                    ? "bg-foreground text-background shadow-lg"
                    : "bg-secondary hover:bg-secondary/80 text-foreground"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          
        </div>

        {/* Editorial Grid Layout */}
        <section className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Left Column - Small Card */}
            {feedArticles[0] && (
              <div className="col-span-1">
                <EditorialCard
                  article={feedArticles[0]}
                  onBookmark={handleBookmark}
                  onArticleClick={handleArticleClick}
                />
              </div>
            )}

            {/* Center Column - Featured Big Card (row-span-2) */}
            {featuredArticle && (
              <div className="col-span-1 row-span-2">
                <EditorialCard
                  article={featuredArticle}
                  featured={true}
                  onBookmark={handleBookmark}
                  onArticleClick={handleArticleClick}
                />
              </div>
            )}

            {/* Right Column - Small Card */}
            {feedArticles[1] && (
              <div className="col-span-1">
                <EditorialCard
                  article={feedArticles[1]}
                  onBookmark={handleBookmark}
                  onArticleClick={handleArticleClick}
                />
              </div>
            )}

            {/* Bottom Left - Small Card */}
            {feedArticles[2] && (
              <div className="col-span-1">
                <EditorialCard
                  article={feedArticles[2]}
                  onBookmark={handleBookmark}
                  onArticleClick={handleArticleClick}
                />
              </div>
            )}

            {/* Bottom Right - Small Card */}
            {feedArticles[3] && (
              <div className="col-span-1">
                <EditorialCard
                  article={feedArticles[3]}
                  onBookmark={handleBookmark}
                  onArticleClick={handleArticleClick}
                />
              </div>
            )}
          </div>
        </section>

        {/* More Articles Section */}
        {feedArticles.length > 4 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 tracking-tight">
                <div className="p-2 rounded-lg bg-secondary">
                  <Flame className="h-5 w-5 text-foreground" />
                </div>
                More Articles
              </h2>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-primary"
              >
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {feedArticles.slice(4, 12).map((article) => (
                <EditorialCard
                  key={article._id}
                  article={article}
                  onBookmark={handleBookmark}
                  onArticleClick={handleArticleClick}
                />
              ))}
            </div>
          </section>
        )}

        {/* Category Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-12">
            {/* AI Section */}
            {selectedCategory === "All" && aiArticles.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold flex items-center gap-3 tracking-tight">
                    <div className="p-2 rounded-lg bg-secondary">
                      <Cpu className="h-5 w-5 text-foreground" />
                    </div>
                    🤖 AI & Machine Learning
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-primary"
                    onClick={() => setSelectedCategory("AI")}
                  >
                    View All <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {aiArticles.map((article) => (
                    <EditorialCard
                      key={article._id}
                      article={article}
                      onBookmark={handleBookmark}
                      onArticleClick={handleArticleClick}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* React Section */}
            {selectedCategory === "All" && reactArticles.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold flex items-center gap-3 tracking-tight">
                    <div className="p-2 rounded-lg bg-secondary">
                      <Code2 className="h-5 w-5 text-foreground" />
                    </div>
                    ⚛️ React & Frontend
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-primary"
                    onClick={() => setSelectedCategory("React")}
                  >
                    View All <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {reactArticles.map((article) => (
                    <EditorialCard
                      key={article._id}
                      article={article}
                      onBookmark={handleBookmark}
                      onArticleClick={handleArticleClick}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Trending */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
              <CardHeader className="pb-4 bg-gradient-to-r from-primary/5 to-transparent">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <TrendingUp className="h-4 w-4 text-primary" />
                  </div>
                  Trending Now
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {trendingArticles.map((article, index) => (
                  <Link
                    key={article._id}
                    href={`/article/${article._id}`}
                    onClick={() => handleArticleClick(article._id)}
                  >
                    <div className="flex gap-4 py-3 px-2 -mx-2 hover:bg-primary/5 rounded-xl transition-all group cursor-pointer">
                      <span className="text-3xl font-bold number-gradient min-w-[2.5rem]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors leading-snug">
                          {article.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-2">
                          <span>{article.source}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {Math.ceil(
                              (article.summary?.split(" ").length || 200) / 200,
                            ) + 2}{" "}
                            min
                          </span>
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Hot Topics */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
              <CardHeader className="pb-4 bg-secondary/50">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 rounded-lg bg-secondary">
                    <Sparkles className="h-4 w-4 text-foreground" />
                  </div>
                  Hot Topics Today
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {trendingTopics.length > 0
                    ? trendingTopics.map((topic) => (
                        <button
                          key={topic.topic}
                          className="px-4 py-2 rounded-full text-sm font-medium bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-primary/25"
                          onClick={() =>
                            setSelectedCategory(
                              topic.topic.charAt(0).toUpperCase() +
                                topic.topic.slice(1),
                            )
                          }
                        >
                          #{topic.topic}
                          <span className="ml-1.5 text-xs opacity-70">
                            ({topic.count})
                          </span>
                        </button>
                      ))
                    : [
                        "javascript",
                        "react",
                        "ai",
                        "python",
                        "node",
                        "devops",
                        "typescript",
                        "cloud",
                      ].map((tag) => (
                        <button
                          key={tag}
                          className="px-4 py-2 rounded-full text-sm font-medium bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-primary/25"
                          onClick={() =>
                            setSelectedCategory(
                              tag.charAt(0).toUpperCase() + tag.slice(1),
                            )
                          }
                        >
                          #{tag}
                        </button>
                      ))}
                </div>
              </CardContent>
            </Card>

            {/* GitHub Trending */}
            <Card className="border-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white overflow-hidden relative">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtNi42MjcgMC0xMiA1LjM3My0xMiAxMnM1LjM3MyAxMiAxMiAxMiAxMi01LjM3MyAxMi0xMi01LjM3My0xMi0xMi0xMiIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utb3BhY2l0eT0iLjA1IiBzdHJva2Utd2lkdGg9IjIiLz48L2c+PC9zdmc+')] opacity-30" />
              <CardHeader className="pb-2 relative">
                <CardTitle className="flex items-center gap-3 text-lg text-white">
                  <div className="p-2 rounded-lg bg-white/10">
                    <Github className="h-4 w-4" />
                  </div>
                  GitHub Trending
                </CardTitle>
              </CardHeader>
              <CardContent className="relative">
                <p className="text-gray-400 text-sm mb-4">
                  Discover trending repositories and open source projects
                </p>
                <a
                  href="https://github.com/trending"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white backdrop-blur-sm">
                    Explore GitHub
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </a>
              </CardContent>
            </Card>

            {/* Newsletter CTA */}
            <Card className="border-border/50 bg-gradient-to-br from-primary/10 via-card to-card overflow-hidden">
              <CardContent className="pt-6">
                <div className="text-center space-y-3">
                  <div className="p-3 rounded-full bg-primary/10 w-fit mx-auto">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg">Stay Updated</h3>
                  <p className="text-sm text-muted-foreground">
                    Get the best dev articles delivered to your inbox weekly.
                  </p>
                  <Button className="w-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25">
                    Subscribe Free
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
