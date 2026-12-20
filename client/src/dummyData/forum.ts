import type {
  ForumAuthor,
  ForumComment,
  ForumPost,
} from "../types/forum";

export const MOCK_STUDENT_USER: ForumAuthor = {
  id: "stu-leader-1",
  name: "Bilal Hassan",
  rollNumber: "2023-CS-101",
  role: "STUDENT",
  displayPreference: "both",
};

export const MOCK_TEACHER_USER: ForumAuthor = {
  id: "teacher-1",
  name: "Ali Ahmed",
  role: "TEACHER",
  profilePicture:
    "https://tse3.mm.bing.net/th/id/OIP.i4YH9hPP_yM3nXMIQDDkQwHaLL?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
};

const hoursAgo = (h: number) =>
  new Date(Date.now() - h * 3600 * 1000).toISOString();

export const initialForumPosts: ForumPost[] = [
  {
    id: "post-1",
    title: "FYP Proposal Defense Schedule & Formatting Guidelines (2026-2027)",
    content:
      "Dear students, please ensure your initial FYP proposals clearly state the problem statement, measurable objectives, and proposed methodology before submitting to your preferred supervisor. Defense slots will be announced next week after supervisor reviews conclude.",
    flair: "Announcements",
    author: MOCK_TEACHER_USER,
    createdAt: hoursAgo(4),
    voteScore: 28,
    commentCount: 4,
  },
  {
    id: "post-2",
    title: "Best stack for a real-time collaborative FYP web app?",
    content:
      "Our group is planning a real-time collaborative code review platform for university labs. Should we go with Socket.IO on Node/Express or native WebSockets with CRDTs (like Yjs)? Looking for advice on complexity vs. reliability for a 2-semester FYP.",
    flair: "FYP Discussion",
    author: {
      id: "stu-2",
      name: "Zainab Tariq",
      rollNumber: "2023-CS-104",
      role: "STUDENT",
      displayPreference: "name",
    },
    createdAt: hoursAgo(9),
    voteScore: 19,
    commentCount: 3,
  },
  {
    id: "post-3",
    title: "How to structure time-complexity proofs in Algorithms Assignment 3?",
    content:
      "For Question 2 on amortized analysis of dynamic tables, do we need to use the potential method specifically or is the accounting method accepted as well? Any tips from seniors or faculty would help.",
    flair: "Academic Help",
    author: {
      id: "stu-3",
      name: "Hassan Raza",
      rollNumber: "2023-CS-109",
      role: "STUDENT",
      displayPreference: "rollNumber",
    },
    createdAt: hoursAgo(22),
    voteScore: 12,
    commentCount: 2,
  },
  {
    id: "post-4",
    title: "Curated list of free datasets for Urdu NLP & OCR projects",
    content:
      "Sharing a quick text summary of reliable public corpora we found while preparing our FYP literature review: Urdu-News-1M, CLE Urdu Digest corpus, and UPTI for handwritten/printed OCR benchmarking. Happy to share preprocessing tips in the comments.",
    flair: "Resources",
    author: {
      id: "stu-4",
      name: "Mariam Siddiqui",
      rollNumber: "2023-CS-115",
      role: "STUDENT",
      displayPreference: "both",
    },
    createdAt: hoursAgo(38),
    voteScore: 34,
    commentCount: 1,
  },
  {
    id: "post-5",
    title: "TypeScript strict mode catching subtle Zod v4 inference issues",
    content:
      "Just a heads-up for anyone using Zod v4 with React Hook Form: make sure your tsconfig has strictNullChecks enabled, otherwise optional fields can silently widen to any in resolver types.",
    flair: "Programming",
    author: MOCK_STUDENT_USER,
    createdAt: hoursAgo(60),
    voteScore: 15,
    commentCount: 0,
  },
  {
    id: "post-6",
    title: "Can we switch group members after initial proposal submission?",
    content:
      "One of our teammates might be taking a semester freeze. If we submit our proposal now, what is the official process for updating group membership before Mid-Evaluation?",
    flair: "Questions",
    author: {
      id: "stu-6",
      name: "Hira Naveed",
      rollNumber: "2023-CS-122",
      role: "STUDENT",
      displayPreference: "rollNumber",
    },
    createdAt: hoursAgo(75),
    voteScore: 9,
    commentCount: 1,
  },
];

