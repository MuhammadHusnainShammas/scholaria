import mongoose, { Document, Schema } from 'mongoose';

export type ForumFlair =
    | 'General Discussion'
    | 'Questions'
    | 'Academic Help'
    | 'FYP Discussion'
    | 'Programming'
    | 'Announcements'
    | 'Resources'
    | 'Other';

export const FORUM_FLAIRS: ForumFlair[] = [
    'General Discussion',
    'Questions',
    'Academic Help',
    'FYP Discussion',
    'Programming',
    'Announcements',
    'Resources',
    'Other',
];

export interface IForumPost extends Document {
    title: string;
    content: string;
    flair: ForumFlair;
    author: mongoose.Types.ObjectId;
    voteScore: number;
    commentCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const forumPostSchema = new Schema<IForumPost>(
    {
        title: {
            type: String,
            required: [true, 'Post title is required'],
            trim: true,
            minlength: 5,
            maxlength: 160,
        },
        content: {
            type: String,
            required: [true, 'Post content is required'],
            trim: true,
            minlength: 10,
        },
        flair: {
            type: String,
            enum: FORUM_FLAIRS,
            required: [true, 'Flair is required'],
        },
        author: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        voteScore: {
            type: Number,
            default: 0,
        },
        commentCount: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

forumPostSchema.index({ createdAt: -1 });
forumPostSchema.index({ flair: 1, createdAt: -1 });

const ForumPost = mongoose.model<IForumPost>('ForumPost', forumPostSchema);
export default ForumPost;
