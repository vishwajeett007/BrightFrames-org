import type { Metadata } from "next";
import { SocialFeedApp } from "@/features/feed/components/social-feed-app";

export const metadata: Metadata = {
  title: "Library | Pulse Reel",
  description: "Your collection of saved reels and posts on Pulse Reel.",
};

export default function LibraryPage() {
  return <SocialFeedApp mode="library" />;
}
