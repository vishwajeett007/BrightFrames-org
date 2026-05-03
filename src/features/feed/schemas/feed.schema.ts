import { z } from "zod";

const authorSchema = z.object({
  name: z.string().min(1),
  username: z.string().min(1),
  avatar: z.string().url(),
  verified: z.boolean().default(false),
});

const imageMediaSchema = z.object({
  type: z.literal("photo"),
  src: z.string().url(),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const videoMediaSchema = z.object({
  type: z.literal("video"),
  src: z.string().url(),
  poster: z.string().url(),
  alt: z.string().min(1),
  duration: z.string().min(1),
});

export const feedPostSchema = z.object({
  id: z.string().min(1),
  author: authorSchema,
  location: z.string().min(1),
  caption: z.string().min(1),
  tags: z.array(z.string().min(1)),
  likes: z.number().int().nonnegative(),
  comments: z.number().int().nonnegative(),
  saves: z.number().int().nonnegative(),
  postedAt: z.string().min(1),
  palette: z.object({
    accent: z.string().min(1),
    tint: z.string().min(1),
  }),
  media: z.discriminatedUnion("type", [imageMediaSchema, videoMediaSchema]),
});

export const commentSchema = z.object({
  postId: z.string().min(1),
  message: z
    .string()
    .trim()
    .min(2, "Comment needs at least 2 characters.")
    .max(160, "Keep comments under 160 characters."),
});

export const draftPostSchema = z.object({
  creator: z
    .string()
    .trim()
    .min(2, "Creator name needs at least 2 characters."),
  caption: z
    .string()
    .trim()
    .min(8, "Caption needs at least 8 characters.")
    .max(220, "Caption must stay under 220 characters."),
  mediaType: z.enum(["photo", "video"]),
});
