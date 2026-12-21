import { z } from 'zod';

export const createSemesterSchema = z.object({
    number: z
        .number({ error: 'Semester number must be a number.' })
        .int('Semester number must be a whole number.')
        .min(1, 'Semester number must be at least 1.')
        .max(16, 'Semester number cannot exceed 16.'),
    name: z.string().trim().min(1, 'Semester name is required.').max(60),
});

export const updateSemesterSchema = z
    .object({
        number: z
            .number({ error: 'Semester number must be a number.' })
            .int('Semester number must be a whole number.')
            .min(1, 'Semester number must be at least 1.')
            .max(16, 'Semester number cannot exceed 16.')
            .optional(),
        name: z.string().trim().min(1, 'Semester name is required.').max(60).optional(),
    })
    .refine((data) => data.number !== undefined || data.name !== undefined, {
        message: 'At least one of number or name must be provided.',
    });

export const subjectInputSchema = z.object({
    name: z.string().trim().min(1, 'Subject name is required.').max(120),
    courseCode: z.string().trim().max(30).optional(),
    creditHours: z
        .number({ error: 'Credit hours must be a number.' })
        .positive('Credit hours must be greater than 0.')
        .max(12, 'Credit hours cannot exceed 12.'),
    marks: z
        .number({ error: 'Marks must be a number.' })
        .min(0, 'Marks must be between 0 and 100.')
        .max(100, 'Marks must be between 0 and 100.'),
});

export const batchSubjectsSchema = z.object({
    subjects: z.array(subjectInputSchema),
});

export type CreateSemesterInput = z.infer<typeof createSemesterSchema>;
export type UpdateSemesterInput = z.infer<typeof updateSemesterSchema>;
export type SubjectInput = z.infer<typeof subjectInputSchema>;
export type BatchSubjectsInput = z.infer<typeof batchSubjectsSchema>;
