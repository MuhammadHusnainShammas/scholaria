import { Router } from 'express';
import {
    addForumComment,
    createForumPost,
    deleteForumComment,
    deleteForumPost,
    getForumPostById,
    getForumPosts,
    updateForumComment,
    updateForumPost,
    voteOnForumItem,
} from '../controllers/forumController';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
    createCommentSchema,
    createPostSchema,
    updateCommentSchema,
    updatePostSchema,
    voteSchema,
} from '../validators/forumValidator';

const router = Router();

router.use(protect);

router.get('/posts', getForumPosts);
router.get('/posts/:id', getForumPostById);
router.post('/posts', validate(createPostSchema), createForumPost);
router.patch('/posts/:id', validate(updatePostSchema), updateForumPost);
router.delete('/posts/:id', deleteForumPost);

router.post(
    '/posts/:id/comments',
    validate(createCommentSchema),
    addForumComment
);
router.patch(
    '/comments/:commentId',
    validate(updateCommentSchema),
    updateForumComment
);
router.delete('/comments/:commentId', deleteForumComment);

router.post('/votes', validate(voteSchema), voteOnForumItem);

export default router;
