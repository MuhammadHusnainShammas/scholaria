import { ArrowLeft, Check, FileText, Save, Send } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardsLayout from "../../components/layouts/DashboardLayout";
import type { ForumFlair, ForumRole } from "../../types/forum";
import { FORUM_FLAIRS } from "../../utils/forumHelpers";
import {
  clearForumPostDraft,
  createForumPost,
  getCurrentForumUser,
  loadForumPostDraft,
  saveForumPostDraft,
} from "../../utils/forumStorage";
import { validateCreatePost } from "../../utils/validations/forum";

interface ForumCreatePostProps {
  role?: Exclude<ForumRole, "ADMIN">;
}

export default function ForumCreatePost({
  role = "STUDENT",
}: ForumCreatePostProps) {
  const navigate = useNavigate();
  const basePath = role === "TEACHER" ? "/teacher/forum" : "/student/forum";
  const currentUser = useMemo(() => getCurrentForumUser(role), [role]);

  const initialDraft = useMemo(() => loadForumPostDraft(), []);
  const [title, setTitle] = useState(initialDraft.title);
  const [flair, setFlair] = useState<ForumFlair | "">(initialDraft.flair);
  const [content, setContent] = useState(initialDraft.content);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draftSaved, setDraftSaved] = useState(false);

  const handleSaveDraft = () => {
    saveForumPostDraft({ title, content, flair });
    setDraftSaved(true);
    window.setTimeout(() => setDraftSaved(false), 1500);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCreatePost({
      title,
      content,
      flair,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const created = createForumPost(
      {
        title,
        content,
        flair: flair as ForumFlair,
      },
      currentUser,
    );
    clearForumPostDraft();
    navigate(`${basePath}/${created.id}`);
  };

  return (
    <DashboardsLayout role={role}>
      <div className="flex flex-col gap-4">
        {/* Back Navigation */}
        <div>
          <Link
            to={basePath}
            className="text-text hover:text-heading inline-flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Forum
          </Link>
        </div>

        {/* Focused Text-Only Post Form */}
        <form
          onSubmit={handleSubmit}
          className="card flex max-w-3xl flex-col gap-4 p-8"
        >
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl">Create Discussion Post</h1>
            <p className="text-text inline-flex items-center gap-1 text-xs">
              <FileText size={14} />
              This forum is text-only — images, videos, and file attachments are
              not supported.
            </p>
          </div>

          {/* Post Title */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="forum-post-title"
              className="text-heading text-sm font-medium"
            >
              Post Title <span className="text-danger">*</span>
            </label>
            <input
              id="forum-post-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: "" }));
                }
              }}
              placeholder="Write a clear, descriptive title..."
              className="w-full"
            />
            {errors.title && <p className="err-msg text-xs">{errors.title}</p>}
          </div>

          {/* Flair Selection */}
          <div className="flex flex-col gap-2">
            <label className="text-heading text-sm font-medium">
              Select Flair <span className="text-danger">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {FORUM_FLAIRS.map((item) => {
                const isSelected = flair === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setFlair(item);
                      if (errors.flair) {
                        setErrors((prev) => ({ ...prev, flair: "" }));
                      }
                    }}
                    className={`tag cursor-pointer px-4! py-1! text-xs ${
                      isSelected ? "bg-main! text-white" : ""
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            {errors.flair && <p className="err-msg text-xs">{errors.flair}</p>}
          </div>

          {/* Post Content */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="forum-post-content"
              className="text-heading text-sm font-medium"
            >
              Post Content <span className="text-danger">*</span>
            </label>
            <textarea
              id="forum-post-content"
              rows={8}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content) {
                  setErrors((prev) => ({ ...prev, content: "" }));
                }
              }}
              placeholder="Explain your question, resource, or discussion topic..."
              className="w-full resize-y"
            />
            {errors.content && (
              <p className="err-msg text-xs">{errors.content}</p>
            )}
          </div>

          {/* Actions */}
          <div className="border-border flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors"
            >
              {draftSaved ? (
                <>
                  <Check size={14} className="text-success" />
                  Draft saved
                </>
              ) : (
                <>
                  <Save size={14} />
                  Save Draft
                </>
              )}
            </button>

            <div className="flex items-center gap-2">
              <Link
                to={basePath}
                className="border-border bg-card text-heading hover:bg-bg rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
              >
                Cancel
              </Link>
              <button type="submit" className="btn">
                <Send size={15} />
                Publish Post
              </button>
            </div>
          </div>
        </form>
      </div>
    </DashboardsLayout>
  );
}
