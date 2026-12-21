import { initialKanbanTasks } from "../dummyData/fypProject";
import type {
  FypKanbanTask,
  FypSubmissionTask,
} from "../types/fypProject";
import { generateInitialFypTasks } from "./fypProjectHelpers";

const SUBMISSION_TASKS_KEY = "scholaria_fyp_submission_tasks_v1";
const KANBAN_TASKS_KEY = "scholaria_fyp_kanban_tasks_v1";

// TODO (Backend Integration): Replace localStorage persistence with API calls:
// - getSubmissionTasks(projectId)  -> GET /api/projects/:projectId/submission-tasks
// - saveSubmissionTasks(projectId) -> POST/PATCH/DELETE /api/projects/:projectId/submission-tasks
// Expects FypSubmissionTask[] ({ id, title, description, deadline, status, linkedMilestoneId?, isCustom? }).
export function getSubmissionTasks(projectId: string): FypSubmissionTask[] {
  try {
    const raw = localStorage.getItem(SUBMISSION_TASKS_KEY);
    if (!raw) {
      const initial = generateInitialFypTasks(projectId);
      localStorage.setItem(SUBMISSION_TASKS_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as FypSubmissionTask[])
      : generateInitialFypTasks(projectId);
  } catch {
    return generateInitialFypTasks(projectId);
  }
}

export function saveSubmissionTasks(tasks: FypSubmissionTask[]): void {
  try {
    localStorage.setItem(SUBMISSION_TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage errors in mock mode
  }
}

// TODO (Backend Integration): Replace localStorage persistence with API calls:
// - getKanbanTasks(projectId)  -> GET /api/projects/:projectId/kanban-tasks
// - saveKanbanTasks(projectId) -> POST/PATCH/DELETE /api/projects/:projectId/kanban-tasks
// Expects FypKanbanTask[] ({ id, title, description, column, priority, assigneeId, dueDate?, tags, createdAt, updatedAt }).
export function getKanbanTasks(): FypKanbanTask[] {
  try {
    const raw = localStorage.getItem(KANBAN_TASKS_KEY);
    if (!raw) {
      localStorage.setItem(KANBAN_TASKS_KEY, JSON.stringify(initialKanbanTasks));
      return initialKanbanTasks;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as FypKanbanTask[])
      : initialKanbanTasks;
  } catch {
    return initialKanbanTasks;
  }
}

export function saveKanbanTasks(tasks: FypKanbanTask[]): void {
  try {
    localStorage.setItem(KANBAN_TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage errors in mock mode
  }
}
