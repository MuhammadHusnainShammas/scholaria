import { CalendarRange, Plus } from "lucide-react";
import type { Semester } from "../../types/cgpa";
import { calculateSemesterStats } from "../../utils/cgpaCalculations";

interface SemesterGridProps {
  semesters: Semester[];
  selectedSemesterId: string | null;
  onSelectSemester: (semesterId: string) => void;
  onAddFirstSemester: () => void;
}

export default function SemesterGrid({
  semesters,
  selectedSemesterId,
  onSelectSemester,
  onAddFirstSemester,
}: SemesterGridProps) {
  const sorted = [...semesters].sort((a, b) => a.number - b.number);

  if (sorted.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-4 p-8 text-center">
        <div className="bg-bg text-main flex size-12 items-center justify-center rounded-xl">
          <CalendarRange size={24} />
        </div>
        <div>
          <h3 className="text-base font-semibold">No semesters added yet</h3>
          <p className="text-text mt-1 text-sm">
            Add your first semester to start tracking subjects, SGPA, and
            cumulative CGPA.
          </p>
        </div>
        <button type="button" onClick={onAddFirstSemester} className="btn">
          <Plus size={16} />
          Add First Semester
        </button>
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg">Semesters</h2>
          <p className="text-text text-xs">
            Select a semester to view or edit subjects
          </p>
        </div>

        <button
          type="button"
          onClick={onAddFirstSemester}
          className="btn shrink-0"
        >
          <Plus size={18} />
          Add Semester
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sorted.map((semester) => {
          const stats = calculateSemesterStats(semester.subjects);
          const isSelected = semester.id === selectedSemesterId;

          return (
            <button
              key={semester.id}
              type="button"
              onClick={() => onSelectSemester(semester.id)}
              className={`card flex cursor-pointer flex-col gap-4 text-left transition-all duration-200 hover:shadow-md ${
                isSelected ? "border-main bg-main/5" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                    isSelected
                      ? "bg-main text-white"
                      : "bg-bg text-heading"
                  }`}
                >
                  Sem {semester.number}
                </span>

                <span className="text-heading text-lg font-bold">
                  {stats.subjectCount > 0 ? stats.sgpa.toFixed(2) : "—"}
                </span>
              </div>

              <div>
                <h3 className="truncate text-sm font-semibold">
                  {semester.name}
                </h3>
                <p className="text-text mt-1 text-xs">
                  {stats.creditHours} credit hours • {stats.subjectCount}{" "}
                  {stats.subjectCount === 1 ? "subject" : "subjects"}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
