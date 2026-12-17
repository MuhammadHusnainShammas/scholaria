import { Award, BookOpenCheck, GraduationCap } from "lucide-react";
import { MAX_GPA } from "../../config/gradingScale";
import type { CumulativeStats } from "../../types/cgpa";

interface CgpaOverviewCardsProps {
  stats: CumulativeStats;
}

export default function CgpaOverviewCards({ stats }: CgpaOverviewCardsProps) {
  return (
    <div className="flex h-full w-full flex-col justify-between gap-4">
      {/* Current CGPA Card */}
      <div className="card flex flex-1 items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-main/10 text-main flex size-12 shrink-0 items-center justify-center rounded-xl">
            <GraduationCap size={22} />
          </div>
          <div>
            <p className="text-text text-xs font-semibold">Current CGPA</p>
            <p className="text-heading text-2xl font-bold">
              {stats.cgpa.toFixed(2)}
              <span className="text-text ml-1 text-xs font-medium">
                / {MAX_GPA.toFixed(1)}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Total Credit Hours Card */}
      <div className="card flex flex-1 items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-success/10 text-success flex size-12 shrink-0 items-center justify-center rounded-xl">
            <BookOpenCheck size={22} />
          </div>
          <div>
            <p className="text-text text-xs font-semibold">
              Total Credit Hours
            </p>
            <p className="text-heading text-2xl font-bold">
              {stats.totalCreditHours}
            </p>
          </div>
        </div>
        <span className="tag px-2! py-1! text-xs">
          {stats.totalSubjects}{" "}
          {stats.totalSubjects === 1 ? "subject" : "subjects"}
        </span>
      </div>

      {/* Completed Semesters Card */}
      <div className="card flex flex-1 items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-pending/10 text-pending flex size-12 shrink-0 items-center justify-center rounded-xl">
            <Award size={22} />
          </div>
          <div>
            <p className="text-text text-xs font-semibold">
              Completed Semesters
            </p>
            <p className="text-heading text-2xl font-bold">
              {stats.completedSemesters}
            </p>
          </div>
        </div>
        <span className="tag px-2! py-1! text-xs">
          {stats.latestSgpa !== null
            ? `Last ${stats.latestSgpa.toFixed(2)}`
            : "No SGPA"}
        </span>
      </div>
    </div>
  );
}
