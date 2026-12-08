import mongoose, { Document, Schema } from 'mongoose';

// 1. Sub-document TypeScript Interface for LMS Materials
export type MaterialType = 'PDF' | 'LINK' | 'VIDEO';

export interface ICourseMaterial {
    title: string;
    type: MaterialType;
    url: string;
    uploadedAt: Date;
}

// 2. Main TypeScript Interface for Course
export interface ICourse extends Document {
    code: string;
    title: string;
    creditHours: number;
    department: mongoose.Types.ObjectId;
    teacher: mongoose.Types.ObjectId;
    semester: number;
    materials: ICourseMaterial[];
    createdAt: Date;
    updatedAt: Date;
}

// 3. Sub-schema for Course Materials
const courseMaterialSchema = new Schema<ICourseMaterial>(
    {
        title: {
            type: String,
            required: [true, 'Material title is required'],
            trim: true,
        },
        type: {
            type: String,
            enum: ['PDF', 'LINK', 'VIDEO'],
            required: [true, 'Material type is required'],
        },
        url: {
            type: String,
            required: [true, 'Material URL is required'],
            trim: true,
        },
        uploadedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: true }
);

// 4. Main Mongoose Schema
const courseSchema = new Schema<ICourse>(
    {
        code: {
            type: String,
            required: [true, 'Course code is required'],
            unique: true,
            uppercase: true,
            trim: true,
        },
        title: {
            type: String,
            required: [true, 'Course title is required'],
            trim: true,
        },
        creditHours: {
            type: Number,
            required: [true, 'Credit hours are required'],
            min: 1,
            max: 6,
        },
        department: {
            type: Schema.Types.ObjectId,
            ref: 'Department',
            required: [true, 'Department reference is required'],
        },
        teacher: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Teacher reference is required'],
        },
        semester: {
            type: Number,
            required: [true, 'Semester number is required'],
            min: 1,
            max: 8,
        },
        materials: {
            type: [courseMaterialSchema],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

const Course = mongoose.model<ICourse>('Course', courseSchema);
export default Course;