"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useInView, motion, AnimatePresence } from "framer-motion";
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

import type { FeedFilter } from "../types";
import { cn } from "@/lib/utils";
import { useFeedStore } from "../store";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { CommentsSheet } from "./comments-sheet";
import { ComposePanel } from "./compose-panel";
import { MediaCard } from "./media-card";

const navItems = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Explore", icon: Compass, href: "/" },
  { label: "Reels", icon: PlaySquare, href: "/reels" },
  { label: "Library", icon: Library, href: "/" },
  { label: "Inbox", icon: MessageCircle, href: "/" },
];

type SocialFeedAppProps = {
  mode?: "home" | "reels";
};

export function SocialFeedApp({ mode = "home" }: SocialFeedAppProps) {
  const [query, setQuery] = useState("");
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [isTabsVisible, setIsTabsVisible] = useState(true);
  const tabsTimeoutRef = useRef<NodeJS.Timeout>(null);
  
  const isReelsMode = mode === "reels";
  const autoplay = useFeedStore((state) => state.autoplay);
  const filter = useFeedStore((state) => state.filter);
  const muted = useFeedStore((state) => state.muted);
  const posts = useFeedStore((state) => state.posts);
  const visibleCount = useFeedStore((state) => state.visibleCount);
  const setAutoplay = useFeedStore((state) => state.setAutoplay);
  const setFilter = useFeedStore((state) => state.setFilter);
  const setMuted = useFeedStore((state) => state.setMuted);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesSurface = !isReelsMode || post.media.type === "video";
      const matchesFilter =
        isReelsMode ||
        filter === "all" ||
        (filter === "photos" && post.media.type === "photo") ||
        (filter === "videos" && post.media.type === "video");

      const matchesQuery =
        !normalizedQuery ||
        post.author.name.toLowerCase().includes(normalizedQuery) ||
        post.author.username.toLowerCase().includes(normalizedQuery) ||
        post.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));

      return matchesSurface && matchesFilter && matchesQuery;
    });
  }, [filter, isReelsMode, posts, query]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);

  const handleUserActivity = useCallback(() => {
    setIsTabsVisible(true);
    if (tabsTimeoutRef.current) {
      clearTimeout(tabsTimeoutRef.current);
    }
    tabsTimeoutRef.current = setTimeout(() => {
      setIsTabsVisible(false);
    }, 2500);
  }, []);

  useEffect(() => {
    handleUserActivity();
    return () => {
      if (tabsTimeoutRef.current) clearTimeout(tabsTimeoutRef.current);
    };
  }, [handleUserActivity]);

  return (
    <div className="h-svh overflow-hidden bg-background text-foreground">
      <div
        className={cn(
          "mx-auto grid h-full",
          isReelsMode
            ? "max-w-none lg:grid-cols-[228px_minmax(0,1fr)]"
            : "max-w-7xl lg:grid-cols-[228px_minmax(0,1fr)] xl:grid-cols-[228px_minmax(0,1fr)_320px]"
        )}
      >
        <aside className="hidden border-r bg-card/80 px-4 py-5 backdrop-blur lg:block">
          <div className="mb-8 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GalleryVerticalEnd className="size-5" />
            </div>
            <div>
              <p className="text-base font-bold leading-tight">Pulse Reel</p>
              <p className="text-xs text-muted-foreground">Creator feed</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active =
                (mode === "home" && item.href === "/" && item.label === "Home") ||
                (mode === "reels" && item.href === "/reels");

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    buttonVariants({
                      variant: active ? "secondary" : "ghost",
                    }),
                    "w-full justify-start gap-3"
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Separator className="my-6" />

          <div className="space-y-5">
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
          <div
            className={cn(
              "absolute inset-x-0 top-0 z-20 border-b bg-card/90 px-3 py-3 backdrop-blur",
              isReelsMode && "hidden md:block"
            )}
          >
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

          {isReelsMode ? (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden">
              <Link
                href="/"
                className="pointer-events-auto rounded-lg bg-black/30 px-3 py-2 text-sm font-semibold text-white backdrop-blur"
              >
                Pulse Reel
              </Link>
              <div className="pointer-events-auto">
                <ThemeToggle />
              </div>
            </div>
          ) : null}

          <div
            onScroll={handleUserActivity}
            onPointerMove={handleUserActivity}
            className={cn(
              "feed-scroll h-full snap-y snap-mandatory overflow-y-auto scroll-smooth",
              isReelsMode ? "bg-black pt-0" : "pb-20 pt-10 lg:pb-0"
            )}
          >
            <AnimatePresence>
              {isTabsVisible && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "sticky top-[61px] z-10 mx-auto max-w-3xl justify-center px-3 pt-4",
                    isReelsMode ? "hidden md:flex" : "flex"
                  )}
                  onMouseEnter={handleUserActivity}
                >
                  <Tabs
                    value={filter}
                    onValueChange={(value) => {
                      setFilter(value as FeedFilter);
                      handleUserActivity();
                    }}
                    className="rounded-lg border bg-card/90 p-1 shadow-sm backdrop-blur"
                  >
                    <TabsList>
                      <TabsTrigger value="all">For You</TabsTrigger>
                      <TabsTrigger value="photos">Photos</TabsTrigger>
                      <TabsTrigger value="videos">Videos</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </motion.div>
              )}
            </AnimatePresence>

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
                <div className="rounded-lg border bg-muted p-6 text-center">
                  <Sparkles className="mx-auto mb-3 size-6 text-teal-600" />
                  <p className="font-semibold">No posts found</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Try another creator, tag, or media type.
                  </p>
                </div>
              </div>
            )}

            <FeedLoader hasMore={visibleCount < filteredPosts.length} />
          </div>

          {!isReelsMode ? (
            <nav className="absolute inset-x-0 bottom-0 z-30 border-t bg-card/90 px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
              <div className="mx-auto grid max-w-sm grid-cols-2 gap-2">
                <Link
                  href="/"
                  className={cn(
                    buttonVariants({ variant: "secondary" }),
                    "justify-center gap-2"
                  )}
                >
                  <Home className="size-4" />
                  Home
                </Link>
                <Link
                  href="/reels"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "justify-center gap-2"
                  )}
                >
                  <PlaySquare className="size-4" />
                  Reels
                </Link>
              </div>
            </nav>
          ) : null}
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
