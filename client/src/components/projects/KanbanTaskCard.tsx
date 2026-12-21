import { Calendar, GripVertical } from "lucide-react";
import type { DragEvent } from "react";
import type {
  FypKanbanTask,
  FypMember,
  FypTaskPriority,
} from "../../types/fypProject";
import { formatFypDate, isDateOverdue } from "../../utils/fypProjectHelpers";
import Pfp from "../shared/Pfp";

interface KanbanTaskCardProps {
  task: FypKanbanTask;
  assignee: FypMember | null;
  onOpen: (task: FypKanbanTask) => void;
  onDragStart: (e: DragEvent<HTMLDivElement>, taskId: string) => void;
}

const PRIORITY_STYLES: Record<
  FypTaskPriority,
  { label: string; classes: string }
> = {
  low: { label: "Low", classes: "bg-bg text-text" },
  medium: { label: "Medium", classes: "bg-pending/10 text-pending" },
  high: { label: "High", classes: "bg-danger/10 text-danger" },
};

export default function KanbanTaskCard({
  task,
  assignee,
  onOpen,
  onDragStart,
}: KanbanTaskCardProps) {
  const priority = PRIORITY_STYLES[task.priority];
  const overdue =
    task.column !== "completed" && isDateOverdue(task.dueDate);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onClick={() => onOpen(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(task);
        }
      }}
      className="card flex cursor-pointer flex-col gap-2 transition-shadow duration-200 hover:shadow-md"
    >
      {/* Top Row: Priority + Grip */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded-lg px-2 py-1 text-xs font-semibold ${priority.classes}`}
        >
          {priority.label}
        </span>
        <GripVertical size={14} className="text-text/60 shrink-0" />
      </div>

      {/* Title & Description */}
      <div>
        <h4 className="text-heading text-sm font-semibold">{task.title}</h4>
        {task.description && (
          <p className="text-text mt-1 line-clamp-2 text-xs leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.map((tag) => (
            <span key={tag} className="tag px-2! py-1! text-xs">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer: Due Date & Assignee */}
      <div className="border-border flex items-center justify-between gap-2 border-t pt-2">
        {task.dueDate ? (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              overdue ? "text-danger" : "text-text"
            }`}
          >
            <Calendar size={12} />
            {formatFypDate(task.dueDate)}
          </span>
        ) : (
          <span className="text-text text-xs">No due date</span>
        )}

        {assignee ? (
          <div
            title={`Assigned to ${assignee.name}`}
            className="flex items-center gap-1"
          >
            <Pfp
              name={assignee.name}
              src={assignee.profilePicture}
              className="size-8 text-xs"
            />
          </div>
        ) : (
          <span className="text-text text-xs italic">Unassigned</span>
        )}
      </div>
    </div>
  );
}
