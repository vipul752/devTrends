"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getArticleById, addBookmark } from "@/services/api";
import Navbar from "@/components/Navbar";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";

export default function ArticlePage() {
  const params = useParams();
  const router = useRouter();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const contentRef = useRef(null);

  const fetchArticle = useCallback(async () => {
    try {
      const data = await getArticleById(params.id);
      setArticle(data);
    } catch (err) {
      console.error("Failed to fetch article:", err);
      setError("Failed to load article");
    }
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    if (params.id) {
      fetchArticle();
    }
  }, [params.id, fetchArticle]);

  // Highlight code blocks after content loads
  useEffect(() => {
    if (article?.content && contentRef.current) {
      contentRef.current.querySelectorAll("pre code").forEach((block) => {
        hljs.highlightElement(block);
      });
    }
  }, [article?.content]);

  // Reading progress bar
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setReadingProgress(Math.min(progress, 100));
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Load dark mode preference
  useEffect(() => {
    const savedDarkMode = localStorage.getItem("articleDarkMode") === "true";
    setDarkMode(savedDarkMode);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("articleDarkMode", newMode.toString());
  };

  const handleBookmark = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please login to bookmark articles");
      router.push("/login");
      return;
    }

    try {
      await addBookmark(userId, article._id);
      setIsBookmarked(true);
    } catch (err) {
      console.error("Failed to bookmark:", err);
      alert("Failed to bookmark article");
    }
  };

  // Calculate reading time (avg 200 words per minute)
  const calculateReadingTime = (content) => {
    if (!content) return 0;
    const text = content.replace(/<[^>]*>/g, "");
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words / 200);
  };

  const readingTime = article
    ? calculateReadingTime(article.content || article.summary)
    : 0;

  const formattedDate = article?.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  if (loading) {
    return (
      <div
        className={
          darkMode ? "bg-gray-950 min-h-screen" : "bg-gray-50 min-h-screen"
        }
      >
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500 border-t-transparent mx-auto"></div>
            <p
              className={`mt-4 font-medium ${darkMode ? "text-gray-400" : "text-gray-600"}`}
            >
              Loading article...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div
        className={
          darkMode ? "bg-gray-950 min-h-screen" : "bg-gray-50 min-h-screen"
        }
      >
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">😕</div>
            <h2
              className={`text-xl font-semibold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
            >
              {error || "Article not found"}
            </h2>
            <Link
              href="/"
              className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-purple-600 text-white rounded-full font-medium hover:bg-purple-700 transition-all"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${darkMode ? "bg-gray-950" : "bg-gray-50"}`}
    >
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-200 dark:bg-gray-800 z-50">
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <Navbar />

      {/* Floating Controls */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-40">
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className={`p-3 rounded-full shadow-lg transition-all ${
            darkMode
              ? "bg-gray-800 text-yellow-400 hover:bg-gray-700"
              : "bg-white text-gray-600 hover:bg-gray-100"
          }`}
          title={darkMode ? "Light Mode" : "Dark Mode"}
        >
          {darkMode ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
              />
            </svg>
          )}
        </button>

        {/* Bookmark */}
        <button
          onClick={handleBookmark}
          className={`p-3 rounded-full shadow-lg transition-all ${
            isBookmarked
              ? "bg-purple-600 text-white"
              : darkMode
                ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                : "bg-white text-gray-600 hover:bg-gray-100"
          }`}
          title="Bookmark"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill={isBookmarked ? "currentColor" : "none"}
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
            />
          </svg>
        </button>

        {/* Share */}
        <button
          onClick={() =>
            navigator.share?.({
              title: article.title,
              url: window.location.href,
            }) || navigator.clipboard.writeText(window.location.href)
          }
          className={`p-3 rounded-full shadow-lg transition-all ${
            darkMode
              ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
              : "bg-white text-gray-600 hover:bg-gray-100"
          }`}
          title="Share"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link
          href="/"
          className={`inline-flex items-center gap-2 mb-8 transition-colors ${
            darkMode
              ? "text-gray-400 hover:text-white"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to articles
        </Link>

        {/* Article Container */}
        <article
          className={`rounded-3xl shadow-2xl overflow-hidden transition-colors duration-300 ${
            darkMode ? "bg-gray-900" : "bg-white"
          }`}
        >
          {/* Hero Image */}
          {article.image && (
            <div className="h-64 md:h-96 overflow-hidden relative">
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
          )}

          {/* Article Content */}
          <div className="p-8 md:p-12">
            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="bg-purple-600 text-white text-sm font-medium px-4 py-1.5 rounded-full">
                {article.source}
              </span>
              <span
                className={`flex items-center gap-1.5 text-sm ${darkMode ? "text-gray-400" : "text-gray-500"}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {readingTime} min read
              </span>
              {formattedDate && (
                <span
                  className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-500"}`}
                >
                  {formattedDate}
                </span>
              )}
            </div>

            {/* Author */}
            {article.author && (
              <div
                className={`flex items-center gap-3 mb-6 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                  {article.author.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">{article.author}</p>
                  <p
                    className={`text-sm ${darkMode ? "text-gray-500" : "text-gray-400"}`}
                  >
                    Author
                  </p>
                </div>
              </div>
            )}

            {/* Title */}
            <h1
              className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight ${
                darkMode ? "text-white" : "text-gray-900"
              }`}
            >
              {article.title}
            </h1>

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {article.tags.map((tag, index) => (
                  <span
                    key={index}
                    className={`text-sm font-medium px-3 py-1 rounded-full ${
                      darkMode
                        ? "bg-gray-800 text-purple-400"
                        : "bg-purple-50 text-purple-600"
                    }`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Divider */}
            <div
              className={`border-b mb-10 ${darkMode ? "border-gray-800" : "border-gray-100"}`}
            />

            {/* Article Content */}
            {article.content ? (
              <div
                ref={contentRef}
                className={`article-content prose prose-lg max-w-none ${
                  darkMode
                    ? "prose-invert prose-headings:text-white prose-p:text-gray-300 prose-a:text-purple-400 prose-strong:text-white prose-code:text-purple-400 prose-pre:bg-gray-800"
                    : "prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-purple-600 prose-code:text-purple-600 prose-pre:bg-gray-900"
                } prose-a:no-underline hover:prose-a:underline prose-img:rounded-xl prose-code:font-mono prose-pre:rounded-xl prose-pre:shadow-lg prose-blockquote:border-purple-500 prose-blockquote:bg-purple-50/50 dark:prose-blockquote:bg-purple-900/20 prose-blockquote:rounded-r-lg`}
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            ) : (
              <div
                className={`text-center py-16 rounded-2xl ${darkMode ? "bg-gray-800" : "bg-gray-50"}`}
              >
                <div className="text-5xl mb-4">📖</div>
                <p
                  className={`mb-6 ${darkMode ? "text-gray-400" : "text-gray-500"}`}
                >
                  Full content not available for this article.
                </p>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-full text-white font-medium transition-all"
                >
                  Read on {article.source}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </a>
              </div>
            )}

            {/* Footer */}
            <div
              className={`mt-12 pt-8 border-t ${darkMode ? "border-gray-800" : "border-gray-100"}`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div
                  className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-500"}`}
                >
                  Originally published on{" "}
                  <span
                    className={`font-medium ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                  >
                    {article.source}
                  </span>
                </div>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 dark:bg-white dark:text-gray-900 text-white rounded-full font-medium text-sm hover:opacity-90 transition-all"
                >
                  View Original
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </article>

        {/* Bottom Padding */}
        <div className="h-20" />
      </div>

      {/* Custom Styles for Code Blocks */}
      <style jsx global>{`
        .article-content pre {
          position: relative;
          overflow-x: auto;
        }
        .article-content pre code {
          font-size: 0.875rem;
          line-height: 1.7;
        }
        .article-content code:not(pre code) {
          padding: 0.2em 0.4em;
          border-radius: 0.375rem;
          font-size: 0.875em;
          background: ${darkMode
            ? "rgba(139, 92, 246, 0.2)"
            : "rgba(139, 92, 246, 0.1)"};
        }
        .article-content img {
          margin: 2rem auto;
        }
        .article-content h1,
        .article-content h2,
        .article-content h3 {
          scroll-margin-top: 6rem;
        }
        .article-content blockquote {
          padding: 1rem 1.5rem;
        }
        .hljs {
          background: transparent !important;
          padding: 0 !important;
        }
      `}</style>
    </div>
  );
}
