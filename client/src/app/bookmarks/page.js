"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getBookmarks } from "@/services/api";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bookmark, ArrowRight, BookOpen, ExternalLink } from "lucide-react";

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
        <Card className="border-0 shadow-lg mb-8 bg-gradient-to-br from-primary/10 to-primary/5">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Bookmark className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold">
                    Your Bookmarks
                  </CardTitle>
                  <p className="text-muted-foreground mt-1">
                    Articles you've saved for later reading
                  </p>
                </div>
              </div>
              <Link href="/">
                <Button className="bg-primary hover:bg-primary/90">
                  Discover More
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardHeader>
        </Card>

        {/* Content */}
        {loading ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="py-20 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto"></div>
              <p className="mt-4 text-muted-foreground font-medium">
                Loading bookmarks...
              </p>
            </CardContent>
          </Card>
        ) : bookmarks.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="py-20 text-center">
              <div className="p-4 bg-muted rounded-full w-fit mx-auto mb-4">
                <BookOpen className="h-12 w-12 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold mb-2">No bookmarks yet</h2>
              <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                Start saving articles by clicking the bookmark icon on any
                article.
              </p>
              <Link href="/">
                <Button className="bg-primary hover:bg-primary/90">
                  Browse Articles
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map(
              (bookmark) =>
                bookmark.article && (
                  <Card
                    key={bookmark.id}
                    className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer"
                  >
                    <a
                      href={bookmark.article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 overflow-hidden">
                        {bookmark.article.image ? (
                          <img
                            src={bookmark.article.image}
                            alt={bookmark.article.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="h-12 w-12 text-primary/40" />
                          </div>
                        )}
                      </div>
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="secondary" className="text-xs">
                            {bookmark.article.source}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(
                              bookmark.article.publishedAt,
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                        <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                          {bookmark.article.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                          {bookmark.article.summary}
                        </p>
                        <div className="flex items-center gap-1 mt-4 text-sm text-primary font-medium">
                          Read Article
                          <ExternalLink className="h-3 w-3" />
                        </div>
                      </CardContent>
                    </a>
                  </Card>
                ),
            )}
          </div>
        )}
      </div>
    </>
  );
}
