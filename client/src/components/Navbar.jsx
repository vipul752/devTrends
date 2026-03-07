"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Bookmark, LogOut, Search, Menu } from "lucide-react";

const CATEGORIES = [
  { name: "All", icon: "🔥" },
  { name: "AI", icon: "🤖" },
  { name: "React", icon: "⚛️" },
  { name: "Node", icon: "🟢" },
  { name: "DevOps", icon: "🔧" },
  { name: "Python", icon: "🐍" },
  { name: "Frontend", icon: "🎨" },
  { name: "Backend", icon: "⚙️" },
];

export default function Navbar({
  selectedCategory,
  onCategoryChange,
  onSearch,
}) {
  const [token, setToken] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    <nav className="bg-background/80 backdrop-blur-md border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Nav */}
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <Link href="/" className="text-2xl font-bold">
              Dev<span className="text-purple-600">Trends</span>
            </Link>
          </div>

          {/* Search */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-md mx-8"
          >
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="pl-10 rounded-full bg-muted/50"
              />
            </div>
          </form>

          {/* Auth */}
          <div className="flex items-center gap-3">
            {token ? (
              <>
                <Link href="/bookmarks">
                  <Button variant="ghost" size="icon">
                    <Bookmark className="h-5 w-5" />
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    Register
                  </Button>
                </Link>
              </>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Categories */}
        <div className="hidden md:flex items-center gap-1 pb-3 overflow-x-auto hide-scrollbar">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat.name}
              variant={selectedCategory === cat.name ? "default" : "ghost"}
              size="sm"
              onClick={() => onCategoryChange && onCategoryChange(cat.name)}
              className={
                selectedCategory === cat.name
                  ? "bg-purple-600 hover:bg-purple-700"
                  : ""
              }
            >
              <span className="mr-1.5">{cat.icon}</span>
              {cat.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="pl-10"
              />
            </div>
          </form>
          <Separator />
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Button
                key={cat.name}
                variant={selectedCategory === cat.name ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  onCategoryChange && onCategoryChange(cat.name);
                  setMobileMenuOpen(false);
                }}
                className={selectedCategory === cat.name ? "bg-purple-600" : ""}
              >
                <span className="mr-1">{cat.icon}</span>
                {cat.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
