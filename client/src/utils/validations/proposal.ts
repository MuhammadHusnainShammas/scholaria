import { z } from "zod";
import type { ProposalDraft } from "../../types/proposal";

export const basicInfoSchema = z.object({
  title: z.string().trim().min(1, "Project title is required."),
  category: z.string().min(1, "Please select a category."),
  projectType: z.string().min(1, "Please select a project type."),
  summary: z.string().trim().min(1, "Short project summary is required."),
});

export const projectDescriptionSchema = z.object({
  introduction: z.string().trim().min(1, "Introduction is required."),
  problemStatement: z.string().trim().min(1, "Problem statement is required."),
  proposedSolution: z.string().trim().min(1, "Proposed solution is required."),
  objectives: z
    .array(z.string())
    .refine((items) => items.some((item) => item.trim().length > 0), {
      message: "Add at least one project objective.",
    }),
  scopeIncluded: z.string().trim().min(1, "Included scope is required."),
  scopeExcluded: z.string().optional(),
});

const technologiesSchema = z
  .object({
    languages: z.array(z.string()),
    frameworks: z.array(z.string()),
    databases: z.array(z.string()),
    devTools: z.array(z.string()),
    aiMl: z.array(z.string()),
  })
  .refine(
    (tech) =>
      tech.languages.length +
        tech.frameworks.length +
        tech.databases.length +
        tech.devTools.length +
        tech.aiMl.length >
      0,
    { message: "Add at least one technology or tool." },
  );

export const technicalDetailsSchema = z.object({
  technologies: technologiesSchema,
  methodology: z.string().min(1, "Please select a proposed methodology."),
  expectedOutcomes: z.string().trim().min(1, "Expected outcomes are required."),
  additionalInfo: z.string().optional(),
});

export const supervisorSchema = z.object({
  supervisorId: z
    .string()
    .nullable()
    .refine((val) => Boolean(val && val.trim().length > 0), {
      message: "Please select an available supervisor.",
    }),
});

export const teamMembersSchema = z.object({
  invitedMembers: z.array(z.unknown()),
});

export type BasicInfoFormData = z.infer<typeof basicInfoSchema>;
export type ProjectDescriptionFormData = z.infer<
  typeof projectDescriptionSchema
>;
export type TechnicalDetailsFormData = z.infer<typeof technicalDetailsSchema>;
export type SupervisorFormData = z.infer<typeof supervisorSchema>;
export type TeamMembersFormData = z.infer<typeof teamMembersSchema>;

const STEP_SCHEMAS: Record<number, z.ZodTypeAny> = {
  1: basicInfoSchema,
  2: projectDescriptionSchema,
  3: technicalDetailsSchema,
  4: supervisorSchema,
  5: teamMembersSchema,
};

export function validateProposalStep(
  step: number,
  draft: ProposalDraft,
): Record<string, string> {
  const schema = STEP_SCHEMAS[step];
  if (!schema) return {};

  const result = schema.safeParse(draft);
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
