"use client";

import Image from "next/image";
import { FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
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

import { commentSchema } from "../schemas";
import type { FeedPost } from "../types";
import { cn } from "@/lib/utils";
import { useFeedStore } from "../store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type MediaCardProps = {
  index: number;
  mode?: "home" | "reels";
  post: FeedPost;
  onOpenComments?: () => void;
};

const formatCount = (count: number) =>
  new Intl.NumberFormat("en", {
    notation: count > 9999 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(count);

export function MediaCard({
  index,
  mode = "home",
  onOpenComments,
  post,
}: MediaCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inView = useInView(cardRef, { amount: 0.68, margin: "120px 0px" });
  const [isPosterLoaded, setIsPosterLoaded] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const activePostId = useFeedStore((state) => state.activePostId);
  const autoplay = useFeedStore((state) => state.autoplay);
  const commentsByPost = useFeedStore((state) => state.commentsByPost);
  const likedPostIds = useFeedStore((state) => state.likedPostIds);
  const muted = useFeedStore((state) => state.muted);
  const savedPostIds = useFeedStore((state) => state.savedPostIds);
  const addComment = useFeedStore((state) => state.addComment);
  const setActivePost = useFeedStore((state) => state.setActivePost);
  const setMuted = useFeedStore((state) => state.setMuted);
  const toggleLike = useFeedStore((state) => state.toggleLike);
  const toggleSave = useFeedStore((state) => state.toggleSave);

  const isActive = activePostId === post.id;
  const isLiked = likedPostIds.includes(post.id);
  const isSaved = savedPostIds.includes(post.id);
  const localComments = commentsByPost[post.id] ?? [];
  const displayedLikes = post.likes + (isLiked ? 1 : 0);
  const displayedSaves = post.saves + (isSaved ? 1 : 0);
  const shouldLoadVideo = post.media.type === "video" && (inView || isActive);
  const showMediaSkeleton =
    post.media.type === "photo"
      ? !isPosterLoaded
      : !isPosterLoaded && !isVideoLoaded;
  const isReelsMode = mode === "reels";

  useEffect(() => {
    if (inView) {
      setActivePost(post.id);
    }
  }, [inView, post.id, setActivePost]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || post.media.type !== "video") {
      return;
    }

    if (inView && autoplay) {
      void video.play().catch(() => undefined);
      return;
    }

    video.pause();
  }, [autoplay, inView, post.media.type, shouldLoadVideo]);

  function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = commentSchema.safeParse({
      postId: post.id,
      message: comment,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your comment.");
      return;
    }

    addComment(post.id, result.data.message);
    setComment("");
    setError(null);
  }

  return (
    <motion.section
      ref={cardRef}
      className={cn(
        "flex min-h-[100svh] snap-start items-center justify-center",
        isReelsMode ? "bg-black px-0 py-0 md:px-6 md:py-16" : "px-3 py-16 sm:px-6"
      )}
      initial={{ opacity: 0.4, y: 28 }}
      animate={{ opacity: inView ? 1 : 0.72, y: inView ? 0 : 18 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <article
        className={cn(
          "grid w-full items-center gap-3",
          isReelsMode
            ? "h-svh max-w-none md:h-auto md:max-w-5xl md:grid-cols-[minmax(0,440px)_84px]"
            : "max-w-5xl md:grid-cols-[minmax(0,440px)_84px]"
        )}
      >
        <div
          className={cn(
            "relative mx-auto overflow-hidden bg-black shadow-xl shadow-black/10",
            isReelsMode
              ? "h-svh min-h-[100svh] w-full max-w-none rounded-none border-0 md:aspect-[9/16] md:h-[calc(100svh-8rem)] md:max-h-[780px] md:min-h-[520px] md:max-w-[438px] md:rounded-lg md:border"
              : "aspect-[9/16] h-[min(76svh,680px)] min-h-[420px] max-h-[780px] w-full max-w-[438px] rounded-lg border sm:h-[calc(100svh-8rem)] sm:min-h-[520px]",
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
              sizes="(max-width: 768px) 94vw, 438px"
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
                sizes="(max-width: 768px) 94vw, 438px"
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

          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-4 text-white">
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

          <div
            className={cn(
              "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-4 text-white",
              isReelsMode && "pb-[max(1rem,env(safe-area-inset-bottom))] pr-20"
            )}
          >
            <div className="mb-3 flex flex-wrap gap-1.5">
              <Badge className="border-white/15 bg-white/15 text-white hover:bg-white/20">
                {post.media.type === "video" ? post.media.duration : "Photo"}
              </Badge>
              {post.tags.slice(0, 2).map((tag) => (
                <Badge
                  key={tag}
                  className="border-white/15 bg-white/15 text-white hover:bg-white/20"
                >
                  #{tag}
                </Badge>
              ))}
            </div>
            <p className="text-sm leading-6 text-white/92">{post.caption}</p>
            <form
              className="mt-4 flex items-center gap-2"
              onSubmit={handleCommentSubmit}
            >
              <Input
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                className="h-9 border-white/15 bg-white/15 text-white placeholder:text-white/55 focus-visible:ring-white/40"
                placeholder="Add a comment"
                aria-label={`Comment on ${post.author.name}'s post`}
              />
              <Button
                type="submit"
                size="icon-lg"
                className="bg-white text-black hover:bg-white/90"
                title="Post comment"
              >
                <Send />
              </Button>
            </form>
            <AnimatePresence>
              {error ? (
                <motion.p
                  className="mt-2 text-xs text-red-200"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                >
                  {error}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

          {post.media.type === "video" ? (
            <div className="absolute right-4 top-20 flex gap-2">
              <Button
                variant="ghost"
                size="icon-sm"
                className="bg-black/30 text-white backdrop-blur hover:bg-black/45 hover:text-white"
                onClick={() => setMuted(!muted)}
                title={muted ? "Unmute" : "Mute"}
              >
                {muted ? <VolumeX /> : <Volume2 />}
              </Button>
              {!autoplay ? (
                <div className="flex size-8 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur">
                  <Play className="size-4 fill-white" />
                </div>
              ) : null}
            </div>
          ) : (
            <div className="absolute right-4 top-20 flex size-8 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur">
              <ImageIcon className="size-4" />
            </div>
          )}

          {isReelsMode ? (
            <div className="absolute bottom-28 right-3 z-20 flex flex-col items-center gap-3 text-white md:hidden">
              <MetricButton
                active={isLiked}
                label={isLiked ? "Unlike" : "Like"}
                overlay
                value={formatCount(displayedLikes)}
                onClick={() => toggleLike(post.id)}
              >
                <Heart
                  className={cn(isLiked && "fill-red-500 text-red-500")}
                />
              </MetricButton>
              <MetricButton
                label="Comments"
                overlay
                value={formatCount(post.comments + localComments.length)}
                onClick={onOpenComments}
              >
                <MessageCircle />
              </MetricButton>
              <MetricButton
                active={isSaved}
                label={isSaved ? "Unsave" : "Save"}
                overlay
                value={formatCount(displayedSaves)}
                onClick={() => toggleSave(post.id)}
              >
                <Bookmark
                  className={cn(isSaved && "fill-teal-400 text-teal-400")}
                />
              </MetricButton>
            </div>
          ) : null}
        </div>

        <div
          className={cn(
            "mx-auto flex w-full max-w-[438px] items-center justify-between rounded-lg border bg-card/90 p-2 shadow-sm backdrop-blur md:h-[calc(100svh-8rem)] md:max-h-[780px] md:min-h-[520px] md:w-auto md:flex-col md:bg-card",
            isReelsMode && "hidden md:flex"
          )}
        >
          <div className="flex items-center gap-1 md:flex-col md:gap-3">
            <MetricButton
              active={isLiked}
              label={isLiked ? "Unlike" : "Like"}
              value={formatCount(displayedLikes)}
              onClick={() => toggleLike(post.id)}
            >
              <Heart
                className={cn(
                  isLiked && "fill-red-500 text-red-500"
                )}
              />
            </MetricButton>
            <MetricButton label="Comments" value={formatCount(post.comments + localComments.length)} onClick={onOpenComments}>
              <MessageCircle />
            </MetricButton>
            <MetricButton
              active={isSaved}
              label={isSaved ? "Unsave" : "Save"}
              value={formatCount(displayedSaves)}
              onClick={() => toggleSave(post.id)}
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
      </article>
    </motion.section>
  );
}

function MetricButton({
  active,
  children,
  label,
  onClick,
  overlay = false,
  value,
}: {
  active?: boolean;
  children: ReactNode;
  label: string;
  onClick?: () => void;
  overlay?: boolean;
  value: string;
}) {
  return (
    <div className="flex min-w-16 items-center gap-1.5 md:min-w-0 md:flex-col">
      <Button
        type="button"
        variant={active ? "secondary" : "ghost"}
        size="icon-lg"
        onClick={onClick}
        title={label}
        aria-label={label}
        className={cn(
          overlay
            ? "border border-white/15 bg-black/25 text-white backdrop-blur hover:bg-black/40 hover:text-white"
            : "bg-card hover:bg-muted"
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
