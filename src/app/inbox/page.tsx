import type { Metadata } from "next";
import { SocialFeedApp } from "@/features/feed/components/social-feed-app";

export const metadata: Metadata = {
  title: "Inbox | Pulse Reel",
  description: "Your messages and notifications on Pulse Reel.",
};

export default function InboxPage() {
  return <SocialFeedApp mode="home" />; // Inbox can be handled by home mode for now or a specific view
}
