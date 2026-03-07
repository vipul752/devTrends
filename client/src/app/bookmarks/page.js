"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getBookmarks } from "@/services/api";
import Navbar from "@/components/Navbar";

export default function BookmarksPage() {
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async (userId) => {
    try {
      const data = await getBookmarks(userId);
      setBookmarks(data);
    } catch (err) {
      console.error("Failed to fetch bookmarks:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      router.push("/login");
      return;
    }

    fetchBookmarks(userId);
  }, []);

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <span className="text-4xl">📚</span>
                Your Bookmarks
              </h1>
              <p className="text-gray-500 mt-2">
                Articles you've saved for later reading
              </p>
            </div>
            <Link
              href="/"
              className="px-6 py-3 bg-purple-600 text-white rounded-full font-medium hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
            >
              Discover More
            </Link>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-3xl p-20 shadow-lg text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-500 font-medium">
              Loading bookmarks...
            </p>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 shadow-lg text-center">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No bookmarks yet
            </h2>
            <p className="text-gray-500 mb-6">
              Start saving articles by clicking the bookmark icon on any
              article.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-800 transition-all"
            >
              Browse Articles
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
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map(
              (bookmark) =>
                bookmark.article && (
                  <a
                    key={bookmark.id}
                    href={bookmark.article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group"
                  >
                    <div className="h-40 bg-gradient-to-br from-purple-100 to-blue-100 overflow-hidden">
                      {bookmark.article.image ? (
                        <img
                          src={bookmark.article.image}
                          alt={bookmark.article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-4xl">📰</span>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                          {bookmark.article.source}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(
                            bookmark.article.publishedAt,
                          ).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-purple-600 transition-colors">
                        {bookmark.article.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                        {bookmark.article.summary}
                      </p>
                    </div>
                  </a>
                ),
            )}
          </div>
        )}
      </div>
    </>
  );
}
