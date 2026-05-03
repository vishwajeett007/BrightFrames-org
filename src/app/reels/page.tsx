import type { Metadata } from "next";

import { SocialFeedApp } from "@/features/feed";

export const metadata: Metadata = {
  title: "Reels | Pulse Reel",
  description: "Full-screen mobile reels in Pulse Reel.",
};

export default function ReelsPage() {
  return <SocialFeedApp mode="reels" />;
}
