import {
  PROJECT_TYPES,
  PROPOSAL_CATEGORIES,
} from "../../../dummyData/proposalOptions";
import type { ProjectType, ProposalDraft } from "../../../types/proposal";

interface StepBasicInfoProps {
  draft: ProposalDraft;
  errors: Record<string, string>;
  onChange: (patch: Partial<ProposalDraft>) => void;
}

export default function StepBasicInfo({
  draft,
  errors,
  onChange,
}: StepBasicInfoProps) {
  return (
    <div className="card flex flex-col gap-5 p-6!">
      <div>
        <h3 className="text-lg">Basic Information</h3>
        <p className="text-text mt-1 text-sm">
          Provide the core identity and high-level summary of your FYP idea.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="proposal-title" className="text-heading text-sm font-medium">
          Project Title <span className="text-danger">*</span>
        </label>
        <input
          id="proposal-title"
          type="text"
          value={draft.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="e.g., AI-Assisted Campus Energy Optimization System"
          className="w-full"
        />
        {errors.title && <p className="err-msg text-xs">{errors.title}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="proposal-category"
            className="text-heading text-sm font-medium"
          >
            Category / Specialization <span className="text-danger">*</span>
          </label>
          <select
            id="proposal-category"
            value={draft.category}
            onChange={(e) => onChange({ category: e.target.value })}
            className="w-full"
          >
            <option value="">Select a category</option>
            {PROPOSAL_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="err-msg text-xs">{errors.category}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="proposal-type"
            className="text-heading text-sm font-medium"
          >
            Project Type <span className="text-danger">*</span>
          </label>
          <select
            id="proposal-type"
            value={draft.projectType}
            onChange={(e) =>
              onChange({ projectType: e.target.value as ProjectType | "" })
            }
            className="w-full"
          >
            <option value="">Select a project type</option>
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.projectType && (
            <p className="err-msg text-xs">{errors.projectType}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="proposal-summary"
          className="text-heading text-sm font-medium"
        >
          Short Project Summary <span className="text-danger">*</span>
        </label>
        <textarea
          id="proposal-summary"
          rows={3}
          value={draft.summary}
          onChange={(e) => onChange({ summary: e.target.value })}
          placeholder="Write 2–3 concise sentences describing what your project does and who it helps."
          className="w-full resize-y"
        />
        {errors.summary && <p className="err-msg text-xs">{errors.summary}</p>}
      </div>
    </div>
  );
}
