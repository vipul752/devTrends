"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, ArrowRight, Clock } from "lucide-react";

export default function ArticleCard({ article, onBookmark, onArticleClick }) {
  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "";

  // Calculate reading time
  const readingTime = article.summary
    ? Math.ceil(article.summary.split(" ").length / 200) + 2
    : 3;

  const handleClick = () => {
    if (onArticleClick) {
      onArticleClick(article._id);
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group border-0 shadow-md">
      {/* Image */}
      <div className="h-44 bg-gradient-to-br from-purple-100 to-blue-100 overflow-hidden relative">
        {article.image ? (
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-100">
            <span className="text-5xl">📰</span>
          </div>
        )}

        {onBookmark && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onBookmark(article._id);
            }}
            className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm shadow-md hover:bg-white"
            title="Bookmark"
          >
            <Bookmark className="h-4 w-4 text-muted-foreground hover:text-purple-600" />
          </Button>
        )}
      </div>

      <CardHeader className="pb-2">
        <div className="flex items-center gap-2 mb-2">
          <Badge
            variant="secondary"
            className="bg-purple-50 text-purple-600 hover:bg-purple-100"
          >
            {article.source}
          </Badge>
          <span className="text-muted-foreground text-xs flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {readingTime} min
          </span>
          {formattedDate && (
            <span className="text-muted-foreground text-xs">
              {formattedDate}
            </span>
          )}
        </div>
        <CardTitle className="text-lg leading-snug line-clamp-2 group-hover:text-purple-600 transition-colors">
          {article.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="text-muted-foreground text-sm line-clamp-2">
          {article.summary}
        </p>

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {article.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="text-purple-500 text-xs font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-0">
        <Link href={`/article/${article._id}`} className="w-full" onClick={handleClick}>
          <Button variant="ghost" className="w-full justify-between group/btn">
            Read Article
            <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
