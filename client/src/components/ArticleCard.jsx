"use client";

import Link from "next/link";

export default function ArticleCard({ article, onBookmark }) {
  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
      {article.image && (
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-48 object-cover"
        />
      )}

      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="bg-blue-600 text-xs px-2 py-1 rounded-full">
            {article.source}
          </span>
          {formattedDate && (
            <span className="text-gray-400 text-xs">{formattedDate}</span>
          )}
        </div>

        <h2 className="text-xl font-semibold text-white mb-2 line-clamp-2">
          {article.title}
        </h2>

        <p className="text-gray-400 text-sm mb-4 line-clamp-3">
          {article.summary}
        </p>

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {article.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex justify-between items-center">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 text-sm font-medium"
          >
            Read Article →
          </a>

          {onBookmark && (
            <button
              onClick={() => onBookmark(article._id)}
              className="text-gray-400 hover:text-yellow-400 transition"
              title="Bookmark"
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
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
