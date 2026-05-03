import { z } from "zod";

import { feedPostSchema } from "../schemas";

export const feedPosts = z.array(feedPostSchema).parse([
  {
    id: "post-001",
    author: {
      name: "Maya Chen",
      username: "maya.chen",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80",
      verified: true,
    },
    location: "Seoul Studio",
    caption: "Soft launch shots for the spring capsule.",
    tags: ["fashion", "studio", "launch"],
    likes: 18420,
    comments: 428,
    saves: 2104,
    postedAt: "12m",
    palette: {
      accent: "#ef4444",
      tint: "bg-red-50",
    },
    media: {
      type: "photo",
      src: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1080&q=85",
      alt: "Editorial fashion portrait in a bright studio",
      width: 1080,
      height: 1350,
    },
  },
  {
    id: "post-002",
    author: {
      name: "Noah Banks",
      username: "noahframes",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
      verified: false,
    },
    location: "Botanical Walk",
    caption: "A slow reel for color, light, and motion testing.",
    tags: ["motion", "nature", "reel"],
    likes: 9820,
    comments: 219,
    saves: 1302,
    postedAt: "28m",
    palette: {
      accent: "#14b8a6",
      tint: "bg-teal-50",
    },
    media: {
      type: "video",
      src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      poster:
        "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1080&q=85",
      alt: "Close-up flower video with shallow depth of field",
      duration: "0:05",
    },
  },
  {
    id: "post-003",
    author: {
      name: "Ira Sato",
      username: "irasato",
      avatar:
        "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=160&q=80",
      verified: true,
    },
    location: "Osaka Night Market",
    caption: "Neon, steam, and the best late plate in the lane.",
    tags: ["food", "night", "travel"],
    likes: 33410,
    comments: 884,
    saves: 7420,
    postedAt: "47m",
    palette: {
      accent: "#a855f7",
      tint: "bg-purple-50",
    },
    media: {
      type: "photo",
      src: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1080&q=85",
      alt: "Table of colorful dishes in warm restaurant light",
      width: 1080,
      height: 1350,
    },
  },
  {
    id: "post-004",
    author: {
      name: "Elena Cruz",
      username: "elena.moves",
      avatar:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80",
      verified: true,
    },
    location: "Downtown Run",
    caption: "Cutting a launch teaser from today's pavement session.",
    tags: ["sport", "city", "video"],
    likes: 21410,
    comments: 510,
    saves: 2780,
    postedAt: "1h",
    palette: {
      accent: "#f97316",
      tint: "bg-orange-50",
    },
    media: {
      type: "video",
      src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
      poster:
        "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=1080&q=85",
      alt: "Action sports reel in an urban setting",
      duration: "0:15",
    },
  },
  {
    id: "post-005",
    author: {
      name: "Ari Bloom",
      username: "ari.bloom",
      avatar:
        "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=160&q=80",
      verified: false,
    },
    location: "Lisbon Rooftop",
    caption: "Gold hour edits before the client review.",
    tags: ["photo", "city", "sunset"],
    likes: 12470,
    comments: 306,
    saves: 1890,
    postedAt: "2h",
    palette: {
      accent: "#eab308",
      tint: "bg-yellow-50",
    },
    media: {
      type: "photo",
      src: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1080&q=85",
      alt: "Sunset landscape over a dramatic ridge",
      width: 1080,
      height: 1350,
    },
  },
  {
    id: "post-006",
    author: {
      name: "Priya Raman",
      username: "priyashoots",
      avatar:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80",
      verified: true,
    },
    location: "Product Lab",
    caption: "Pack-shot layout for the weekend drop.",
    tags: ["product", "commerce", "drop"],
    likes: 17780,
    comments: 354,
    saves: 5031,
    postedAt: "3h",
    palette: {
      accent: "#2563eb",
      tint: "bg-blue-50",
    },
    media: {
      type: "photo",
      src: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1080&q=85",
      alt: "Minimal product watch composition on a pastel surface",
      width: 1080,
      height: 1350,
    },
  },
  {
    id: "post-007",
    author: {
      name: "Jon Bell",
      username: "jonbell",
      avatar:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80",
      verified: false,
    },
    location: "Open Road",
    caption: "A short travel cut for story pacing.",
    tags: ["travel", "road", "video"],
    likes: 10440,
    comments: 190,
    saves: 991,
    postedAt: "4h",
    palette: {
      accent: "#0f766e",
      tint: "bg-emerald-50",
    },
    media: {
      type: "video",
      src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      poster:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1080&q=85",
      alt: "Travel video from an open landscape",
      duration: "0:15",
    },
  },
]);
