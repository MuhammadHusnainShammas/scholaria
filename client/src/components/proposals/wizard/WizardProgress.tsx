import { Check } from "lucide-react";

interface ProgressGroup {
  id: string;
  label: string;
  steps: number[];
  firstStep: number;
}

const PROGRESS_GROUPS: ProgressGroup[] = [
  {
    id: "project-details",
    label: "Project Details",
    steps: [1, 2],
    firstStep: 1,
  },
  {
    id: "technical-details",
    label: "Technical Details",
    steps: [3],
    firstStep: 3,
  },
  {
    id: "supervisor",
    label: "Supervisor",
    steps: [4],
    firstStep: 4,
  },
  {
    id: "team",
    label: "Team",
    steps: [5],
    firstStep: 5,
  },
  {
    id: "review",
    label: "Review",
    steps: [6],
    firstStep: 6,
  },
];

export const STEP_TITLES: Record<number, string> = {
  1: "Basic Information",
  2: "Project Description",
  3: "Technical Details",
  4: "Browse & Select Supervisor",
  5: "Invite Group Members",
  6: "Review & Submit",
};

interface WizardProgressProps {
  currentStep: number;
  highestCompletedStep: number;
  onSelectStep: (step: number) => void;
}

export default function WizardProgress({
  currentStep,
  highestCompletedStep,
  onSelectStep,
}: WizardProgressProps) {
  return (
    <div className="card flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-text text-xs font-semibold tracking-wider uppercase">
            Step {currentStep} of 6
          </p>
          <h2 className="text-lg">{STEP_TITLES[currentStep]}</h2>
        </div>

        {currentStep <= 2 && (
          <div className="flex items-center gap-1.5">
            {[1, 2].map((subStep) => {
              const isActive = currentStep === subStep;
              const isClickable =
                subStep <= highestCompletedStep + 1 && subStep !== currentStep;

              return (
                <button
                  key={subStep}
                  type="button"
                  disabled={!isClickable}
                  onClick={() => isClickable && onSelectStep(subStep)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-main text-white"
                      : isClickable
                        ? "bg-bg text-heading hover:bg-border/60 cursor-pointer"
                        : "bg-bg text-text cursor-default opacity-70"
                  }`}
                >
                  {subStep === 1 ? "1.1 Basic Info" : "1.2 Description"}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <nav
        aria-label="Proposal creation progress"
        className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
      >
        {PROGRESS_GROUPS.map((group, index) => {
          const isActive = group.steps.includes(currentStep);
          const maxStepInGroup = Math.max(...group.steps);
          const isCompleted =
            !isActive && highestCompletedStep >= maxStepInGroup;
          const canNavigate = isCompleted || isActive;

          return (
            <div
              key={group.id}
              className="flex min-w-0 flex-1 items-center gap-2"
            >
              <button
                type="button"
                disabled={!canNavigate}
                onClick={() => canNavigate && onSelectStep(group.firstStep)}
                className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors ${
                  isActive
                    ? "border-main bg-main/10 text-heading"
                    : isCompleted
                      ? "border-success/40 bg-success/5 text-heading hover:bg-success/10 cursor-pointer"
                      : "border-border bg-bg text-text cursor-not-allowed opacity-75"
                }`}
              >
                <span
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    isActive
                      ? "bg-main text-white"
                      : isCompleted
                        ? "bg-success text-white"
                        : "bg-card text-text border-border border"
                  }`}
                >
                  {isCompleted ? <Check size={13} /> : index + 1}
                </span>

                <span className="truncate text-xs font-semibold">
                  {group.label}
                </span>
              </button>

              {index < PROGRESS_GROUPS.length - 1 && (
                <div className="bg-border hidden h-0.5 w-4 shrink-0 sm:block" />
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
