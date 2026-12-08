import mongoose, { Document, Schema } from 'mongoose';

// 1. TypeScript Interface for TeacherProfile
export interface ITeacherProfile extends Document {
    user: mongoose.Types.ObjectId;
    employeeId: string;
    department: mongoose.Types.ObjectId;
    designation: string;
    specialization: string[];
    maxFypSlots: number;
    usedFypSlots: number;
    createdAt: Date;
    updatedAt: Date;
}

// 2. Mongoose Schema
const teacherProfileSchema = new Schema<ITeacherProfile>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User reference is required'],
            unique: true,
        },
        employeeId: {
            type: String,
            required: [true, 'Employee ID is required'],
            unique: true,
            uppercase: true,
            trim: true,
        },
        department: {
            type: Schema.Types.ObjectId,
            ref: 'Department',
            required: [true, 'Department reference is required'],
        },
        designation: {
            type: String,
            required: [true, 'Designation is required'],
            trim: true,
        },
        specialization: {
            type: [String],
            default: [],
        },
        maxFypSlots: {
            type: Number,
            default: 5,
            min: 0,
        },
        usedFypSlots: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

const TeacherProfile = mongoose.model<ITeacherProfile>(
    'TeacherProfile',
    teacherProfileSchema
);
export default TeacherProfile;