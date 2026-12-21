import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import ForumComment, { IForumComment } from '../models/ForumComment';
import ForumPost, { IForumPost } from '../models/ForumPost';
import ForumVote from '../models/ForumVote';
import StudentProfile from '../models/StudentProfile';
import { StudentDisplayPreference, UserRole } from '../models/User';
import {
    CreateCommentInput,
    CreatePostInput,
    UpdateCommentInput,
    UpdatePostInput,
    VoteInput,
} from '../validators/forumValidator';

interface PopulatedAuthor {
    _id: mongoose.Types.ObjectId;
    name: string;
    role: UserRole;
    profilePicture?: string;
    displayPreference?: StudentDisplayPreference;
}

const buildRollNumberMap = async (
    userIds: string[]
): Promise<Map<string, string>> => {
    const uniqueIds = Array.from(new Set(userIds));
    if (uniqueIds.length === 0) return new Map();

    const profiles = await StudentProfile.find({
        user: { $in: uniqueIds },
    }).select('user rollNumber');

    const map = new Map<string, string>();
    for (const p of profiles) {
        map.set(p.user.toString(), p.rollNumber);
    }
    return map;
};

const serializeAuthor = (
    author: PopulatedAuthor,
    rollMap: Map<string, string>
) => {
    const id = author._id.toString();
    return {
        id,
        name: author.name,
        rollNumber: rollMap.get(id),
        role: author.role,
        profilePicture: author.profilePicture,
        displayPreference:
            author.role === 'STUDENT'
                ? (author.displayPreference ?? 'both')
                : undefined,
    };
};

const serializePost = (post: IForumPost, rollMap: Map<string, string>) => {
    const author = post.author as unknown as PopulatedAuthor;
    return {
        id: post._id.toString(),
        title: post.title,
        content: post.content,
        flair: post.flair,
        author: serializeAuthor(author, rollMap),
        createdAt: post.createdAt.toISOString(),
        updatedAt: post.updatedAt.toISOString(),
        voteScore: post.voteScore,
        commentCount: post.commentCount,
    };
};

const serializeComment = (
    comment: IForumComment,
    rollMap: Map<string, string>
) => {
    const author = comment.author as unknown as PopulatedAuthor;
    return {
        id: comment._id.toString(),
        postId: comment.post.toString(),
        parentCommentId: comment.parentComment
            ? comment.parentComment.toString()
            : null,
        content: comment.content,
        author: serializeAuthor(author, rollMap),
        createdAt: comment.createdAt.toISOString(),
        updatedAt: comment.updatedAt.toISOString(),
        voteScore: comment.voteScore,
    };
};

const getUserVotesMap = async (
    userId: string,
    targetIds?: mongoose.Types.ObjectId[]
): Promise<Record<string, 1 | -1>> => {
    const filter: Record<string, unknown> = { user: userId };
    if (targetIds && targetIds.length > 0) {
        filter.targetId = { $in: targetIds };
    }
    const votes = await ForumVote.find(filter).select('targetId value');
    const map: Record<string, 1 | -1> = {};
    for (const v of votes) {
        map[v.targetId.toString()] = v.value;
    }
    return map;
};

