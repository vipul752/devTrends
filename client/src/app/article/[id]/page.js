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
      <div className="bg-background min-h-screen">
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="mt-4 font-medium text-muted-foreground">
              Loading article...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="bg-background min-h-screen">
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">😕</div>
            <h2 className="text-xl font-semibold mb-2 text-foreground">
              {error || "Article not found"}
            </h2>
            <Link
              href="/"
              className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-all"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className=" bg-background">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-muted z-50">
        <div
          className="h-full bg-foreground transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <Navbar />

      {/* Floating Controls */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-40">
        {/* Bookmark */}
        <button
          onClick={handleBookmark}
          className={`p-3 rounded-full shadow-lg transition-all ${
            isBookmarked
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:text-foreground border border-border"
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
          className="p-3 rounded-full shadow-lg transition-all bg-card text-muted-foreground hover:text-foreground border border-border"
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

      <div className="max-w-[950px] mx-auto px-6 py-8">
        {/* Back Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 mb-8 text-muted-foreground hover:text-foreground transition-colors"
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
        <article className="bg-card rounded-2xl shadow-xl overflow-hidden ">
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
              <span className="bg-primary text-primary-foreground text-sm font-medium px-4 py-1.5 rounded-full">
                {article.source}
              </span>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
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
                <span className="text-sm text-muted-foreground">
                  {formattedDate}
                </span>
              )}
            </div>

            {/* Author */}
            {article.author && (
              <div className="flex items-center gap-3 mb-6 text-foreground">
                <div className="w-10 h-10 rounded-full bg-foreground flex items-center justify-center text-background font-bold">
                  {article.author.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">{article.author}</p>
                  <p className="text-sm text-muted-foreground">Author</p>
                </div>
              </div>
            )}

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight mb-6 text-foreground">
              {article.title}
            </h1>

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="flex flex-wrap gap-3 mb-8">
                {article.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="text-sm font-medium text-primary"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Divider */}
            <div className="border-b border-border mb-10" />

            {/* Article Content */}
            {article.content ? (
              <div
                ref={contentRef}
                className="article-content prose prose-invert prose-lg max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary prose-strong:text-foreground prose-code:text-primary prose-pre:bg-muted prose-a:no-underline hover:prose-a:underline prose-img:rounded-xl prose-code:font-mono prose-pre:rounded-xl prose-pre:shadow-lg prose-blockquote:border-primary prose-blockquote:bg-primary/10 prose-blockquote:rounded-r-lg"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            ) : (
              <div className="text-center py-16 rounded-2xl bg-muted">
                <div className="text-5xl mb-4">📖</div>
                <p className="mb-6 text-muted-foreground">
                  Full content not available for this article.
                </p>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 rounded-full text-primary-foreground font-medium transition-all"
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
            <div className="mt-12 pt-8 border-t border-border">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  Originally published on{" "}
                  <span className="font-medium text-foreground">
                    {article.source}
                  </span>
                </div>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-foreground text-background rounded-full font-medium text-sm hover:opacity-90 transition-all"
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
          background: rgba(139, 92, 246, 0.2);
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
