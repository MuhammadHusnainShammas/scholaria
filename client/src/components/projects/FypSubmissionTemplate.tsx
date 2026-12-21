import {
  ArrowRightCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ClipboardCheck,
  Plus,
  SquarePen,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import type {
  FypProjectRole,
  FypSubmissionTask,
} from "../../types/fypProject";
import {
  canManageSubmissionTemplate,
  formatFypDate,
  isDateOverdue,
} from "../../utils/fypProjectHelpers";

interface FypSubmissionTemplateProps {
  tasks: FypSubmissionTask[];
  role: FypProjectRole;
  onToggleStatus: (taskId: string) => void;
  onAddTask: () => void;
  onEditTask: (task: FypSubmissionTask) => void;
  onDeleteTask: (task: FypSubmissionTask) => void;
  onSendToBoard: (task: FypSubmissionTask) => void;
}

export default function FypSubmissionTemplate({
  tasks,
  role,
  onToggleStatus,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onSendToBoard,
}: FypSubmissionTemplateProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const canManage = canManageSubmissionTemplate(role);

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const progressPercent =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <section className="card flex flex-col gap-4">
      {/* Header & Progress Bar */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="flex cursor-pointer items-center gap-2 text-left"
          >
            <ClipboardCheck size={18} className="text-main" />
            <h2 className="text-lg">FYP Submission Checklist</h2>
            <span className="tag px-2! py-1! text-xs">
              {completedCount}/{tasks.length}
            </span>
            {isExpanded ? (
              <ChevronUp size={16} className="text-text" />
            ) : (
              <ChevronDown size={16} className="text-text" />
            )}
          </button>

          <div className="flex items-center gap-2">
            {!canManage && (
              <span className="text-text text-xs">
                Read-only (managed by Group Leader)
              </span>
            )}
            {canManage && (
              <button
                type="button"
                onClick={onAddTask}
                className="btn text-xs font-semibold"
              >
                <Plus size={14} />
                Add Task
              </button>
            )}
          </div>
        </div>

        <div className="bg-border h-2 w-full overflow-hidden rounded-full">
          <div
            className="bg-success h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Checklist Rows */}
      {isExpanded && (
        <div className="flex flex-col gap-2">
          {tasks.length === 0 ? (
            <div className="bg-bg rounded-xl p-8 text-center">
              <p className="text-heading text-sm font-semibold">
                No submission tasks listed
              </p>
              <p className="text-text mt-1 text-xs">
                {canManage
                  ? "Add university deliverable tasks to track required submissions."
                  : "No submission deliverables are currently configured."}
              </p>
            </div>
          ) : (
            tasks.map((task) => {
              const isCompleted = task.status === "completed";
              const overdue = !isCompleted && isDateOverdue(task.deadline);

              return (
                <div
                  key={task.id}
                  className={`border-border flex flex-col justify-between gap-2 rounded-xl border p-4 sm:flex-row sm:items-center ${
                    isCompleted ? "bg-bg/50" : "bg-card"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <button
                      type="button"
                      disabled={!canManage}
                      onClick={() => onToggleStatus(task.id)}
                      title={
                        canManage
                          ? isCompleted
                            ? "Mark as pending"
                            : "Mark as completed"
                          : "Only the Group Leader can update deliverable status"
                      }
                      aria-label={`Toggle ${task.title}`}
                      className={`mt-1 shrink-0 ${
                        canManage
                          ? "cursor-pointer"
                          : "cursor-not-allowed opacity-60"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 size={18} className="text-success" />
                      ) : (
                        <Circle size={18} className="text-text" />
                      )}
                    </button>

                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-sm font-semibold ${
                            isCompleted
                              ? "text-text line-through"
                              : "text-heading"
                          }`}
                        >
                          {task.title}
                        </h3>

                        {overdue && (
                          <span className="bg-danger/10 text-danger rounded-lg px-2 py-1 text-xs font-semibold">
                            Overdue
                          </span>
                        )}

                        {task.isCustom && (
                          <span className="tag px-2! py-1! text-xs">
                            Custom
                          </span>
                        )}
                      </div>

                      <p className="text-text text-xs">{task.description}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <span className="text-text text-xs font-medium">
                      Due {formatFypDate(task.deadline)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onSendToBoard(task)}
                      title="Create a Kanban task from this deliverable"
                      className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors"
                    >
                      <ArrowRightCircle size={13} className="text-main" />
                      Send to Board
                    </button>

                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          title="Edit deliverable"
                          aria-label={`Edit ${task.title}`}
                          className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center justify-center rounded-lg border p-2 transition-colors"
                        >
                          <SquarePen size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task)}
                          title="Delete deliverable"
                          aria-label={`Delete ${task.title}`}
                          className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center justify-center rounded-lg border p-2 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}
