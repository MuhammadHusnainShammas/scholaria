import { useMemo, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import FypKanbanBoard from "../../components/projects/FypKanbanBoard";
import FypMilestonesTimeline from "../../components/projects/FypMilestonesTimeline";
import FypProjectHeader from "../../components/projects/FypProjectHeader";
import FypSubmissionTemplate from "../../components/projects/FypSubmissionTemplate";
import KanbanTaskModal from "../../components/projects/KanbanTaskModal";
import SubmissionTaskModal from "../../components/projects/SubmissionTaskModal";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import {
  initialFypMilestones,
  mockFypProject,
} from "../../dummyData/fypProject";
import type {
  FypKanbanColumn,
  FypKanbanTask,
  FypProjectRole,
  FypSubmissionTask,
} from "../../types/fypProject";
import {
  canDeleteKanbanTask,
  canManageSubmissionTemplate,
} from "../../utils/fypProjectHelpers";
import {
  getKanbanTasks,
  getSubmissionTasks,
  saveKanbanTasks,
  saveSubmissionTasks,
} from "../../utils/fypProjectStorage";
import type {
  KanbanTaskFormData,
  SubmissionTaskFormData,
} from "../../utils/validations/fypProject";

type PendingDelete =
  | { kind: "submission"; task: FypSubmissionTask }
  | { kind: "kanban"; task: FypKanbanTask }
  | null;

export default function StudentProjects() {
  // TODO (Backend Integration): Replace mockFypProject & initialFypMilestones with
  // GET /api/projects/my-fyp (expects FypProject & FypMilestone[]).
  const project = mockFypProject;
  const milestones = initialFypMilestones;

  const [activeRole, setActiveRole] = useState<FypProjectRole>("LEADER");
  const [submissionTasks, setSubmissionTasks] = useState<FypSubmissionTask[]>(
    () => getSubmissionTasks(project.id),
  );
  const [kanbanTasks, setKanbanTasks] = useState<FypKanbanTask[]>(() =>
    getKanbanTasks(),
  );

  // Submission task modal state
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [editingSubTask, setEditingSubTask] =
    useState<FypSubmissionTask | null>(null);

  // Kanban task modal state
  const [isKanbanModalOpen, setIsKanbanModalOpen] = useState(false);
  const [editingKanbanTask, setEditingKanbanTask] =
    useState<FypKanbanTask | null>(null);
  const [defaultKanbanCol, setDefaultKanbanCol] =
    useState<FypKanbanColumn>("todo");

  // Delete confirmation state
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);

  const completedMilestones = useMemo(
    () => milestones.filter((m) => m.status === "completed").length,
    [milestones],
  );
  const completedDeliverables = useMemo(
    () => submissionTasks.filter((t) => t.status === "completed").length,
    [submissionTasks],
  );
  const overallProgress = useMemo(() => {
    const total = milestones.length + submissionTasks.length;
    if (total === 0) return 0;
    return Math.round(
      ((completedMilestones + completedDeliverables) / total) * 100,
    );
  }, [
    milestones.length,
    submissionTasks.length,
    completedMilestones,
    completedDeliverables,
  ]);

  // Submission Template Handlers
  const updateAndPersistSubmission = (next: FypSubmissionTask[]) => {
    setSubmissionTasks(next);
    saveSubmissionTasks(next);
  };

  const handleToggleSubmissionStatus = (taskId: string) => {
    if (!canManageSubmissionTemplate(activeRole)) return;
    const next = submissionTasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status:
              t.status === "completed"
                ? ("pending" as const)
                : ("completed" as const),
          }
        : t,
    );
    updateAndPersistSubmission(next);
  };

  const handleSaveSubmissionTask = (data: SubmissionTaskFormData) => {
    if (!canManageSubmissionTemplate(activeRole)) return;

    if (editingSubTask) {
      const next = submissionTasks.map((t) =>
        t.id === editingSubTask.id
          ? {
              ...t,
              title: data.title.trim(),
              description: data.description.trim(),
              deadline: data.deadline,
              linkedMilestoneId: data.linkedMilestoneId || undefined,
            }
          : t,
      );
      updateAndPersistSubmission(next);
    } else {
      const created: FypSubmissionTask = {
        id: `tpl-custom-${Date.now()}`,
        title: data.title.trim(),
        description: data.description.trim(),
        deadline: data.deadline,
        status: "pending",
        linkedMilestoneId: data.linkedMilestoneId || undefined,
        isCustom: true,
      };
      updateAndPersistSubmission([...submissionTasks, created]);
    }

    setIsSubModalOpen(false);
    setEditingSubTask(null);
  };

  const handleSendDeliverableToBoard = (subTask: FypSubmissionTask) => {
    const now = new Date().toISOString();
    const created: FypKanbanTask = {
      id: `kb-${Date.now()}`,
      title: subTask.title,
      description: subTask.description,
      column: subTask.status === "completed" ? "completed" : "todo",
      priority: "high",
      assigneeId: project.members[0]?.id ?? null,
      dueDate: subTask.deadline,
      tags: ["Deliverable"],
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...kanbanTasks];
    setKanbanTasks(next);
    saveKanbanTasks(next);
  };

  // Kanban Handlers
  const updateAndPersistKanban = (next: FypKanbanTask[]) => {
    setKanbanTasks(next);
    saveKanbanTasks(next);
  };

  const handleMoveKanbanTask = (
    taskId: string,
    targetColumn: FypKanbanColumn,
  ) => {
    const now = new Date().toISOString();
    const next = kanbanTasks.map((t) =>
      t.id === taskId ? { ...t, column: targetColumn, updatedAt: now } : t,
    );
    updateAndPersistKanban(next);
  };

  const handleSaveKanbanTask = (data: KanbanTaskFormData) => {
    const now = new Date().toISOString();
    const parsedTags = (data.tagsInput ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (editingKanbanTask) {
      const next = kanbanTasks.map((t) =>
        t.id === editingKanbanTask.id
          ? {
              ...t,
              title: data.title.trim(),
              description: (data.description ?? "").trim(),
              column: data.column,
              priority: data.priority,
              assigneeId: data.assigneeId ? data.assigneeId : null,
              dueDate: data.dueDate ? data.dueDate : undefined,
              tags: parsedTags,
              updatedAt: now,
            }
          : t,
      );
      updateAndPersistKanban(next);
    } else {
      const created: FypKanbanTask = {
        id: `kb-${Date.now()}`,
        title: data.title.trim(),
        description: (data.description ?? "").trim(),
        column: data.column,
        priority: data.priority,
        assigneeId: data.assigneeId ? data.assigneeId : null,
        dueDate: data.dueDate ? data.dueDate : undefined,
        tags: parsedTags,
        createdAt: now,
        updatedAt: now,
      };
      updateAndPersistKanban([created, ...kanbanTasks]);
    }

    setIsKanbanModalOpen(false);
    setEditingKanbanTask(null);
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;

    if (pendingDelete.kind === "submission") {
      if (canManageSubmissionTemplate(activeRole)) {
        updateAndPersistSubmission(
          submissionTasks.filter((t) => t.id !== pendingDelete.task.id),
        );
      }
    } else {
      if (canDeleteKanbanTask(activeRole, pendingDelete.task)) {
        updateAndPersistKanban(
          kanbanTasks.filter((t) => t.id !== pendingDelete.task.id),
        );
        setIsKanbanModalOpen(false);
        setEditingKanbanTask(null);
      }
    }

    setPendingDelete(null);
  };

  return (
    <DashboardLayout role="STUDENT">
      <div className="flex min-w-0 flex-col gap-4">
        {/* Page Header Bar */}
        <FypProjectHeader
          project={project}
          completedMilestones={completedMilestones}
          totalMilestones={milestones.length}
          completedDeliverables={completedDeliverables}
          totalDeliverables={submissionTasks.length}
          overallProgress={overallProgress}
          activeRole={activeRole}
          onRoleChange={setActiveRole}
        />

        {/* Section 1: University FYP Milestones */}
        <FypMilestonesTimeline milestones={milestones} />

        {/* Section 2: Automatically Generated Submission Template */}
        <FypSubmissionTemplate
          tasks={submissionTasks}
          role={activeRole}
          onToggleStatus={handleToggleSubmissionStatus}
          onAddTask={() => {
            setEditingSubTask(null);
            setIsSubModalOpen(true);
          }}
          onEditTask={(task) => {
            setEditingSubTask(task);
            setIsSubModalOpen(true);
          }}
          onDeleteTask={(task) =>
            setPendingDelete({ kind: "submission", task })
          }
          onSendToBoard={handleSendDeliverableToBoard}
        />

        {/* Section 3: Trello-like Kanban Board */}
        <FypKanbanBoard
          tasks={kanbanTasks}
          members={project.members}
          onNewTask={(col) => {
            setEditingKanbanTask(null);
            setDefaultKanbanCol(col);
            setIsKanbanModalOpen(true);
          }}
          onOpenTask={(task) => {
            setEditingKanbanTask(task);
            setDefaultKanbanCol(task.column);
            setIsKanbanModalOpen(true);
          }}
          onMoveTask={handleMoveKanbanTask}
        />
      </div>

      {/* Submission Task Modal (RHF + Zod) */}
      <SubmissionTaskModal
        isOpen={isSubModalOpen}
        editingTask={editingSubTask}
        milestones={milestones}
        onSave={handleSaveSubmissionTask}
        onClose={() => {
          setIsSubModalOpen(false);
          setEditingSubTask(null);
        }}
      />

      {/* Kanban Task Modal (RHF + Zod) */}
      <KanbanTaskModal
        isOpen={isKanbanModalOpen}
        editingTask={editingKanbanTask}
        defaultColumn={defaultKanbanCol}
        members={project.members}
        role={activeRole}
        onSave={handleSaveKanbanTask}
        onDelete={(task) => setPendingDelete({ kind: "kanban", task })}
        onClose={() => {
          setIsKanbanModalOpen(false);
          setEditingKanbanTask(null);
        }}
      />

      {/* Destructive Action Confirmation */}
      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title={
          pendingDelete?.kind === "submission"
            ? "Delete Submission Deliverable"
            : "Delete Kanban Task"
        }
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.task.title}"? This action cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </DashboardLayout>
  );
}
