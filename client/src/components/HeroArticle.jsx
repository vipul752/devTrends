"use client";

export default function HeroArticle({ article }) {
  if (!article) return null;

  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <section className="relative p-10 md:p-12 rounded-3xl bg-white shadow-xl overflow-hidden">
      {/* Gradient Sphere */}
      <div className="absolute -right-10 -top-10 w-72 h-72 bg-gradient-to-br from-purple-400 via-blue-400 to-pink-400 blur-3xl rounded-full opacity-40"></div>
      <div className="absolute -right-20 bottom-0 w-48 h-48 bg-gradient-to-tr from-blue-300 to-purple-300 blur-2xl rounded-full opacity-30"></div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full uppercase tracking-wide">
            Best of the Week
          </span>
          <span className="text-gray-400 text-sm">{formattedDate}</span>
        </div>

        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 max-w-2xl leading-tight mb-6">
          {article.title}
        </h1>

        <p className="text-gray-600 text-lg max-w-xl mb-6 line-clamp-2">
          {article.summary}
        </p>

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {article.tags.slice(0, 4).map((tag, index) => (
              <span key={index} className="text-purple-600 text-sm font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl"
          >
            Read article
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
          </a>
          <span className="text-sm text-gray-500">
            from{" "}
            <span className="font-medium text-gray-700">{article.source}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
