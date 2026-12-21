import mongoose, { Document, Schema } from 'mongoose';

export type VoteTargetType = 'POST' | 'COMMENT';

export interface IForumVote extends Document {
    user: mongoose.Types.ObjectId;
    targetId: mongoose.Types.ObjectId;
    targetType: VoteTargetType;
    value: 1 | -1;
    createdAt: Date;
    updatedAt: Date;
}

const forumVoteSchema = new Schema<IForumVote>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        targetId: {
            type: Schema.Types.ObjectId,
            required: true,
        },
        targetType: {
            type: String,
            enum: ['POST', 'COMMENT'],
            required: true,
        },
        value: {
            type: Number,
            enum: [1, -1],
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

forumVoteSchema.index({ user: 1, targetId: 1 }, { unique: true });

const ForumVote = mongoose.model<IForumVote>('ForumVote', forumVoteSchema);
export default ForumVote;
