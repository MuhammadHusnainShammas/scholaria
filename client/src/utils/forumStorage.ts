import {
  initialForumComments,
  initialForumPosts,
  MOCK_STUDENT_USER,
  MOCK_TEACHER_USER,
} from "../dummyData/forum";
import type {
  ForumAuthor,
  ForumComment,
  ForumFlair,
  ForumPost,
  ForumRole,
  ForumUserVotes,
  StudentDisplayPreference,
  VoteValue,
} from "../types/forum";
import { applyVote, canVoteOnItem } from "./forumHelpers";

const POSTS_KEY = "scholaria_forum_posts_v1";
const COMMENTS_KEY = "scholaria_forum_comments_v1";
const VOTES_KEY = "scholaria_forum_votes_v1";
const STUDENT_PREF_KEY = "scholaria_forum_student_pref_v1";
const POST_DRAFT_KEY = "scholaria_forum_post_draft_v1";

// TODO (Backend Integration): Replace getCurrentForumUser and getStudentDisplayPref
// with the authenticated user from auth context / GET /api/auth/me, and persist
// displayPreference via PATCH /api/users/me/preferences.
// Expects ForumAuthor: { id, name, rollNumber?, role, profilePicture?, displayPreference? }.
export function getStudentDisplayPref(): StudentDisplayPreference {
  try {
    const val = localStorage.getItem(STUDENT_PREF_KEY);
    if (val === "name" || val === "rollNumber" || val === "both") {
      return val;
    }
  } catch {
    // Ignore storage errors
  }
  return MOCK_STUDENT_USER.displayPreference ?? "both";
}

export function setStudentDisplayPref(pref: StudentDisplayPreference): void {
  try {
    localStorage.setItem(STUDENT_PREF_KEY, pref);
  } catch {
    // Ignore storage errors
  }
}

export function getCurrentForumUser(role: ForumRole): ForumAuthor {
  if (role === "TEACHER") {
    return MOCK_TEACHER_USER;
  }
  return {
    ...MOCK_STUDENT_USER,
    displayPreference: getStudentDisplayPref(),
  };
}

// TODO (Backend Integration): Replace localStorage forum persistence below with backend API calls:
// - getForumPosts() / getForumPostById(id) -> GET /api/forum/posts, GET /api/forum/posts/:id (expects ForumPost[] / ForumPost)
// - createForumPost / updateForumPost / deleteForumPost -> POST/PATCH/DELETE /api/forum/posts
// - getCommentsForPost(id) / addForumComment / updateForumComment / deleteForumComment -> /api/forum/posts/:id/comments (expects flat ForumComment[] with parentCommentId)
// - voteOnPost / voteOnComment -> POST /api/forum/votes (expects updated voteScore & userVotes Record<string, 1 | -1>; backend must also block self-voting)
export function getForumPosts(): ForumPost[] {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    if (!raw) {
      localStorage.setItem(POSTS_KEY, JSON.stringify(initialForumPosts));
      return initialForumPosts;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ForumPost[]) : initialForumPosts;
  } catch {
    return initialForumPosts;
  }
}

function persistPosts(posts: ForumPost[]): void {
  try {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage errors
  }
}

export function getForumComments(): ForumComment[] {
  try {
    const raw = localStorage.getItem(COMMENTS_KEY);
    if (!raw) {
      localStorage.setItem(COMMENTS_KEY, JSON.stringify(initialForumComments));
      return initialForumComments;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as ForumComment[])
      : initialForumComments;
  } catch {
    return initialForumComments;
  }
}

function persistComments(comments: ForumComment[]): void {
  try {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  } catch {
    // Ignore storage errors
  }
}

export function getUserVotes(): ForumUserVotes {
  try {
    const raw = localStorage.getItem(VOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as ForumUserVotes)
      : {};
  } catch {
    return {};
  }
}

function persistVotes(votes: ForumUserVotes): void {
  try {
    localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
  } catch {
    // Ignore storage errors
  }
}

export function getForumPostById(postId: string): ForumPost | undefined {
  return getForumPosts().find((p) => p.id === postId);
}

export function getCommentsForPost(postId: string): ForumComment[] {
  return getForumComments().filter((c) => c.postId === postId);
}

export function createForumPost(
  data: { title: string; content: string; flair: ForumFlair },
  author: ForumAuthor,
): ForumPost {
  const newPost: ForumPost = {
    id: `post-${Date.now()}`,
    title: data.title.trim(),
    content: data.content.trim(),
    flair: data.flair,
    author,
    createdAt: new Date().toISOString(),
    voteScore: 0,
    commentCount: 0,
  };

  const posts = [newPost, ...getForumPosts()];
  persistPosts(posts);
  return newPost;
}

export function updateForumPost(
  postId: string,
  data: { title: string; content: string; flair: ForumFlair },
): ForumPost[] {
  const now = new Date().toISOString();
  const next = getForumPosts().map((post) =>
    post.id === postId
      ? {
          ...post,
          title: data.title.trim(),
          content: data.content.trim(),
          flair: data.flair,
          updatedAt: now,
        }
      : post,
  );
  persistPosts(next);
  return next;
}