export const initialForumComments: ForumComment[] = [
  {
    id: "cmt-1",
    postId: "post-1",
    parentCommentId: null,
    content:
      "Thank you, sir! Will the defense rubric be shared before the submission deadline?",
    author: {
      id: "stu-4",
      name: "Mariam Siddiqui",
      rollNumber: "2023-CS-115",
      role: "STUDENT",
      displayPreference: "both",
    },
    createdAt: hoursAgo(3),
    voteScore: 6,
  },
  {
    id: "cmt-2",
    postId: "post-1",
    parentCommentId: "cmt-1",
    content:
      "Yes, the evaluation rubric will be uploaded to the FYP portal by Friday.",
    author: MOCK_TEACHER_USER,
    createdAt: hoursAgo(2),
    voteScore: 11,
  },
  {
    id: "cmt-3",
    postId: "post-1",
    parentCommentId: "cmt-2",
    content: "Got it, appreciate the quick update!",
    author: {
      id: "stu-4",
      name: "Mariam Siddiqui",
      rollNumber: "2023-CS-115",
      role: "STUDENT",
      displayPreference: "both",
    },
    createdAt: hoursAgo(1.5),
    voteScore: 3,
  },
  {
    id: "cmt-4",
    postId: "post-1",
    parentCommentId: null,
    content:
      "Reminder to everyone: make sure all group members accept their invites before clicking Submit.",
    author: MOCK_STUDENT_USER,
    createdAt: hoursAgo(1),
    voteScore: 4,
  },
  {
    id: "cmt-5",
    postId: "post-2",
    parentCommentId: null,
    content:
      "Yjs + WebSockets is great if you want conflict-free concurrent editing, though Socket.IO with room-level locking is faster to debug.",
    author: {
      id: "teacher-2",
      name: "Sara Khan",
      role: "TEACHER",
    },
    createdAt: hoursAgo(7),
    voteScore: 8,
  },
  {
    id: "cmt-6",
    postId: "post-2",
    parentCommentId: "cmt-5",
    content:
      "We tested Yjs with Monaco Editor last month and it worked smoothly for 10+ concurrent users.",
    author: MOCK_STUDENT_USER,
    createdAt: hoursAgo(5),
    voteScore: 5,
  },
  {
    id: "cmt-7",
    postId: "post-2",
    parentCommentId: null,
    content:
      "Keep scope realistic for two semesters—start with core commenting & live cursor sync first.",
    author: {
      id: "stu-3",
      name: "Hassan Raza",
      rollNumber: "2023-CS-109",
      role: "STUDENT",
      displayPreference: "rollNumber",
    },
    createdAt: hoursAgo(4),
    voteScore: 2,
  },
  {
    id: "cmt-8",
    postId: "post-3",
    parentCommentId: null,
    content:
      "Both potential and accounting methods are accepted as long as you define your potential function or credit invariant clearly.",
    author: {
      id: "teacher-4",
      name: "Ayesha Malik",
      role: "TEACHER",
    },
    createdAt: hoursAgo(18),
    voteScore: 7,
  },
  {
    id: "cmt-9",
    postId: "post-3",
    parentCommentId: "cmt-8",
    content: "Thank you! That clears it up.",
    author: {
      id: "stu-3",
      name: "Hassan Raza",
      rollNumber: "2023-CS-109",
      role: "STUDENT",
      displayPreference: "rollNumber",
    },
    createdAt: hoursAgo(16),
    voteScore: 1,
  },
  {
    id: "cmt-10",
    postId: "post-4",
    parentCommentId: null,
    content: "Super helpful list—bookmarked for our NLP preprocessing phase.",
    author: {
      id: "stu-2",
      name: "Zainab Tariq",
      rollNumber: "2023-CS-104",
      role: "STUDENT",
      displayPreference: "name",
    },
    createdAt: hoursAgo(30),
    voteScore: 4,
  },
  {
    id: "cmt-11",
    postId: "post-6",
    parentCommentId: null,
    content:
      "You can request a group change through the FYP Coordinator with supervisor approval before Mid-Evaluation.",
    author: MOCK_TEACHER_USER,
    createdAt: hoursAgo(70),
    voteScore: 6,
  },
];
