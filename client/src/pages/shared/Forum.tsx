import { MessageSquarePlus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ForumPostCard from "../../components/forum/ForumPostCard";
import ForumSearchBar from "../../components/forum/ForumSearchBar";
import DashboardsLayout from "../../components/layouts/DashboardLayout";
import type {
  ForumFlair,
  ForumPost,
  ForumRole,
  ForumSortOption,
  ForumUserVotes,
  StudentDisplayPreference,
} from "../../types/forum";
import {
  filterAndSortPosts,
  FORUM_FLAIRS,
} from "../../utils/forumHelpers";
import {
  getCurrentForumUser,
  getForumPosts,
  getStudentDisplayPref,
  getUserVotes,
  setStudentDisplayPref,
  voteOnPost,
} from "../../utils/forumStorage";

interface ForumProps {
  role?: Exclude<ForumRole, "ADMIN">;
}

const SORT_OPTIONS: { value: ForumSortOption; label: string }[] = [
  { value: "trending", label: "Trending" },
  { value: "new", label: "New" },
  { value: "top", label: "Top" },
  { value: "most_discussed", label: "Most Discussed" },
];

export default function Forum({ role = "STUDENT" }: ForumProps) {
  const [searchParams] = useSearchParams();
  const basePath = role === "TEACHER" ? "/teacher/forum" : "/student/forum";

  const [posts, setPosts] = useState<ForumPost[]>(() => getForumPosts());
  const [userVotes, setUserVotes] = useState<ForumUserVotes>(() =>
    getUserVotes(),
  );
  const [search, setSearch] = useState<string>(
    () => searchParams.get("q") ?? "",
  );
  const [selectedFlair, setSelectedFlair] = useState<ForumFlair | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<ForumSortOption>("trending");
  const [displayPref, setDisplayPref] = useState<StudentDisplayPreference>(() =>
    getStudentDisplayPref(),
  );

  const currentUser = useMemo(
    () => getCurrentForumUser(role),
    [role, displayPref],
  );

  const visiblePosts = useMemo(() => {
    const withUpdatedCurrentUser = posts.map((post) =>
      post.author.id === currentUser.id
        ? { ...post, author: currentUser }
        : post,
    );
    return filterAndSortPosts(
      withUpdatedCurrentUser,
      search,
      selectedFlair,
      sortBy,
    );
  }, [posts, currentUser, search, selectedFlair, sortBy]);

  const handleVote = (postId: string, value: 1 | -1) => {
    const result = voteOnPost(postId, value, currentUser.id);
    setPosts(result.posts);
    setUserVotes(result.votes);
  };

  const handleDisplayPrefChange = (pref: StudentDisplayPreference) => {
    setStudentDisplayPref(pref);
    setDisplayPref(pref);
  };

  const hasActiveFilters = search.trim() !== "" || selectedFlair !== "ALL";

  const handleClearFilters = () => {
    setSearch("");
    setSelectedFlair("ALL");
  };

  return (
    <DashboardsLayout role={role}>
      <div className="flex flex-col gap-4">
        {/* Page Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl">Community Forum</h1>
            <p className="text-text mt-1 text-sm">
              Text-only academic discussions for students and faculty.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {role === "STUDENT" && (
              <select
                aria-label="Student display identity preference"
                value={displayPref}
                onChange={(e) =>
                  handleDisplayPrefChange(
                    e.target.value as StudentDisplayPreference,
                  )
                }
                title="Preview your student display preference"
              >
                <option value="both">Show: Name & Roll No</option>
                <option value="name">Show: Name Only</option>
                <option value="rollNumber">Show: Roll No Only</option>
              </select>
            )}

            <Link to={`${basePath}/new`} className="btn shrink-0">
              <MessageSquarePlus size={18} />
              Create Post
            </Link>
          </div>
        </header>

        {/* Search, Sort & Flair Filters */}
        <div className="card flex flex-col gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <ForumSearchBar value={search} onChange={setSearch} />

            <div className="flex flex-wrap items-center gap-1">
              {SORT_OPTIONS.map((option) => {
                const isActive = sortBy === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSortBy(option.value)}
                    className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-main text-white"
                        : "bg-bg text-text hover:text-heading"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Flair Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedFlair("ALL")}
              className={`tag cursor-pointer px-4! py-1! text-xs ${
                selectedFlair === "ALL" ? "bg-main! text-white" : ""
              }`}
            >
              All
            </button>
            {FORUM_FLAIRS.map((flair) => {
              const isSelected = selectedFlair === flair;
              return (
                <button
                  key={flair}
                  type="button"
                  onClick={() => setSelectedFlair(flair)}
                  className={`tag cursor-pointer px-4! py-1! text-xs ${
                    isSelected ? "bg-main! text-white" : ""
                  }`}
                >
                  {flair}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feed */}
        {visiblePosts.length === 0 ? (
          <div className="card flex flex-col items-center gap-2 p-16 text-center">
            <h2 className="text-base font-semibold">No discussions found</h2>
            <p className="text-text text-sm">
              {hasActiveFilters
                ? "Try adjusting your search keywords or flair filter."
                : "Be the first to start a discussion."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn mt-2 text-xs"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {visiblePosts.map((post) => (
              <ForumPostCard
                key={post.id}
                post={post}
                basePath={basePath}
                currentUserId={currentUser.id}
                userVote={userVotes[post.id] ?? 0}
                onVote={handleVote}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardsLayout>
  );
}
