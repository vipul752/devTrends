# DevTrends - Server

A Node.js backend that aggregates developer articles from 50+ sources, ranks them using a trending algorithm, and serves a personalized feed via REST API.

## Tech Stack

### Backend

- **Runtime**: Node.js with ES Modules
- **Framework**: Express.js
- **Databases**:
  - MongoDB (Mongoose) - Articles storage with scoring
  - PostgreSQL (Neon) - User data & authentication
- **Authentication**: JWT + bcrypt
- **Scheduling**: node-cron (hourly fetch + 30min score updates)
- **RSS Parsing**: rss-parser
- **Content Scraping**: Cheerio + Axios

### Frontend (see /client/README.md)

- **Framework**: Next.js 16.1.6 (App Router)
- **React**: 19.2.3
- **UI Components**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS 4
- **Theming**: next-themes (dark/light mode)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios

## Project Structure

```
server/
├── config/
│   ├── mongo.js              # MongoDB connection
│   └── postgres.js           # PostgreSQL connection (Neon)
├── controllers/
│   ├── articleController.js  # Article CRUD + trending endpoints
│   ├── bookmarkController.js # Bookmark management
│   └── userController.js     # User auth (register/login)
├── jobs/
│   └── cronJobs.js           # Scheduled fetching & scoring
├── models/
│   └── Article.js            # Mongoose article schema
├── routes/
│   ├── articleRoutes.js      # /articles endpoints
│   ├── bookmarkRoutes.js     # /bookmarks endpoints
│   └── userRoutes.js         # /users endpoints
├── services/
│   ├── fetchBlogs.js         # Multi-source RSS fetching
│   ├── scrapeArticle.js      # Content extraction (Cheerio)
│   └── scoringService.js     # Trending algorithm
├── index.js                  # Express server entry point
└── .env                      # Environment variables
```

## Trending Algorithm

Articles are ranked using a composite score:

```javascript
score =
  freshnessScore * 0.25 +
  popularityScore * 0.25 +
  trendingScore * 0.5 * topicMultiplier;
```

### Scoring Factors

| Factor            | Weight    | Description                                                |
| ----------------- | --------- | ---------------------------------------------------------- |
| Freshness         | 25%       | Higher score for recent articles (< 6h = +40, < 24h = +30) |
| Popularity        | 25%       | Engagement: clicks × 2 + bookmarks × 5 + shares × 10       |
| Trending Keywords | 50%       | Matches against 60+ trending tech keywords                 |
| Topic Multiplier  | × 1.0-1.5 | Boost for hot topics (AI = 1.5×, React = 1.3×)             |

### Trending Keywords Include

- AI/ML: ai agents, llm, gpt-4, claude, langchain, rag
- Frameworks: react 19, next.js 15, svelte 5, solid
- Languages: rust, go, zig, bun, typescript 5
- Infrastructure: kubernetes, vercel, cloudflare, supabase

## Blog Sources (50+)

| Category            | Sources                                              |
| ------------------- | ---------------------------------------------------- |
| Developer Platforms | Dev.to, Hashnode, Medium, FreeCodeCamp               |
| News & Discussion   | HackerNews, Reddit (webdev, javascript, node, react) |
| Official Blogs      | React, Node.js, GitHub, Vercel, Cloudflare           |
| AI/ML               | OpenAI, Hugging Face, Google AI, DeepMind            |
| DevOps              | Docker, Kubernetes, AWS                              |
| Companies           | Netflix Tech, Uber Engineering, Airbnb Engineering   |

## API Endpoints

### Articles & Feed

| Method | Endpoint                       | Description                                       |
| ------ | ------------------------------ | ------------------------------------------------- |
| GET    | `/articles/feed`               | Combined feed (hero + trending + topics)          |
| GET    | `/articles/trending?limit=20`  | Top trending articles                             |
| GET    | `/articles/hero`               | Top trending article with image                   |
| GET    | `/articles/topics`             | Trending topics with counts                       |
| GET    | `/articles/category/:category` | Articles by category                              |
| GET    | `/articles`                    | All articles (supports `sortBy=trending\|latest`) |
| GET    | `/articles/:id`                | Single article with full content                  |
| POST   | `/articles/:id/click`          | Track article click                               |
| POST   | `/articles/refresh-scores`     | Admin: refresh all scores                         |

### Users

| Method | Endpoint          | Description           |
| ------ | ----------------- | --------------------- |
| POST   | `/users/register` | Register new user     |
| POST   | `/users/login`    | Login & get JWT token |

### Bookmarks

| Method | Endpoint             | Description          |
| ------ | -------------------- | -------------------- |
| POST   | `/bookmarks`         | Add a bookmark       |
| GET    | `/bookmarks/:userId` | Get user's bookmarks |

## Environment Variables

Create a `.env` file in the server directory:

```env
MONGO_URI=your_mongodb_connection_string
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
```

## Setup & Run

### Server (port 5000)

```bash
cd server
npm install
npm start
```

### Client (port 3000)

```bash
cd client
npm install
npm run dev
```

### Full Stack

```bash
# Terminal 1 - Server
cd server && npm start

# Terminal 2 - Client
cd client && npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

### Content Aggregation

- **50+ Sources**: Fetches from developer blogs, news sites, and company engineering blogs
- **Auto-Tagging**: 25 tag categories auto-assigned based on content
- **Deduplication**: URL-based dedup prevents duplicate articles
- **Parallel Fetching**: Batch processing for fast updates

### Ranking & Discovery

- **Trending Algorithm**: Score-based ranking considering freshness, popularity, and trending keywords
- **Hero Article**: Featured top-trending article with image
- **Topic Detection**: Automatically detects trending topics from recent articles
- **Category Filtering**: Browse by AI, React, Node, DevOps, Python, etc.

### Reading Experience

- **In-App Reader**: Full article content with clean formatting
- **Content Scraping**: Extracts article body from original sources
- **Code Highlighting**: Syntax highlighting for code blocks
- **Reading Time**: Estimated read time based on word count
- **Progress Bar**: Visual reading progress indicator

### User Features

- **JWT Authentication**: Secure login/registration
- **Bookmarking**: Save articles for later
- **Click Tracking**: Engagement metrics for ranking
- **Responsive Design**: Dark theme with modern UI

## Database Schemas

### Article (MongoDB)

```javascript
{
  title: String,           // Article title
  summary: String,         // Description
  url: String,             // Original URL (unique)
  image: String,           // Cover image
  source: String,          // Source platform
  tags: [String],          // Auto-assigned tags
  content: String,         // Scraped full content
  author: String,          // Article author
  contentScraped: Boolean, // Scrape status
  publishedAt: Date,       // Publication date
  // Engagement metrics
  clicks: Number,          // Click count
  bookmarkCount: Number,   // Bookmark count
  shares: Number,          // Share count
  trendingScore: Number,   // Computed ranking score
  lastScoreUpdate: Date    // Last score calculation
}
```

### User (PostgreSQL)

```javascript
{
  id: Serial,        // Primary key
  name: String,      // User's name
  email: String,     // Email (unique)
  password: String   // Hashed password
}
```

## Cron Jobs

| Schedule     | Job               | Description                         |
| ------------ | ----------------- | ----------------------------------- |
| Every hour   | `fetchAllBlogs`   | Fetch new articles from all sources |
| Every 30 min | `updateAllScores` | Recalculate trending scores         |
| On startup   | Both              | Initial fetch and score calculation |
