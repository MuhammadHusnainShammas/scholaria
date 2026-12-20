import type { ForumFlair } from "../../types/forum";

const FLAIR_STYLES: Record<ForumFlair, string> = {
  "General Discussion": "bg-bg text-heading",
  Questions: "bg-main/10 text-main",
  "Academic Help": "bg-pending/10 text-pending",
  "FYP Discussion": "bg-success/10 text-success",
  Programming: "bg-main/15 text-main",
  Announcements: "bg-danger/10 text-danger",
  Resources: "bg-success/15 text-success",
  Other: "bg-bg text-text",
};

interface ForumFlairBadgeProps {
  flair: ForumFlair;
  className?: string;
}

export default function ForumFlairBadge({
  flair,
  className = "",
}: ForumFlairBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-lg px-2 py-1 text-xs font-semibold ${FLAIR_STYLES[flair]} ${className}`.trim()}
    >
      {flair}
    </span>
  );
}
