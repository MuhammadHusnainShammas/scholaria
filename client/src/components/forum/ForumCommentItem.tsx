import { MessageSquareReply, SquarePen, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import type {
  ForumAuthor,
  ForumCommentNode,
  ForumUserVotes,
} from "../../types/forum";
import {
  canDeleteComment,
  canEditComment,
  canVoteOnItem,
} from "../../utils/forumHelpers";
import { validateComment } from "../../utils/validations/forum";
import ForumAuthorMeta from "./ForumAuthorMeta";
import ForumVoteControls from "./ForumVoteControls";

interface ForumCommentItemProps {
  comment: ForumCommentNode;
  currentUser: ForumAuthor;
  userVotes: ForumUserVotes;
  depth?: number;
  onVote: (commentId: string, value: 1 | -1) => void;
  onReply: (parentCommentId: string, content: string) => void;
  onEdit: (commentId: string, content: string) => void;
  onRequestDelete: (comment: ForumCommentNode) => void;
}

export default function ForumCommentItem({
  comment,
  currentUser,
  userVotes,
  depth = 0,
  onVote,
  onReply,
  onEdit,
  onRequestDelete,
}: ForumCommentItemProps) {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [editError, setEditError] = useState<string | null>(null);

  const canVote = canVoteOnItem(comment.author.id, currentUser.id);
  const allowEdit = canEditComment(comment, currentUser);
  const allowDelete = canDeleteComment(comment, currentUser);

  const handleReplySubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateComment(replyText);
    if (err) {
      setReplyError(err);
      return;
    }
    onReply(comment.id, replyText);
    setReplyText("");
    setReplyError(null);
    setIsReplying(false);
  };

  const handleEditSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateComment(editText);
    if (err) {
      setEditError(err);
      return;
    }
    onEdit(comment.id, editText);
    setEditError(null);
    setIsEditing(false);
  };

  return (
    <div
      className={`flex flex-col gap-2 ${
        depth > 0 ? "border-border border-l-2 pl-4" : ""
      }`}
    >
      <div className="border-border bg-card flex flex-col gap-2 rounded-xl border p-4">
        <ForumAuthorMeta
          author={comment.author}
          createdAt={comment.createdAt}
          updatedAt={comment.updatedAt}
          size="sm"
        />

        {isEditing ? (
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-2">
            <textarea
              rows={2}
              value={editText}
              onChange={(e) => {
                setEditText(e.target.value);
                if (editError) setEditError(null);
              }}
              className="w-full resize-y"
            />
            {editError && <p className="err-msg text-xs">{editError}</p>}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setEditText(comment.content);
                  setEditError(null);
                }}
                className="border-border bg-card text-heading hover:bg-bg cursor-pointer rounded-lg border px-2 py-1 text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button type="submit" className="btn px-4! py-1! text-xs">
                Save
              </button>
            </div>
          </form>
        ) : (
          <p className="text-heading text-sm leading-relaxed whitespace-pre-line">
            {comment.content}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <ForumVoteControls
            score={comment.voteScore}
            userVote={userVotes[comment.id] ?? 0}
            canVote={canVote}
            itemLabel="comment"
            orientation="horizontal"
            onVote={(val) => onVote(comment.id, val)}
          />

          <button
            type="button"
            onClick={() => {
              setIsReplying((prev) => !prev);
              setReplyError(null);
            }}
            className="text-text hover:text-heading inline-flex cursor-pointer items-center gap-1 text-xs font-semibold transition-colors"
          >
            <MessageSquareReply size={14} />
            Reply
          </button>

          {allowEdit && !isEditing && (
            <button
              type="button"
              onClick={() => {
                setEditText(comment.content);
                setIsEditing(true);
              }}
              className="text-text hover:text-heading inline-flex cursor-pointer items-center gap-1 text-xs font-semibold transition-colors"
            >
              <SquarePen size={13} />
              Edit
            </button>
          )}

          {allowDelete && (
            <button
              type="button"
              onClick={() => onRequestDelete(comment)}
              className="text-danger hover:text-danger/80 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold transition-colors"
            >
              <Trash2 size={13} />
              Delete
            </button>
          )}
        </div>

        {/* Inline Reply Box */}
        {isReplying && (
          <form
            onSubmit={handleReplySubmit}
            className="border-border bg-bg/60 mt-2 flex flex-col gap-2 rounded-xl border p-4"
          >
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => {
                setReplyText(e.target.value);
                if (replyError) setReplyError(null);
              }}
              placeholder="Write a reply..."
              className="w-full resize-y"
            />
            {replyError && <p className="err-msg text-xs">{replyError}</p>}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsReplying(false);
                  setReplyText("");
                  setReplyError(null);
                }}
                className="border-border bg-card text-heading hover:bg-bg cursor-pointer rounded-lg border px-2 py-1 text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button type="submit" className="btn px-4! py-1! text-xs">
                Post Reply
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Nested Replies */}
      {comment.replies.length > 0 && (
        <div className="flex flex-col gap-2">
          {comment.replies.map((reply) => (
            <ForumCommentItem
              key={reply.id}
              comment={reply}
              currentUser={currentUser}
              userVotes={userVotes}
              depth={depth + 1}
              onVote={onVote}
              onReply={onReply}
              onEdit={onEdit}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
