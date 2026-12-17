import { useMemo, useState } from "react";
import CgpaOverviewCards from "../../components/cgpa/CgpaOverviewCards";
import ConfirmDialog from "../../components/cgpa/ConfirmDialog";
import SemesterFormModal from "../../components/cgpa/SemesterFormModal";
import SemesterGrid from "../../components/cgpa/SemesterGrid";
import SemesterSubjectTable from "../../components/cgpa/SemesterSubjectTable";
import SgpaProgressionChart from "../../components/cgpa/SgpaProgressionChart";
import DashboardsLayout from "../../components/layouts/DashboardLayout";
import { initialSemesters } from "../../dummyData/cgpa";
import type { Semester, Subject } from "../../types/cgpa";
import { calculateCumulativeStats } from "../../utils/cgpaCalculations";

type PendingDelete =
  | { kind: "semester"; semester: Semester }
  | { kind: "subject"; semesterId: string; subject: Subject }
  | null;

export default function CgpaTracking() {
  // TODO (Backend Integration): Replace initialSemesters with GET /api/cgpa/semesters
  // and wire add/edit/delete semester & subject handlers to POST/PATCH/DELETE endpoints.
  // Expects: Semester[] where each semester contains { id, number, name, subjects: Subject[] }.
  // Note: SGPA and CGPA are derived on the client from subject records, never stored.
  const [semesters, setSemesters] = useState<Semester[]>(initialSemesters);
  const [selectedSemesterId, setSelectedSemesterId] = useState<string | null>(
    () => initialSemesters[0]?.id ?? null,
  );

  const [isSemesterModalOpen, setIsSemesterModalOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);

  const cumulativeStats = useMemo(
    () => calculateCumulativeStats(semesters),
    [semesters],
  );

  const selectedSemester = useMemo(
    () => semesters.find((s) => s.id === selectedSemesterId) ?? null,
    [semesters, selectedSemesterId],
  );

  const existingNumbers = useMemo(
    () => semesters.map((s) => s.number),
    [semesters],
  );

  const suggestedNextNumber = useMemo(() => {
    if (semesters.length === 0) return 1;
    return Math.max(...semesters.map((s) => s.number)) + 1;
  }, [semesters]);

  const openAddSemester = () => {
    setEditingSemester(null);
    setIsSemesterModalOpen(true);
  };

  const openEditSemester = (semester: Semester) => {
    setEditingSemester(semester);
    setIsSemesterModalOpen(true);
  };

  const handleSaveSemester = (data: { number: number; name: string }) => {
    if (editingSemester) {
      setSemesters((prev) =>
        prev.map((sem) =>
          sem.id === editingSemester.id
            ? { ...sem, number: data.number, name: data.name }
            : sem,
        ),
      );
    } else {
      const created: Semester = {
        id: `sem-${Date.now()}`,
        number: data.number,
        name: data.name,
        subjects: [],
      };
      setSemesters((prev) => [...prev, created]);
      setSelectedSemesterId(created.id);
    }
    setIsSemesterModalOpen(false);
    setEditingSemester(null);
  };

  const handleAddSubject = (semesterId: string, subject: Subject) => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === semesterId
          ? { ...sem, subjects: [...sem.subjects, subject] }
          : sem,
      ),
    );
  };

  const handleSaveSubjectsBatch = (
    semesterId: string,
    updatedSubjects: Subject[],
  ) => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === semesterId ? { ...sem, subjects: updatedSubjects } : sem,
      ),
    );
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;

    if (pendingDelete.kind === "semester") {
      const remaining = semesters.filter(
        (s) => s.id !== pendingDelete.semester.id,
      );
      setSemesters(remaining);
      if (selectedSemesterId === pendingDelete.semester.id) {
        setSelectedSemesterId(remaining[0]?.id ?? null);
      }
    } else {
      setSemesters((prev) =>
        prev.map((sem) =>
          sem.id === pendingDelete.semesterId
            ? {
                ...sem,
                subjects: sem.subjects.filter(
                  (sub) => sub.id !== pendingDelete.subject.id,
                ),
              }
            : sem,
        ),
      );
    }

    setPendingDelete(null);
  };

  return (
    <DashboardsLayout role="STUDENT">
      <div className="flex flex-col gap-4">
        {/* 1. Page Heading & Description */}
        <header>
          <h1 className="text-2xl">CGPA Tracker</h1>
          <p className="text-text mt-1 text-sm">
            Track and manage your semester grades, credit hours, and cumulative
            GPA independently.
          </p>
        </header>

        {/* 2. Overview Summary Cards + SGPA Progression Graph */}
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-4">
          <div className="flex lg:col-span-1">
            <CgpaOverviewCards stats={cumulativeStats} />
          </div>
          <div className="flex lg:col-span-3">
            <SgpaProgressionChart semesters={semesters} />
          </div>
        </div>

        {/* 4. Semester Overview Cards Grid */}
        <SemesterGrid
          semesters={semesters}
          selectedSemesterId={selectedSemesterId}
          onSelectSemester={setSelectedSemesterId}
          onAddFirstSemester={openAddSemester}
        />

        {/* 5. Selected Semester Subject Details Table */}
        {selectedSemester && (
          <SemesterSubjectTable
            semester={selectedSemester}
            onEditSemesterMeta={() => openEditSemester(selectedSemester)}
            onDeleteSemester={() =>
              setPendingDelete({
                kind: "semester",
                semester: selectedSemester,
              })
            }
            onAddSubject={(subject) =>
              handleAddSubject(selectedSemester.id, subject)
            }
            onSaveSubjectsBatch={(subjects) =>
              handleSaveSubjectsBatch(selectedSemester.id, subjects)
            }
            onRequestDeleteSubject={(subject) =>
              setPendingDelete({
                kind: "subject",
                semesterId: selectedSemester.id,
                subject,
              })
            }
          />
        )}
      </div>

      {/* Add / Edit Semester Modal */}
      <SemesterFormModal
        isOpen={isSemesterModalOpen}
        editingSemester={editingSemester}
        existingNumbers={existingNumbers}
        suggestedNumber={suggestedNextNumber}
        onSave={handleSaveSemester}
        onClose={() => {
          setIsSemesterModalOpen(false);
          setEditingSemester(null);
        }}
      />

      {/* Destructive Action Confirmation Dialog */}
      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title={
          pendingDelete?.kind === "semester"
            ? "Delete Semester"
            : "Delete Subject"
        }
        message={
          pendingDelete?.kind === "semester"
            ? `Are you sure you want to delete "${pendingDelete.semester.name}" and all of its recorded subjects? This cannot be undone.`
            : pendingDelete?.kind === "subject"
              ? `Are you sure you want to remove "${pendingDelete.subject.name}" from this semester?`
              : ""
        }
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </DashboardsLayout>
  );
}
