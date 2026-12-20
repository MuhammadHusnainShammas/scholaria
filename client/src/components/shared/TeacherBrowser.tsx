import { Check, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
// TODO (Backend Integration): Replace static dummyData imports with API calls
// (e.g. GET /api/teachers, /api/departments, /api/specializations).
// Expects Teacher[] ({ _id, name, department, specialization, maxFypSlots, usedFypSlots, profilePicture? }).
import { departments } from "../../dummyData/departments";
import { specializations } from "../../dummyData/speacializations";
import { teachers } from "../../dummyData/teachers";
import type { Teacher } from "../../types/teacher";
import Pfp from "./Pfp";
import SearchBar from "./SearchBar";

interface TeacherBrowserProps {
  mode?: "browse" | "select";
  selectedSupervisorId?: string | null;
  onSelectSupervisor?: (teacher: Teacher) => void;
}

export default function TeacherBrowser({
  mode = "browse",
  selectedSupervisorId = null,
  onSelectSupervisor,
}: TeacherBrowserProps) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagMode, setTagMode] = useState<"AND" | "OR">("OR");

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const filteredTeachers = teachers.filter((teacher) => {
    const query = search.trim().toLowerCase();
    const searchMatches =
      query === "" ||
      teacher.name.toLowerCase().includes(query) ||
      teacher.department.toLowerCase().includes(query) ||
      teacher.specialization.some((tag) => tag.toLowerCase().includes(query));

    const departmentMatches =
      department === "All" || teacher.department === department;

    const availableSlots = teacher.maxFypSlots - teacher.usedFypSlots;
    const availabilityMatches = !availableOnly || availableSlots > 0;

    const tagMatches =
      selectedTags.length === 0 ||
      (tagMode === "AND"
        ? selectedTags.every((tag) => teacher.specialization.includes(tag))
        : selectedTags.some((tag) => teacher.specialization.includes(tag)));

    return (
      searchMatches && departmentMatches && availabilityMatches && tagMatches
    );
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Filter Card */}
      <div className="card flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search teacher"
              className="w-full sm:w-xs"
            />

            <select
              aria-label="Filter by department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="All">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <label className="ml-auto flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
            />
            <span className="text-sm font-medium">Available for FYP only</span>
          </label>
        </div>

        {/* Specialization Filter */}
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <h3 className="shrink-0 pt-1 text-sm">Filter specializations:</h3>

            <div className="flex flex-wrap gap-2">
              {specializations.map((tag) => {
                const isSelected = selectedTags.includes(tag);

                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`tag cursor-pointer text-xs ${
                      isSelected ? "bg-main text-white" : ""
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <select
            aria-label="Specialization match mode"
            value={tagMode}
            onChange={(e) => setTagMode(e.target.value as "AND" | "OR")}
            className="max-h-max shrink-0 self-start"
          >
            <option value="OR">Match any (OR)</option>
            <option value="AND">Match all (AND)</option>
          </select>
        </div>
      </div>

      {/* Results */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl">
            {mode === "select" ? "Select a Supervisor" : "All Teachers"}
          </h2>
          <p className="text-text text-sm">
            {filteredTeachers.length} teachers found
          </p>
        </div>

        {filteredTeachers.length === 0 ? (
          <div className="card py-12 text-center">
            <h3 className="font-semibold">No teachers found</h3>
            <p className="text-text mt-2 text-sm">
              Try changing or clearing your filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredTeachers.map((teacher) => {
              const availableSlots = Math.max(
                0,
                teacher.maxFypSlots - teacher.usedFypSlots,
              );
              const isAvailable = availableSlots > 0;
              const isSelected =
                mode === "select" && selectedSupervisorId === teacher._id;

              return (
                <div
                  key={teacher._id}
                  className={`card flex flex-col justify-between gap-4 transition-shadow duration-200 hover:shadow-md ${
                    isSelected ? "border-main bg-main/5" : ""
                  }`}
                >
                  <div className="flex flex-col gap-4">
                    <div className="relative flex items-center gap-2.5 pr-24">
                      <Pfp name={teacher.name} src={teacher.profilePicture} />

                      <div className="min-w-0">
                        <h3 className="truncate text-sm">{teacher.name}</h3>
                        <p className="truncate text-xs">{teacher.department}</p>
                      </div>

                      {isAvailable ? (
                        <span className="tag bg-success absolute top-0 right-0 px-2.5! py-1! text-[10px] text-white">
                          Available for FYP
                        </span>
                      ) : (
                        mode === "select" && (
                          <span className="tag bg-danger/10 text-danger absolute top-0 right-0 px-2.5! py-1! text-[10px]">
                            Slots Full
                          </span>
                        )
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {teacher.specialization.map((item) => (
                        <span key={item} className="tag px-2.5! py-1! text-xs">
                          {item}
                        </span>
                      ))}
                    </div>

                    {mode === "select" && (
                      <p className="text-text text-xs">
                        Supervision Slots:{" "}
                        <span className="text-heading font-semibold">
                          {availableSlots} / {teacher.maxFypSlots} available
                        </span>
                      </p>
                    )}
                  </div>

                  {mode === "select" ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => onSelectSupervisor?.(teacher)}
                        className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                          !isAvailable
                            ? "bg-bg text-text cursor-not-allowed opacity-70"
                            : isSelected
                              ? "bg-success hover:bg-success/90 inline-flex cursor-pointer items-center justify-center gap-1.5 text-white"
                              : "btn"
                        }`}
                      >
                        {!isAvailable ? (
                          "Unavailable (0 slots)"
                        ) : isSelected ? (
                          <>
                            <Check size={15} />
                            Selected
                          </>
                        ) : (
                          "Select Supervisor"
                        )}
                      </button>

                      <Link
                        to={`/student/teachers/${teacher._id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`View ${teacher.name}'s profile`}
                        className="border-border bg-card text-heading hover:bg-bg inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors"
                      >
                        Profile
                        <ExternalLink size={13} />
                      </Link>
                    </div>
                  ) : (
                    <Link
                      to={`/student/teachers/${teacher._id}`}
                      className="btn w-full"
                    >
                      View Profile
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
