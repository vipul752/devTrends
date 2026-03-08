import { ImageResponse } from "next/og";

export const runtime = "edge";

// Color schemes based on tags/source - Black & White theme
const COLOR_SCHEMES = {
  ai: {
    bg: "linear-gradient(135deg, #18181b 0%, #27272a 50%, #18181b 100%)",
    icon: "🤖",
  },
  react: {
    bg: "linear-gradient(135deg, #27272a 0%, #18181b 50%, #27272a 100%)",
    icon: "⚛️",
  },
  node: {
    bg: "linear-gradient(135deg, #18181b 0%, #3f3f46 50%, #18181b 100%)",
    icon: "🟢",
  },
  python: {
    bg: "linear-gradient(135deg, #27272a 0%, #18181b 50%, #27272a 100%)",
    icon: "🐍",
  },
  javascript: {
    bg: "linear-gradient(135deg, #18181b 0%, #27272a 50%, #18181b 100%)",
    icon: "🟨",
  },
  devops: {
    bg: "linear-gradient(135deg, #3f3f46 0%, #18181b 50%, #3f3f46 100%)",
    icon: "🔧",
  },
  frontend: {
    bg: "linear-gradient(135deg, #27272a 0%, #18181b 50%, #27272a 100%)",
    icon: "🎨",
  },
  backend: {
    bg: "linear-gradient(135deg, #18181b 0%, #27272a 50%, #18181b 100%)",
    icon: "⚙️",
  },
  default: {
    bg: "linear-gradient(135deg, #18181b 0%, #27272a 50%, #18181b 100%)",
    icon: "📰",
  },
};

function getColorScheme(tags, source) {
  if (tags && tags.length > 0) {
    for (const tag of tags) {
      const lowerTag = tag.toLowerCase();
      if (COLOR_SCHEMES[lowerTag]) {
        return COLOR_SCHEMES[lowerTag];
      }
      // Check partial matches
      for (const key of Object.keys(COLOR_SCHEMES)) {
        if (lowerTag.includes(key) || key.includes(lowerTag)) {
          return COLOR_SCHEMES[key];
        }
      }
    }
  }

  if (source) {
    const lowerSource = source.toLowerCase();
    for (const key of Object.keys(COLOR_SCHEMES)) {
      if (lowerSource.includes(key)) {
        return COLOR_SCHEMES[key];
      }
    }
  }

  return COLOR_SCHEMES.default;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const title = searchParams.get("title") || "DevTrends Article";
  const source = searchParams.get("source") || "devtrends.io";
  const tags = searchParams.get("tags")?.split(",") || [];

  const colorScheme = getColorScheme(tags, source);

  // Truncate title if too long
  const displayTitle =
    title.length > 80 ? title.substring(0, 77) + "..." : title;

  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "60px",
        background: colorScheme.bg,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      {/* Top: Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <div
          style={{
            fontSize: "32px",
          }}
        >
          ✨
        </div>
        <div
          style={{
            fontSize: "28px",
            fontWeight: "700",
            color: "white",
            letterSpacing: "-0.02em",
          }}
        >
          DEV TRENDS
        </div>
      </div>

      {/* Middle: Title */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div
          style={{
            fontSize: "56px",
            fontWeight: "700",
            color: "white",
            lineHeight: 1.2,
            letterSpacing: "-0.03em",
            textShadow: "0 2px 10px rgba(0,0,0,0.2)",
          }}
        >
          {displayTitle}
        </div>
      </div>

      {/* Bottom: Source & Icon */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 20px",
            background: "rgba(255,255,255,0.2)",
            borderRadius: "50px",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#22c55e",
            }}
          />
          <span
            style={{
              color: "white",
              fontSize: "18px",
              fontWeight: "500",
            }}
          >
            {source}
          </span>
        </div>

        <div
          style={{
            fontSize: "64px",
          }}
        >
          {colorScheme.icon}
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
    },
  );
}
