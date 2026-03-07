"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Home,
  TrendingUp,
  Layers,
  Bookmark,
  User,
  Sparkles,
  Github,
  Cpu,
  Code2,
  Server,
  Palette,
  Wrench,
} from "lucide-react";

const MAIN_NAV = [
  { name: "Home", href: "/", icon: Home },
  { name: "Trending", href: "/?filter=trending", icon: TrendingUp },
  { name: "Topics", href: "/?filter=topics", icon: Layers },
  { name: "AI Summaries", href: "/?filter=ai", icon: Sparkles },
  { name: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { name: "GitHub Trends", href: "/?filter=github", icon: Github },
];

const TOPICS = [
  { name: "AI & ML", icon: Cpu, tag: "AI" },
  { name: "React", icon: Code2, tag: "React" },
  { name: "Node.js", icon: Server, tag: "Node" },
  { name: "Frontend", icon: Palette, tag: "Frontend" },
  { name: "Backend", icon: Server, tag: "Backend" },
  { name: "DevOps", icon: Wrench, tag: "DevOps" },
];

export default function Sidebar({ selectedCategory, onCategoryChange }) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-card border-r min-h-[calc(100vh-4rem)] p-4 sticky top-16">
      {/* Main Navigation */}
      <nav className="space-y-1">
        {MAIN_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 font-medium",
                  isActive && "bg-primary/10 text-primary",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Button>
            </Link>
          );
        })}
      </nav>

      <Separator className="my-4" />

      {/* Topics */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3">
          Topics
        </h3>
        <nav className="space-y-1">
          {TOPICS.map((topic) => {
            const Icon = topic.icon;
            const isActive = selectedCategory === topic.tag;
            return (
              <Button
                key={topic.name}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 font-medium text-sm",
                  isActive && "bg-primary/10 text-primary",
                )}
                onClick={() => onCategoryChange?.(topic.tag)}
              >
                <Icon className="h-4 w-4" />
                {topic.name}
              </Button>
            );
          })}
        </nav>
      </div>

      <Separator className="my-4" />

      {/* Profile Section */}
      <div className="mt-auto">
        <Link href="/login">
          <Button variant="ghost" className="w-full justify-start gap-3">
            <User className="h-4 w-4" />
            Profile
          </Button>
        </Link>
      </div>
    </aside>
  );
}
