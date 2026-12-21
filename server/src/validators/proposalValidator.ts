import { z } from 'zod';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

const projectTypes = [
    '',
    'Research-based',
    'Development-based',
    'Web Application',
    'Mobile Application',
    'Desktop Software',
    'IoT System',
    'AI / ML System',
] as const;

const technologiesSchema = z
    .object({
        languages: z.array(z.string().trim()).default([]),
        frameworks: z.array(z.string().trim()).default([]),
        databases: z.array(z.string().trim()).default([]),
        devTools: z.array(z.string().trim()).default([]),
        aiMl: z.array(z.string().trim()).default([]),
    })
    .partial();

const invitedMemberInputSchema = z.object({
    studentId: z.string().regex(objectIdRegex, 'Invalid student ID'),
    role: z.enum(['LEADER', 'MEMBER']).default('MEMBER'),
    invitationStatus: z.enum(['PENDING', 'ACCEPTED', 'REJECTED']).default('PENDING'),
});

export const saveDraftSchema = z.object({
    title: z.string().trim().min(1, 'Project title is required.').max(200),
    category: z.string().trim().max(100).optional(),
    projectType: z.enum(projectTypes).optional(),
    fypCycle: z.string().trim().max(40).optional(),
    supervisorId: z
        .string()
        .regex(objectIdRegex, 'Invalid supervisor ID')
        .nullable()
        .optional(),
    currentStep: z.number().int().min(1).max(6).optional(),
    // Support either flat wizard fields or nested details object
    summary: z.string().trim().optional(),
    introduction: z.string().trim().optional(),
    problemStatement: z.string().trim().optional(),
    proposedSolution: z.string().trim().optional(),
    objectives: z.array(z.string().trim()).optional(),
    scopeIncluded: z.string().trim().optional(),
    scopeExcluded: z.string().trim().optional(),
    technologies: technologiesSchema.optional(),
    methodology: z.string().trim().optional(),
    expectedOutcomes: z.string().trim().optional(),
    additionalInfo: z.string().trim().optional(),
    details: z
        .object({
            summary: z.string().trim().optional(),
            introduction: z.string().trim().optional(),
            problemStatement: z.string().trim().optional(),
            proposedSolution: z.string().trim().optional(),
            objectives: z.array(z.string().trim()).optional(),
            scopeIncluded: z.string().trim().optional(),
            scopeExcluded: z.string().trim().optional(),
            technologies: technologiesSchema.optional(),
            methodology: z.string().trim().optional(),
            expectedOutcomes: z.string().trim().optional(),
            additionalInfo: z.string().trim().optional(),
        })
        .optional(),
    invitedMembers: z.array(invitedMemberInputSchema).optional(),
});

export const updateDraftSchema = saveDraftSchema.partial();

export type SaveDraftInput = z.infer<typeof saveDraftSchema>;
export type UpdateDraftInput = z.infer<typeof updateDraftSchema>;
