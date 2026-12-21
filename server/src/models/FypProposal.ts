import mongoose, { Document, Schema } from 'mongoose';

export type FypStatus =
    | 'DRAFT'
    | 'UNDER_REVIEW'
    | 'REVISION_REQUIRED'
    | 'APPROVED'
    | 'REJECTED'
    | 'WITHDRAWN';

export type ProjectType =
    | 'Research-based'
    | 'Development-based'
    | 'Web Application'
    | 'Mobile Application'
    | 'Desktop Software'
    | 'IoT System'
    | 'AI / ML System';

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface IProposalTechnologies {
    languages: string[];
    frameworks: string[];
    databases: string[];
    devTools: string[];
    aiMl: string[];
}

export interface IProposalDetails {
    summary: string;
    introduction: string;
    problemStatement: string;
    proposedSolution: string;
    objectives: string[];
    scopeIncluded: string;
    scopeExcluded: string;
    technologies: IProposalTechnologies;
    methodology: string;
    expectedOutcomes: string;
    additionalInfo?: string;
}

export interface IInvitedMember {
    student: mongoose.Types.ObjectId;
    role: 'LEADER' | 'MEMBER';
    invitationStatus: InvitationStatus;
}

export interface IFypProposal extends Document {
    proposalId: string;
    student: mongoose.Types.ObjectId;
    supervisor?: mongoose.Types.ObjectId | null;
    preferredSupervisor: string;
    title: string;
    category: string;
    projectType: ProjectType | '';
    fypCycle: string;
    status: FypStatus;
    details: IProposalDetails;
    invitedMembers: IInvitedMember[];
    currentStep: number;
    submittedAt?: Date;
    isProjectAssignmentConfirmed: boolean;
    teacherFeedback?: string;
    createdAt: Date;
    updatedAt: Date;
}

const invitedMemberSchema = new Schema<IInvitedMember>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        role: {
            type: String,
            enum: ['LEADER', 'MEMBER'],
            default: 'MEMBER',
        },
        invitationStatus: {
            type: String,
            enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
            default: 'PENDING',
        },
    },
    { _id: false }
);

const fypProposalSchema = new Schema<IFypProposal>(
    {
        proposalId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student reference is required'],
        },
        supervisor: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        preferredSupervisor: {
            type: String,
            trim: true,
            default: 'Unassigned',
        },
        title: {
            type: String,
            required: [true, 'Project title is required'],
            trim: true,
        },
        category: {
            type: String,
            trim: true,
            default: '',
        },
        projectType: {
            type: String,
            enum: [
                '',
                'Research-based',
                'Development-based',
                'Web Application',
                'Mobile Application',
                'Desktop Software',
                'IoT System',
                'AI / ML System',
            ],
            default: '',
        },
        fypCycle: {
            type: String,
            trim: true,
            default: () => `Spring ${new Date().getFullYear()}`,
        },
        status: {
            type: String,
            enum: [
                'DRAFT',
                'UNDER_REVIEW',
                'REVISION_REQUIRED',
                'APPROVED',
                'REJECTED',
                'WITHDRAWN',
            ],
            default: 'DRAFT',
        },
        details: {
            summary: { type: String, trim: true, default: '' },
            introduction: { type: String, trim: true, default: '' },
            problemStatement: { type: String, trim: true, default: '' },
            proposedSolution: { type: String, trim: true, default: '' },
            objectives: { type: [String], default: [] },
            scopeIncluded: { type: String, trim: true, default: '' },
            scopeExcluded: { type: String, trim: true, default: '' },
            technologies: {
                languages: { type: [String], default: [] },
                frameworks: { type: [String], default: [] },
                databases: { type: [String], default: [] },
                devTools: { type: [String], default: [] },
                aiMl: { type: [String], default: [] },
            },
            methodology: { type: String, trim: true, default: '' },
            expectedOutcomes: { type: String, trim: true, default: '' },
            additionalInfo: { type: String, trim: true, default: '' },
        },
        invitedMembers: {
            type: [invitedMemberSchema],
            default: [],
        },
        currentStep: {
            type: Number,
            default: 1,
            min: 1,
            max: 6,
        },
        submittedAt: {
            type: Date,
        },
        isProjectAssignmentConfirmed: {
            type: Boolean,
            default: false,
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
