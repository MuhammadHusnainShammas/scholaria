import { Search } from "lucide-react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { teachers } from "../../dummyData/teachers";
import { useState } from "react";
import { departments } from "../../dummyData/departments";
import { specializations } from "../../dummyData/speacializations";
import { Link } from "react-router-dom";

export default function Teachers() {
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
    // search filter
    const searchMatches = teacher.name
      .toLowerCase()
      .includes(search.toLowerCase());

    // department filter
    const departmentMatches =
      department === "All" || teacher.department === department;

    // availabiliy filter
    const availableSlots = teacher.maxFypSlots - teacher.usedFypSlots;
    const availabiliyMatches = !availableOnly || availableSlots > 0;

    // speacialization filter
    const tagMatches =
      selectedTags.length === 0 ||
      (tagMode === "AND"
        ? selectedTags.every((tag) => teacher.specialization.includes(tag))
        : selectedTags.some((tag) => teacher.specialization.includes(tag)));

    return (
      searchMatches && departmentMatches && availabiliyMatches && tagMatches
    );
  });

  return (
    <DashboardLayout role="STUDENT">
      <main className="flex flex-col gap-8">
        <div className="card flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* searchbar */}
              <div className="relative flex w-full max-w-sm items-center">
                <Search
                  size={24}
                  className="text-text pointer-events-none absolute left-3 size-4 transition-colors"
                />
                <input
                  type="text"
                  placeholder="Search teacher"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="peer w-full pl-9!"
                />
              </div>

              {/* department selector */}
              <select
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
              <span className="text-sm font-medium">
                Available for FYP only
              </span>
            </label>
          </div>

          <div className="flex justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm">Filter specialization</h3>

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
              value={tagMode}
              onChange={(e) => setTagMode(e.target.value as "AND" | "OR")}
            >
              <option value="OR">Match any (OR)</option>
              <option value="AND">Match all (AND)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl">All Teachers</h2>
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
            <div className="grid grid-cols-3 gap-8">
              {/* each teacher's card */}
              {filteredTeachers.map((teacher) => {
                const availableSlots =
                  teacher.maxFypSlots - teacher.usedFypSlots;
                const isAvailable = availableSlots > 0;

                const initials = teacher.name
                  .split(" ")
                  .map((word) => word[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <div key={teacher._id} className="card flex flex-col gap-4">
                    <div className="relative flex items-center gap-2">
                      {/* profile image */}
                      {teacher.profilePicture ? (
                        <img
                          src={teacher.profilePicture}
                          alt={teacher.name}
                          className="size-14 max-w-full rounded-full object-cover"
                        />
                      ) : (
                        <div className="bg-main flex size-14 items-center justify-center rounded-full text-sm font-semibold text-white">
                          {initials}
                        </div>
                      )}

                      {/* name and dpt */}
                      <div>
                        <h2 className="text-sm">{teacher.name}</h2>
                        <p className="text-xs">{teacher.department}</p>
                      </div>

                      {isAvailable && (
                        <span className="tag bg-success absolute top-0 right-0 text-[10px] text-white">
                          Available for FYP
                        </span>
                      )}
                    </div>
                    {/* skill tags */}
                    <div className="flex gap-2">
                      {teacher.specialization.map((item) => (
                        <span key={item} className="tag text-xs">
                          {item}
                        </span>
                      ))}
                    </div>

                    <Link
                      to={`/student/teachers/${teacher._id}`}
                      className="btn w-full"
                    >
                      View Profile
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </DashboardLayout>
  );
}
