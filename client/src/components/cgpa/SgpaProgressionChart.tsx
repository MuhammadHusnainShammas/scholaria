import { TrendingUp } from "lucide-react";
import { useState } from "react";
import { MAX_GPA } from "../../config/gradingScale";
import type { Semester } from "../../types/cgpa";
import { calculateSemesterStats } from "../../utils/cgpaCalculations";

interface SgpaProgressionChartProps {
  semesters: Semester[];
}

interface ChartPoint {
  id: string;
  label: string;
  name: string;
  sgpa: number;
  creditHours: number;
  subjectCount: number;
  x: number;
  y: number;
}

const CHART_WIDTH = 720;
const CHART_HEIGHT = 256;
const PAD_LEFT = 48;
const PAD_RIGHT = 32;
const PAD_TOP = 32;
const PAD_BOTTOM = 40;

export default function SgpaProgressionChart({
  semesters,
}: SgpaProgressionChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const completed = [...semesters]
    .sort((a, b) => a.number - b.number)
    .map((sem) => ({
      semester: sem,
      stats: calculateSemesterStats(sem.subjects),
    }))
    .filter((item) => item.stats.subjectCount > 0 && item.stats.creditHours > 0);

  const plotWidth = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

  const points: ChartPoint[] = completed.map((item, idx) => {
    const x =
      completed.length === 1
        ? PAD_LEFT + plotWidth / 2
        : PAD_LEFT + (idx / (completed.length - 1)) * plotWidth;
    const clampedGpa = Math.min(MAX_GPA, Math.max(0, item.stats.sgpa));
    const y = PAD_TOP + ((MAX_GPA - clampedGpa) / MAX_GPA) * plotHeight;

    return {
      id: item.semester.id,
      label: `Sem ${item.semester.number}`,
      name: item.semester.name,
      sgpa: item.stats.sgpa,
      creditHours: item.stats.creditHours,
      subjectCount: item.stats.subjectCount,
      x,
      y,
    };
  });

  const hoveredPoint = points.find((p) => p.id === hoveredId) ?? null;
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath =
    points.length > 1
      ? `M ${points[0].x},${PAD_TOP + plotHeight} L ${points
          .map((p) => `${p.x},${p.y}`)
          .join(" L ")} L ${points[points.length - 1].x},${PAD_TOP + plotHeight} Z`
      : "";

  const yTicks = [0, 1, 2, 3, 4];

  return (
    <section className="card flex w-full flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp size={18} className="text-main" />
          <h2 className="text-lg">SGPA Progression</h2>
        </div>

        {hoveredPoint ? (
          <div className="bg-bg text-heading rounded-lg px-2 py-1 text-xs font-medium">
            {hoveredPoint.name}:{" "}
            <span className="text-main font-semibold">
              {hoveredPoint.sgpa.toFixed(2)} SGPA
            </span>{" "}
            ({hoveredPoint.creditHours} cr, {hoveredPoint.subjectCount} subjects)
          </div>
        ) : (
          points.length > 0 && (
            <span className="text-text text-xs">
              Hover a point to inspect semester details
            </span>
          )
        )}
      </div>

      {points.length === 0 ? (
        <div className="bg-bg flex flex-col items-center justify-center rounded-xl p-8 text-center">
          <p className="text-heading text-sm font-semibold">
            No GPA data available yet
          </p>
          <p className="text-text mt-1 text-xs">
            Adding semester results will generate your SGPA progression curve.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            role="img"
            aria-label="SGPA progression line chart across semesters"
            className="h-auto w-full min-w-[480px]"
          >
            <defs>
              <linearGradient id="sgpaAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--main)" stopOpacity="0.2" />
                <stop offset="100%" stopColor="var(--main)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines & Y-Axis Labels */}
            {yTicks.map((tick) => {
              const y = PAD_TOP + ((MAX_GPA - tick) / MAX_GPA) * plotHeight;
              return (
                <g key={tick}>
                  <line
                    x1={PAD_LEFT}
                    y1={y}
                    x2={CHART_WIDTH - PAD_RIGHT}
                    y2={y}
                    stroke="var(--color-border)"
                    strokeDasharray={tick === 0 ? undefined : "4 4"}
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_LEFT - 12}
                    y={y + 4}
                    textAnchor="end"
                    fill="var(--text)"
                    fontSize="11"
                  >
                    {tick.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            {areaPath && <path d={areaPath} fill="url(#sgpaAreaGrad)" />}

            {/* Line */}
            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="var(--main)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />
            )}

            {/* Data Points & Labels */}
            {points.map((pt) => {
              const isHovered = hoveredId === pt.id;
              return (
                <g
                  key={pt.id}
                  onMouseEnter={() => setHoveredId(pt.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 7 : 5}
                    fill="var(--card)"
                    stroke="var(--main)"
                    strokeWidth="3"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 12}
                    textAnchor="middle"
                    fill="var(--heading)"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {pt.sgpa.toFixed(2)}
                  </text>
                  <text
                    x={pt.x}
                    y={CHART_HEIGHT - 12}
                    textAnchor="middle"
                    fill="var(--text)"
                    fontSize="11"
                    fontWeight="500"
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}
