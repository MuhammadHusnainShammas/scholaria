import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import type { VoteValue } from "../../types/forum";

interface ForumVoteControlsProps {
  score: number;
  userVote: VoteValue;
  canVote: boolean;
  itemLabel?: "post" | "comment";
  orientation?: "vertical" | "horizontal";
  onVote: (value: 1 | -1) => void;
}

export default function ForumVoteControls({
  score,
  userVote,
  canVote,
  itemLabel = "post",
  orientation = "vertical",
  onVote,
}: ForumVoteControlsProps) {
  const disabledTitle = !canVote
    ? `You cannot vote on your own ${itemLabel}`
    : undefined;

  const isVertical = orientation === "vertical";

  return (
    <div
      className={`flex items-center gap-1 ${
        isVertical ? "flex-col" : "flex-row"
      }`}
    >
      <button
        type="button"
        disabled={!canVote}
        onClick={() => onVote(1)}
        title={disabledTitle ?? "Upvote"}
        aria-label={`Upvote ${itemLabel}`}
        className={`inline-flex items-center justify-center rounded-lg p-1 transition-colors ${
          !canVote
            ? "text-text/40 cursor-not-allowed"
            : userVote === 1
              ? "bg-main/15 text-main cursor-pointer"
              : "text-text hover:bg-bg hover:text-heading cursor-pointer"
        }`}
      >
        <ArrowBigUp
          size={18}
          className={userVote === 1 ? "fill-current" : ""}
        />
      </button>

      <span
        className={`min-w-6 text-center text-xs font-bold ${
          userVote === 1
            ? "text-main"
            : userVote === -1
              ? "text-danger"
              : "text-heading"
        }`}
      >
        {score}
      </span>

      <button
        type="button"
        disabled={!canVote}
        onClick={() => onVote(-1)}
        title={disabledTitle ?? "Downvote"}
        aria-label={`Downvote ${itemLabel}`}
        className={`inline-flex items-center justify-center rounded-lg p-1 transition-colors ${
          !canVote
            ? "text-text/40 cursor-not-allowed"
            : userVote === -1
              ? "bg-danger/15 text-danger cursor-pointer"
              : "text-text hover:bg-bg hover:text-heading cursor-pointer"
        }`}
      >
        <ArrowBigDown
          size={18}
          className={userVote === -1 ? "fill-current" : ""}
        />
      </button>
    </div>
  );
}
