import { z } from "zod";
import { DEFAULT_GRADING_SCALE, MAX_GPA } from "../../config/gradingScale";
import { getGradeFromMarks } from "../cgpaCalculations";

export const subjectSchema = z
  .object({
    name: z.string().trim().min(1, "Subject name is required."),
    creditHours: z
      .number({ error: "Credit hours must be a number." })
      .positive("Credit hours must be greater than 0.")
      .max(12, "Credit hours cannot exceed 12."),
    marks: z
      .number({ error: "Marks must be a number." })
      .min(0, "Marks must be between 0 and 100.")
      .max(100, "Marks must be between 0 and 100."),
    gradePoints: z
      .number()
      .min(0, "Grade points cannot be negative.")
      .max(MAX_GPA, `Grade points cannot exceed ${MAX_GPA}.`),
  })
  .refine(
    (data) => {
      const expected = getGradeFromMarks(data.marks, DEFAULT_GRADING_SCALE);
      return Math.abs(data.gradePoints - expected.gradePoints) < 0.001;
    },
    {
      message: "Grade points do not match the configured grading scale.",
      path: ["gradePoints"],
    },
  );

export function createSemesterSchema(
  existingNumbers: number[],
  editingSemesterNumber?: number,
) {
  return z.object({
    number: z
      .number({ error: "Semester number must be a number." })
      .int("Semester number must be a whole number.")
      .min(1, "Semester number must be at least 1.")
      .max(16, "Semester number cannot exceed 16.")
      .refine(
        (num) =>
          num === editingSemesterNumber || !existingNumbers.includes(num),
        {
          message: "A semester with this number already exists.",
        },
      ),
    name: z.string().trim().min(1, "Semester name is required."),
  });
}

export const semesterFormSchema = createSemesterSchema([]);

export type SubjectFormData = z.infer<typeof subjectSchema>;
export type SemesterFormData = z.infer<typeof semesterFormSchema>;

export function validateSubjectInput(
  input: SubjectFormData,
): Record<string, string> {
  const result = subjectSchema.safeParse(input);
  if (result.success) return {};

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

export function validateSubjectBatch(
  rows: Array<{
    id: string;
    name: string;
    creditHours: number;
    marks: number;
    gradePoints: number;
  }>,
): Record<string, Record<string, string>> {
  const batchErrors: Record<string, Record<string, string>> = {};
  for (const row of rows) {
    const rowErrors = validateSubjectInput({
      name: row.name,
      creditHours: row.creditHours,
      marks: row.marks,
      gradePoints: row.gradePoints,
    });
    if (Object.keys(rowErrors).length > 0) {
      batchErrors[row.id] = rowErrors;
    }
  }
  return batchErrors;
}

export function validateSemesterInput(
  input: SemesterFormData,
  existingNumbers: number[],
  editingSemesterNumber?: number,
): Record<string, string> {
  const schema = createSemesterSchema(existingNumbers, editingSemesterNumber);
  const result = schema.safeParse(input);
  if (result.success) return {};

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}
