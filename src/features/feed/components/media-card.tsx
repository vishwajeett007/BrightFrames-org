"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  BadgeCheck,
  Bookmark,
  Heart,
  ImageIcon,
  MessageCircle,
  MoreHorizontal,
  Play,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";

import type { FeedPost } from "../types";
import { cn } from "@/lib/utils";
import { useFeedStore } from "../store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type MediaCardProps = {
  index: number;
  mode?: "home" | "reels" | "explore" | "library";
  post: FeedPost;
  onOpenComments?: () => void;
};

const formatCount = (count: number) =>
  new Intl.NumberFormat("en", {
    notation: count > 9999 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(count);

/**
 * MediaCard is the primary component for rendering a single feed post.
 * It handles both standard "Home" feed (stacked) and "Reels" mode (full-screen).
 */
export function MediaCard({
  index,
  mode = "home",
  onOpenComments,
  post,
}: MediaCardProps) {
  // --- Refs & Intersection Observer ---
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // amount: 0.68 ensures the post is considered "active" when mostly visible
  const inView = useInView(cardRef, { amount: 0.68, margin: "120px 0px" });

  // --- Local Media State ---
  const [isPosterLoaded, setIsPosterLoaded] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  // --- Global Store Interactions ---
  const activePostId = useFeedStore((state) => state.activePostId);
  const autoplay = useFeedStore((state) => state.autoplay);
  const commentsByPost = useFeedStore((state) => state.commentsByPost);
  const likedPostIds = useFeedStore((state) => state.likedPostIds);
  const muted = useFeedStore((state) => state.muted);
  const savedPostIds = useFeedStore((state) => state.savedPostIds);
  const setActivePost = useFeedStore((state) => state.setActivePost);
  const setMuted = useFeedStore((state) => state.setMuted);
  const toggleLike = useFeedStore((state) => state.toggleLike);
  const toggleSave = useFeedStore((state) => state.toggleSave);

  // --- Derived State ---
  const isActive = activePostId === post.id;
  const isLiked = likedPostIds.includes(post.id);
  const isSaved = savedPostIds.includes(post.id);
  const localComments = commentsByPost[post.id] ?? [];
  const displayedLikes = post.likes + (isLiked ? 1 : 0);
  const displayedSaves = post.saves + (isSaved ? 1 : 0);
  const isReelsMode = mode === "reels";

  // Optimization: Only load video metadata if the post is in view or active
  const shouldLoadVideo = post.media.type === "video" && (inView || isActive);
  
  // Show skeleton during initial load
  const showMediaSkeleton =
    post.media.type === "photo"
      ? !isPosterLoaded
      : !isPosterLoaded && !isVideoLoaded;

  /**
   * Sync active post ID with global store when it enters the viewport.
   * This is used by parent components to track current scroll position.
   */
  useEffect(() => {
    if (inView) {
      setActivePost(post.id);
    }
  }, [inView, post.id, setActivePost]);

  /**
   * Auto-playback logic for video content.
   * Plays when in view and autoplay is enabled, pauses otherwise.
   */
  useEffect(() => {
    const video = videoRef.current;
    if (!video || post.media.type !== "video") return;

    if (inView && autoplay) {
      void video.play().catch(() => undefined);
      return;
    }
    video.pause();
  }, [autoplay, inView, post.media.type, shouldLoadVideo]);

  return (
    <motion.section
      ref={cardRef}
      className={cn(
        "flex items-center justify-center transition-all duration-300",
        isReelsMode
          ? "h-[100svh] min-h-[100svh] snap-start bg-black px-0 py-0"
          : "min-h-0 bg-transparent px-3 py-8 sm:px-6 md:py-12"
      )}
      // Smooth slide-up animation on entry
      initial={{ opacity: 0.4, y: 28 }}
      animate={{ opacity: inView ? 1 : 0.72, y: inView ? 0 : 18 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <article
        className={cn(
          "grid w-full items-start gap-3",
          isReelsMode
            ? "h-full max-w-none items-center md:grid-cols-[minmax(0,440px)_84px] md:justify-center"
            : "max-w-xl grid-cols-1 md:max-w-2xl"
        )}
      >
        {!isReelsMode && (
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <Avatar size="sm" className="border border-border">
                <AvatarImage src={post.author.avatar} alt={post.author.name} />
                <AvatarFallback>{post.author.name.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-bold">{post.author.name}</p>
                  {post.author.verified && <BadgeCheck className="size-3.5 fill-sky-500 text-white" />}
                </div>
                <p className="truncate text-xs text-muted-foreground">{post.location}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-foreground">
              <MoreHorizontal className="size-4" />
            </Button>
          </div>
        )}

        <div className={cn("flex flex-col gap-3", !isReelsMode && "w-full rounded-2xl border bg-card shadow-sm overflow-hidden", isReelsMode && "h-full")}>
          <div
            className={cn(
              "relative mx-auto overflow-hidden bg-black transition-all duration-500",
              isReelsMode
                ? "h-full w-full max-w-none rounded-none border-0 md:aspect-[9/16] md:max-w-[460px] md:rounded-2xl md:border md:border-white/10"
                : "aspect-[4/5] w-full max-w-none md:rounded-none",
              post.media.type === "photo" ? post.palette.tint : "bg-zinc-950"
            )}
          >
            {showMediaSkeleton ? (
              <Skeleton className="absolute inset-0 rounded-none bg-zinc-900/35" />
            ) : null}

            {post.media.type === "photo" ? (
              <Image
                src={post.media.src}
                alt={post.media.alt}
                fill
                priority={index === 0}
                loading={index === 0 ? "eager" : "lazy"}
                sizes="(max-width: 768px) 100vw, 640px"
                className={cn(
                  "object-cover transition-opacity duration-500",
                  isPosterLoaded ? "opacity-100" : "opacity-0"
                )}
                onLoad={() => setIsPosterLoaded(true)}
              />
            ) : (
              <>
                <Image
                  src={post.media.poster}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  className={cn(
                    "object-cover transition-opacity duration-500",
                    isVideoLoaded ? "opacity-0" : "opacity-100"
                  )}
                  onLoad={() => setIsPosterLoaded(true)}
                />
                <video
                  ref={videoRef}
                  suppressHydrationWarning
                  aria-label={post.media.alt}
                  className={cn(
                    "h-full w-full object-cover transition-opacity duration-500",
                    isVideoLoaded ? "opacity-100" : "opacity-0"
                  )}
                  loop
                  muted={muted}
                  playsInline
                  poster={post.media.poster}
                  preload={shouldLoadVideo ? "metadata" : "none"}
                  onLoadedData={() => setIsVideoLoaded(true)}
                  onLoadedMetadata={() => {
                    if (inView && autoplay) {
                      void videoRef.current?.play().catch(() => undefined);
                    }
                  }}
                >
                  {shouldLoadVideo ? (
                    <source src={post.media.src} type="video/mp4" />
                  ) : null}
                </video>
              </>
            )}

            {isReelsMode && (
              <div
                className={cn(
                  "absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-4 text-white transition-opacity",
                  "md:flex hidden"
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar size="lg" className="border border-white/25">
                    <AvatarImage
                      src={post.author.avatar}
                      alt={`${post.author.name} avatar`}
                      loading="lazy"
                    />
                    <AvatarFallback>{post.author.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-semibold">
                        {post.author.name}
                      </p>
                      {post.author.verified ? (
                        <BadgeCheck className="size-4 fill-sky-400 text-white" />
                      ) : null}
                    </div>
                    <p className="truncate text-xs text-white/75">
                      @{post.author.username} - {post.location}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-white hover:bg-white/15 hover:text-white"
                  title="More"
                >
                  <MoreHorizontal />
                </Button>
              </div>
            )}

            <div
              className={cn(
                "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 pt-12 text-white transition-transform duration-300",
                isReelsMode ? "pb-[max(4.5rem,env(safe-area-inset-bottom))] pr-20" : "hidden"
              )}
            >
              {isReelsMode && (
                <div className="mb-4 flex items-center gap-3 md:hidden">
                  <Avatar className="size-9 border border-white/20">
                    <AvatarImage src={post.author.avatar} />
                    <AvatarFallback>{post.author.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-bold">{post.author.name}</p>
                      {post.author.verified && <BadgeCheck className="size-3.5 fill-sky-400 text-white" />}
                    </div>
                    <p className="truncate text-xs text-white/70">@{post.author.username}</p>
                  </div>
                  <Button size="xs" variant="outline" className="ml-2 h-7 border-white/20 bg-white/10 text-[10px] text-white hover:bg-white/20">
                    Follow
                  </Button>
                </div>
              )}

              <div className="mb-3 flex flex-wrap gap-1.5">
                <Badge className="border-white/10 bg-white/10 text-white/90 backdrop-blur-sm hover:bg-white/20">
                  {post.media.type === "video" ? post.media.duration : "Photo"}
                </Badge>
                {post.tags.slice(0, 2).map((tag) => (
                  <Badge
                    key={tag}
                    className="border-white/10 bg-white/10 text-white/90 backdrop-blur-sm hover:bg-white/20"
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
              <p className="line-clamp-3 text-sm leading-relaxed text-white/95">{post.caption}</p>
            </div>

            <div className="absolute right-4 top-4 flex flex-col gap-3 md:top-20">
              {post.media.type === "video" ? (
                <>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="bg-black/20 text-white backdrop-blur-md hover:bg-black/40 hover:text-white border border-white/10 rounded-full"
                    onClick={() => setMuted(!muted)}
                    title={muted ? "Unmute" : "Mute"}
                  >
                    {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                  </Button>
                  {!autoplay && isReelsMode && (
                    <div className="flex size-7 items-center justify-center rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10">
                      <Play className="size-3.5 fill-white" />
                    </div>
                  )}
                </>
              ) : (
                <div className="flex size-7 items-center justify-center rounded-full bg-black/20 text-white backdrop-blur-md border border-white/10">
                  <ImageIcon className="size-3.5" />
                </div>
              )}
            </div>

            {isReelsMode && (
              <div className="absolute bottom-[min(18%,140px)] right-3 z-20 flex flex-col items-center gap-5 text-white md:hidden">
                <MetricButton
                  active={isLiked}
                  label={isLiked ? "Unlike" : "Like"}
                  overlay
                  value={formatCount(displayedLikes)}
                  onClick={() => toggleLike(post.id)}
                >
                  <Heart
                    className={cn("transition-transform duration-300", isLiked && "fill-red-500 text-red-500 scale-110")}
                  />
                </MetricButton>
                <MetricButton
                  label="Comments"
                  overlay
                  value={formatCount(post.comments + localComments.length)}
                  onClick={onOpenComments}
                >
                  <MessageCircle className="transition-transform active:scale-110" />
                </MetricButton>
                <MetricButton
                  active={isSaved}
                  label={isSaved ? "Unsave" : "Save"}
                  overlay
                  value={formatCount(displayedSaves)}
                  onClick={() => toggleSave(post.id)}
                >
                  <Bookmark
                    className={cn("transition-transform duration-300", isSaved && "fill-teal-400 text-teal-400 scale-110")}
                  />
                </MetricButton>
              </div>
            )}
          </div>

          {!isReelsMode && (
            <div className="flex flex-col gap-3 p-4 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <MetricButton
                    active={isLiked}
                    label={isLiked ? "Unlike" : "Like"}
                    value={formatCount(displayedLikes)}
                    onClick={() => toggleLike(post.id)}
                  >
                    <Heart className={cn("size-6", isLiked && "fill-red-500 text-red-500")} />
                  </MetricButton>
                  <MetricButton
                    label="Comments"
                    value={formatCount(post.comments + localComments.length)}
                    onClick={onOpenComments}
                  >
                    <MessageCircle className="size-6" />
                  </MetricButton>
                  <Button variant="ghost" size="icon-lg" className="hover:bg-muted">
                    <Send className="size-6" />
                  </Button>
                </div>
                <MetricButton
                  active={isSaved}
                  label={isSaved ? "Unsave" : "Save"}
                  value={formatCount(displayedSaves)}
                  onClick={() => toggleSave(post.id)}
                >
                  <Bookmark className={cn("size-6", isSaved && "fill-teal-600 text-teal-600")} />
                </MetricButton>
              </div>
              
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex gap-2 text-sm leading-relaxed">
                  <span className="font-bold whitespace-nowrap">{post.author.username}</span>
                  <span className="text-muted-foreground line-clamp-2">{post.caption}</span>
                </div>
                {post.comments > 0 && (
                  <button onClick={onOpenComments} className="w-fit text-sm text-muted-foreground hover:text-foreground transition-colors">
                    View all {post.comments} comments
                  </button>
                )}
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  {post.postedAt}
                </p>
              </div>
            </div>
          )}
        </div>

        {isReelsMode && (
          <div
            className={cn(
              "mx-auto flex w-full max-w-[438px] items-center justify-between rounded-xl border p-2 shadow-sm backdrop-blur transition-colors duration-500 md:h-[calc(100svh-4rem)] md:max-h-[820px] md:min-h-[520px] md:w-auto md:flex-col",
              "border-white/10 bg-zinc-900/50 text-white md:bg-zinc-900/80",
              "hidden md:flex"
            )}
          >
            <div className="flex flex-col items-center gap-3">
              <MetricButton
                active={isLiked}
                label={isLiked ? "Unlike" : "Like"}
                value={formatCount(displayedLikes)}
                onClick={() => toggleLike(post.id)}
                direction="col"
              >
                <Heart
                  className={cn(
                    isLiked && "fill-red-500 text-red-500"
                  )}
                />
              </MetricButton>
              <MetricButton 
                label="Comments" 
                value={formatCount(post.comments + localComments.length)} 
                onClick={onOpenComments}
                direction="col"
              >
                <MessageCircle />
              </MetricButton>
              <MetricButton
                active={isSaved}
                label={isSaved ? "Unsave" : "Save"}
                value={formatCount(displayedSaves)}
                onClick={() => toggleSave(post.id)}
                direction="col"
              >
                <Bookmark
                  className={cn(
                    isSaved && "fill-teal-600 text-teal-600"
                  )}
                />
              </MetricButton>
            </div>

            <div className="hidden w-full rounded-md bg-muted p-2 text-center md:block">
              <p className="text-xs font-medium text-foreground">{post.postedAt}</p>
              <p className="text-[11px] text-muted-foreground">#{index + 1}</p>
            </div>
          </div>
        )}
      </article>
    </motion.section>
  );
}

function MetricButton({
  active,
  children,
  direction,
  label,
  onClick,
  overlay = false,
  value,
}: {
  active?: boolean;
  children: ReactNode;
  direction?: "row" | "col";
  label: string;
  onClick?: () => void;
  overlay?: boolean;
  value: string;
}) {
  const finalDirection = direction || (overlay ? "col" : "row");

  return (
    <div className={cn(
      "flex items-center gap-1.5",
      finalDirection === "col" ? "flex-col" : "flex-row"
    )}>
      <Button
        type="button"
        variant={active ? "secondary" : "ghost"}
        size="icon-lg"
        onClick={onClick}
        title={label}
        aria-label={label}
        className={cn(
          "transition-all duration-300",
          overlay
            ? "border border-white/15 bg-black/25 text-white backdrop-blur hover:bg-black/40 hover:text-white"
            : "hover:bg-muted",
          !overlay && active && "bg-secondary text-secondary-foreground"
        )}
      >
        {children}
      </Button>
      <span
        className={cn(
          "text-xs font-semibold",
          overlay ? "text-white drop-shadow" : "text-foreground"
        )}
      >
        {value}
      </span>
    </div>
  );
}
