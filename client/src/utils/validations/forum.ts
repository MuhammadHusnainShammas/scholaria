import { z } from "zod";
import { FORUM_FLAIRS } from "../forumHelpers";
import type { ForumFlair } from "../../types/forum";

const FLAIR_TUPLE = FORUM_FLAIRS as [ForumFlair, ...ForumFlair[]];

export const createPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Post title must be at least 5 characters.")
    .max(160, "Post title cannot exceed 160 characters."),
  content: z
    .string()
    .trim()
    .min(10, "Post content must be at least 10 characters."),
  flair: z.enum(FLAIR_TUPLE, {
    error: "Please select a valid flair.",
  }),
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty.")
    .max(2000, "Comment cannot exceed 2000 characters."),
});

export type CreatePostFormData = z.infer<typeof createPostSchema>;
export type CommentFormData = z.infer<typeof commentSchema>;

export function validateCreatePost(input: {
  title: string;
  content: string;
  flair: string;
}): Record<string, string> {
  const result = createPostSchema.safeParse(input);
  if (result.success) return {};

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

export function validateComment(content: string): string | null {
  const result = commentSchema.safeParse({ content });
  if (result.success) return null;
  return result.error.issues[0]?.message ?? "Invalid comment.";
}
