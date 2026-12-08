import mongoose, { Document, Schema } from 'mongoose';

// 1. TypeScript Interface for StudentProfile
export interface IStudentProfile extends Document {
    user: mongoose.Types.ObjectId;
    rollNumber: string;
    department: mongoose.Types.ObjectId;
    batch: string;
    currentSemester: number;
    cgpa: number;
    createdAt: Date;
    updatedAt: Date;
}

// 2. Mongoose Schema
const studentProfileSchema = new Schema<IStudentProfile>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User reference is required'],
            unique: true,
        },
        rollNumber: {
            type: String,
            required: [true, 'Roll number is required'],
            unique: true,
            uppercase: true,
            trim: true,
        },
        department: {
            type: Schema.Types.ObjectId,
            ref: 'Department',
            required: [true, 'Department reference is required'],
        },
        batch: {
            type: String,
            required: [true, 'Batch is required'],
            trim: true,
        },
        currentSemester: {
            type: Number,
            default: 1,
            min: 1,
            max: 8,
        },
        cgpa: {
            type: Number,
            default: 0.0,
            min: 0.0,
            max: 4.0,
        },
    },
    {
        timestamps: true,
    }
);

const StudentProfile = mongoose.model<IStudentProfile>(
    'StudentProfile',
    studentProfileSchema
);
export default StudentProfile;