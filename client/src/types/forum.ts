export type ForumRole = "STUDENT" | "TEACHER" | "ADMIN";

export type StudentDisplayPreference = "name" | "rollNumber" | "both";

export type ForumFlair =
  | "General Discussion"
  | "Questions"
  | "Academic Help"
  | "FYP Discussion"
  | "Programming"
  | "Announcements"
  | "Resources"
  | "Other";

export type ForumSortOption = "new" | "trending" | "top" | "most_discussed";

export type VoteValue = 1 | -1 | 0;

export interface ForumAuthor {
  id: string;
  name: string;
  rollNumber?: string;
  role: ForumRole;
  profilePicture?: string;
  displayPreference?: StudentDisplayPreference;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  flair: ForumFlair;
  author: ForumAuthor;
  createdAt: string;
  updatedAt?: string;
  voteScore: number;
  commentCount: number;
}

export interface ForumComment {
  id: string;
  postId: string;
  parentCommentId: string | null;
  content: string;
  author: ForumAuthor;
  createdAt: string;
  updatedAt?: string;
  voteScore: number;
}

export interface ForumCommentNode extends ForumComment {
  replies: ForumCommentNode[];
}

export type ForumUserVotes = Record<string, 1 | -1>;
