"use client";

import { create } from "zustand";

import { feedPosts } from "../data";
import type { FeedFilter, FeedPost } from "../types";

type FeedState = {
  activePostId: string;
  autoplay: boolean;
  commentsByPost: Record<string, string[]>;
  filter: FeedFilter;
  likedPostIds: string[];
  muted: boolean;
  posts: FeedPost[];
  savedPostIds: string[];
  visibleCount: number;
  addComment: (postId: string, message: string) => void;
  addPost: (post: FeedPost) => void;
  loadMore: () => void;
  setActivePost: (postId: string) => void;
  setAutoplay: (autoplay: boolean) => void;
  setFilter: (filter: FeedFilter) => void;
  setMuted: (muted: boolean) => void;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
};

const toggleId = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];

export const useFeedStore = create<FeedState>((set) => ({
  activePostId: "post-001",
  autoplay: true,
  commentsByPost: {},
  filter: "all",
  likedPostIds: [],
  muted: true,
  posts: feedPosts,
  savedPostIds: [],
  visibleCount: 4,
  addComment: (postId, message) =>
    set((state) => ({
      commentsByPost: {
        ...state.commentsByPost,
        [postId]: [...(state.commentsByPost[postId] ?? []), message],
      },
    })),
  addPost: (post) =>
    set((state) => ({
      posts: [post, ...state.posts],
    })),
  loadMore: () =>
    set((state) => ({
      visibleCount: state.visibleCount + 2,
    })),
  setActivePost: (activePostId) => set({ activePostId }),
  setAutoplay: (autoplay) => set({ autoplay }),
  setFilter: (filter) => set({ filter, visibleCount: 4 }),
  setMuted: (muted) => set({ muted }),
  toggleLike: (postId) =>
    set((state) => ({
      likedPostIds: toggleId(state.likedPostIds, postId),
    })),
  toggleSave: (postId) =>
    set((state) => ({
      savedPostIds: toggleId(state.savedPostIds, postId),
    })),
}));
