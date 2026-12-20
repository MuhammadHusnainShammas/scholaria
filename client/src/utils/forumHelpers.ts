import type {
  ForumAuthor,
  ForumComment,
  ForumCommentNode,
  ForumFlair,
  ForumPost,
  ForumSortOption,
  VoteValue,
} from "../types/forum";

export const FORUM_FLAIRS: ForumFlair[] = [
  "General Discussion",
  "Questions",
  "Academic Help",
  "FYP Discussion",
  "Programming",
  "Announcements",
  "Resources",
  "Other",
];

export function formatForumAuthorDisplay(author: ForumAuthor): string {
  if (author.role !== "STUDENT") {
    return author.name;
  }

  const pref = author.displayPreference ?? "name";
  if (pref === "rollNumber") {
    return author.rollNumber || author.name;
  }
  if (pref === "both") {
    return author.rollNumber
      ? `${author.name} (${author.rollNumber})`
      : author.name;
  }
  return author.name;
}

export function formatForumTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function applyVote(
  currentScore: number,
  previousVote: VoteValue,
  clickedVote: 1 | -1,
): { nextScore: number; nextVote: VoteValue } {
  if (previousVote === clickedVote) {
    return {
      nextScore: currentScore - previousVote,
      nextVote: 0,
    };
  }

  return {
    nextScore: currentScore - previousVote + clickedVote,
    nextVote: clickedVote,
  };
}

function getTrendingScore(post: ForumPost): number {
  const ageHours = Math.max(
    0,
    (Date.now() - new Date(post.createdAt).getTime()) / 3600000,
  );
  const engagement = post.voteScore + post.commentCount * 2;
  return (engagement + 1) / Math.pow(ageHours + 2, 1.3);
}

export function filterAndSortPosts(
  posts: ForumPost[],
  searchQuery: string,
  selectedFlair: ForumFlair | "ALL",
  sortBy: ForumSortOption,
): ForumPost[] {
  const query = searchQuery.trim().toLowerCase();

  const filtered = posts.filter((post) => {
    const flairMatches =
      selectedFlair === "ALL" || post.flair === selectedFlair;
    if (!flairMatches) return false;

    if (!query) return true;
    const authorDisplay = formatForumAuthorDisplay(post.author).toLowerCase();
    return (
      post.title.toLowerCase().includes(query) ||
      post.content.toLowerCase().includes(query) ||
      post.flair.toLowerCase().includes(query) ||
      authorDisplay.includes(query)
    );
  });

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "new":
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "top":
        return b.voteScore - a.voteScore;
      case "most_discussed":
        return b.commentCount - a.commentCount;
      case "trending":
        return getTrendingScore(b) - getTrendingScore(a);
    }
  });
}

export function buildCommentTree(comments: ForumComment[]): ForumCommentNode[] {
  const map = new Map<string, ForumCommentNode>();
  const roots: ForumCommentNode[] = [];

  for (const comment of comments) {
    map.set(comment.id, { ...comment, replies: [] });
  }

  for (const comment of comments) {
    const node = map.get(comment.id);
    if (!node) continue;

    if (comment.parentCommentId && map.has(comment.parentCommentId)) {
      map.get(comment.parentCommentId)?.replies.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export function canVoteOnItem(
  authorId: string,
  currentUserId: string,
): boolean {
  return authorId !== currentUserId;
}

export function canEditPost(post: ForumPost, currentUser: ForumAuthor): boolean {
  return currentUser.role === "ADMIN" || post.author.id === currentUser.id;
}

export function canDeletePost(
  post: ForumPost,
  currentUser: ForumAuthor,
): boolean {
  return currentUser.role === "ADMIN" || post.author.id === currentUser.id;
}

export function canEditComment(
  comment: ForumComment,
  currentUser: ForumAuthor,
): boolean {
  return currentUser.role === "ADMIN" || comment.author.id === currentUser.id;
}

export function canDeleteComment(
  comment: ForumComment,
  currentUser: ForumAuthor,
): boolean {
  return currentUser.role === "ADMIN" || comment.author.id === currentUser.id;
}
