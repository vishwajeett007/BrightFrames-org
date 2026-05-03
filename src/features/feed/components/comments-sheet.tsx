import { type FormEvent, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Send, X } from "lucide-react";
import { useFeedStore } from "../store";
import { commentSchema } from "../schemas";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CommentsSheetProps {
  postId: string | null;
  onClose: () => void;
}

export function CommentsSheet({ postId, onClose }: CommentsSheetProps) {
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const commentsByPost = useFeedStore((state) => state.commentsByPost);
  const addComment = useFeedStore((state) => state.addComment);
  const dragControls = useDragControls();

  const comments = postId ? commentsByPost[postId] ?? [] : [];

  function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!postId) return;

    const result = commentSchema.safeParse({
      postId,
      message: comment,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your comment.");
      return;
    }

    addComment(postId, result.data.message);
    setComment("");
    setError(null);
  }

  return (
    <AnimatePresence>
      {postId && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{
              type: "spring",
              damping: 25,
              stiffness: 300,
              mass: 0.8,
            }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={(event, info) => {
              if (info.offset.y > 100 || info.velocity.y > 500) {
                onClose();
              }
            }}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] min-h-[50vh] flex-col rounded-t-3xl border-t bg-card text-card-foreground shadow-2xl md:left-1/2 md:w-[480px] md:-translate-x-1/2 overflow-hidden"
          >
            <div
              className="flex w-full cursor-grab items-center justify-center pb-2 pt-4 active:cursor-grabbing"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div className="h-1.5 w-12 rounded-full bg-muted-foreground/30" />
            </div>

            <div className="flex items-center justify-between border-b px-6 pb-4 pt-2">
              <h2 className="text-lg font-bold">Comments</h2>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                <X className="size-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 pb-24">
              {comments.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                  <p>No comments yet.</p>
                  <p className="text-sm">Be the first to comment!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {comments.map((comment, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex gap-3"
                    >
                      <Avatar size="sm">
                        <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80" />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">You</span>
                          <span className="text-xs text-muted-foreground">Just now</span>
                        </div>
                        <p className="mt-1 text-sm">{comment}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            <div className="absolute inset-x-0 bottom-0 border-t bg-card/95 p-4 backdrop-blur-md">
              <form
                className="flex items-center gap-2"
                onSubmit={handleCommentSubmit}
              >
                <Avatar size="sm" className="hidden sm:flex">
                  <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80" />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
                <div className="relative flex-1">
                  <Input
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    className="h-10 pr-10 focus-visible:ring-primary/30"
                    placeholder="Add a comment..."
                    aria-label="Add a comment"
                  />
                  <Button
                    type="submit"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 size-8 -translate-y-1/2 text-primary hover:bg-transparent"
                    disabled={!comment.trim()}
                  >
                    <Send className="size-4" />
                  </Button>
                </div>
              </form>
              <AnimatePresence>
                {error ? (
                  <motion.p
                    className="mt-2 px-1 text-xs text-destructive"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                  >
                    {error}
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
