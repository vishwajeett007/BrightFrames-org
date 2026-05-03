"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Send, Video } from "lucide-react";

import { draftPostSchema } from "../schemas";
import { useFeedStore } from "../store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export function ComposePanel() {
  const [creator, setCreator] = useState("Vishwajeet");
  const [caption, setCaption] = useState("");
  const [mediaType, setMediaType] = useState<"photo" | "video">("photo");
  const [draftCount, setDraftCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const addPost = useFeedStore((state) => state.addPost);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    const result = draftPostSchema.safeParse({
      creator,
      caption,
      mediaType,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check the draft.");
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const data = (await res.json()) as { url: string };

      addPost({
        id: `post-${Date.now()}`,
        author: {
          name: creator,
          username: creator.toLowerCase().replace(/\s+/g, ""),
          avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80",
          verified: false,
        },
        location: "Uploaded via API",
        caption,
        tags: ["upload", mediaType],
        likes: 0,
        comments: 0,
        saves: 0,
        postedAt: "Just now",
        palette: {
          accent: "#3b82f6",
          tint: "bg-blue-50",
        },
        media: mediaType === "photo" ? {
          type: "photo",
          src: data.url,
          alt: caption,
          width: 1080,
          height: 1080,
        } : {
          type: "video",
          src: data.url,
          poster: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1080&q=80",
          alt: caption,
          duration: "0:10"
        },
      });

      setCaption("");
      setFile(null);
      setDraftCount((count) => count + 1);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <section className="rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">Creator Draft</p>
          <p className="text-xs text-muted-foreground">{draftCount} queued</p>
        </div>
        <Button size="icon-sm" variant="secondary" title="Send draft">
          <Send />
        </Button>
      </div>

      <form className="space-y-3" onSubmit={handleSubmit}>
        <Input
          value={creator}
          onChange={(event) => setCreator(event.target.value)}
          placeholder="Creator"
          aria-label="Creator"
        />
        <Tabs
          value={mediaType}
          onValueChange={(value) => setMediaType(value as "photo" | "video")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="photo" className="gap-2">
              <ImagePlus className="size-4" />
              Photo
            </TabsTrigger>
            <TabsTrigger value="video" className="gap-2">
              <Video className="size-4" />
              Video
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <Input
          type="file"
          accept={mediaType === "photo" ? "image/*" : "video/*"}
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          aria-label="Media File"
        />
        <Textarea
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="Caption"
          aria-label="Caption"
          className="min-h-28 resize-none"
        />
        <Button type="submit" className="w-full" disabled={isUploading}>
          {isUploading ? "Uploading..." : "Publish Post"}
        </Button>
      </form>

      <AnimatePresence>
        {error ? (
          <motion.p
            className="mt-3 text-xs text-destructive"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