export function deleteForumPost(postId: string): ForumPost[] {
  const nextPosts = getForumPosts().filter((p) => p.id !== postId);
  const nextComments = getForumComments().filter((c) => c.postId !== postId);
  persistPosts(nextPosts);
  persistComments(nextComments);
  return nextPosts;
}

export function addForumComment(
  postId: string,
  parentCommentId: string | null,
  content: string,
  author: ForumAuthor,
): ForumComment[] {
  const newComment: ForumComment = {
    id: `cmt-${Date.now()}`,
    postId,
    parentCommentId,
    content: content.trim(),
    author,
    createdAt: new Date().toISOString(),
    voteScore: 0,
  };

  const nextComments = [...getForumComments(), newComment];
  persistComments(nextComments);

  const postCommentCount = nextComments.filter(
    (c) => c.postId === postId,
  ).length;
  const nextPosts = getForumPosts().map((p) =>
    p.id === postId ? { ...p, commentCount: postCommentCount } : p,
  );
  persistPosts(nextPosts);

  return nextComments.filter((c) => c.postId === postId);
}

export function updateForumComment(
  commentId: string,
  postId: string,
  content: string,
): ForumComment[] {
  const now = new Date().toISOString();
  const nextComments = getForumComments().map((c) =>
    c.id === commentId ? { ...c, content: content.trim(), updatedAt: now } : c,
  );
  persistComments(nextComments);
  return nextComments.filter((c) => c.postId === postId);
}

export function deleteForumComment(
  commentId: string,
  postId: string,
): ForumComment[] {
  const all = getForumComments();
  const idsToRemove = new Set<string>([commentId]);

  let added = true;
  while (added) {
    added = false;
    for (const c of all) {
      if (
        c.parentCommentId &&
        idsToRemove.has(c.parentCommentId) &&
        !idsToRemove.has(c.id)
      ) {
        idsToRemove.add(c.id);
        added = true;
      }
    }
  }

  const nextComments = all.filter((c) => !idsToRemove.has(c.id));
  persistComments(nextComments);

  const postCommentCount = nextComments.filter(
    (c) => c.postId === postId,
  ).length;
  const nextPosts = getForumPosts().map((p) =>
    p.id === postId ? { ...p, commentCount: postCommentCount } : p,
  );
  persistPosts(nextPosts);

  return nextComments.filter((c) => c.postId === postId);
}

export function voteOnPost(
  postId: string,
  clickedVote: 1 | -1,
  currentUserId: string,
): { posts: ForumPost[]; votes: ForumUserVotes } {
  const posts = getForumPosts();
  const votes = getUserVotes();
  const target = posts.find((p) => p.id === postId);

  if (!target || !canVoteOnItem(target.author.id, currentUserId)) {
    return { posts, votes };
  }

  const prevVote: VoteValue = votes[postId] ?? 0;
  const { nextScore, nextVote } = applyVote(
    target.voteScore,
    prevVote,
    clickedVote,
  );

  const nextPosts = posts.map((p) =>
    p.id === postId ? { ...p, voteScore: nextScore } : p,
  );
  const nextVotes = { ...votes };
  if (nextVote === 0) {
    delete nextVotes[postId];
  } else {
    nextVotes[postId] = nextVote;
  }

  persistPosts(nextPosts);
  persistVotes(nextVotes);
  return { posts: nextPosts, votes: nextVotes };
}

export function voteOnComment(
  commentId: string,
  postId: string,
  clickedVote: 1 | -1,
  currentUserId: string,
): { comments: ForumComment[]; votes: ForumUserVotes } {
  const allComments = getForumComments();
  const votes = getUserVotes();
  const target = allComments.find((c) => c.id === commentId);

  if (!target || !canVoteOnItem(target.author.id, currentUserId)) {
    return {
      comments: allComments.filter((c) => c.postId === postId),
      votes,
    };
  }

  const prevVote: VoteValue = votes[commentId] ?? 0;
  const { nextScore, nextVote } = applyVote(
    target.voteScore,
    prevVote,
    clickedVote,
  );

  const nextComments = allComments.map((c) =>
    c.id === commentId ? { ...c, voteScore: nextScore } : c,
  );
  const nextVotes = { ...votes };
  if (nextVote === 0) {
    delete nextVotes[commentId];
  } else {
    nextVotes[commentId] = nextVote;
  }

  persistComments(nextComments);
  persistVotes(nextVotes);
  return {
    comments: nextComments.filter((c) => c.postId === postId),
    votes: nextVotes,
  };
}

export interface ForumPostDraft {
  title: string;
  content: string;
  flair: ForumFlair | "";
}

export function loadForumPostDraft(): ForumPostDraft {
  try {
    const raw = localStorage.getItem(POST_DRAFT_KEY);
    if (!raw) return { title: "", content: "", flair: "" };
    return JSON.parse(raw) as ForumPostDraft;
  } catch {
    return { title: "", content: "", flair: "" };
  }
}

export function saveForumPostDraft(draft: ForumPostDraft): void {
  try {
    localStorage.setItem(POST_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors
  }
}

export function clearForumPostDraft(): void {
  try {
    localStorage.removeItem(POST_DRAFT_KEY);
  } catch {
    // Ignore storage errors
  }
}
