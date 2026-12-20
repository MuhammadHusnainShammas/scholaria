import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Crown,
  RotateCcw,
  Trash2,
  UserPlus,
  XCircle,
} from "lucide-react";
import { useState } from "react";
// TODO (Backend Integration): Replace CURRENT_STUDENT with logged-in user from auth store/API,
// and fetch eligible classmates from GET /api/students?semester=...&section=...
// Expects: Student[] ({ _id, name, rollNumber, program, semester, section, isFypEligible, hasExistingGroup, hasAcceptedFyp }).
import { CURRENT_STUDENT, students } from "../../../dummyData/students";
import type {
  GroupMember,
  InvitationStatus,
  Student,
} from "../../../types/student";
import Pfp from "../../shared/Pfp";
import SearchBar from "../../shared/SearchBar";

interface StepTeamMembersProps {
  invitedMembers: GroupMember[];
  onChange: (members: GroupMember[]) => void;
}

function getEligibilityError(student: Student): string | null {
  if (!student.isFypEligible) return "Not FYP-eligible";
  if (student.hasAcceptedFyp) return "Already has accepted FYP";
  if (student.hasExistingGroup) return "Already in another group";
  if (student.semester !== CURRENT_STUDENT.semester) {
    return `Different semester (Sem ${student.semester})`;
  }
  if (student.section !== CURRENT_STUDENT.section) {
    return `Different section (Sec ${student.section})`;
  }
  return null;
}

const INVITATION_BADGE: Record<
  InvitationStatus,
  { label: string; classes: string; icon: typeof Clock }
> = {
  PENDING: {
    label: "Pending",
    classes: "bg-pending/10 text-pending",
    icon: Clock,
  },
  ACCEPTED: {
    label: "Accepted",
    classes: "bg-success/10 text-success",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    classes: "bg-danger/10 text-danger",
    icon: XCircle,
  },
};

