import {
  AlertTriangle,
  Check,
  CircleDot,
  Flag,
} from "lucide-react";
import { useState } from "react";
import type {
  FypMilestone,
  FypMilestoneStatus,
} from "../../types/fypProject";
import { formatFypDate } from "../../utils/fypProjectHelpers";

interface FypMilestonesTimelineProps {
  milestones: FypMilestone[];
}

const STATUS_STYLES: Record<
  FypMilestoneStatus,
  {
    label: string;
    circleClasses: string;
    lineClasses: string;
    badgeClasses: string;
    dotClasses: string;
  }
> = {
  completed: {
    label: "Completed",
    circleClasses: "bg-success text-white border-success",
    lineClasses: "bg-success",
    badgeClasses: "bg-success/10 text-success",
    dotClasses: "bg-success",
  },
  current: {
    label: "Current",
    circleClasses: "bg-pending text-white border-pending",
    lineClasses: "bg-pending",
    badgeClasses: "bg-pending/10 text-pending",
    dotClasses: "bg-pending",
  },
  upcoming: {
    label: "Upcoming",
    circleClasses: "bg-bg text-heading border-border",
    lineClasses: "bg-border",
    badgeClasses: "bg-bg text-text",
    dotClasses: "bg-border",
  },
  overdue: {
    label: "Overdue",
    circleClasses: "bg-danger text-white border-danger",
    lineClasses: "bg-danger",
    badgeClasses: "bg-danger/10 text-danger",
    dotClasses: "bg-danger",
  },
};

export default function FypMilestonesTimeline({
  milestones,
}: FypMilestonesTimelineProps) {
  const sorted = [...milestones].sort((a, b) => a.order - b.order);
  const [selectedId, setSelectedId] = useState<string | null>(
    () => sorted.find((m) => m.status === "current")?.id ?? null,
  );

  const selectedMilestone = sorted.find((m) => m.id === selectedId) ?? null;

  return (
    <section className="card flex min-w-0 flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flag size={18} className="text-main" />
          <h2 className="text-lg">Project Milestones</h2>
        </div>
        <span className="text-text text-xs">
          Scroll to view all stages • Click a milestone for details
        </span>
      </div>

      {/* Scrollable Horizontal Stepper (Only this track scrolls) */}
      <div className="w-full min-w-0 overflow-x-auto pb-2">
        <div className="flex min-w-max items-start py-2">
          {sorted.map((milestone, index) => {
            const style = STATUS_STYLES[milestone.status];
            const prevMilestone = index > 0 ? sorted[index - 1] : null;
            const isFirst = index === 0;
            const isLast = index === sorted.length - 1;
            const isSelected = milestone.id === selectedId;

            const leftLineClass =
              prevMilestone?.status === "completed"
                ? "bg-success"
                : prevMilestone?.status === "current"
                  ? "bg-pending"
                  : prevMilestone?.status === "overdue"
                    ? "bg-danger"
                    : "bg-border";

            const rightLineClass =
              milestone.status === "completed"
                ? "bg-success"
                : milestone.status === "current"
                  ? "bg-pending"
                  : milestone.status === "overdue"
                    ? "bg-danger"
                    : "bg-border";

            return (
              <button
                key={milestone.id}
                type="button"
                onClick={() =>
                  setSelectedId((prev) =>
                    prev === milestone.id ? null : milestone.id,
                  )
                }
                className="group flex w-44 shrink-0 cursor-pointer flex-col items-center gap-2 text-center"
              >
                {/* Connector + Circle Row */}
                <div className="flex w-full items-center">
                  <div
                    className={`h-1 flex-1 ${
                      isFirst ? "bg-transparent" : leftLineClass
                    }`}
                  />

                  <div
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-transform group-hover:scale-105 ${
                      style.circleClasses
                    } ${isSelected ? "ring-main/30 ring-4" : ""}`}
                  >
                    {milestone.status === "completed" ? (
                      <Check size={16} strokeWidth={2.5} />
                    ) : milestone.status === "current" ? (
                      <CircleDot size={16} strokeWidth={2.5} />
                    ) : milestone.status === "overdue" ? (
                      <AlertTriangle size={14} strokeWidth={2.5} />
                    ) : (
                      milestone.order
                    )}
                  </div>

                  <div
                    className={`h-1 flex-1 ${
                      isLast ? "bg-transparent" : rightLineClass
                    }`}
                  />
                </div>

                {/* Title & Date */}
                <div className="flex flex-col gap-1 px-2">
                  <span
                    className={`text-xs font-semibold ${
                      isSelected ? "text-main" : "text-heading"
                    }`}
                  >
                    {milestone.title}
                  </span>
                  <span className="text-text text-xs">
                    {formatFypDate(milestone.deadline)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        {(["completed", "current", "upcoming", "overdue"] as const).map(
          (key) => (
            <span
              key={key}
              className="text-text inline-flex items-center gap-1"
            >
              <span
                className={`size-2 rounded-full ${STATUS_STYLES[key].dotClasses}`}
              />
              {STATUS_STYLES[key].label}
            </span>
          ),
        )}
      </div>

      {/* Selected Milestone Detail Row */}
      {selectedMilestone && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2 text-xs ${
            selectedMilestone.status === "completed"
              ? "border-success/40 bg-success/5"
              : selectedMilestone.status === "current"
                ? "border-pending/40 bg-pending/5"
                : selectedMilestone.status === "overdue"
                  ? "border-danger/40 bg-danger/5"
                  : "border-border bg-bg/60"
          }`}
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="text-heading font-semibold">
              {selectedMilestone.order}. {selectedMilestone.title}
            </span>
            <span className="text-text">— {selectedMilestone.description}</span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                STATUS_STYLES[selectedMilestone.status].badgeClasses
              }`}
            >
              {STATUS_STYLES[selectedMilestone.status].label}
            </span>
            <span className="text-heading font-semibold">
              {formatFypDate(selectedMilestone.deadline)}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
