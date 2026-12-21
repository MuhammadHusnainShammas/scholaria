import { Plus } from "lucide-react";
import { useState, type DragEvent } from "react";
import type {
  FypKanbanColumn,
  FypKanbanTask,
  FypMember,
} from "../../types/fypProject";
import KanbanTaskCard from "./KanbanTaskCard";

interface KanbanColumnProps {
  columnId: FypKanbanColumn;
  label: string;
  tasks: FypKanbanTask[];
  members: FypMember[];
  onAddTask: (column: FypKanbanColumn) => void;
  onOpenTask: (task: FypKanbanTask) => void;
  onDropTask: (taskId: string, targetColumn: FypKanbanColumn) => void;
}

export default function KanbanColumn({
  columnId,
  label,
  tasks,
  members,
  onAddTask,
  onOpenTask,
  onDropTask,
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragStart = (e: DragEvent<HTMLDivElement>, taskId: string) => {
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) {
      onDropTask(taskId, columnId);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex min-w-64 flex-1 flex-col gap-2 rounded-xl border-2 p-4 transition-colors ${
        isDragOver
          ? "border-main bg-main/5"
          : "border-border bg-bg/60"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <h3 className="text-heading text-sm font-semibold">{label}</h3>
          <span className="bg-card border-border text-text rounded-lg border px-2 py-1 text-xs font-semibold">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(columnId)}
          title={`Add task to ${label}`}
          aria-label={`Add task to ${label}`}
          className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center justify-center rounded-lg border p-1 transition-colors"
        >
          <Plus size={15} />
        </button>
      </div>

      {/* Cards */}
      <div className="flex flex-1 flex-col gap-2">
        {tasks.length === 0 ? (
          <div className="border-border text-text flex flex-1 items-center justify-center rounded-xl border border-dashed p-4 text-center text-xs">
            Drop tasks here or click +
          </div>
        ) : (
          tasks.map((task) => {
            const assignee =
              members.find((m) => m.id === task.assigneeId) ?? null;
            return (
              <KanbanTaskCard
                key={task.id}
                task={task}
                assignee={assignee}
                onOpen={onOpenTask}
                onDragStart={handleDragStart}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
