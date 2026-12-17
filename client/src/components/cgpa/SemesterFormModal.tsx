import { X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { Semester } from "../../types/cgpa";
import { validateSemesterInput } from "../../utils/validations/cgpa";

interface SemesterFormModalProps {
  isOpen: boolean;
  editingSemester?: Semester | null;
  existingNumbers: number[];
  suggestedNumber: number;
  onSave: (data: { number: number; name: string }) => void;
  onClose: () => void;
}

export default function SemesterFormModal({
  isOpen,
  editingSemester,
  existingNumbers,
  suggestedNumber,
  onSave,
  onClose,
}: SemesterFormModalProps) {
  const [numberInput, setNumberInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingSemester) {
      setNumberInput(String(editingSemester.number));
      setNameInput(editingSemester.name);
    } else {
      setNumberInput(String(suggestedNumber));
      setNameInput(`Semester ${suggestedNumber}`);
    }
    setErrors({});
  }, [isOpen, editingSemester, suggestedNumber]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedNumber = Number(numberInput);
    const validationErrors = validateSemesterInput(
      {
        number: Number.isFinite(parsedNumber) ? parsedNumber : NaN,
        name: nameInput,
      },
      existingNumbers,
      editingSemester?.number,
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      number: parsedNumber,
      name: nameInput.trim(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="semester-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="card flex w-full max-w-md flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 id="semester-modal-title" className="text-lg">
            {editingSemester ? "Edit Semester" : "Add Semester"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-text hover:text-heading cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="semester-number"
            className="text-heading text-sm font-medium"
          >
            Semester Number <span className="text-danger">*</span>
          </label>
          <input
            id="semester-number"
            type="number"
            min={1}
            max={16}
            step={1}
            value={numberInput}
            onChange={(e) => setNumberInput(e.target.value)}
            className="w-full"
          />
          {errors.number && <p className="err-msg text-xs">{errors.number}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="semester-name"
            className="text-heading text-sm font-medium"
          >
            Semester Name <span className="text-danger">*</span>
          </label>
          <input
            id="semester-name"
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="e.g., Semester 5 — Fall 2025"
            className="w-full"
          />
          {errors.name && <p className="err-msg text-xs">{errors.name}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="border-border bg-card text-heading hover:bg-bg cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button type="submit" className="btn">
            {editingSemester ? "Save Semester" : "Add Semester"}
          </button>
        </div>
      </form>
    </div>
  );
}
