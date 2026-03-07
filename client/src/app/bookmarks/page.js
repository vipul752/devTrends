"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBookmarks } from "@/services/api";
import ArticleCard from "@/components/ArticleCard";

export default function BookmarksPage() {
  const fetchBookmarks = async (userId) => {
    try {
      const data = await getBookmarks(userId);
      setBookmarks(data);
    } catch (err) {
      console.error("Failed to fetch bookmarks:", err);
    }
    setLoading(false);
  };

  const router = useRouter();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      router.push("/login");
      return;
    }

    fetchBookmarks(userId);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-4">📚 Your Bookmarks</h1>
        <p className="text-gray-400">Articles you've saved for later</p>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading bookmarks...</p>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg">No bookmarks yet</p>
          <p className="text-gray-500 mt-2">
            Start bookmarking articles from the home page!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookmarks.map(
            (bookmark) =>
              bookmark.article && (
                <ArticleCard key={bookmark.id} article={bookmark.article} />
              ),
          )}
        </div>
      )}
    </div>
  );
}
