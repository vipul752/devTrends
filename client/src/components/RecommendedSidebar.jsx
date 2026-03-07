"use client";

export default function RecommendedSidebar({
  articles,
  trendingArticles,
  onBookmark,
}) {
  const featuredArticle = articles?.[0];
  const smallArticles = articles?.slice(1, 5) || [];

  return (
    <div className="space-y-6">
      {/* Trending Today Section */}
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">🔥</span>
          <h3 className="font-bold text-lg text-gray-900">Trending Today</h3>
        </div>

        {trendingArticles?.slice(0, 4).map((article, index) => (
          <a
            key={article._id}
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-all group"
          >
            <span className="text-2xl font-bold text-gray-200 group-hover:text-purple-300 transition-colors">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 text-sm line-clamp-2 group-hover:text-purple-600 transition-colors">
                {article.title}
              </h4>
              <p className="text-xs text-gray-400 mt-1">{article.source}</p>
            </div>
          </a>
        ))}
      </div>

      {/* Recommended Section */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
        <div className="p-6 pb-4">
          <h3 className="font-bold text-lg text-gray-900">Recommended</h3>
        </div>

        {/* Featured Card */}
        {featuredArticle && (
          <a
            href={featuredArticle.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className="relative h-40 bg-gradient-to-br from-purple-100 to-blue-100 overflow-hidden">
              {featuredArticle.image ? (
                <img
                  src={featuredArticle.image}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-4xl">📰</span>
                </div>
              )}
            </div>
            <div className="p-4">
              <p className="text-xs text-purple-600 font-medium mb-1">
                {featuredArticle.source}
              </p>
              <h4 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-purple-600 transition-colors">
                {featuredArticle.title}
              </h4>
            </div>
          </a>
        )}

        {/* Small Articles */}
        <div className="px-4 pb-4 space-y-3">
          {smallArticles.map((article) => (
            <a
              key={article._id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 group"
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden flex-shrink-0">
                {article.image ? (
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg">
                    📄
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm text-gray-900 line-clamp-2 group-hover:text-purple-600 transition-colors">
                  {article.title}
                </h4>
                <p className="text-xs text-gray-400 mt-0.5">
                  {article.source} •{" "}
                  {new Date(article.publishedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* GitHub Trending */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-lg text-white">
        <div className="flex items-center gap-2 mb-4">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"
            />
          </svg>
          <h3 className="font-bold">GitHub Trending</h3>
        </div>
        <p className="text-gray-400 text-sm mb-4">
          Discover trending repositories
        </p>
        <a
          href="https://github.com/trending"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
        >
          View on GitHub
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
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
      </div>
    </div>
  );
}
