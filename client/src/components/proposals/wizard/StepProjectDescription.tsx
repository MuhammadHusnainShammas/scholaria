import { Plus, Trash2 } from "lucide-react";
import type { ProposalDraft } from "../../../types/proposal";

interface StepProjectDescriptionProps {
  draft: ProposalDraft;
  errors: Record<string, string>;
  onChange: (patch: Partial<ProposalDraft>) => void;
}

export default function StepProjectDescription({
  draft,
  errors,
  onChange,
}: StepProjectDescriptionProps) {
  const handleObjectiveChange = (index: number, value: string) => {
    const next = draft.objectives.map((item, idx) =>
      idx === index ? value : item,
    );
    onChange({ objectives: next });
  };

  const handleAddObjective = () => {
    onChange({ objectives: [...draft.objectives, ""] });
  };

  const handleRemoveObjective = (index: number) => {
    if (draft.objectives.length <= 1) {
      onChange({ objectives: [""] });
      return;
    }
    onChange({
      objectives: draft.objectives.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="card flex flex-col gap-5 p-6!">
      <div>
        <h3 className="text-lg">Project Description</h3>
        <p className="text-text mt-1 text-sm">
          Keep each section concise and focused—this is your initial proposal.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="proposal-introduction"
          className="text-heading text-sm font-medium"
        >
          Introduction <span className="text-danger">*</span>
        </label>
        <textarea
          id="proposal-introduction"
          rows={3}
          value={draft.introduction}
          onChange={(e) => onChange({ introduction: e.target.value })}
          placeholder="Brief overview of the domain and what the project is about."
          className="w-full resize-y"
        />
        {errors.introduction && (
          <p className="err-msg text-xs">{errors.introduction}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="proposal-problem"
          className="text-heading text-sm font-medium"
        >
          Problem Statement <span className="text-danger">*</span>
        </label>
        <textarea
          id="proposal-problem"
          rows={3}
          value={draft.problemStatement}
          onChange={(e) => onChange({ problemStatement: e.target.value })}
          placeholder="What specific problem are you solving and why is it needed?"
          className="w-full resize-y"
        />
        {errors.problemStatement && (
          <p className="err-msg text-xs">{errors.problemStatement}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="proposal-solution"
          className="text-heading text-sm font-medium"
        >
          Proposed Solution <span className="text-danger">*</span>
        </label>
        <textarea
          id="proposal-solution"
          rows={3}
          value={draft.proposedSolution}
          onChange={(e) => onChange({ proposedSolution: e.target.value })}
          placeholder="How does your proposed system or research address the problem?"
          className="w-full resize-y"
        />
        {errors.proposedSolution && (
          <p className="err-msg text-xs">{errors.proposedSolution}</p>
        )}
      </div>

      {/* Dynamic Objectives */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-heading text-sm font-medium">
            Project Objectives <span className="text-danger">*</span>
          </label>
          <button
            type="button"
            onClick={handleAddObjective}
            className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
          >
            <Plus size={13} />
            Add Objective
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {draft.objectives.map((objective, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="text-text w-5 shrink-0 text-xs font-semibold">
                {index + 1}.
              </span>
              <input
                type="text"
                value={objective}
                onChange={(e) => handleObjectiveChange(index, e.target.value)}
                placeholder={`Objective ${index + 1}`}
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => handleRemoveObjective(index)}
                title="Remove objective"
                aria-label={`Remove objective ${index + 1}`}
                className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center justify-center rounded-lg border p-2 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        {errors.objectives && (
          <p className="err-msg text-xs">{errors.objectives}</p>
        )}
      </div>

      {/* Scope */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="proposal-scope-in"
            className="text-heading text-sm font-medium"
          >
            Scope — Features Included <span className="text-danger">*</span>
          </label>
          <textarea
            id="proposal-scope-in"
            rows={3}
            value={draft.scopeIncluded}
            onChange={(e) => onChange({ scopeIncluded: e.target.value })}
            placeholder="Core modules and features that will be delivered."
            className="w-full resize-y"
          />
          {errors.scopeIncluded && (
            <p className="err-msg text-xs">{errors.scopeIncluded}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="proposal-scope-out"
            className="text-heading text-sm font-medium"
          >
            Scope — Features Excluded
          </label>
          <textarea
            id="proposal-scope-out"
            rows={3}
            value={draft.scopeExcluded}
            onChange={(e) => onChange({ scopeExcluded: e.target.value })}
            placeholder="Out-of-scope items or future enhancements."
            className="w-full resize-y"
          />
        </div>
      </div>
    </div>
  );
}
