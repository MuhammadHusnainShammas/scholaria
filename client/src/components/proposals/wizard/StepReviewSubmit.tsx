import {
  AlertCircle,
  CheckCircle2,
  Send,
  SquarePen,
  X,
} from "lucide-react";
import { useState } from "react";
import { CURRENT_STUDENT } from "../../../dummyData/students";
import { teachers } from "../../../dummyData/teachers";
import type { ProposalDraft } from "../../../types/proposal";
import Pfp from "../../shared/Pfp";

interface StepReviewSubmitProps {
  draft: ProposalDraft;
  missingFields: string[];
  onEditStep: (step: number) => void;
  onConfirmSubmit: () => void;
}

export default function StepReviewSubmit({
  draft,
  missingFields,
  onEditStep,
  onConfirmSubmit,
}: StepReviewSubmitProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const supervisor = teachers.find((t) => t._id === draft.supervisorId);
  const unacceptedMembers = draft.invitedMembers.filter(
    (m) => m.invitationStatus !== "ACCEPTED",
  );
  const hasPendingInvites = unacceptedMembers.length > 0;
  const hasMissingFields = missingFields.length > 0;
  const canSubmit = !hasPendingInvites && !hasMissingFields;

  const allTechItems = [
    ...draft.technologies.languages,
    ...draft.technologies.frameworks,
    ...draft.technologies.databases,
    ...draft.technologies.devTools,
    ...draft.technologies.aiMl,
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Submission Readiness Banner */}
      <div
        className={`card flex flex-col justify-between gap-4 sm:flex-row sm:items-center ${
          canSubmit
            ? "border-success/40 bg-success/5"
            : "border-pending/40 bg-pending/5"
        }`}
      >
        <div className="flex items-start gap-3">
          {canSubmit ? (
            <CheckCircle2 size={20} className="text-success mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={20} className="text-pending mt-0.5 shrink-0" />
          )}

          <div>
            <h3 className="text-base">
              {canSubmit
                ? "Ready to Submit"
                : hasPendingInvites
                  ? "Waiting for Invitations"
                  : "Incomplete Proposal"}
            </h3>
            <p className="text-text mt-0.5 text-sm">
              {canSubmit
                ? "All required proposal details, supervisor selection, and group confirmations are complete."
                : hasPendingInvites
                  ? `${unacceptedMembers.length} invited group member(s) have not accepted yet. All members must accept before submitting.`
                  : `Please complete the missing required items: ${missingFields.join(", ")}.`}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => setIsConfirmOpen(true)}
          className={`shrink-0 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
            canSubmit
              ? "btn"
              : "bg-bg text-text border-border cursor-not-allowed border opacity-75"
          }`}
        >
          <Send size={15} />
          Submit Proposal
        </button>
      </div>

      {/* 1. Basic Information */}
      <section className="card flex flex-col gap-3 p-6!">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base">1. Basic Information</h3>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
          >
            <SquarePen size={13} />
            Edit
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
          <div className="sm:col-span-3">
            <p className="text-text text-xs">Project Title</p>
            <p className="text-heading font-semibold">
              {draft.title || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-text text-xs">Category</p>
            <p className="text-heading font-medium">
              {draft.category || "Not selected"}
            </p>
          </div>
          <div>
            <p className="text-text text-xs">Project Type</p>
            <p className="text-heading font-medium">
              {draft.projectType || "Not selected"}
            </p>
          </div>
          <div className="sm:col-span-3">
            <p className="text-text text-xs">Summary</p>
            <p className="text-heading">{draft.summary || "Not provided"}</p>
          </div>
        </div>
      </section>

      {/* 2. Project Description */}
      <section className="card flex flex-col gap-3 p-6!">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base">2. Project Description</h3>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
          >
            <SquarePen size={13} />
            Edit
          </button>
        </div>

        <div className="flex flex-col gap-3 text-sm">
          <div>
            <p className="text-text text-xs">Introduction</p>
            <p className="text-heading">
              {draft.introduction || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-text text-xs">Problem Statement</p>
            <p className="text-heading">
              {draft.problemStatement || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-text text-xs">Proposed Solution</p>
            <p className="text-heading">
              {draft.proposedSolution || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-text text-xs">Objectives</p>
            <ul className="text-heading list-disc pl-5">
              {draft.objectives.filter((o) => o.trim()).length > 0 ? (
                draft.objectives
                  .filter((o) => o.trim())
                  .map((obj, idx) => <li key={idx}>{obj}</li>)
              ) : (
                <li>Not provided</li>
              )}
            </ul>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-text text-xs">Scope Included</p>
              <p className="text-heading">
                {draft.scopeIncluded || "Not provided"}
              </p>
            </div>
            <div>
              <p className="text-text text-xs">Scope Excluded</p>
              <p className="text-heading">
                {draft.scopeExcluded || "None specified"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Technical Details */}
      <section className="card flex flex-col gap-3 p-6!">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base">3. Technical Details</h3>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
          >
            <SquarePen size={13} />
            Edit
          </button>
        </div>

        <div className="flex flex-col gap-3 text-sm">
          <div>
            <p className="text-text mb-1 text-xs">Technologies & Tools</p>
            {allTechItems.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {allTechItems.map((tech) => (
                  <span key={tech} className="tag px-2.5! py-1! text-xs">
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-heading">None specified</p>
            )}
          </div>
          <div>
            <p className="text-text text-xs">Proposed Methodology</p>
            <p className="text-heading font-medium">
              {draft.methodology || "Not selected"}
            </p>
          </div>
          <div>
            <p className="text-text text-xs">Expected Outcomes</p>
            <p className="text-heading">
              {draft.expectedOutcomes || "Not provided"}
            </p>
          </div>
          {draft.additionalInfo.trim() && (
            <div>
              <p className="text-text text-xs">Additional Information</p>
              <p className="text-heading">{draft.additionalInfo}</p>
            </div>
          )}
        </div>
      </section>

      {/* 4. Supervisor */}
      <section className="card flex flex-col gap-3 p-6!">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base">4. Supervisor</h3>
          <button
            type="button"
            onClick={() => onEditStep(4)}
            className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
          >
            <SquarePen size={13} />
            Edit
          </button>
        </div>

        {supervisor ? (
          <div className="flex items-center gap-3">
            <Pfp name={supervisor.name} src={supervisor.profilePicture} />
            <div>
              <p className="text-heading text-sm font-semibold">
                {supervisor.name}
              </p>
              <p className="text-text text-xs">
                {supervisor.department} •{" "}
                {supervisor.maxFypSlots - supervisor.usedFypSlots} slots
                available
              </p>
            </div>
          </div>
        ) : (
          <p className="text-danger text-sm">No supervisor selected</p>
        )}
      </section>

      {/* 5. Group Members */}
      <section className="card flex flex-col gap-3 p-6!">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base">5. Group Members</h3>
          <button
            type="button"
            onClick={() => onEditStep(5)}
            className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
          >
            <SquarePen size={13} />
            Edit
          </button>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-heading font-medium">
              {CURRENT_STUDENT.name} ({CURRENT_STUDENT.rollNumber}) — Leader
            </span>
            <span className="text-success text-xs font-semibold">Accepted</span>
          </div>

          {draft.invitedMembers.map(({ student, invitationStatus }) => (
            <div
              key={student._id}
              className="flex items-center justify-between"
            >
              <span className="text-heading">
                {student.name} ({student.rollNumber})
              </span>
              <span
                className={`text-xs font-semibold ${
                  invitationStatus === "ACCEPTED"
                    ? "text-success"
                    : invitationStatus === "REJECTED"
                      ? "text-danger"
                      : "text-pending"
                }`}
              >
                {invitationStatus}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Final Confirmation Modal */}
      {isConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="card flex w-full max-w-md flex-col gap-4 p-6!">
            <div className="flex items-start justify-between gap-2">
              <h3 id="confirm-submit-title" className="text-lg">
                Confirm Proposal Submission
              </h3>
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                aria-label="Close modal"
                className="text-text hover:text-heading cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-text text-sm">
              You are about to submit{" "}
              <span className="text-heading font-semibold">
                {draft.title || "your FYP proposal"}
              </span>{" "}
              to{" "}
              <span className="text-heading font-semibold">
                {supervisor?.name ?? "selected supervisor"}
              </span>
              . Once submitted, its status will change to{" "}
              <span className="text-main font-semibold">Under Review</span>.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                className="border-border bg-card text-heading hover:bg-bg cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsConfirmOpen(false);
                  onConfirmSubmit();
                }}
                className="btn"
              >
                <Send size={15} />
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
