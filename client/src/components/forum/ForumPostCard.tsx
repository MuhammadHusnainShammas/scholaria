import { MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import type { ForumPost, VoteValue } from "../../types/forum";
import { canVoteOnItem } from "../../utils/forumHelpers";
import ForumAuthorMeta from "./ForumAuthorMeta";
import ForumFlairBadge from "./ForumFlairBadge";
import ForumVoteControls from "./ForumVoteControls";

interface ForumPostCardProps {
  post: ForumPost;
  basePath: string;
  currentUserId: string;
  userVote: VoteValue;
  onVote: (postId: string, value: 1 | -1) => void;
}

export default function ForumPostCard({
  post,
  basePath,
  currentUserId,
  userVote,
  onVote,
}: ForumPostCardProps) {
  const canVote = canVoteOnItem(post.author.id, currentUserId);

  return (
    <article className="card flex flex-col gap-4 transition-shadow duration-200 hover:shadow-md sm:flex-row">
      {/* Desktop Vertical Vote Column */}
      <div className="border-border hidden shrink-0 items-center justify-center border-r pr-4 sm:flex">
        <ForumVoteControls
          score={post.voteScore}
          userVote={userVote}
          canVote={canVote}
          itemLabel="post"
          orientation="vertical"
          onVote={(val) => onVote(post.id, val)}
        />
      </div>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ForumAuthorMeta
            author={post.author}
            createdAt={post.createdAt}
            updatedAt={post.updatedAt}
          />
          <ForumFlairBadge flair={post.flair} />
        </div>

        <Link
          to={`${basePath}/${post.id}`}
          className="text-heading hover:text-main text-base font-semibold transition-colors"
        >
          {post.title}
        </Link>

        <p className="text-text line-clamp-2 text-sm leading-relaxed">
          {post.content}
        </p>

        <div className="flex items-center justify-between gap-4 pt-2">
          {/* Mobile Horizontal Vote Controls */}
          <div className="sm:hidden">
            <ForumVoteControls
              score={post.voteScore}
              userVote={userVote}
              canVote={canVote}
              itemLabel="post"
              orientation="horizontal"
              onVote={(val) => onVote(post.id, val)}
            />
          </div>

          <Link
            to={`${basePath}/${post.id}`}
            className="text-text hover:text-heading inline-flex items-center gap-1 text-xs font-semibold transition-colors"
          >
            <MessageSquare size={14} />
            <span>
              {post.commentCount}{" "}
              {post.commentCount === 1 ? "comment" : "comments"}
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
