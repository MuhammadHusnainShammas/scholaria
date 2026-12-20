import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  FileText,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { ProposalStatus } from "../../types/proposal";

interface StatusConfig {
  label: string;
  classes: string;
  icon: LucideIcon;
}

const STATUS_CONFIG: Record<ProposalStatus, StatusConfig> = {
  DRAFT: {
    label: "Draft",
    classes: "bg-bg text-text",
    icon: FileText,
  },
  UNDER_REVIEW: {
    label: "Under Review",
    classes: "bg-main/10 text-main",
    icon: Clock,
  },
  REVISION_REQUIRED: {
    label: "Revision Required",
    classes: "bg-pending/10 text-pending",
    icon: AlertCircle,
  },
  APPROVED: {
    label: "Approved",
    classes: "bg-success/10 text-success",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    classes: "bg-danger/10 text-danger",
    icon: XCircle,
  },
  WITHDRAWN: {
    label: "Withdrawn",
    classes: "bg-bg text-text",
    icon: Ban,
  },
};

interface ProposalStatusBadgeProps {
  status: ProposalStatus;
  className?: string;
}

export default function ProposalStatusBadge({
  status,
  className = "",
}: ProposalStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${config.classes} ${className}`.trim()}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
}
