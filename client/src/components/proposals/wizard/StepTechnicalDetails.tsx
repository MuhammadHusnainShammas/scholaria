import { Plus, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { PROPOSED_METHODOLOGIES } from "../../../dummyData/proposalOptions";
import type {
  ProposalDraft,
  ProposalTechnologies,
} from "../../../types/proposal";

interface StepTechnicalDetailsProps {
  draft: ProposalDraft;
  errors: Record<string, string>;
  onChange: (patch: Partial<ProposalDraft>) => void;
}

interface TechCategoryConfig {
  key: keyof ProposalTechnologies;
  label: string;
  placeholder: string;
}

const TECH_CATEGORIES: TechCategoryConfig[] = [
  {
    key: "languages",
    label: "Programming Languages",
    placeholder: "e.g., TypeScript, Python",
  },
  {
    key: "frameworks",
    label: "Frameworks & Libraries",
    placeholder: "e.g., React, Express, FastAPI",
  },
  {
    key: "databases",
    label: "Databases",
    placeholder: "e.g., PostgreSQL, MongoDB",
  },
  {
    key: "devTools",
    label: "Dev Tools & Platforms",
    placeholder: "e.g., Docker, GitHub Actions, AWS",
  },
  {
    key: "aiMl",
    label: "AI / ML Tools (if applicable)",
    placeholder: "e.g., PyTorch, LangChain, scikit-learn",
  },
];

function TechChipInput({
  label,
  placeholder,
  values,
  onAdd,
  onRemove,
}: {
  label: string;
  placeholder: string;
  values: string[];
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
}) {
  const [input, setInput] = useState("");

  const commit = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    if (!values.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      onAdd(trimmed);
    }
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-heading text-xs font-semibold">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1"
        />
        <button
          type="button"
          onClick={commit}
          className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
        >
          <Plus size={13} />
          Add
        </button>
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {values.map((item) => (
            <span
              key={item}
              className="tag inline-flex items-center gap-1.5 px-2.5! py-1! text-xs"
            >
              {item}
              <button
                type="button"
                onClick={() => onRemove(item)}
                aria-label={`Remove ${item}`}
                className="text-text hover:text-danger cursor-pointer"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StepTechnicalDetails({
  draft,
  errors,
  onChange,
}: StepTechnicalDetailsProps) {
  const handleAddTech = (key: keyof ProposalTechnologies, value: string) => {
    onChange({
      technologies: {
        ...draft.technologies,
        [key]: [...draft.technologies[key], value],
      },
    });
  };

  const handleRemoveTech = (key: keyof ProposalTechnologies, value: string) => {
    onChange({
      technologies: {
        ...draft.technologies,
        [key]: draft.technologies[key].filter((item) => item !== value),
      },
    });
  };

  return (
    <div className="card flex flex-col gap-5 p-6!">
      <div>
        <h3 className="text-lg">Technical Details</h3>
        <p className="text-text mt-1 text-sm">
          Specify your tech stack, development methodology, and expected
          deliverables.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <h4 className="text-sm">
            Technologies & Tools <span className="text-danger">*</span>
          </h4>
          <p className="text-text text-xs">
            Press Enter or click Add after typing each technology. Add at least
            one item.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {TECH_CATEGORIES.map((category) => (
            <TechChipInput
              key={category.key}
              label={category.label}
              placeholder={category.placeholder}
              values={draft.technologies[category.key]}
              onAdd={(val) => handleAddTech(category.key, val)}
              onRemove={(val) => handleRemoveTech(category.key, val)}
            />
          ))}
        </div>
        {errors.technologies && (
          <p className="err-msg text-xs">{errors.technologies}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="proposal-methodology"
          className="text-heading text-sm font-medium"
        >
          Proposed Methodology <span className="text-danger">*</span>
        </label>
        <select
          id="proposal-methodology"
          value={draft.methodology}
          onChange={(e) => onChange({ methodology: e.target.value })}
          className="w-full sm:max-w-sm"
        >
          <option value="">Select a methodology</option>
          {PROPOSED_METHODOLOGIES.map((method) => (
            <option key={method} value={method}>
              {method}
            </option>
          ))}
        </select>
        {errors.methodology && (
          <p className="err-msg text-xs">{errors.methodology}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="proposal-outcomes"
          className="text-heading text-sm font-medium"
        >
          Expected Outcomes & Deliverables{" "}
          <span className="text-danger">*</span>
        </label>
        <textarea
          id="proposal-outcomes"
          rows={3}
          value={draft.expectedOutcomes}
          onChange={(e) => onChange({ expectedOutcomes: e.target.value })}
          placeholder="Describe the final product type, key deliverables, and measurable outcomes."
          className="w-full resize-y"
        />
        {errors.expectedOutcomes && (
          <p className="err-msg text-xs">{errors.expectedOutcomes}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="proposal-additional"
          className="text-heading text-sm font-medium"
        >
          Additional Information (Optional)
        </label>
        <textarea
          id="proposal-additional"
          rows={2}
          value={draft.additionalInfo}
          onChange={(e) => onChange({ additionalInfo: e.target.value })}
          placeholder="Hardware requirements, datasets, or other relevant notes."
          className="w-full resize-y"
        />
      </div>
    </div>
  );
}
