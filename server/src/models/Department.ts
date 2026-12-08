import mongoose, { Document, Schema } from 'mongoose';

// 1. TypeScript Interface for Department
export interface IDepartment extends Document {
    name: string;
    code: string;
    headOfDepartment?: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

// 2. Mongoose Schema
const departmentSchema = new Schema<IDepartment>(
    {
        name: {
            type: String,
            required: [true, 'Department name is required'],
            unique: true,
            trim: true,
        },
        code: {
            type: String,
            required: [true, 'Department code is required'],
            unique: true,
            uppercase: true,
            trim: true,
        },
        headOfDepartment: {
            type: String,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

const Department = mongoose.model<IDepartment>('Department', departmentSchema);
export default Department;