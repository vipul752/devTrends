"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * Truncates text to a specified number of words
 * @param {string} text - The text to truncate
 * @param {number} wordLimit - Maximum number of words
 * @returns {string} Truncated text with ellipsis if needed
 */
const truncateWords = (text, wordLimit = 5) => {
  if (!text) return "";
  const words = text.split(" ");
  if (words.length <= wordLimit) return text;
  return words.slice(0, wordLimit).join(" ") + "...";
};

/**
 * Removes "dev trends" variations from text
 * @param {string} text - The text to clean
 * @returns {string} Text without dev trends
 */


/**
 * ArticleCard Component
 * @param {Object} props
 * @param {string} props.category - The category of the article (e.g., 'FOOD', 'ARCHITECTURE')
 * @param {string} props.title - The main title of the article
 * @param {number} props.price - The price to read the article
 * @param {string} props.imageUrl - The URL for the background image
 * @param {string} props.gradient - The gradient classes for the overlay
 * @param {string} [props.className] - Additional CSS classes
 */
export const ArticleCard = React.forwardRef(
  (
    { category, title, price, imageUrl, gradient, className, ...props },
    ref,
  ) => {
    const hasImage = imageUrl && imageUrl.trim() !== "";
    const cleanTitle = removeDevTrends(title);
    const displayTitle = hasImage ? cleanTitle : truncateWords(cleanTitle, 5);

    // Default gradient when no image
    const defaultGradient = "from-neutral-800/90 to-neutral-900/90";

    return (
      <div
        ref={ref}
        className={cn(
          "group relative flex h-80 cursor-pointer flex-col justify-between overflow-hidden rounded-xl bg-cover bg-center p-6 text-white shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1 hover:scale-105 hover:shadow-2xl",
          !hasImage && "bg-neutral-900",
          className,
        )}
        style={hasImage ? { backgroundImage: `url(${imageUrl})` } : {}}
        {...props}
      >
        {/* Gradient Overlay */}
        <div
          className={cn(
            "absolute inset-0 bg-linear-to-t opacity-70 transition-opacity duration-300 group-hover:opacity-80",
            hasImage ? gradient : defaultGradient,
          )}
        />

        {/* Content Container */}
        <div className="relative z-10 flex h-full flex-col justify-between">
          {/* Top Section: Category */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest opacity-80">
              {removeDevTrends(category)}
            </p>
            <h2 className="text-2xl font-bold line-clamp-3">{displayTitle}</h2>
          </div>

          {/* Bottom Section: Read Button */}
          <div className="self-start">
            <span
              className={cn(
                "rounded-md bg-white/20 px-4 py-2 text-sm font-semibold backdrop-blur-sm transition-all duration-300 group-hover:bg-white/30",
              )}
            >
              Read for ${price.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    );
  },
);

ArticleCard.displayName = "ArticleCard";
