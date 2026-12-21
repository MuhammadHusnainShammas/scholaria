import { z } from 'zod';
import { FORUM_FLAIRS, ForumFlair } from '../models/ForumPost';

const FLAIR_TUPLE = FORUM_FLAIRS as [ForumFlair, ...ForumFlair[]];
const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const createPostSchema = z.object({
    title: z
        .string()
        .trim()
        .min(5, 'Post title must be at least 5 characters.')
        .max(160, 'Post title cannot exceed 160 characters.'),
    content: z
        .string()
        .trim()
        .min(10, 'Post content must be at least 10 characters.'),
    flair: z.enum(FLAIR_TUPLE, {
        error: 'Please select a valid flair.',
    }),
});

export const updatePostSchema = createPostSchema
    .partial()
    .refine(
        (data) =>
            data.title !== undefined ||
            data.content !== undefined ||
            data.flair !== undefined,
        { message: 'At least one field (title, content, flair) must be provided.' }
    );

export const createCommentSchema = z.object({
    content: z
        .string()
        .trim()
        .min(1, 'Comment cannot be empty.')
        .max(2000, 'Comment cannot exceed 2000 characters.'),
    parentCommentId: z
        .string()
        .regex(objectIdRegex, 'Invalid parentCommentId')
        .nullable()
        .optional(),
});

export const updateCommentSchema = z.object({
    content: z
        .string()
        .trim()
        .min(1, 'Comment cannot be empty.')
        .max(2000, 'Comment cannot exceed 2000 characters.'),
});

export const voteSchema = z.object({
    targetId: z.string().regex(objectIdRegex, 'Invalid targetId'),
    targetType: z.enum(['POST', 'COMMENT']),
    value: z.union([z.literal(1), z.literal(-1)]),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;
export type VoteInput = z.infer<typeof voteSchema>;
