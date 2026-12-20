import type { ForumAuthor } from "../../types/forum";
import {
  formatForumAuthorDisplay,
  formatForumTimestamp,
} from "../../utils/forumHelpers";
import Pfp from "../shared/Pfp";

interface ForumAuthorMetaProps {
  author: ForumAuthor;
  createdAt: string;
  updatedAt?: string;
  size?: "sm" | "md";
}

const ROLE_BADGE: Record<
  ForumAuthor["role"],
  { label: string; classes: string }
> = {
  TEACHER: { label: "Teacher", classes: "bg-main/10 text-main" },
  STUDENT: { label: "Student", classes: "bg-bg text-heading" },
  ADMIN: { label: "Admin", classes: "bg-danger/10 text-danger" },
};

export default function ForumAuthorMeta({
  author,
  createdAt,
  updatedAt,
  size = "md",
}: ForumAuthorMetaProps) {
  const displayName = formatForumAuthorDisplay(author);
  const roleBadge = ROLE_BADGE[author.role];
  const avatarSize = size === "sm" ? "size-8 text-xs" : "size-8 text-xs";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Pfp
        name={author.name}
        src={author.profilePicture}
        className={avatarSize}
      />

      <span className="text-heading text-xs font-semibold">{displayName}</span>

      <span
        className={`rounded-md px-2 py-1 text-xs font-semibold ${roleBadge.classes}`}
      >
        {roleBadge.label}
      </span>

      <span className="text-text text-xs">
        • {formatForumTimestamp(createdAt)}
      </span>

      {updatedAt && (
        <span className="text-text text-xs italic">(edited)</span>
      )}
    </div>
  );
}
