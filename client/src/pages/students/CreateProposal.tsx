import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  Save,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import ProposalStatusBadge from "../../components/proposals/ProposalStatusBadge";
import StepBasicInfo from "../../components/proposals/wizard/StepBasicInfo";
import StepProjectDescription from "../../components/proposals/wizard/StepProjectDescription";
import StepReviewSubmit from "../../components/proposals/wizard/StepReviewSubmit";
import StepTeamMembers from "../../components/proposals/wizard/StepTeamMembers";
import StepTechnicalDetails from "../../components/proposals/wizard/StepTechnicalDetails";
import WizardProgress from "../../components/proposals/wizard/WizardProgress";
import TeacherBrowser from "../../components/shared/TeacherBrowser";
import { teachers } from "../../dummyData/teachers";
import type { ProposalDraft } from "../../types/proposal";
import type { Teacher } from "../../types/teacher";
import {
  createEmptyDraft,
  getDraftCount,
  getProposalById,
  MAX_DRAFTS,
  proposalToDraft,
  saveDraftProposal,
  submitProposal,
} from "../../utils/proposalDraftStorage";
import { validateProposalStep } from "../../utils/validations/proposal";

export default function CreateProposal() {
  const navigate = useNavigate();
  const { proposalId } = useParams<{ proposalId?: string }>();
  const [searchParams] = useSearchParams();
  const supervisorParam = searchParams.get("supervisor");

  const existingProposal = useMemo(
    () => (proposalId ? getProposalById(proposalId) : undefined),
    [proposalId],
  );

  const preselectedSupervisorId = useMemo(() => {
    if (existingProposal || !supervisorParam) return null;
    const match = teachers.find((t) => t._id === supervisorParam);
    if (!match || match.maxFypSlots - match.usedFypSlots <= 0) return null;
    return match._id;
  }, [existingProposal, supervisorParam]);

  const [activeDraftId, setActiveDraftId] = useState<string | null>(
    () => existingProposal?._id ?? null,
  );
  const [draft, setDraft] = useState<ProposalDraft>(() => {
    if (existingProposal) return proposalToDraft(existingProposal);
    const empty = createEmptyDraft();
    return preselectedSupervisorId
      ? { ...empty, supervisorId: preselectedSupervisorId }
      : empty;
  });
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [highestCompletedStep, setHighestCompletedStep] = useState<number>(() =>
    existingProposal ? 5 : 0,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draftError, setDraftError] = useState<string | null>(null);
  const [hasSavedDraft, setHasSavedDraft] = useState<boolean>(() =>
    Boolean(existingProposal),
  );

  const isBlockedByDraftLimit =
    !activeDraftId && getDraftCount() >= MAX_DRAFTS;

  const updateDraft = (patch: Partial<ProposalDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const next = { ...prev };
      for (const key of Object.keys(patch)) {
        delete next[key];
      }
      return next;
    });
  };

  const handleNext = () => {
    const stepErrors = validateProposalStep(currentStep, draft);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    const nextStep = Math.min(6, currentStep + 1);
    const result = saveDraftProposal(
      { ...draft, currentStep: nextStep },
      activeDraftId,
    );

    if (result.error) {
      setDraftError(result.error);
      return;
    }

    if (result.proposal) {
      setActiveDraftId(result.proposal._id);
      setHasSavedDraft(true);
    }

    setDraftError(null);
    setErrors({});
    setHighestCompletedStep((prev) => Math.max(prev, currentStep));
    setCurrentStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevious = () => {
    setErrors({});
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleJumpToStep = (step: number) => {
    setErrors({});
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectSupervisor = (teacher: Teacher) => {
    updateDraft({ supervisorId: teacher._id });
  };

  const handleSaveAndContinueLater = () => {
    if (draft.title.trim() || activeDraftId) {
      const result = saveDraftProposal({ ...draft, currentStep }, activeDraftId);
      if (result.error) {
        setDraftError(result.error);
        return;
      }
    }
    navigate("/student/proposals");
  };

  const handleFinalSubmit = () => {
    submitProposal(draft, activeDraftId);
    navigate("/student/proposals");
  };

  const missingFields = useMemo(() => {
    const missing: string[] = [];
    if (Object.keys(validateProposalStep(1, draft)).length > 0) {
      missing.push("Basic Information");
    }
    if (Object.keys(validateProposalStep(2, draft)).length > 0) {
      missing.push("Project Description");
    }
    if (Object.keys(validateProposalStep(3, draft)).length > 0) {
      missing.push("Technical Details");
    }
    if (Object.keys(validateProposalStep(4, draft)).length > 0) {
      missing.push("Supervisor");
    }
    return missing;
  }, [draft]);

  const selectedSupervisor = teachers.find((t) => t._id === draft.supervisorId);

  if (isBlockedByDraftLimit) {
    return (
      <DashboardLayout role="STUDENT">
        <section className="flex flex-col gap-6">
          <div className="card border-danger/40 bg-danger/5 flex flex-col items-start gap-3 p-6!">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} className="text-danger shrink-0" />
              <h1 className="text-xl">Draft Limit Reached ({MAX_DRAFTS}/{MAX_DRAFTS})</h1>
            </div>
            <p className="text-text text-sm">
              You can only have up to {MAX_DRAFTS} draft proposals at a time.
              Please delete or submit an existing draft before creating a new
              proposal.
            </p>
            <Link to="/student/proposals" className="btn mt-1">
              <ArrowLeft size={15} />
              Back to My Proposals
            </Link>
          </div>
        </section>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="STUDENT">
      <section className="flex flex-col gap-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <Link
              to="/student/proposals"
              className="text-text hover:text-heading inline-flex w-fit items-center gap-1.5 text-xs font-medium transition-colors"
            >
              <ArrowLeft size={14} />
              Back to My Proposals
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl">
                {activeDraftId ? "Edit FYP Proposal" : "Create FYP Proposal"}
              </h1>
              <ProposalStatusBadge status="DRAFT" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasSavedDraft && (
              <span className="text-text inline-flex items-center gap-1.5 text-xs font-medium">
                <Check size={13} className="text-success" />
                Draft saved
              </span>
            )}

            <button
              type="button"
              onClick={handleSaveAndContinueLater}
              className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <Save size={14} />
              Save & Continue Later
            </button>
          </div>
        </div>

        {draftError && (
          <div className="card border-danger/40 bg-danger/5 text-danger flex items-center gap-2 text-sm font-medium">
            <AlertCircle size={16} className="shrink-0" />
            <span>{draftError}</span>
          </div>
        )}

        {/* Horizontal Progress Indicator */}
        <WizardProgress
          currentStep={currentStep}
          highestCompletedStep={highestCompletedStep}
          onSelectStep={handleJumpToStep}
        />

        {/* Active Step Content */}
        {currentStep === 1 && (
          <StepBasicInfo
            draft={draft}
            errors={errors}
            onChange={updateDraft}
          />
        )}

        {currentStep === 2 && (
          <StepProjectDescription
            draft={draft}
            errors={errors}
            onChange={updateDraft}
          />
        )}

        {currentStep === 3 && (
          <StepTechnicalDetails
            draft={draft}
            errors={errors}
            onChange={updateDraft}
          />
        )}

        {currentStep === 4 && (
          <div className="flex flex-col gap-4">
            {selectedSupervisor && (
              <div className="card border-main/40 bg-main/5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm">
                  <BookmarkCheck size={16} className="text-main shrink-0" />
                  <span>
                    Selected Supervisor:{" "}
                    <strong className="text-heading">
                      {selectedSupervisor.name}
                    </strong>{" "}
                    ({selectedSupervisor.department})
                  </span>
                </div>
                <span className="text-main text-xs font-semibold">
                  {selectedSupervisor.maxFypSlots -
                    selectedSupervisor.usedFypSlots}{" "}
                  slots left
                </span>
              </div>
            )}

            {errors.supervisorId && (
              <div className="card border-danger/40 bg-danger/5 text-danger text-sm font-medium">
                {errors.supervisorId}
              </div>
            )}

            <TeacherBrowser
              mode="select"
              selectedSupervisorId={draft.supervisorId}
              onSelectSupervisor={handleSelectSupervisor}
            />
          </div>
        )}

        {currentStep === 5 && (
          <StepTeamMembers
            invitedMembers={draft.invitedMembers}
            onChange={(members) => updateDraft({ invitedMembers: members })}
          />
        )}

        {currentStep === 6 && (
          <StepReviewSubmit
            draft={draft}
            missingFields={missingFields}
            onEditStep={handleJumpToStep}
            onConfirmSubmit={handleFinalSubmit}
          />
        )}

        {/* Footer Navigation */}
        <div className="card flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentStep === 1}
            onClick={handlePrevious}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              currentStep === 1
                ? "border-border bg-bg text-text cursor-not-allowed opacity-60"
                : "border-border bg-card text-heading hover:bg-bg cursor-pointer"
            }`}
          >
            <ArrowLeft size={15} />
            Previous
          </button>

          {currentStep < 6 ? (
            <button type="button" onClick={handleNext} className="btn">
              Next
              <ArrowRight size={15} />
            </button>
          ) : (
            <span className="text-text text-xs">
              Review all sections above before submitting.
            </span>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}
