"use client";

import Link from "next/link";
import { useState } from "react";
import { Bookmark, BookmarkCheck, Clock } from "lucide-react";
import PlaceholderImage from "@/components/PlaceholderImage";

export default function EditorialCard({
  article,
  featured = false,
  onBookmark,
  onArticleClick,
}) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "";

  const readingTime = article.summary
    ? Math.ceil(article.summary.split(" ").length / 200) + 2
    : 3;

  const handleClick = () => {
    if (onArticleClick) {
      onArticleClick(article._id);
    }
  };

  const handleBookmarkClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAnimating(true);
    setIsBookmarked(!isBookmarked);
    setTimeout(() => setIsAnimating(false), 300);
    if (onBookmark) onBookmark(article._id);
  };

  return (
    <Link
      href={`/article/${article._id}`}
      onClick={handleClick}
      className={`relative rounded-2xl overflow-hidden group cursor-pointer block ${
        featured
          ? "h-full min-h-[400px] md:min-h-[500px]"
          : "h-[220px] md:h-[240px]"
      }`}
    >
      {/* Image */}
      {article.image ? (
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
      ) : (
        <PlaceholderImage
          title={article.title}
          source={article.source}
          tags={article.tags}
        />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

      {/* Bookmark button */}
      {onBookmark && (
        <button
          onClick={handleBookmarkClick}
          className={`absolute top-3 right-3 z-10 h-9 w-9 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/30 transition-all ${
            isAnimating ? "scale-110" : ""
          }`}
        >
          {isBookmarked ? (
            <BookmarkCheck className="h-4 w-4 text-white" />
          ) : (
            <Bookmark className="h-4 w-4 text-white" />
          )}
        </button>
      )}

      {/* Content overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 text-white">
        {/* Category badge */}
        <span className="inline-block text-xs font-medium bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full mb-3">
          {article.source}
        </span>

        {/* Title */}
        <h3
          className={`font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors ${
            featured ? "text-xl md:text-2xl mb-3" : "text-base md:text-lg mb-2"
          }`}
        >
          {article.title}
        </h3>

        {/* Summary - only for featured */}
        {featured && article.summary && (
          <p className="text-sm text-white/80 line-clamp-2 mb-3 hidden md:block">
            {article.summary}
          </p>
        )}

        {/* Meta info */}
        <div className="flex items-center gap-2 text-xs text-white/70">
          <Clock className="h-3 w-3" />
          <span>{readingTime} min read</span>
          {formattedDate && (
            <>
              <span className="text-white/40">•</span>
              <span>{formattedDate}</span>
            </>
          )}
        </div>

        {/* Tags - only for featured */}
        {featured && article.tags && article.tags.length > 0 && (
          <div className="hidden md:flex flex-wrap gap-2 mt-3">
            {article.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/80"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
