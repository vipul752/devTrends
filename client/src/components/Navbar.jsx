"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const CATEGORIES = ["All", "News", "Guides", "Trending", "GitHub"];

export default function Navbar({
  selectedCategory,
  onCategoryChange,
  onSearch,
}) {
  const [token, setToken] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    setToken(null);
    window.location.href = "/";
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(searchQuery);
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md px-8 py-4 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo & Categories */}
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-bold text-gray-900">
            Dev<span className="text-purple-600">Trends</span>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => onCategoryChange && onCategoryChange(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  selectedCategory === cat
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-200"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Auth */}
        <div className="flex items-center gap-4">
          <form onSubmit={handleSearchSubmit} className="hidden sm:block">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="bg-gray-100 rounded-full px-5 py-2.5 w-64 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all"
            />
          </form>

          {token ? (
            <div className="flex items-center gap-3">
              <Link
                href="/bookmarks"
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-all"
                title="Bookmarks"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-gray-700"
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
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-gray-900 text-white text-sm rounded-full hover:bg-gray-800 transition-all"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 bg-purple-600 text-white text-sm rounded-full hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
