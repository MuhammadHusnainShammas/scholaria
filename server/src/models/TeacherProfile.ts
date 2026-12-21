import mongoose, { Document, Schema } from 'mongoose';

export interface ITeacherPublication {
    _id?: mongoose.Types.ObjectId;
    title: string;
    venue: string;
    year: number;
    summary?: string;
    coAuthors?: string;
    url?: string;
}

export interface ITeacherFeaturedProject {
    _id?: mongoose.Types.ObjectId;
    title: string;
    description: string;
    tags: string[];
    year: number;
    status: 'Completed' | 'Ongoing' | 'Past FYP';
}

export interface ITeacherLinks {
    googleScholar?: string;
    github?: string;
    linkedin?: string;
}

// 1. TypeScript Interface for TeacherProfile
export interface ITeacherProfile extends Document {
    user: mongoose.Types.ObjectId;
    employeeId: string;
    department: mongoose.Types.ObjectId;
    designation: string;
    specialization: string[];
    maxFypSlots: number;
    usedFypSlots: number;
    bio?: string;
    office?: string;
    officeHours?: string;
    researchInterests: string[];
    publications: ITeacherPublication[];
    featuredProjects: ITeacherFeaturedProject[];
    links?: ITeacherLinks;
    createdAt: Date;
    updatedAt: Date;
}

const publicationSchema = new Schema<ITeacherPublication>(
    {
        title: { type: String, required: true, trim: true },
        venue: { type: String, required: true, trim: true },
        year: { type: Number, required: true },
        summary: { type: String, trim: true },
        coAuthors: { type: String, trim: true },
        url: { type: String, trim: true },
    },
    { _id: true }
);

const featuredProjectSchema = new Schema<ITeacherFeaturedProject>(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true, trim: true },
        tags: { type: [String], default: [] },
        year: { type: Number, required: true },
        status: {
            type: String,
            enum: ['Completed', 'Ongoing', 'Past FYP'],
            default: 'Completed',
        },
    },
    { _id: true }
);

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
        bio: {
            type: String,
            trim: true,
        },
        office: {
            type: String,
            trim: true,
        },
        officeHours: {
            type: String,
            trim: true,
        },
        researchInterests: {
            type: [String],
            default: [],
        },
        publications: {
            type: [publicationSchema],
            default: [],
        },
        featuredProjects: {
            type: [featuredProjectSchema],
            default: [],
        },
        links: {
            googleScholar: { type: String, trim: true },
            github: { type: String, trim: true },
            linkedin: { type: String, trim: true },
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
