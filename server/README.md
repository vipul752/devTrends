# DevTrends Server

A Node.js/Express backend API for aggregating and serving developer blog articles from various sources.

## Tech Stack

- **Runtime**: Node.js with ES Modules
- **Framework**: Express.js
- **Databases**:
  - MongoDB (Mongoose) - Articles storage
  - PostgreSQL - User data & authentication
- **Authentication**: JWT + bcrypt
- **Scheduling**: node-cron

## Project Structure

```
server/
├── config/
│   ├── mongo.js          # MongoDB connection
│   └── postgres.js       # PostgreSQL connection
├── controllers/
│   ├── articleController.js   # Article CRUD operations
│   ├── bookmarkController.js  # Bookmark management
│   └── userController.js      # User auth (register/login)
├── jobs/
│   └── cronJobs.js       # Scheduled blog fetching
├── models/
│   └── Article.js        # Mongoose article schema
├── routes/
│   ├── articleRoutes.js  # /articles endpoints
│   ├── bookmarkRoutes.js # /bookmarks endpoints
│   └── userRoutes.js     # /users endpoints
├── services/
│   └── fetchBlogs.js     # Dev.to API integration
├── index.js              # App entry point
└── package.json
```

## API Endpoints

### Users

| Method | Endpoint          | Description           |
| ------ | ----------------- | --------------------- |
| POST   | `/users/register` | Register new user     |
| POST   | `/users/login`    | Login & get JWT token |

### Articles

| Method | Endpoint    | Description            |
| ------ | ----------- | ---------------------- |
| GET    | `/articles` | Get latest 20 articles |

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
# Install dependencies
npm install

# Start development server (port 3000)
npm start
```

## Features

- **Blog Aggregation**: Automatically fetches JavaScript articles from Dev.to API
- **Scheduled Updates**: Cron job runs hourly to fetch new articles
- **User Authentication**: Secure registration/login with hashed passwords
- **Bookmarking**: Users can save articles for later reading

## Database Schemas

### Article (MongoDB)

- `title` - Article title
- `summary` - Article description
- `url` - Original article URL
- `image` - Cover image
- `source` - Source platform (e.g., "Dev.to")
- `tags` - Array of tags
- `publishedAt` - Publication date

### User (PostgreSQL)

- `id` - Primary key
- `name` - User's name
- `email` - User's email (unique)
- `password` - Hashed password
