import { Crown, User } from "lucide-react";
import type { FypProject, FypProjectRole } from "../../types/fypProject";
import Pfp from "../shared/Pfp";
import SegmentedSwitch, {
  type SegmentedSwitchOption,
} from "../shared/SegmentedSwitch";

interface FypProjectHeaderProps {
  project: FypProject;
  completedMilestones: number;
  totalMilestones: number;
  completedDeliverables: number;
  totalDeliverables: number;
  overallProgress: number;
  activeRole: FypProjectRole;
  onRoleChange: (role: FypProjectRole) => void;
}

const ROLE_OPTIONS: SegmentedSwitchOption<FypProjectRole>[] = [
  { value: "LEADER", label: "Group Leader" },
  { value: "MEMBER", label: "Member" },
];

export default function FypProjectHeader({
  project,
  completedMilestones,
  totalMilestones,
  completedDeliverables,
  totalDeliverables,
  overallProgress,
  activeRole,
  onRoleChange,
}: FypProjectHeaderProps) {
  return (
    <header className="card flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        {/* Project Title & Metadata */}
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag px-2! py-1! text-xs">{project.category}</span>
            <span className="text-text text-xs font-medium">
              Supervisor:{" "}
              <strong className="text-heading">{project.supervisorName}</strong>
            </span>
          </div>

          <h1 className="text-2xl">{project.title}</h1>

          {/* Team Avatars */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-text text-xs font-semibold">Team:</span>
            <div className="flex flex-wrap items-center gap-2">
              {project.members.map((member) => (
                <div
                  key={member.id}
                  title={`${member.name} (${member.rollNumber}) — ${member.role}`}
                  className="border-border bg-bg/60 inline-flex items-center gap-2 rounded-lg border px-2 py-1"
                >
                  <Pfp
                    name={member.name}
                    src={member.profilePicture}
                    className="size-8 text-xs"
                  />
                  <div className="flex items-center gap-1">
                    <span className="text-heading text-xs font-medium">
                      {member.name}
                    </span>
                    {member.role === "LEADER" ? (
                      <Crown size={12} className="text-main shrink-0" />
                    ) : (
                      <User size={12} className="text-text shrink-0" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Role Preview Toggle */}
        <div className="flex shrink-0 flex-col gap-1 lg:items-end">
          <span className="text-text text-xs font-semibold">Viewing as</span>
          <SegmentedSwitch
            options={ROLE_OPTIONS}
            activeValue={activeRole}
            onChange={onRoleChange}
            className="w-full sm:w-64"
          />
        </div>
      </div>

      {/* Summary Stats Strip */}
      <div className="border-border grid grid-cols-1 gap-2 border-t pt-4 sm:grid-cols-3">
        <div className="bg-bg/60 flex items-center justify-between rounded-lg px-4 py-2">
          <span className="text-text text-xs font-medium">Milestones</span>
          <span className="text-heading text-sm font-semibold">
            {completedMilestones}/{totalMilestones} Completed
          </span>
        </div>

        <div className="bg-bg/60 flex items-center justify-between rounded-lg px-4 py-2">
          <span className="text-text text-xs font-medium">Deliverables</span>
          <span className="text-heading text-sm font-semibold">
            {completedDeliverables}/{totalDeliverables} Ready
          </span>
        </div>

        <div className="bg-bg/60 flex items-center justify-between rounded-lg px-4 py-2">
          <span className="text-text text-xs font-medium">
            Overall Progress
          </span>
          <span className="text-main text-sm font-bold">
            {overallProgress}%
          </span>
        </div>
      </div>
    </header>
  );
}
