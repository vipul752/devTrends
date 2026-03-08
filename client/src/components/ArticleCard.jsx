"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, ArrowRight, Clock, BookmarkCheck } from "lucide-react";
import PlaceholderImage from "@/components/PlaceholderImage";

export default function ArticleCard({ article, onBookmark, onArticleClick }) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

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

  const handleBookmarkClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAnimating(true);
    setIsBookmarked(!isBookmarked);
    setTimeout(() => setIsAnimating(false), 300);
    if (onBookmark) onBookmark(article._id);
  };

  return (
    <Card className="overflow-hidden border border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/10 hover:scale-[1.02] transition-all duration-300 ease-out group">
      {/* Image */}
      <div className="h-48 overflow-hidden relative">
        {article.image ? (
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
          />
        ) : (
          <PlaceholderImage
            title={article.title}
            source={article.source}
            tags={article.tags}
          />
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-60" />

        {onBookmark && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBookmarkClick}
            className={`absolute top-3 right-3 h-9 w-9 bg-background/80 backdrop-blur-md border border-border/50 hover:bg-primary hover:text-primary-foreground hover:border-primary shadow-lg ${isAnimating ? "animate-pop" : ""}`}
            title="Bookmark"
          >
            {isBookmarked ? (
              <BookmarkCheck className="h-4 w-4 text-primary" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>

      <CardHeader className="pb-2 pt-4">
        <div className="flex items-center gap-2 mb-3">
          <Badge className="bg-primary/10 text-primary border-0 hover:bg-primary/20 font-medium">
            {article.source}
          </Badge>
          <span className="text-muted-foreground text-xs flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {readingTime} min read
          </span>
          {formattedDate && (
            <>
              <span className="text-muted-foreground/50">•</span>
              <span className="text-muted-foreground text-xs">
                {formattedDate}
              </span>
            </>
          )}
        </div>
        <CardTitle className="text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors font-semibold tracking-tight">
          {article.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="pb-4">
        <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
          {article.summary}
        </p>

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {article.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-0 pb-4">
        <Link
          href={`/article/${article._id}`}
          className="w-full"
          onClick={handleClick}
        >
          <Button
            variant="ghost"
            className="w-full justify-between group/btn hover:bg-primary/10 hover:text-primary font-medium"
          >
            Read Article
            <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
