import mongoose, { Document, Schema } from 'mongoose';

// 1. TypeScript Union Type & Interface for FypProposal
export type FypStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION';

export interface IFypProposal extends Document {
    student: mongoose.Types.ObjectId;
    supervisor: mongoose.Types.ObjectId;
    title: string;
    domain: string;
    abstract: string;
    status: FypStatus;
    teacherFeedback?: string;
    createdAt: Date;
    updatedAt: Date;
}

// 2. Mongoose Schema
const fypProposalSchema = new Schema<IFypProposal>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student reference is required'],
        },
        supervisor: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Supervisor reference is required'],
        },
        title: {
            type: String,
            required: [true, 'Project title is required'],
            trim: true,
        },
        domain: {
            type: String,
            required: [true, 'Project domain is required'],
            trim: true,
        },
        abstract: {
            type: String,
            required: [true, 'Project abstract is required'],
            trim: true,
        },
        status: {
            type: String,
            enum: ['PENDING', 'APPROVED', 'REJECTED', 'REVISION'],
            default: 'PENDING',
        },
        teacherFeedback: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

const FypProposal = mongoose.model<IFypProposal>(
    'FypProposal',
    fypProposalSchema
);
export default FypProposal;