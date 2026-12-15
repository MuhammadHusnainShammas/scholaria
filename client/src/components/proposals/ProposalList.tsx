import {
  Ban,
  Check,
  ChevronRight,
  Copy,
  RefreshCw,
  SquarePen,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { teachers } from "../../dummyData/teachers";
import type { Proposal } from "../../types/proposal";
import { formatProposalDate } from "../../utils/proposalHelpers";
import Pfp from "../shared/Pfp";
import ProposalStatusBadge from "./ProposalStatusBadge";

interface ProposalListProps {
  proposals: Proposal[];
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onDuplicate: (proposalId: string) => void;
  onWithdraw: (proposalId: string) => void;
  onResubmit: (proposalId: string) => void;
}

const DESKTOP_GRID =
  "md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.35fr)_148px_132px_210px] md:items-center md:gap-4";

export default function ProposalList({
  proposals,
  hasActiveFilters,
  onClearFilters,
  onDuplicate,
  onWithdraw,
  onResubmit,
}: ProposalListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = (proposalCode: string) => {
    navigator.clipboard?.writeText(proposalCode);
    setCopiedId(proposalCode);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === proposalCode ? null : prev));
    }, 1500);
  };

  if (proposals.length === 0) {
    return (
      <div className="py-14 text-center">
        <h3 className="font-semibold">No proposals found</h3>
        <p className="text-text mt-2 text-sm">
          {hasActiveFilters
            ? "Try changing or clearing your search and status filters."
            : "Get started by creating your first FYP proposal."}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="btn mx-auto mt-4 text-sm"
          >
            Clear Filters
          </button>
        ) : (
          <Link
            to="/student/proposals/new"
            className="btn mx-auto mt-4 inline-flex text-sm"
          >
            Create New Proposal
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="divide-border divide-y">
      {/* Table Column Headers */}
      <div
        className={`text-text hidden pb-3 text-[11px] font-semibold tracking-wider uppercase ${DESKTOP_GRID}`}
      >
        <span>Proposal</span>
        <span>Supervisor</span>
        <span>Status</span>
        <span>Dates</span>
        <span className="text-right">Actions</span>
      </div>

      {/* Table Rows */}
      {proposals.map((proposal) => {
        const supervisor = teachers.find(
          (teacher) =>
            teacher._id === proposal.supervisorId ||
            teacher.name === proposal.preferredSupervisor,
        );
        const isCopied = copiedId === proposal.proposalId;
        const secondaryDateLabel = proposal.submittedAt
          ? `Sent ${formatProposalDate(proposal.submittedAt)}`
          : "Not submitted";

        return (
          <article
            key={proposal._id}
            className={`hover:bg-bg-whole/80 flex flex-col gap-4 py-4 transition-colors ${DESKTOP_GRID}`}
          >
            {/* Column 1: Proposal Title, ID, Category & Type */}
            <div className="min-w-0">
              <Link
                to={`/student/proposals/${proposal._id}`}
                title={proposal.title}
                className="text-heading hover:text-main block truncate text-sm font-semibold transition-colors"
              >
                {proposal.title}
              </Link>

              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyCode(proposal.proposalId)}
                  title="Copy Proposal ID"
                  className="text-text hover:text-heading bg-bg inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium transition-colors"
                >
                  <span>{proposal.proposalId}</span>
                  {isCopied ? (
                    <Check size={11} className="text-success" />
                  ) : (
                    <Copy size={11} />
                  )}
                </button>

                <span className="tag px-2.5! py-0.5! text-xs font-medium">
                  {proposal.category}
                </span>
              </div>

              <p className="text-text mt-1.5 text-xs">{proposal.projectType}</p>
            </div>

            {/* Column 2: Supervisor */}
            <div className="flex min-w-0 items-center gap-2.5">
              {proposal.preferredSupervisor ? (
                <>
                  <Pfp
                    name={proposal.preferredSupervisor}
                    src={supervisor?.profilePicture}
                    className="size-8 text-xs"
                  />
                  <div className="min-w-0">
                    <p className="text-heading truncate text-sm font-medium">
                      {proposal.preferredSupervisor}
                    </p>
                    <p className="text-text truncate text-xs">
                      {supervisor?.department ?? "Faculty Supervisor"}
                    </p>
                  </div>
                </>
              ) : (
                <span className="text-text text-xs italic">Unassigned</span>
              )}
            </div>

            {/* Column 3: Status */}
            <div>
              <ProposalStatusBadge status={proposal.status} />
            </div>

            {/* Column 4: Dates */}
            <div className="min-w-0">
              <p className="text-heading text-xs font-semibold">
                {formatProposalDate(proposal.updatedAt)}
              </p>
              <p className="text-text mt-0.5 text-xs">{secondaryDateLabel}</p>
            </div>

            {/* Column 5: Actions */}
            <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
              {proposal.status === "DRAFT" && (
                <>
                  <Link
                    to={`/student/proposals/${proposal._id}/edit`}
                    className="border-border bg-card text-heading hover:bg-bg inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
                  >
                    <SquarePen size={13} />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDuplicate(proposal._id)}
                    title="Duplicate draft"
                    aria-label={`Duplicate ${proposal.title}`}
                    className="border-border bg-card text-text hover:bg-bg hover:text-heading inline-flex cursor-pointer items-center justify-center rounded-lg border p-1.5 transition-colors"
                  >
                    <Copy size={14} />
                  </button>
                </>
              )}

              {proposal.status === "UNDER_REVIEW" && (
                <button
                  type="button"
                  onClick={() => onWithdraw(proposal._id)}
                  title="Withdraw proposal"
                  className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
                >
                  <Ban size={13} />
                  Withdraw
                </button>
              )}

              {proposal.status === "REVISION_REQUIRED" && (
                <>
                  <Link
                    to={`/student/proposals/${proposal._id}/edit`}
                    className="border-border bg-card text-heading hover:bg-bg inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
                  >
                    <SquarePen size={13} />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => onResubmit(proposal._id)}
                    title="Resubmit proposal"
                    aria-label={`Resubmit ${proposal.title}`}
                    className="border-border bg-card text-main hover:bg-main/10 inline-flex cursor-pointer items-center justify-center rounded-lg border p-1.5 transition-colors"
                  >
                    <RefreshCw size={14} />
                  </button>
                </>
              )}

              <Link
                to={`/student/proposals/${proposal._id}`}
                className="btn px-3! py-1.5! text-xs font-medium"
              >
                Details
                <ChevronRight size={14} />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
