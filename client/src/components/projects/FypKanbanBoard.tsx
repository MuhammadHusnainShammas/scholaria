import { Kanban, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import type {
  FypKanbanColumn,
  FypKanbanTask,
  FypMember,
  FypTaskPriority,
} from "../../types/fypProject";
import { KANBAN_COLUMNS } from "../../utils/fypProjectHelpers";
import SearchBar from "../shared/SearchBar";
import KanbanColumn from "./KanbanColumn";

interface FypKanbanBoardProps {
  tasks: FypKanbanTask[];
  members: FypMember[];
  onNewTask: (defaultColumn: FypKanbanColumn) => void;
  onOpenTask: (task: FypKanbanTask) => void;
  onMoveTask: (taskId: string, targetColumn: FypKanbanColumn) => void;
}

export default function FypKanbanBoard({
  tasks,
  members,
  onNewTask,
  onOpenTask,
  onMoveTask,
}: FypKanbanBoardProps) {
  const [search, setSearch] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<
    FypTaskPriority | "ALL"
  >("ALL");

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const searchMatch =
        query === "" ||
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        task.tags.some((t) => t.toLowerCase().includes(query));

      const assigneeMatch =
        assigneeFilter === "ALL"
          ? true
          : assigneeFilter === "UNASSIGNED"
            ? task.assigneeId === null
            : task.assigneeId === assigneeFilter;

      const priorityMatch =
        priorityFilter === "ALL" || task.priority === priorityFilter;

      return searchMatch && assigneeMatch && priorityMatch;
    });
  }, [tasks, search, assigneeFilter, priorityFilter]);

  return (
    <section className="card flex flex-col gap-4">
      {/* Compact Board Toolbar */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2">
          <Kanban size={18} className="text-main" />
          <h2 className="text-lg">Project Board</h2>
          <span className="tag px-2! py-1! text-xs">
            {filteredTasks.length} tasks
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search tasks or tags..."
            className="w-full sm:w-56"
          />

          <select
            aria-label="Filter by assignee"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
          >
            <option value="ALL">All Assignees</option>
            <option value="UNASSIGNED">Unassigned</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as FypTaskPriority | "ALL")
            }
          >
            <option value="ALL">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <button
            type="button"
            onClick={() => onNewTask("todo")}
            className="btn shrink-0 text-xs font-semibold"
          >
            <Plus size={15} />
            New Task
          </button>
        </div>
      </div>

      {/* 4 Columns */}
      <div className="flex gap-4 overflow-x-auto pb-2">
        {KANBAN_COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            columnId={col.id}
            label={col.label}
            tasks={filteredTasks.filter((t) => t.column === col.id)}
            members={members}
            onAddTask={onNewTask}
            onOpenTask={onOpenTask}
            onDropTask={onMoveTask}
          />
        ))}
      </div>
    </section>
  );
}
