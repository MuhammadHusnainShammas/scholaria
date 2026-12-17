import { AlertCircle, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import ProposalList from "../../components/proposals/ProposalList";
import SearchBar from "../../components/shared/SearchBar";
import type {
  Proposal,
  ProposalFilterStatus,
  ProposalSortOption,
} from "../../types/proposal";
import {
  deleteProposalById,
  duplicateDraftProposal,
  getProposals,
  MAX_DRAFTS,
  resubmitProposalById,
  withdrawProposalById,
} from "../../utils/proposalDraftStorage";

const STATUS_FILTERS: { label: string; value: ProposalFilterStatus }[] = [
  { label: "All", value: "ALL" },
  { label: "Drafts", value: "DRAFT" },
  { label: "Under Review", value: "UNDER_REVIEW" },
  { label: "Revision Required", value: "REVISION_REQUIRED" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Withdrawn", value: "WITHDRAWN" },
];

export default function Proposals() {
  const [proposals, setProposals] = useState<Proposal[]>(() => getProposals());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProposalFilterStatus>("ALL");
  const [sortBy, setSortBy] = useState<ProposalSortOption>("LAST_UPDATED");
  const [actionError, setActionError] = useState<string | null>(null);

  const statusCounts = useMemo(() => {
    const counts: Record<ProposalFilterStatus, number> = {
      ALL: proposals.length,
      DRAFT: 0,
      UNDER_REVIEW: 0,
      REVISION_REQUIRED: 0,
      APPROVED: 0,
      REJECTED: 0,
      WITHDRAWN: 0,
    };

    for (const proposal of proposals) {
      counts[proposal.status] += 1;
    }

    return counts;
  }, [proposals]);

  const filteredAndSortedProposals = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = proposals.filter((proposal) => {
      const searchMatches =
        query === "" ||
        proposal.title.toLowerCase().includes(query) ||
        proposal.proposalId.toLowerCase().includes(query) ||
        proposal.category.toLowerCase().includes(query) ||
        proposal.preferredSupervisor.toLowerCase().includes(query);

      const statusMatches =
        statusFilter === "ALL" || proposal.status === statusFilter;

      return searchMatches && statusMatches;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "LAST_UPDATED":
          return (
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
        case "NEWEST": {
          const dateA = a.submittedAt ?? a.createdAt;
          const dateB = b.submittedAt ?? b.createdAt;
          return new Date(dateB).getTime() - new Date(dateA).getTime();
        }
        case "OLDEST": {
          const dateA = a.submittedAt ?? a.createdAt;
          const dateB = b.submittedAt ?? b.createdAt;
          return new Date(dateA).getTime() - new Date(dateB).getTime();
        }
        case "TITLE_ASC":
          return a.title.localeCompare(b.title);
      }
    });
  }, [proposals, search, statusFilter, sortBy]);

  const handleDuplicate = (proposalId: string) => {
    const result = duplicateDraftProposal(proposalId);
    if (result.error) {
      setActionError(result.error);
      return;
    }
    setActionError(null);
    setProposals(result.proposals);
  };

  const handleWithdraw = (proposalId: string) => {
    setActionError(null);
    setProposals(withdrawProposalById(proposalId));
  };

  const handleResubmit = (proposalId: string) => {
    setActionError(null);
    setProposals(resubmitProposalById(proposalId));
  };

  const handleDelete = (proposalId: string) => {
    setActionError(null);
    setProposals(deleteProposalById(proposalId));
  };

  const isDraftLimitReached = statusCounts.DRAFT >= MAX_DRAFTS;

  const hasActiveFilters = search.trim() !== "" || statusFilter !== "ALL";

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
  };

  return (
    <DashboardLayout role="STUDENT">
      <section className="flex flex-col gap-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl">My Proposals</h1>

          {isDraftLimitReached ? (
            <button
              type="button"
              disabled
              title={`Maximum of ${MAX_DRAFTS} drafts reached`}
              className="bg-bg text-text border-border inline-flex shrink-0 cursor-not-allowed items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium opacity-75"
            >
              <Plus size={18} />
              Draft Limit Reached ({statusCounts.DRAFT}/{MAX_DRAFTS})
            </button>
          ) : (
            <Link to="/student/proposals/new" className="btn shrink-0">
              <Plus size={18} />
              Create New Proposal
            </Link>
          )}
        </div>

        {(actionError || isDraftLimitReached) && (
          <div className="card border-pending/40 bg-pending/5 text-pending flex items-center gap-2 text-sm font-medium">
            <AlertCircle size={16} className="shrink-0" />
            <span>
              {actionError ??
                `You have reached the maximum of ${MAX_DRAFTS} drafts. Delete or submit an existing draft to create a new proposal.`}
            </span>
          </div>
        )}

        {/* Search, Sort & Status Filters Card */}
        <div className="card flex flex-col gap-4 p-5!">
          {/* Search & Sort Row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search proposals by title, ID, category, or supervisor..."
              className="max-w-none flex-1"
            />

            <select
              aria-label="Sort proposals"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProposalSortOption)}
              className="shrink-0"
            >
              <option value="LAST_UPDATED">Last Updated</option>
              <option value="NEWEST">Newest First</option>
              <option value="OLDEST">Oldest First</option>
              <option value="TITLE_ASC">Title (A-Z)</option>
            </select>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((filter) => {
              const isSelected = statusFilter === filter.value;
              const count = statusCounts[filter.value];

              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatusFilter(filter.value)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-main text-white"
                      : "bg-bg text-text hover:text-heading"
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-card text-text"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Proposals List */}
        <ProposalList
          proposals={filteredAndSortedProposals}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onDuplicate={handleDuplicate}
          onWithdraw={handleWithdraw}
          onResubmit={handleResubmit}
          onDelete={handleDelete}
        />
      </section>
    </DashboardLayout>
  );
}
