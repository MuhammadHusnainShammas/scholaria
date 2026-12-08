import mongoose, { Document, Schema } from 'mongoose';

// 1. TypeScript Union Type & Interface for CalendarEvent
export type CalendarEventType = 'EXAM' | 'HOLIDAY' | 'DEADLINE' | 'SEMINAR';

export interface ICalendarEvent extends Document {
    title: string;
    description?: string;
    eventType: CalendarEventType;
    startDate: Date;
    endDate: Date;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

// 2. Mongoose Schema
const calendarEventSchema = new Schema<ICalendarEvent>(
    {
        title: {
            type: String,
            required: [true, 'Event title is required'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        eventType: {
            type: String,
            enum: ['EXAM', 'HOLIDAY', 'DEADLINE', 'SEMINAR'],
            required: [true, 'Event type is required'],
            default: 'SEMINAR',
        },
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        endDate: {
            type: Date,
            required: [true, 'End date is required'],
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Creator reference is required'],
        },
    },
    {
        timestamps: true,
    }
);

const CalendarEvent = mongoose.model<ICalendarEvent>(
    'CalendarEvent',
    calendarEventSchema
);
export default CalendarEvent;