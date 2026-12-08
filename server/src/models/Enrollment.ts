import mongoose, { Document, Schema } from 'mongoose';

// 1. TypeScript Interface for Enrollment
export type EnrollmentStatus = 'ENROLLED' | 'COMPLETED' | 'DROPPED';

export interface IEnrollment extends Document {
    student: mongoose.Types.ObjectId;
    course: mongoose.Types.ObjectId;
    status: EnrollmentStatus;
    createdAt: Date;
    updatedAt: Date;
}

// 2. Mongoose Schema
const enrollmentSchema = new Schema<IEnrollment>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student reference is required'],
        },
        course: {
            type: Schema.Types.ObjectId,
            ref: 'Course',
            required: [true, 'Course reference is required'],
        },
        status: {
            type: String,
            enum: ['ENROLLED', 'COMPLETED', 'DROPPED'],
            default: 'ENROLLED',
        },
    },
    {
        timestamps: true,
    }
);

// Prevent duplicate enrollment of the same student in the same course
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Enrollment = mongoose.model<IEnrollment>('Enrollment', enrollmentSchema);
export default Enrollment;