export default function StepTeamMembers({
  invitedMembers,
  onChange,
}: StepTeamMembersProps) {
  const [search, setSearch] = useState("");

  const invitedIds = new Set(invitedMembers.map((m) => m.student._id));

  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      student.name.toLowerCase().includes(query) ||
      student.rollNumber.toLowerCase().includes(query) ||
      student.program.toLowerCase().includes(query)
    );
  });

  const handleInvite = (student: Student) => {
    if (invitedIds.has(student._id) || getEligibilityError(student)) return;
    onChange([
      ...invitedMembers,
      {
        student,
        role: "MEMBER",
        invitationStatus: "PENDING",
      },
    ]);
  };

  const handleRemoveMember = (studentId: string) => {
    onChange(invitedMembers.filter((m) => m.student._id !== studentId));
  };

  const handleResetInvites = () => {
    onChange([]);
  };

  const handleSetMemberStatus = (
    studentId: string,
    status: InvitationStatus,
  ) => {
    onChange(
      invitedMembers.map((m) =>
        m.student._id === studentId ? { ...m, invitationStatus: status } : m,
      ),
    );
  };

  const handleAcceptAllMock = () => {
    onChange(
      invitedMembers.map((m) => ({ ...m, invitationStatus: "ACCEPTED" })),
    );
  };

  const pendingOrRejectedCount = invitedMembers.filter(
    (m) => m.invitationStatus !== "ACCEPTED",
  ).length;
  const allAccepted =
    invitedMembers.length === 0 || pendingOrRejectedCount === 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Group Leader & Current Team Card */}
      <div className="card flex flex-col gap-4 p-6!">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg">Your FYP Group</h3>
            <p className="text-text mt-1 text-sm">
              You are automatically assigned as Group Leader. Invite eligible
              classmates from Semester {CURRENT_STUDENT.semester}, Section{" "}
              {CURRENT_STUDENT.section}.
            </p>
          </div>

          {invitedMembers.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {pendingOrRejectedCount > 0 && (
                <button
                  type="button"
                  onClick={handleAcceptAllMock}
                  className="border-success/40 bg-success/10 text-success hover:bg-success/20 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
                >
                  <CheckCircle2 size={14} />
                  Simulate All Accept
                </button>
              )}
              <button
                type="button"
                onClick={handleResetInvites}
                className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
              >
                <RotateCcw size={13} />
                Cancel / Reset Invites
              </button>
            </div>
          )}
        </div>

        {/* Status Banner */}
        <div
          className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
            allAccepted
              ? "border-success/30 bg-success/10 text-success"
              : "border-pending/30 bg-pending/10 text-pending"
          }`}
        >
          {allAccepted ? (
            <>
              <CheckCircle2 size={15} className="shrink-0" />
              <span>
                {invitedMembers.length === 0
                  ? "Solo proposal (no additional group members invited)."
                  : "All invited group members have accepted. Ready for final submission."}
              </span>
            </>
          ) : (
            <>
              <AlertCircle size={15} className="shrink-0" />
              <span>
                Waiting for {pendingOrRejectedCount} invited member(s) to accept
                before final submission.
              </span>
            </>
          )}
        </div>

        {/* Leader Row */}
        <div className="border-border bg-bg/50 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5">
          <div className="flex items-center gap-3">
            <Pfp
              name={CURRENT_STUDENT.name}
              src={CURRENT_STUDENT.profilePicture}
            />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-heading text-sm font-semibold">
                  {CURRENT_STUDENT.name}
                </p>
                <span className="bg-main/10 text-main inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold">
                  <Crown size={11} />
                  Group Leader
                </span>
              </div>
              <p className="text-text text-xs">
                {CURRENT_STUDENT.rollNumber} • {CURRENT_STUDENT.program} • Sem{" "}
                {CURRENT_STUDENT.semester}, Sec {CURRENT_STUDENT.section}
              </p>
            </div>
          </div>

          <span className="bg-success/10 text-success inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold">
            <CheckCircle2 size={13} />
            Accepted
          </span>
        </div>

        {/* Invited Members */}
        {invitedMembers.map(({ student, invitationStatus }) => {
          const badge = INVITATION_BADGE[invitationStatus];
          const BadgeIcon = badge.icon;

          return (
            <div
              key={student._id}
              className="border-border flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
            >
              <div className="flex items-center gap-3">
                <Pfp name={student.name} src={student.profilePicture} />
                <div>
                  <p className="text-heading text-sm font-semibold">
                    {student.name}
                  </p>
                  <p className="text-text text-xs">
                    {student.rollNumber} • {student.program} • Sem{" "}
                    {student.semester}, Sec {student.section}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${badge.classes}`}
                >
                  <BadgeIcon size={13} />
                  {badge.label}
                </span>

                {/* Mock status toggle for testing Step 6 */}
                <select
                  aria-label={`Simulate invitation status for ${student.name}`}
                  value={invitationStatus}
                  onChange={(e) =>
                    handleSetMemberStatus(
                      student._id,
                      e.target.value as InvitationStatus,
                    )
                  }
                  className="py-1! text-xs!"
                >
                  <option value="PENDING">Mock: Pending</option>
                  <option value="ACCEPTED">Mock: Accepted</option>
                  <option value="REJECTED">Mock: Rejected</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleRemoveMember(student._id)}
                  title="Remove invitation"
                  aria-label={`Remove ${student.name}`}
                  className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center justify-center rounded-lg border p-1.5 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Browse & Invite Students Card */}
      <div className="card flex flex-col gap-4 p-6!">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg">Invite Eligible Students</h3>
            <p className="text-text text-xs">
              Students must be in Semester {CURRENT_STUDENT.semester}, Section{" "}
              {CURRENT_STUDENT.section}, FYP-eligible, and not in another group.
            </p>
          </div>

          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name or roll number..."
            className="w-full sm:w-72"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredStudents.map((student) => {
            const eligibilityError = getEligibilityError(student);
            const isInvited = invitedIds.has(student._id);
            const isDisabled = Boolean(eligibilityError) || isInvited;

            return (
              <div
                key={student._id}
                className={`border-border flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                  eligibilityError ? "bg-bg/60 opacity-75" : "bg-card"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Pfp name={student.name} src={student.profilePicture} />
                  <div className="min-w-0">
                    <p className="text-heading truncate text-sm font-semibold">
                      {student.name}
                    </p>
                    <p className="text-text truncate text-xs">
                      {student.rollNumber} • Sem {student.semester} (Sec{" "}
                      {student.section})
                    </p>
                    {eligibilityError && (
                      <p className="text-danger mt-0.5 text-[11px] font-medium">
                        {eligibilityError}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleInvite(student)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isInvited
                      ? "bg-main/10 text-main cursor-default"
                      : isDisabled
                        ? "bg-bg text-text cursor-not-allowed"
                        : "btn"
                  }`}
                >
                  {isInvited ? (
                    "Invited"
                  ) : (
                    <>
                      <UserPlus size={13} />
                      Invite
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
