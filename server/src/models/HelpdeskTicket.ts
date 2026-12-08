import mongoose, { Document, Schema } from 'mongoose';

// 1. TypeScript Union Types & Interface for HelpdeskTicket
export type TicketCategory =
    | 'ACADEMIC'
    | 'TRANSCRIPT'
    | 'PORTAL'
    | 'FINANCE'
    | 'OTHER';

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface IHelpdeskTicket extends Document {
    student: mongoose.Types.ObjectId;
    category: TicketCategory;
    subject: string;
    description: string;
    status: TicketStatus;
    adminReply?: string;
    createdAt: Date;
    updatedAt: Date;
}

// 2. Mongoose Schema
const helpdeskTicketSchema = new Schema<IHelpdeskTicket>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student reference is required'],
        },
        category: {
            type: String,
            enum: ['ACADEMIC', 'TRANSCRIPT', 'PORTAL', 'FINANCE', 'OTHER'],
            required: [true, 'Ticket category is required'],
            default: 'OTHER',
        },
        subject: {
            type: String,
            required: [true, 'Subject is required'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
        },
        status: {
            type: String,
            enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED'],
            default: 'OPEN',
        },
        adminReply: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

const HelpdeskTicket = mongoose.model<IHelpdeskTicket>(
    'HelpdeskTicket',
    helpdeskTicketSchema
);
export default HelpdeskTicket;