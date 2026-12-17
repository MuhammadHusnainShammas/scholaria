import {
  ArrowLeft,
  MessageSquare,
  Send,
  SquarePen,
  Trash2,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ForumAuthorMeta from "../../components/forum/ForumAuthorMeta";
import ForumCommentItem from "../../components/forum/ForumCommentItem";
import ForumFlairBadge from "../../components/forum/ForumFlairBadge";
import ForumSearchBar from "../../components/forum/ForumSearchBar";
import ForumVoteControls from "../../components/forum/ForumVoteControls";
import DashboardsLayout from "../../components/layouts/DashboardLayout";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import type {
  ForumComment,
  ForumCommentNode,
  ForumFlair,
  ForumPost,
  ForumRole,
  ForumUserVotes,
} from "../../types/forum";
import {
  buildCommentTree,
  canDeletePost,
  canEditPost,
  canVoteOnItem,
  FORUM_FLAIRS,
} from "../../utils/forumHelpers";
import {
  addForumComment,
  deleteForumComment,
  deleteForumPost,
  getCommentsForPost,
  getCurrentForumUser,
  getForumPostById,
  getUserVotes,
  updateForumComment,
  updateForumPost,
  voteOnComment,
  voteOnPost,
} from "../../utils/forumStorage";
import {
  validateComment,
  validateCreatePost,
} from "../../utils/validations/forum";

interface ForumPostDetailsProps {
  role?: Exclude<ForumRole, "ADMIN">;
}

export default function ForumPostDetails({
  role = "STUDENT",
}: ForumPostDetailsProps) {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const basePath = role === "TEACHER" ? "/teacher/forum" : "/student/forum";

  const currentUser = useMemo(() => getCurrentForumUser(role), [role]);

  const [searchQuery, setSearchQuery] = useState("");
  const [post, setPost] = useState<ForumPost | undefined>(() =>
    postId ? getForumPostById(postId) : undefined,
  );
  const [comments, setComments] = useState<ForumComment[]>(() =>
    postId ? getCommentsForPost(postId) : [],
  );
  const [userVotes, setUserVotes] = useState<ForumUserVotes>(() =>
    getUserVotes(),
  );

  // Post editing state
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editFlair, setEditFlair] = useState<ForumFlair>("General Discussion");
  const [editPostErrors, setEditPostErrors] = useState<Record<string, string>>(
    {},
  );

  // New top-level comment state
  const [newCommentText, setNewCommentText] = useState("");
  const [newCommentError, setNewCommentError] = useState<string | null>(null);

  // Delete confirmation state
  const [isDeletePostOpen, setIsDeletePostOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] =
    useState<ForumCommentNode | null>(null);

  const commentTree = useMemo(() => buildCommentTree(comments), [comments]);

  const handleSearchSubmit = (query: string) => {
    const trimmed = query.trim();
    navigate(
      trimmed ? `${basePath}?q=${encodeURIComponent(trimmed)}` : basePath,
    );
  };

  if (!post) {
    return (
      <DashboardsLayout role={role}>
        <div className="flex flex-col gap-4">
          <ForumSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={handleSearchSubmit}
          />
          <div className="card flex flex-col items-center gap-2 p-16 text-center">
            <h1 className="text-xl font-semibold">Post not found</h1>
            <p className="text-text text-sm">
              This discussion may have been deleted or does not exist.
            </p>
            <Link to={basePath} className="btn mt-2">
              <ArrowLeft size={16} />
              Back to Forum
            </Link>
          </div>
        </div>
      </DashboardsLayout>
    );
  }

  const allowEditPost = canEditPost(post, currentUser);
  const allowDeletePost = canDeletePost(post, currentUser);
  const canVotePost = canVoteOnItem(post.author.id, currentUser.id);

  const startEditingPost = () => {
    setEditTitle(post.title);
    setEditContent(post.content);
    setEditFlair(post.flair);
    setEditPostErrors({});
    setIsEditingPost(true);
  };

  const handleSavePostEdit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateCreatePost({
      title: editTitle,
      content: editContent,
      flair: editFlair,
    });
    if (Object.keys(errs).length > 0) {
      setEditPostErrors(errs);
      return;
    }

    const updated = updateForumPost(post.id, {
      title: editTitle,
      content: editContent,
      flair: editFlair,
    });
    setPost(updated.find((p) => p.id === post.id));
    setIsEditingPost(false);
    setEditPostErrors({});
  };

  const handleConfirmDeletePost = () => {
    deleteForumPost(post.id);
    setIsDeletePostOpen(false);
    navigate(basePath);
  };

  const handlePostVote = (value: 1 | -1) => {
    const res = voteOnPost(post.id, value, currentUser.id);
    setPost(res.posts.find((p) => p.id === post.id));
    setUserVotes(res.votes);
  };

  const handleAddTopComment = (e: FormEvent) => {
    e.preventDefault();
    const err = validateComment(newCommentText);
    if (err) {
      setNewCommentError(err);
      return;
    }

    const updatedComments = addForumComment(
      post.id,
      null,
      newCommentText,
      currentUser,
    );
    setComments(updatedComments);
    setPost((prev) =>
      prev ? { ...prev, commentCount: updatedComments.length } : prev,
    );
    setNewCommentText("");
    setNewCommentError(null);
  };

  const handleReplyComment = (parentCommentId: string, content: string) => {
    const updatedComments = addForumComment(
      post.id,
      parentCommentId,
      content,
      currentUser,
    );
    setComments(updatedComments);
    setPost((prev) =>
      prev ? { ...prev, commentCount: updatedComments.length } : prev,
    );
  };

  const handleEditComment = (commentId: string, content: string) => {
    const updatedComments = updateForumComment(commentId, post.id, content);
    setComments(updatedComments);
  };

  const handleConfirmDeleteComment = () => {
    if (!commentToDelete) return;
    const updatedComments = deleteForumComment(commentToDelete.id, post.id);
    setComments(updatedComments);
    setPost((prev) =>
      prev ? { ...prev, commentCount: updatedComments.length } : prev,
    );
    setCommentToDelete(null);
  };

  const handleCommentVote = (commentId: string, value: 1 | -1) => {
    const res = voteOnComment(commentId, post.id, value, currentUser.id);
    setComments(res.comments);
    setUserVotes(res.votes);
  };

  return (
    <DashboardsLayout role={role}>
      <div className="flex flex-col gap-4">
        {/* Top Search & Navigation */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to={basePath}
            className="text-text hover:text-heading inline-flex w-fit items-center gap-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Forum
          </Link>

          <ForumSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={handleSearchSubmit}
            className="sm:max-w-sm"
          />
        </div>

        {/* Full Post Card */}
        <article className="card flex flex-col gap-4 p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ForumAuthorMeta
              author={post.author}
              createdAt={post.createdAt}
              updatedAt={post.updatedAt}
            />
            <ForumFlairBadge flair={post.flair} />
          </div>

          {isEditingPost ? (
            <form
              onSubmit={handleSavePostEdit}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-post-title"
                  className="text-heading text-xs font-semibold"
                >
                  Title
                </label>
                <input
                  id="edit-post-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full"
                />
                {editPostErrors.title && (
                  <p className="err-msg text-xs">{editPostErrors.title}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-post-flair"
                  className="text-heading text-xs font-semibold"
                >
                  Flair
                </label>
                <select
                  id="edit-post-flair"
                  value={editFlair}
                  onChange={(e) => setEditFlair(e.target.value as ForumFlair)}
                  className="w-full sm:max-w-xs"
                >
                  {FORUM_FLAIRS.map((flair) => (
                    <option key={flair} value={flair}>
                      {flair}
                    </option>
                  ))}
                </select>
                {editPostErrors.flair && (
                  <p className="err-msg text-xs">{editPostErrors.flair}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-post-content"
                  className="text-heading text-xs font-semibold"
                >
                  Content
                </label>
                <textarea
                  id="edit-post-content"
                  rows={5}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full resize-y"
                />
                {editPostErrors.content && (
                  <p className="err-msg text-xs">{editPostErrors.content}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingPost(false)}
                  className="border-border bg-card text-heading hover:bg-bg cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button type="submit" className="btn text-xs">
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="text-2xl">{post.title}</h1>
              <p className="text-heading text-sm leading-relaxed whitespace-pre-line">
                {post.content}
              </p>
            </>
          )}

          {/* Post Footer: Votes, Comment Count & Author Actions */}
          <div className="border-border flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <div className="flex items-center gap-4">
              <ForumVoteControls
                score={post.voteScore}
                userVote={userVotes[post.id] ?? 0}
                canVote={canVotePost}
                itemLabel="post"
                orientation="horizontal"
                onVote={handlePostVote}
              />

              <span className="text-text inline-flex items-center gap-1 text-xs font-semibold">
                <MessageSquare size={14} />
                {post.commentCount}{" "}
                {post.commentCount === 1 ? "comment" : "comments"}
              </span>
            </div>

            {(allowEditPost || allowDeletePost) && !isEditingPost && (
              <div className="flex items-center gap-2">
                {allowEditPost && (
                  <button
                    type="button"
                    onClick={startEditingPost}
                    className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-4 py-2 text-xs font-medium transition-colors"
                  >
                    <SquarePen size={14} />
                    Edit
                  </button>
                )}
                {allowDeletePost && (
                  <button
                    type="button"
                    onClick={() => setIsDeletePostOpen(true)}
                    className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center gap-1 rounded-lg border px-4 py-2 text-xs font-medium transition-colors"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        </article>

        {/* Comments Section */}
        <section className="card flex flex-col gap-4">
          <h2 className="text-lg">Comments ({comments.length})</h2>

          {/* Add Comment Form */}
          <form onSubmit={handleAddTopComment} className="flex flex-col gap-2">
            <textarea
              rows={3}
              value={newCommentText}
              onChange={(e) => {
                setNewCommentText(e.target.value);
                if (newCommentError) setNewCommentError(null);
              }}
              placeholder="Share your thoughts or answer..."
              className="w-full resize-y"
            />
            {newCommentError && (
              <p className="err-msg text-xs">{newCommentError}</p>
            )}
            <div className="flex justify-end">
              <button type="submit" className="btn text-xs">
                <Send size={14} />
                Post Comment
              </button>
            </div>
          </form>

          {/* Threaded Comments */}
          {commentTree.length === 0 ? (
            <div className="bg-bg rounded-xl p-8 text-center">
              <p className="text-heading text-sm font-semibold">
                No comments yet
              </p>
              <p className="text-text mt-1 text-xs">
                Start the conversation by posting the first comment above.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {commentTree.map((node) => (
                <ForumCommentItem
                  key={node.id}
                  comment={node}
                  currentUser={currentUser}
                  userVotes={userVotes}
                  onVote={handleCommentVote}
                  onReply={handleReplyComment}
                  onEdit={handleEditComment}
                  onRequestDelete={setCommentToDelete}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Delete Post Confirmation */}
      <ConfirmDialog
        isOpen={isDeletePostOpen}
        title="Delete Post"
        message={`Are you sure you want to delete "${post.title}"? All comments on this post will also be removed.`}
        onConfirm={handleConfirmDeletePost}
        onCancel={() => setIsDeletePostOpen(false)}
      />

      {/* Delete Comment Confirmation */}
      <ConfirmDialog
        isOpen={commentToDelete !== null}
        title="Delete Comment"
        message="Are you sure you want to delete this comment and any nested replies?"
        onConfirm={handleConfirmDeleteComment}
        onCancel={() => setCommentToDelete(null)}
      />
    </DashboardsLayout>
  );
}
