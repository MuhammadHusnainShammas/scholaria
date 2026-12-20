import {
  Check,
  Plus,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { Semester, Subject } from "../../types/cgpa";
import {
  buildSubjectRecord,
  calculateSemesterStats,
  getGradeFromMarks,
} from "../../utils/cgpaCalculations";
import {
  validateSubjectBatch,
  validateSubjectInput,
} from "../../utils/validations/cgpa";

interface EditableSubjectRow {
  id: string;
  name: string;
  creditHours: string;
  marks: string;
}

interface SemesterSubjectTableProps {
  semester: Semester;
  onEditSemesterMeta: () => void;
  onDeleteSemester: () => void;
  onAddSubject: (subject: Subject) => void;
  onSaveSubjectsBatch: (subjects: Subject[]) => void;
  onRequestDeleteSubject: (subject: Subject) => void;
}

export default function SemesterSubjectTable({
  semester,
  onEditSemesterMeta,
  onDeleteSemester,
  onAddSubject,
  onSaveSubjectsBatch,
  onRequestDeleteSubject,
}: SemesterSubjectTableProps) {
  const [isEditingBatch, setIsEditingBatch] = useState(false);
  const [batchRows, setBatchRows] = useState<EditableSubjectRow[]>([]);
  const [batchErrors, setBatchErrors] = useState<
    Record<string, Record<string, string>>
  >({});

  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCredits, setNewCredits] = useState("3");
  const [newMarks, setNewMarks] = useState("");
  const [addErrors, setAddErrors] = useState<Record<string, string>>({});

  // Reset edit/add states when switching selected semester
  useEffect(() => {
    setIsEditingBatch(false);
    setBatchRows([]);
    setBatchErrors({});
    setIsAddingSubject(false);
    setNewName("");
    setNewCredits("3");
    setNewMarks("");
    setAddErrors({});
  }, [semester.id]);

  const stats = calculateSemesterStats(semester.subjects);

  const startBatchEdit = () => {
    setIsAddingSubject(false);
    setBatchRows(
      semester.subjects.map((sub) => ({
        id: sub.id,
        name: sub.name,
        creditHours: String(sub.creditHours),
        marks: String(sub.marks),
      })),
    );
    setBatchErrors({});
    setIsEditingBatch(true);
  };

  const cancelBatchEdit = () => {
    setIsEditingBatch(false);
    setBatchRows([]);
    setBatchErrors({});
  };

  const updateBatchRow = (
    id: string,
    field: keyof EditableSubjectRow,
    value: string,
  ) => {
    setBatchRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setBatchErrors((prev) => {
      if (!prev[id]?.[field]) return prev;
      const nextRow = { ...prev[id] };
      delete nextRow[field];
      return { ...prev, [id]: nextRow };
    });
  };

  const saveBatchEdit = () => {
    const parsedForValidation = batchRows.map((row) => {
      const creditNum =
        row.creditHours.trim() === "" ? NaN : Number(row.creditHours);
      const marksNum = row.marks.trim() === "" ? NaN : Number(row.marks);
      const derived = getGradeFromMarks(marksNum);

      return {
        id: row.id,
        name: row.name,
        creditHours: creditNum,
        marks: marksNum,
        gradePoints: derived.gradePoints,
      };
    });

    const validationErrors = validateSubjectBatch(parsedForValidation);
    if (Object.keys(validationErrors).length > 0) {
      setBatchErrors(validationErrors);
      return;
    }

    const updatedSubjects = parsedForValidation.map((row) =>
      buildSubjectRecord(row.id, row.name, row.creditHours, row.marks),
    );

    onSaveSubjectsBatch(updatedSubjects);
    setIsEditingBatch(false);
    setBatchRows([]);
    setBatchErrors({});
  };

  const handleAddSubjectSubmit = (e: FormEvent) => {
    e.preventDefault();
    const creditNum = newCredits.trim() === "" ? NaN : Number(newCredits);
    const marksNum = newMarks.trim() === "" ? NaN : Number(newMarks);
    const derived = getGradeFromMarks(marksNum);

    const validationErrors = validateSubjectInput({
      name: newName,
      creditHours: creditNum,
      marks: marksNum,
      gradePoints: derived.gradePoints,
    });

    if (Object.keys(validationErrors).length > 0) {
      setAddErrors(validationErrors);
      return;
    }

    const created = buildSubjectRecord(
      `sub-${Date.now()}`,
      newName,
      creditNum,
      marksNum,
    );
    onAddSubject(created);
    setNewName("");
    setNewCredits("3");
    setNewMarks("");
    setAddErrors({});
    setIsAddingSubject(false);
  };

  const addPreview =
    newMarks.trim() !== "" && Number.isFinite(Number(newMarks))
      ? getGradeFromMarks(Number(newMarks))
      : null;

  return (
    <section className="card flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag px-2! py-1! text-xs">
              Sem {semester.number}
            </span>
            <h2 className="text-lg">{semester.name}</h2>
          </div>
          <p className="text-text mt-1 text-xs">
            SGPA:{" "}
            <span className="text-heading font-semibold">
              {stats.subjectCount > 0 ? stats.sgpa.toFixed(2) : "—"}
            </span>{" "}
            • {stats.creditHours} credit hours • {stats.subjectCount}{" "}
            {stats.subjectCount === 1 ? "subject" : "subjects"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditingBatch ? (
            <>
              <button
                type="button"
                onClick={cancelBatchEdit}
                className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors"
              >
                <X size={14} />
                Cancel Changes
              </button>
              <button
                type="button"
                onClick={saveBatchEdit}
                className="btn text-xs font-semibold"
              >
                <Check size={14} />
                Save Changes
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onEditSemesterMeta}
                className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors"
              >
                <SquarePen size={14} />
                Edit Semester
              </button>

              {semester.subjects.length > 0 && (
                <button
                  type="button"
                  onClick={startBatchEdit}
                  className="border-border bg-card text-heading hover:bg-bg inline-flex cursor-pointer items-center gap-1 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors"
                >
                  <SquarePen size={14} />
                  Edit Subjects
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsAddingSubject((prev) => !prev);
                  setAddErrors({});
                }}
                className="btn text-xs font-semibold"
              >
                <Plus size={14} />
                Add Subject
              </button>

              <button
                type="button"
                onClick={onDeleteSemester}
                title="Delete semester"
                className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center gap-1 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors"
              >
                <Trash2 size={14} />
                Delete Semester
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inline Add Subject Form */}
      {isAddingSubject && !isEditingBatch && (
        <form
          onSubmit={handleAddSubjectSubmit}
          className="border-border bg-bg/60 flex flex-col gap-4 rounded-xl border p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Add New Subject</h3>
            {addPreview && (
              <span className="text-text text-xs">
                Preview:{" "}
                <strong className="text-heading">
                  {addPreview.grade} ({addPreview.gradePoints.toFixed(2)})
                </strong>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label
                htmlFor="new-subject-name"
                className="text-heading text-xs font-medium"
              >
                Subject Name <span className="text-danger">*</span>
              </label>
              <input
                id="new-subject-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Artificial Intelligence"
                className="w-full"
              />
              {addErrors.name && (
                <p className="err-msg text-xs">{addErrors.name}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="new-subject-credits"
                className="text-heading text-xs font-medium"
              >
                Credit Hours <span className="text-danger">*</span>
              </label>
              <input
                id="new-subject-credits"
                type="number"
                min={0.5}
                max={12}
                step={0.5}
                value={newCredits}
                onChange={(e) => setNewCredits(e.target.value)}
                className="w-full"
              />
              {addErrors.creditHours && (
                <p className="err-msg text-xs">{addErrors.creditHours}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="new-subject-marks"
                className="text-heading text-xs font-medium"
              >
                Marks (0–100) <span className="text-danger">*</span>
              </label>
              <input
                id="new-subject-marks"
                type="number"
                min={0}
                max={100}
                step={1}
                value={newMarks}
                onChange={(e) => setNewMarks(e.target.value)}
                placeholder="0–100"
                className="w-full"
              />
              {addErrors.marks && (
                <p className="err-msg text-xs">{addErrors.marks}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsAddingSubject(false);
                setAddErrors({});
              }}
              className="border-border bg-card text-heading hover:bg-bg cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button type="submit" className="btn text-xs font-semibold">
              <Plus size={14} />
              Save Subject
            </button>
          </div>
        </form>
      )}

      {/* Empty Subjects State */}
      {semester.subjects.length === 0 ? (
        <div className="bg-bg flex flex-col items-center gap-2 rounded-xl p-8 text-center">
          <p className="text-heading text-sm font-semibold">
            No subjects recorded for this semester
          </p>
          <p className="text-text text-xs">
            Add your subjects and marks to calculate this semester's SGPA.
          </p>
          <button
            type="button"
            onClick={() => setIsAddingSubject(true)}
            className="btn mt-2 text-xs font-semibold"
          >
            <Plus size={14} />
            Add Subject
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-border text-text border-b text-xs font-semibold tracking-wider uppercase">
                <th className="py-2 pr-4">Subject Name</th>
                <th className="px-4 py-2">Credit Hours</th>
                <th className="px-4 py-2">Marks</th>
                <th className="px-4 py-2">Grade</th>
                <th className="px-4 py-2">Grade Points</th>
                {!isEditingBatch && (
                  <th className="py-2 pl-4 text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {isEditingBatch
                ? batchRows.map((row) => {
                    const rowErr = batchErrors[row.id] ?? {};
                    const parsedMarks =
                      row.marks.trim() === "" ? NaN : Number(row.marks);
                    const preview = Number.isFinite(parsedMarks)
                      ? getGradeFromMarks(parsedMarks)
                      : { grade: "—", gradePoints: 0 };

                    return (
                      <tr key={row.id} className="align-top">
                        <td className="py-4 pr-4">
                          <input
                            type="text"
                            aria-label="Subject name"
                            value={row.name}
                            onChange={(e) =>
                              updateBatchRow(row.id, "name", e.target.value)
                            }
                            className={`w-full min-w-48 ${
                              rowErr.name ? "border-danger!" : ""
                            }`}
                          />
                          {rowErr.name && (
                            <p className="err-msg mt-1 text-xs">
                              {rowErr.name}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <input
                            type="number"
                            aria-label="Credit hours"
                            min={0.5}
                            max={12}
                            step={0.5}
                            value={row.creditHours}
                            onChange={(e) =>
                              updateBatchRow(
                                row.id,
                                "creditHours",
                                e.target.value,
                              )
                            }
                            className={`w-24 ${
                              rowErr.creditHours ? "border-danger!" : ""
                            }`}
                          />
                          {rowErr.creditHours && (
                            <p className="err-msg mt-1 text-xs">
                              {rowErr.creditHours}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <input
                            type="number"
                            aria-label="Marks"
                            min={0}
                            max={100}
                            step={1}
                            value={row.marks}
                            onChange={(e) =>
                              updateBatchRow(row.id, "marks", e.target.value)
                            }
                            className={`w-24 ${
                              rowErr.marks ? "border-danger!" : ""
                            }`}
                          />
                          {rowErr.marks && (
                            <p className="err-msg mt-1 text-xs">
                              {rowErr.marks}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <span className="tag px-2! py-1! text-xs">
                            {preview.grade}
                          </span>
                        </td>

                        <td className="text-heading px-4 py-4 font-semibold">
                          {Number.isFinite(parsedMarks)
                            ? preview.gradePoints.toFixed(2)
                            : "—"}
                        </td>
                      </tr>
                    );
                  })
                : semester.subjects.map((subject) => (
                    <tr
                      key={subject.id}
                      className="hover:bg-bg-whole/80 transition-colors"
                    >
                      <td className="text-heading py-4 pr-4 font-medium">
                        {subject.name}
                      </td>
                      <td className="text-text px-4 py-4">
                        {subject.creditHours}
                      </td>
                      <td className="text-text px-4 py-4">{subject.marks}</td>
                      <td className="px-4 py-4">
                        <span className="tag px-2! py-1! text-xs">
                          {subject.grade}
                        </span>
                      </td>
                      <td className="text-heading px-4 py-4 font-semibold">
                        {subject.gradePoints.toFixed(2)}
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => onRequestDeleteSubject(subject)}
                          title={`Delete ${subject.name}`}
                          aria-label={`Delete ${subject.name}`}
                          className="border-border bg-card text-danger hover:bg-danger/10 inline-flex cursor-pointer items-center justify-center rounded-lg border p-2 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
