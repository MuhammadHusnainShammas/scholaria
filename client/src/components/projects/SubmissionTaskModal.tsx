import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import type {
  FypMilestone,
  FypSubmissionTask,
} from "../../types/fypProject";
import {
  submissionTaskSchema,
  type SubmissionTaskFormData,
} from "../../utils/validations/fypProject";

interface SubmissionTaskModalProps {
  isOpen: boolean;
  editingTask: FypSubmissionTask | null;
  milestones: FypMilestone[];
  onSave: (data: SubmissionTaskFormData) => void;
  onClose: () => void;
}

export default function SubmissionTaskModal({
  isOpen,
  editingTask,
  milestones,
  onSave,
  onClose,
}: SubmissionTaskModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubmissionTaskFormData>({
    resolver: zodResolver(submissionTaskSchema),
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      reset({
        title: editingTask.title,
        description: editingTask.description,
        deadline: editingTask.deadline,
        linkedMilestoneId: editingTask.linkedMilestoneId ?? "",
      });
    } else {
      reset({
        title: "",
        description: "",
        deadline: "",
        linkedMilestoneId: "",
      });
    }
  }, [isOpen, editingTask, reset]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submission-task-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <form
        onSubmit={handleSubmit(onSave)}
        className="card flex w-full max-w-lg flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 id="submission-task-modal-title" className="text-lg">
            {editingTask ? "Edit Submission Deliverable" : "Add Submission Task"}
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
            htmlFor="sub-task-title"
            className="text-heading text-sm font-medium"
          >
            Title <span className="text-danger">*</span>
          </label>
          <input
            id="sub-task-title"
            type="text"
            placeholder="e.g., Submit Revised Literature Review"
            {...register("title")}
          />
          {errors.title && (
            <p className="err-msg text-xs">{errors.title.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="sub-task-desc"
            className="text-heading text-sm font-medium"
          >
            Description <span className="text-danger">*</span>
          </label>
          <textarea
            id="sub-task-desc"
            rows={3}
            placeholder="Brief deliverable expectations and format..."
            className="resize-y"
            {...register("description")}
          />
          {errors.description && (
            <p className="err-msg text-xs">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="sub-task-deadline"
              className="text-heading text-sm font-medium"
            >
              Deadline <span className="text-danger">*</span>
            </label>
            <input
              id="sub-task-deadline"
              type="date"
              {...register("deadline")}
            />
            {errors.deadline && (
              <p className="err-msg text-xs">{errors.deadline.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="sub-task-milestone"
              className="text-heading text-sm font-medium"
            >
              Linked Milestone (Optional)
            </label>
            <select id="sub-task-milestone" {...register("linkedMilestoneId")}>
              <option value="">None</option>
              {milestones.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.order} {m.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="border-border bg-card text-heading hover:bg-bg cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button type="submit" className="btn">
            {editingTask ? "Save Changes" : "Add Deliverable"}
          </button>
        </div>
      </form>
    </div>
  );
}