// @desc    List forum posts (with optional flair, search, sort) + userVotes
// @route   GET /api/forum/posts
// @access  Protected
export const getForumPosts = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { flair, search, sort = 'new' } = req.query;

        const filter: Record<string, unknown> = {};
        if (typeof flair === 'string' && flair.trim() && flair !== 'ALL') {
            filter.flair = flair.trim();
        }
        if (typeof search === 'string' && search.trim()) {
            const regex = new RegExp(search.trim(), 'i');
            filter.$or = [{ title: regex }, { content: regex }];
        }

        let sortSpec: Record<string, 1 | -1> = { createdAt: -1 };
        if (sort === 'top') {
            sortSpec = { voteScore: -1, createdAt: -1 };
        } else if (sort === 'most_discussed') {
            sortSpec = { commentCount: -1, createdAt: -1 };
        } else if (sort === 'trending') {
            sortSpec = { voteScore: -1, commentCount: -1, createdAt: -1 };
        }

        const posts = await ForumPost.find(filter)
            .sort(sortSpec)
            .populate('author', 'name role profilePicture displayPreference');

        const authorIds = posts
            .map((p) => (p.author as unknown as PopulatedAuthor)?._id?.toString())
            .filter((id): id is string => Boolean(id));

        const rollMap = await buildRollNumberMap(authorIds);
        const userVotes = await getUserVotesMap(
            req.user!.userId,
            posts.map((p) => p._id as mongoose.Types.ObjectId)
        );

        res.status(200).json({
            success: true,
            count: posts.length,
            posts: posts.map((p) => serializePost(p, rollMap)),
            userVotes,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single post + flat comments list + userVotes
// @route   GET /api/forum/posts/:id
// @access  Protected
export const getForumPostById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = String(req.params.id);
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid post ID' });
            return;
        }

        const post = await ForumPost.findById(id).populate(
            'author',
            'name role profilePicture displayPreference'
        );
        if (!post) {
            res.status(404).json({ success: false, message: 'Post not found' });
            return;
        }

        const comments = await ForumComment.find({ post: post._id })
            .sort({ createdAt: 1 })
            .populate('author', 'name role profilePicture displayPreference');

        const authorIds: string[] = [];
        const postAuthor = post.author as unknown as PopulatedAuthor;
        if (postAuthor?._id) authorIds.push(postAuthor._id.toString());
        for (const c of comments) {
            const ca = c.author as unknown as PopulatedAuthor;
            if (ca?._id) authorIds.push(ca._id.toString());
        }

        const rollMap = await buildRollNumberMap(authorIds);
        const targetIds: mongoose.Types.ObjectId[] = [
            post._id as mongoose.Types.ObjectId,
            ...comments.map((c) => c._id as mongoose.Types.ObjectId),
        ];
        const userVotes = await getUserVotesMap(req.user!.userId, targetIds);

        res.status(200).json({
            success: true,
            post: serializePost(post, rollMap),
            comments: comments.map((c) => serializeComment(c, rollMap)),
            userVotes,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new forum post
// @route   POST /api/forum/posts
// @access  Protected
export const createForumPost = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { title, content, flair } = req.body as CreatePostInput;

        const created = await ForumPost.create({
            title,
            content,
            flair,
            author: req.user!.userId,
        });

        await created.populate('author', 'name role profilePicture displayPreference');
        const rollMap = await buildRollNumberMap([req.user!.userId]);

        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            post: serializePost(created, rollMap),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update a forum post (author or ADMIN only)
// @route   PATCH /api/forum/posts/:id
// @access  Protected
export const updateForumPost = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = String(req.params.id);
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid post ID' });
            return;
        }

        const post = await ForumPost.findById(id);
        if (!post) {
            res.status(404).json({ success: false, message: 'Post not found' });
            return;
        }

        if (
            post.author.toString() !== req.user!.userId &&
            req.user!.role !== 'ADMIN'
        ) {
            res.status(403).json({
                success: false,
                message: 'Forbidden: only the author or an admin can edit this post',
            });
            return;
        }

        const { title, content, flair } = req.body as UpdatePostInput;
        if (title !== undefined) post.title = title;
        if (content !== undefined) post.content = content;
        if (flair !== undefined) post.flair = flair;

        await post.save();
        await post.populate('author', 'name role profilePicture displayPreference');
        const rollMap = await buildRollNumberMap([
            (post.author as unknown as PopulatedAuthor)._id.toString(),
        ]);

        res.status(200).json({
            success: true,
            message: 'Post updated successfully',
            post: serializePost(post, rollMap),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a forum post and cascade comments & votes (author or ADMIN only)
// @route   DELETE /api/forum/posts/:id
// @access  Protected
export const deleteForumPost = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = String(req.params.id);
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid post ID' });
            return;
        }

        const post = await ForumPost.findById(id);
        if (!post) {
            res.status(404).json({ success: false, message: 'Post not found' });
            return;
        }

        if (
            post.author.toString() !== req.user!.userId &&
            req.user!.role !== 'ADMIN'
        ) {
            res.status(403).json({
                success: false,
                message: 'Forbidden: only the author or an admin can delete this post',
            });
            return;
        }

        const comments = await ForumComment.find({ post: post._id }).select('_id');
        const commentIds = comments.map((c) => c._id);

        await Promise.all([
            ForumComment.deleteMany({ post: post._id }),
            ForumVote.deleteMany({
                targetId: { $in: [post._id, ...commentIds] },
            }),
            post.deleteOne(),
        ]);

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add a comment or nested reply to a post
// @route   POST /api/forum/posts/:id/comments
// @access  Protected
export const addForumComment = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const postId = String(req.params.id);
        if (!mongoose.Types.ObjectId.isValid(postId)) {
            res.status(400).json({ success: false, message: 'Invalid post ID' });
            return;
        }

        const post = await ForumPost.findById(postId);
        if (!post) {
            res.status(404).json({ success: false, message: 'Post not found' });
            return;
        }

        const { content, parentCommentId } = req.body as CreateCommentInput;

        if (parentCommentId) {
            const parentExists = await ForumComment.exists({
                _id: parentCommentId,
                post: post._id,
            });
            if (!parentExists) {
                res.status(404).json({
                    success: false,
                    message: 'Parent comment not found on this post',
                });
                return;
            }
        }

        const comment = await ForumComment.create({
            post: post._id,
            parentComment: parentCommentId ?? null,
            content,
            author: req.user!.userId,
        });

        await ForumPost.findByIdAndUpdate(post._id, { $inc: { commentCount: 1 } });
        await comment.populate('author', 'name role profilePicture displayPreference');
        const rollMap = await buildRollNumberMap([req.user!.userId]);

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            comment: serializeComment(comment, rollMap),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update a comment (author or ADMIN only)
// @route   PATCH /api/forum/comments/:commentId
// @access  Protected
export const updateForumComment = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const commentId = String(req.params.commentId);
        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            res.status(400).json({ success: false, message: 'Invalid comment ID' });
            return;
        }

        const comment = await ForumComment.findById(commentId);
        if (!comment) {
            res.status(404).json({ success: false, message: 'Comment not found' });
            return;
        }

        if (
            comment.author.toString() !== req.user!.userId &&
            req.user!.role !== 'ADMIN'
        ) {
            res.status(403).json({
                success: false,
                message: 'Forbidden: only the author or an admin can edit this comment',
            });
            return;
        }

        const { content } = req.body as UpdateCommentInput;
        comment.content = content;
        await comment.save();
        await comment.populate('author', 'name role profilePicture displayPreference');

        const rollMap = await buildRollNumberMap([
            (comment.author as unknown as PopulatedAuthor)._id.toString(),
        ]);

        res.status(200).json({
            success: true,
            message: 'Comment updated successfully',
            comment: serializeComment(comment, rollMap),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a comment and cascade to nested replies (author or ADMIN only)
// @route   DELETE /api/forum/comments/:commentId
// @access  Protected
export const deleteForumComment = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const commentId = String(req.params.commentId);
        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            res.status(400).json({ success: false, message: 'Invalid comment ID' });
            return;
        }

        const rootComment = await ForumComment.findById(commentId);
        if (!rootComment) {
            res.status(404).json({ success: false, message: 'Comment not found' });
            return;
        }

        if (
            rootComment.author.toString() !== req.user!.userId &&
            req.user!.role !== 'ADMIN'
        ) {
            res.status(403).json({
                success: false,
                message:
                    'Forbidden: only the author or an admin can delete this comment',
            });
            return;
        }

        // Collect all descendant comments belonging to this post
        const allPostComments = await ForumComment.find({
            post: rootComment.post,
        }).select('_id parentComment');

        const toDelete = new Set<string>([rootComment._id.toString()]);
        let added = true;
        while (added) {
            added = false;
            for (const c of allPostComments) {
                const cid = c._id.toString();
                const pid = c.parentComment?.toString();
                if (pid && toDelete.has(pid) && !toDelete.has(cid)) {
                    toDelete.add(cid);
                    added = true;
                }
            }
        }

        const idsToDelete = Array.from(toDelete).map(
            (id) => new mongoose.Types.ObjectId(id)
        );

        await Promise.all([
            ForumComment.deleteMany({ _id: { $in: idsToDelete } }),
            ForumVote.deleteMany({ targetId: { $in: idsToDelete } }),
        ]);

        const remainingCount = await ForumComment.countDocuments({
            post: rootComment.post,
        });
        await ForumPost.findByIdAndUpdate(rootComment.post, {
            commentCount: remainingCount,
        });

        res.status(200).json({
            success: true,
            message: 'Comment deleted successfully',
            deletedCount: idsToDelete.length,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Upvote, downvote, or toggle vote on a post or comment (blocks self-voting)
// @route   POST /api/forum/votes
// @access  Protected
export const voteOnForumItem = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = req.user!.userId;
        const { targetId, targetType, value } = req.body as VoteInput;

        const targetDoc =
            targetType === 'POST'
                ? await ForumPost.findById(targetId)
                : await ForumComment.findById(targetId);

        if (!targetDoc) {
            res.status(404).json({
                success: false,
                message: `${targetType === 'POST' ? 'Post' : 'Comment'} not found`,
            });
            return;
        }

        if (targetDoc.author.toString() === userId) {
            res.status(403).json({
                success: false,
                message: 'You cannot vote on your own post or comment',
            });
            return;
        }

        const existingVote = await ForumVote.findOne({
            user: userId,
            targetId,
        });

        let delta = 0;
        let currentVote: 1 | -1 | 0 = value;

        if (!existingVote) {
            await ForumVote.create({
                user: userId,
                targetId,
                targetType,
                value,
            });
            delta = value;
        } else if (existingVote.value === value) {
            // Toggle off existing vote
            await existingVote.deleteOne();
            delta = -value;
            currentVote = 0;
        } else {
            // Switch upvote <-> downvote
            existingVote.value = value;
            await existingVote.save();
            delta = value * 2;
        }

        targetDoc.voteScore += delta;
        await targetDoc.save();

        const userVotes = await getUserVotesMap(userId);

        res.status(200).json({
            success: true,
            targetId,
            targetType,
            voteScore: targetDoc.voteScore,
            currentVote,
            userVotes,
        });
    } catch (error) {
        next(error);
    }
};
