"use client";

// Color schemes based on tags/source - Black & White theme
const COLOR_SCHEMES = {
  ai: { gradient: "from-zinc-900 via-neutral-800 to-zinc-900", icon: "🤖" },
  react: { gradient: "from-zinc-800 via-slate-900 to-zinc-900", icon: "⚛️" },
  node: {
    gradient: "from-neutral-900 via-zinc-800 to-neutral-900",
    icon: "🟢",
  },
  python: { gradient: "from-slate-900 via-zinc-800 to-slate-900", icon: "🐍" },
  javascript: {
    gradient: "from-zinc-900 via-stone-800 to-zinc-900",
    icon: "🟨",
  },
  devops: {
    gradient: "from-neutral-800 via-zinc-900 to-neutral-800",
    icon: "🔧",
  },
  frontend: {
    gradient: "from-zinc-800 via-neutral-900 to-zinc-800",
    icon: "🎨",
  },
  backend: { gradient: "from-slate-900 via-zinc-900 to-slate-900", icon: "⚙️" },
  typescript: {
    gradient: "from-zinc-900 via-slate-800 to-zinc-900",
    icon: "🔷",
  },
  cloud: {
    gradient: "from-neutral-900 via-slate-800 to-neutral-900",
    icon: "☁️",
  },
  database: {
    gradient: "from-zinc-800 via-neutral-900 to-zinc-800",
    icon: "🗄️",
  },
  security: {
    gradient: "from-slate-800 via-zinc-900 to-slate-800",
    icon: "🔒",
  },
  default: {
    gradient: "from-zinc-900 via-neutral-800 to-zinc-900",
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

export default function PlaceholderImage({
  title,
  source,
  tags,
  className = "",
}) {
  const colorScheme = getColorScheme(tags, source);

  // Truncate title if too long
  const displayTitle =
    title?.length > 60 ? title.substring(0, 45) + "..." : title;

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${colorScheme.gradient} flex flex-col justify-between p-4 md:p-6 ${className}`}
    >

    
      {/* Middle: Title */}
      

      
    </div>
  );
}
