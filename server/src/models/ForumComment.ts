import mongoose, { Document, Schema } from 'mongoose';

export interface IForumComment extends Document {
    post: mongoose.Types.ObjectId;
    parentComment: mongoose.Types.ObjectId | null;
    content: string;
    author: mongoose.Types.ObjectId;
    voteScore: number;
    createdAt: Date;
    updatedAt: Date;
}

const forumCommentSchema = new Schema<IForumComment>(
    {
        post: {
            type: Schema.Types.ObjectId,
            ref: 'ForumPost',
            required: true,
            index: true,
        },
        parentComment: {
            type: Schema.Types.ObjectId,
            ref: 'ForumComment',
            default: null,
        },
        content: {
            type: String,
            required: [true, 'Comment content is required'],
            trim: true,
            minlength: 1,
            maxlength: 2000,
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
    },
    {
        timestamps: true,
    }
);

const ForumComment = mongoose.model<IForumComment>(
    'ForumComment',
    forumCommentSchema
);
export default ForumComment;
