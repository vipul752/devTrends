# DevTrends - Client

A modern developer news aggregator frontend built with Next.js 16, featuring an editorial grid layout, dark/light theme support, and animated UI components.

## Tech Stack

- **Framework**: Next.js 16.1.6 (App Router)
- **React**: 19.2.3
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **Theming**: next-themes (dark/light mode)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios

## Features

- Editorial blog grid layout with featured/small card variants
- Animated gooey search bar with autocomplete
- Dark/light theme toggle
- Bookmark articles with toast notifications
- Dynamic placeholder images for articles without images
- Category filtering and trending algorithm display
- Responsive design across all devices

## Project Structure

```
client/src/
├── app/
│   ├── page.js                    # Homepage with editorial grid
│   ├── layout.js                  # Root layout with theme provider
│   ├── globals.css                # Global styles & CSS variables
│   ├── article/[id]/page.js       # Article reader page
│   ├── article-cards-demo/page.js # ArticleCard demo page
│   ├── bookmarks/page.js          # Saved articles
│   ├── login/page.js              # Login page
│   ├── register/page.js           # Registration page
│   └── api/og/route.jsx           # OG image generation API
├── components/
│   ├── ArticleCard.jsx            # Standard article card
│   ├── ArticleSlider.jsx          # Article carousel slider
│   ├── EditorialCard.jsx          # Editorial grid card variants
│   ├── HeroArticle.jsx            # Hero section article
│   ├── Navbar.jsx                 # Navigation with search
│   ├── PlaceholderImage.jsx       # Dynamic placeholder images
│   ├── RecommendedSidebar.jsx     # Sidebar recommendations
│   ├── Sidebar.jsx                # Category navigation
│   ├── ThemeProvider.jsx          # Dark/light theme context
│   └── ui/                        # shadcn/ui components
│       ├── animated-search-bar.jsx
│       ├── article-cards.jsx
│       ├── badge.jsx
│       ├── button.jsx
│       ├── card.jsx
│       ├── input.jsx
│       ├── label.jsx
│       ├── morphing-square.jsx    # Animated loader
│       ├── separator.jsx
│       ├── spinner-1.jsx
│       └── toast.jsx
├── lib/
│   └── utils.js                   # cn() utility for Tailwind
└── services/
    └── api.js                     # API client functions
```

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## UI Components

### Custom Components

| Component           | Description                        |
| ------------------- | ---------------------------------- |
| `MorphingSquare`    | Animated loading spinner           |
| `AnimatedSearchBar` | Gooey search with autocomplete     |
| `ArticleCard`       | Gradient overlay cards with prices |
| `EditorialCard`     | Featured/small grid variants       |
| `PlaceholderImage`  | Category-based placeholder images  |
| `Toast`             | Toast notification system          |

## Theme

Black & white minimalist theme with CSS variables:

- Light: White background, black text
- Dark: Black background, white text

Toggle via navbar moon/sun icon.
