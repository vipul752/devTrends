"use client";

import { ArticleCard } from "@/components/ui/article-cards";

const articles = [
  {
    category: "FOOD",
    title: "Wake Up and Smell the Coffee",
    price: 0.99,
    imageUrl:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80",
    gradient: "from-emerald-400/70 to-teal-600/70",
  },
  {
    category: "ARCHITECTURE",
    title: "The Brand New NASA Office Building Design Concept",
    price: 0.19,
    imageUrl: "", // No image - will truncate title
    gradient: "from-slate-800/70 to-slate-900/70",
  },
  {
    category: "TRAVEL",
    title: "Experience the Saharan Sands",
    price: 2.29,
    imageUrl:
      "https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=400&q=80",
    gradient: "from-amber-400/70 to-orange-600/70",
  },
  {
    category: "INTERIOR",
    title: "9 Air-Cleaning Plants Your Home Needs For Better Health",
    price: 0.09,
    imageUrl: null, // No image - will truncate title
    gradient: "from-sky-300/70 to-cyan-400/70",
  },
  {
    category: "FOOD",
    title: "One Month Sugar Detox",
    price: 0.99,
    imageUrl:
      "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&q=80",
    gradient: "from-rose-400/70 to-red-500/70",
  },
  {
    category: "PHOTOGRAPHY",
    title: "Shooting Minimal Instagram Photos",
    price: 0.29,
    imageUrl:
      "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=400&q=80",
    gradient: "from-blue-400/70 to-indigo-500/70",
  },
];

export default function ArticleCardsDemo() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Lifestyle.</h1>
        <p className="text-muted-foreground">
          The latest and best lifestyle articles selected by our editorial
          office.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article, index) => (
          <ArticleCard
            key={index}
            category={article.category}
            title={article.title}
            price={article.price}
            imageUrl={article.imageUrl}
            gradient={article.gradient}
          />
        ))}
      </div>
    </div>
  );
}
