import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import type {
  FypKanbanColumn,
  FypKanbanTask,
  FypMember,
  FypProjectRole,
} from "../../types/fypProject";
import {
  canDeleteKanbanTask,
  KANBAN_COLUMNS,
} from "../../utils/fypProjectHelpers";
import {
  kanbanTaskSchema,
  type KanbanTaskFormData,
} from "../../utils/validations/fypProject";

interface KanbanTaskModalProps {
  isOpen: boolean;
  editingTask: FypKanbanTask | null;
  defaultColumn: FypKanbanColumn;
  members: FypMember[];
  role: FypProjectRole;
  onSave: (data: KanbanTaskFormData) => void;
  onDelete: (task: FypKanbanTask) => void;
  onClose: () => void;
}

export default function KanbanTaskModal({
  isOpen,
  editingTask,
  defaultColumn,
  members,
  role,
  onSave,
  onDelete,
  onClose,
}: KanbanTaskModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<KanbanTaskFormData>({
    resolver: zodResolver(kanbanTaskSchema),
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      reset({
        title: editingTask.title,
        description: editingTask.description,
        column: editingTask.column,
        priority: editingTask.priority,
        assigneeId: editingTask.assigneeId ?? "",
        dueDate: editingTask.dueDate ?? "",
        tagsInput: editingTask.tags.join(", "),
      });
    } else {
      reset({
        title: "",
        description: "",
        column: defaultColumn,
        priority: "medium",
        assigneeId: "",
        dueDate: "",
        tagsInput: "",
      });
    }
  }, [isOpen, editingTask, defaultColumn, reset]);

  if (!isOpen) return null;

  const allowDelete =
    editingTask !== null && canDeleteKanbanTask(role, editingTask);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kanban-task-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <form
        onSubmit={handleSubmit(onSave)}
        className="card flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 id="kanban-task-modal-title" className="text-lg">
            {editingTask ? "Task Details" : "New Kanban Task"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-text hover:text-heading cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="kb-task-title"
            className="text-heading text-sm font-medium"
          >
            Task Title <span className="text-danger">*</span>
          </label>
          <input
            id="kb-task-title"
            type="text"
            placeholder="e.g., Implement JWT Refresh Token Middleware"
            {...register("title")}
          />
          {errors.title && (
            <p className="err-msg text-xs">{errors.title.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="kb-task-desc"
            className="text-heading text-sm font-medium"
          >
            Description
          </label>
          <textarea
            id="kb-task-desc"
            rows={3}
            placeholder="Details, acceptance criteria, or notes..."
            className="resize-y"
            {...register("description")}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="kb-task-column"
              className="text-heading text-sm font-medium"
            >
              Column / Status
            </label>
            <select id="kb-task-column" {...register("column")}>
              {KANBAN_COLUMNS.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="kb-task-priority"
              className="text-heading text-sm font-medium"
            >
              Priority
            </label>
            <select id="kb-task-priority" {...register("priority")}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="kb-task-assignee"
              className="text-heading text-sm font-medium"
            >
              Assignee
            </label>
            <select id="kb-task-assignee" {...register("assigneeId")}>
              <option value="">Unassigned</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="kb-task-due"
              className="text-heading text-sm font-medium"
            >
              Due Date
            </label>
            <input id="kb-task-due" type="date" {...register("dueDate")} />
            {errors.dueDate && (
              <p className="err-msg text-xs">{errors.dueDate.message}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="kb-task-tags"
            className="text-heading text-sm font-medium"
          >
            Tags (comma-separated)
          </label>
          <input
            id="kb-task-tags"
            type="text"
            placeholder="e.g., Frontend, API, ML"
            {...register("tagsInput")}
          />
        </div>

        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          {allowDelete ? (
            <button
              type="button"
              onClick={() => onDelete(editingTask)}
              className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center gap-1 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors"
            >
              <Trash2 size={14} />
              Delete Task
            </button>
          ) : (
            <span className="text-text text-xs">
              {editingTask ? "Only Group Leader can delete tasks" : ""}
            </span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="border-border bg-card text-heading hover:bg-bg cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button type="submit" className="btn">
              {editingTask ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
