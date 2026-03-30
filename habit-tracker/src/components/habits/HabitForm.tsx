import { type FormEvent, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { dayNameShort } from "../../lib/date";
import type { HabitInput } from "../../types/models";

interface HabitFormProps {
  onCreateHabit: (input: HabitInput) => Promise<void>;
  isOpen: boolean;
  onClose: () => void;
}

const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 0];
const EMOJI_OPTIONS = ["", "💪", "🏃", "📚", "🧘", "💧", "🧠", "🎨", "🍎", "😴", "🧹", "🗓️"];
type FrequencyPreset = "every_day" | "weekdays" | "weekends" | "custom";

export const HabitForm = ({ onCreateHabit, isOpen, onClose }: HabitFormProps) => {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [frequency, setFrequency] = useState<FrequencyPreset>("every_day");
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 3, 5]);
  const [submitting, setSubmitting] = useState(false);

  const toggleDay = (dayIndex: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(dayIndex) ? prev.filter((item) => item !== dayIndex) : [...prev, dayIndex].sort((a, b) => a - b),
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      return;
    }

    if (frequency === "custom" && daysOfWeek.length === 0) {
      return;
    }

    const cadence =
      frequency === "every_day"
        ? "daily"
        : "specific_days";

    const selectedDays =
      frequency === "weekdays"
        ? [1, 2, 3, 4, 5]
        : frequency === "weekends"
          ? [0, 6]
          : frequency === "custom"
            ? daysOfWeek
            : [];

    const payload: HabitInput = {
      name: name.trim(),
      emoji: emoji || undefined,
      cadence,
      daysOfWeek: cadence === "specific_days" ? selectedDays : [],
    };

    setSubmitting(true);
    await onCreateHabit(payload);
    setName("");
    setEmoji("");
    setFrequency("every_day");
    setDaysOfWeek([1, 3, 5]);
    setSubmitting(false);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <form
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-xl rounded-3xl border border-line bg-card p-5 shadow-card sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-ink">Create a Habit ✨</h2>
            <p className="mt-1 text-sm text-ink/65">Build a small streak-friendly habit in seconds.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink/65 transition hover:bg-cream"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <label className="text-sm text-ink/75">Habit name</label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Meditate"
            className="mt-1 h-12 w-full rounded-2xl border border-line bg-cream/60 px-4 text-ink outline-none transition hover:border-terracotta/50 hover:bg-cream focus:border-lavender focus:ring-2 focus:ring-lavender/40"
          />
        </div>

        <div className="mt-4 max-w-xs">
          <label className="text-sm text-ink/75">Pick an icon</label>
          <select
            value={emoji}
            onChange={(event) => setEmoji(event.target.value)}
            className="mt-1 h-10 w-full rounded-2xl border border-line bg-cream/70 px-3 text-ink outline-none ring-lavender/45 transition focus:ring-2"
          >
            <option value="">None</option>
            {EMOJI_OPTIONS.filter(Boolean).map((icon) => (
              <option key={icon} value={icon}>
                {icon}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4">
          <p className="text-sm text-ink/75">How often</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              { id: "every_day", label: "Every day" },
              { id: "weekdays", label: "Weekdays" },
              { id: "weekends", label: "Weekends" },
              { id: "custom", label: "Custom" },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setFrequency(option.id as FrequencyPreset)}
                className={`rounded-full px-3 py-1.5 text-sm transition ${
                  frequency === option.id
                    ? "bg-sage text-card"
                    : "border border-line bg-cream/70 text-ink hover:border-lavender/70"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {frequency === "custom" && (
          <div className="mt-3">
            <p className="text-sm text-ink/75">Choose days</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAY_OPTIONS.map((dayIndex) => {
                const enabled = daysOfWeek.includes(dayIndex);
                return (
                  <button
                    key={dayIndex}
                    type="button"
                    onClick={() => toggleDay(dayIndex)}
                    className={`rounded-full px-3 py-1.5 text-sm transition ${
                      enabled
                        ? "bg-lavender text-card"
                        : "border border-line bg-cream/70 text-ink hover:border-lavender/70"
                    }`}
                  >
                    {dayNameShort(dayIndex)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-terracotta px-5 font-semibold text-card transition hover:brightness-105 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>{submitting ? "Adding..." : "Add Habit"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
