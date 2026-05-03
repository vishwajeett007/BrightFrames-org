import type { z } from "zod";

import type { feedPostSchema } from "../schemas/feed.schema";

export type FeedPost = z.infer<typeof feedPostSchema>;
export type FeedFilter = "all" | "photos" | "videos";
