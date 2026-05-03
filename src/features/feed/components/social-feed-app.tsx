"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "framer-motion";
import {
  Bell,
  Compass,
  GalleryVerticalEnd,
  Home,
  Library,
  MessageCircle,
  PlaySquare,
  Search,
  Sparkles,
  User,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useFeedStore } from "../store";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { CommentsSheet } from "./comments-sheet";
import { ComposePanel } from "./compose-panel";
import { MediaCard } from "./media-card";

const navItems = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Explore", icon: Compass, href: "/explore" },
  { label: "Reels", icon: PlaySquare, href: "/reels" },
  { label: "Library", icon: Library, href: "/library" },
  { label: "Inbox", icon: MessageCircle, href: "/inbox" },
];

type SocialFeedAppProps = {
  mode?: "home" | "reels" | "explore" | "library";
};

/**
 * SocialFeedApp is the main shell component for the social experience.
 * It manages the layout, navigation, search, and filtering of the feed.
 */
export function SocialFeedApp({ mode = "home" }: SocialFeedAppProps) {
  // --- Local State ---
  const [query, setQuery] = useState(""); // Search query for filtering posts
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null); // Track which post's comment sheet is open

  // --- Mode Flags ---
  const isReelsMode = mode === "reels";     // Immersive vertical video mode
  const isLibraryMode = mode === "library"; // User's saved collection mode
  const isExploreMode = mode === "explore"; // Content discovery mode

  // --- Global Store State (Zustand) ---
  const autoplay = useFeedStore((state) => state.autoplay);
  const muted = useFeedStore((state) => state.muted);
  const posts = useFeedStore((state) => state.posts);
  const savedPostIds = useFeedStore((state) => state.savedPostIds);
  const visibleCount = useFeedStore((state) => state.visibleCount);
  const setAutoplay = useFeedStore((state) => state.setAutoplay);
  const setMuted = useFeedStore((state) => state.setMuted);

  /**
   * Memoized logic to filter posts based on the current mode and search query.
   * This ensures we only re-calculate when necessary.
   */
  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return posts.filter((post) => {
      // 1. Library Filter: Only show posts the user has bookmarked
      if (isLibraryMode && !savedPostIds.includes(post.id)) {
        return false;
      }

      // 2. Surface Filter: Reels mode should only display video content
      const matchesSurface = !isReelsMode || post.media.type === "video";
      
      // 3. Search Filter: Match against author name, username, or tags
      const matchesQuery =
        !normalizedQuery ||
        post.author.name.toLowerCase().includes(normalizedQuery) ||
        post.author.username.toLowerCase().includes(normalizedQuery) ||
        post.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));

      return matchesSurface && matchesQuery;
    });
  }, [isLibraryMode, isReelsMode, posts, query, savedPostIds]);

  // Handle lazy loading by slicing only the visible portion of the filtered posts
  const visiblePosts = filteredPosts.slice(0, visibleCount);

  return (
    <div className="h-svh overflow-hidden bg-background text-foreground">
      <div
        className={cn(
          "mx-auto grid h-full transition-all duration-300",
          isReelsMode
            ? "max-w-[1600px] md:grid-cols-[80px_minmax(0,1fr)] lg:grid-cols-[228px_minmax(0,1fr)]"
            : "max-w-7xl md:grid-cols-[80px_minmax(0,1fr)] lg:grid-cols-[228px_minmax(0,1fr)] xl:grid-cols-[228px_minmax(0,1fr)_320px]"
        )}
      >
        <aside className="hidden border-r bg-card/80 px-2 py-5 backdrop-blur md:block lg:px-4">
          <div className="mb-8 flex items-center gap-2 lg:px-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground mx-auto lg:mx-0">
              <GalleryVerticalEnd className="size-5" />
            </div>
            <div className="hidden lg:block">
              <p className="text-base font-bold leading-tight">Pulse Reel</p>
              <p className="text-xs text-muted-foreground">Creator feed</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active =
                (mode === "home" && item.href === "/" && item.label === "Home") ||
                (mode === "reels" && item.href === "/reels") ||
                (mode === "explore" && item.href === "/explore") ||
                (mode === "library" && item.href === "/library");

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    buttonVariants({
                      variant: active ? "secondary" : "ghost",
                      size: "lg",
                    }),
                    "w-full justify-center lg:justify-start gap-3 px-0 lg:px-3"
                  )}
                  title={item.label}
                >
                  <item.icon className="size-5 lg:size-4" />
                  <span className="hidden lg:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <Separator className="my-6" />

          <div className="space-y-5 lg:block hidden">
            <ToggleRow
              checked={autoplay}
              label="Autoplay"
              onCheckedChange={setAutoplay}
            />
            <ToggleRow
              checked={muted}
              label="Muted"
              onCheckedChange={setMuted}
            />
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">Pace</span>
                <span className="text-muted-foreground">72</span>
              </div>
              <Slider defaultValue={[72]} max={100} step={1} />
            </div>
          </div>
        </aside>

        <main
          className={cn(
            "relative h-full min-w-0 overflow-hidden border-x",
            isReelsMode ? "bg-black" : "bg-card"
          )}
        >
          {/* 
              Top Header: Contains search and global actions.
              Hidden in Reels mode to provide an immersive, full-screen experience.
          */}
          {!isReelsMode && (
            <div className="absolute inset-x-0 top-0 z-20 border-b bg-card/90 px-3 py-3 backdrop-blur">
              <div className="mx-auto flex max-w-3xl items-center gap-3">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-9 pl-9"
                    placeholder="Search"
                    aria-label="Search posts"
                  />
                </div>
                <ThemeToggle />
                <Button
                  variant="outline"
                  size="icon-lg"
                  title="Notifications"
                  className="hidden sm:inline-flex"
                >
                  <Bell />
                </Button>
                <Button
                  variant="outline"
                  size="icon-lg"
                  title="Profile"
                  className="hidden sm:inline-flex"
                >
                  <User />
                </Button>
              </div>
            </div>
          )}

          {/* 
              Reels Mobile Header: Minimalist header for mobile video viewing.
              Provides a quick link back to the home feed.
          */}
          {isReelsMode ? (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] md:hidden">
              <Link
                href="/"
                className="pointer-events-auto flex items-center gap-2 rounded-full bg-black/20 px-3 py-1.5 text-sm font-bold text-white backdrop-blur-md border border-white/10"
              >
                <GalleryVerticalEnd className="size-4" />
                Pulse Reel
              </Link>
              <div className="pointer-events-auto flex items-center gap-2">
                <ThemeToggle />
              </div>
            </div>
          ) : null}

          {/* 
              Feed Container: The scrollable area containing the posts.
              - Reels mode: Snap-scrolling enabled for a native TikTok-like feel.
              - Home mode: Natural scrolling with standard spacing.
          */}
          <div
            className={cn(
              "feed-scroll h-full overflow-y-auto scroll-smooth",
              isReelsMode ? "snap-y snap-mandatory bg-black pt-0" : "bg-card pb-20 pt-16 lg:pb-0 lg:pt-16"
            )}
          >

            {visiblePosts.length > 0 ? (
              visiblePosts.map((post, index) => (
                <MediaCard
                  key={post.id}
                  post={post}
                  index={index}
                  mode={mode}
                  onOpenComments={() => setActiveCommentPostId(post.id)}
                />
              ))
            ) : (
              <div className="flex min-h-[100svh] items-center justify-center px-6">
                <div className="rounded-lg border bg-muted p-6 text-center max-w-sm">
                  {isLibraryMode ? (
                    <Library className="mx-auto mb-3 size-6 text-primary" />
                  ) : (
                    <Sparkles className="mx-auto mb-3 size-6 text-teal-600" />
                  )}
                  <p className="font-semibold">
                    {isLibraryMode ? "No saved posts yet" : "No posts found"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {isLibraryMode 
                      ? "Posts you save will appear here for easy access." 
                      : "Try another creator, tag, or media type."}
                  </p>
                </div>
              </div>
            )}

            <FeedLoader hasMore={visibleCount < filteredPosts.length} />
          </div>

          <nav
            className={cn(
              "absolute inset-x-0 bottom-0 z-30 border-t px-3 py-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden",
              isReelsMode
                ? "border-white/10 bg-black/80 text-white"
                : "border-border bg-card/90 text-foreground"
            )}
          >
            <div className="mx-auto flex max-w-sm items-center justify-around gap-2">
              {navItems.slice(0, 4).map((item) => {
                const active =
                  (mode === "home" && item.href === "/" && item.label === "Home") ||
                  (mode === "reels" && item.href === "/reels") ||
                  (mode === "explore" && item.href === "/explore") ||
                  (mode === "library" && item.href === "/library");

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-medium transition-colors",
                      active
                        ? isReelsMode
                          ? "text-white"
                          : "text-primary"
                        : isReelsMode
                          ? "text-white/50 hover:text-white/80"
                          : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <item.icon className={cn("size-5", active && "scale-110")} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </main>

        <aside
          className={cn(
            "hidden overflow-y-auto bg-background px-4 py-5 xl:block",
            isReelsMode && "xl:hidden"
          )}
        >
          <ComposePanel />
          <section className="mt-4 rounded-lg border bg-card p-4 shadow-sm">
            <p className="mb-4 text-sm font-semibold text-card-foreground">
              Today
            </p>
            <div className="grid grid-cols-3 gap-2">
              <Stat value="64k" label="Views" accent="text-red-600" />
              <Stat value="9.8%" label="Saves" accent="text-teal-700" />
              <Stat value="18" label="Drafts" accent="text-blue-700" />
            </div>
          </section>
        </aside>
      </div>

      <CommentsSheet
        postId={activeCommentPostId}
        onClose={() => setActiveCommentPostId(null)}
      />
    </div>
  );
}

function ToggleRow({
  checked,
  label,
  onCheckedChange,
}: {
  checked: boolean;
  label: string;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function Stat({
  accent,
  label,
  value,
}: {
  accent: string;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md bg-muted p-3">
      <p className={cn("text-base font-bold", accent)}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function FeedLoader({ hasMore }: { hasMore: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "600px 0px" });
  const loadMore = useFeedStore((state) => state.loadMore);

  useEffect(() => {
    if (hasMore && inView) {
      loadMore();
    }
  }, [hasMore, inView, loadMore]);

  return (
    <div
      ref={ref}
      className="flex h-28 items-center justify-center text-xs text-muted-foreground"
    >
      {hasMore ? (
        <div className="flex items-center gap-2">
          <Skeleton className="size-2 rounded-full" />
          <Skeleton className="h-2 w-20 rounded-full" />
          <Skeleton className="size-2 rounded-full" />
        </div>
      ) : (
        <span>End</span>
      )}
    </div>
  );
}
