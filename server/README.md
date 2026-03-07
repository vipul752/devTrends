# DevTrends

A full-stack developer blog aggregator that collects articles from multiple sources including Dev.to, Medium, HackerNews, Reddit, Hashnode, and FreeCodeCamp.

## Tech Stack

### Backend

- **Runtime**: Node.js with ES Modules
- **Framework**: Express.js
- **Databases**:
  - MongoDB (Mongoose) - Articles storage
  - PostgreSQL (Neon) - User data & authentication
- **Authentication**: JWT + bcrypt
- **Scheduling**: node-cron
- **RSS Parsing**: rss-parser

### Frontend

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios

## Project Structure

```
devTrends/
├── server/
│   ├── config/
│   │   ├── mongo.js          # MongoDB connection
│   │   └── postgres.js       # PostgreSQL connection
│   ├── controllers/
│   │   ├── articleController.js   # Article operations
│   │   ├── bookmarkController.js  # Bookmark management
│   │   └── userController.js      # User auth
│   ├── jobs/
│   │   └── cronJobs.js       # Scheduled blog fetching
│   ├── models/
│   │   └── Article.js        # Mongoose article schema
│   ├── routes/
│   │   ├── articleRoutes.js  # /articles endpoints
│   │   ├── bookmarkRoutes.js # /bookmarks endpoints
│   │   └── userRoutes.js     # /users endpoints
│   ├── services/
│   │   └── fetchBlogs.js     # Multi-source blog fetching
│   └── index.js              # Server entry point
│
└── client/
    └── src/
        ├── app/
        │   ├── page.js           # Home feed
        │   ├── login/page.js     # Login page
        │   ├── register/page.js  # Registration page
        │   └── bookmarks/page.js # Saved articles
        ├── components/
        │   ├── Navbar.jsx        # Navigation bar
        │   └── ArticleCard.jsx   # Article card component
        └── services/
            └── api.js            # API client
```

## Blog Sources

| Source       | Type | Content                               |
| ------------ | ---- | ------------------------------------- |
| Dev.to       | API  | JavaScript articles                   |
| Medium       | RSS  | Programming tag                       |
| HackerNews   | API  | Top stories                           |
| Reddit       | API  | r/programming, r/webdev, r/javascript |
| Hashnode     | RSS  | Developer blogs                       |
| FreeCodeCamp | RSS  | Tutorials & news                      |

## API Endpoints

### Users

| Method | Endpoint          | Description           |
| ------ | ----------------- | --------------------- |
| POST   | `/users/register` | Register new user     |
| POST   | `/users/login`    | Login & get JWT token |

### Articles

| Method | Endpoint                  | Description               |
| ------ | ------------------------- | ------------------------- |
| GET    | `/articles`               | Get articles (default 50) |
| GET    | `/articles?source=Dev.to` | Filter by source          |
| GET    | `/articles?limit=100`     | Custom limit              |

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

```bash
# Server (runs on port 3001)
cd server
npm install
npm start

# Client (runs on port 3000)
cd client
npm install
npm run dev
```

## Features

- **Multi-Source Aggregation**: Fetches from 6+ developer platforms
- **Automatic Updates**: Cron job runs hourly + fetch on startup
- **Source Filtering**: Filter articles by platform
- **User Authentication**: Secure JWT-based auth
- **Bookmarking**: Save articles for later reading
- **Responsive UI**: Dark theme with Tailwind CSS
- **Real-time Feed**: Latest articles from the dev community

## Database Schemas

### Article (MongoDB)

- `title` - Article title
- `summary` - Article description
- `url` - Original article URL (unique)
- `image` - Cover image
- `source` - Source platform
- `tags` - Array of tags
- `publishedAt` - Publication date

### User (PostgreSQL)

- `id` - Primary key
- `name` - User's name
- `email` - User's email (unique)
- `password` - Hashed password
