import type { Metadata } from "next";
import { SocialFeedApp } from "@/features/feed/components/social-feed-app";

export const metadata: Metadata = {
  title: "Explore | Pulse Reel",
  description: "Discover new creators and content on Pulse Reel.",
};

export default function ExplorePage() {
  return <SocialFeedApp mode="explore" />;
}
