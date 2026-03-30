import { motion } from "framer-motion";
import { Check, Flame, Medal, MoreHorizontal, Pencil } from "lucide-react";
import { useState } from "react";
import { dayNameShort } from "../../lib/date";
import type { Habit, HabitStreakStats, HabitUpdateInput } from "../../types/models";
import { SparkleBurst } from "../ui/SparkleBurst";

interface HabitCardProps {
  habit: Habit;
  streak: HabitStreakStats;
  onToggle: (habitId: string) => Promise<void>;
  onUpdateHabit: (habitId: string, input: HabitUpdateInput) => Promise<void>;
  onDeleteHabit: (habitId: string) => Promise<void>;
}

const cadenceLabel = (habit: Habit): string => {
  if (habit.cadence === "daily") {
    return "Daily";
  }
  if (habit.cadence === "weekly") {
    return `${habit.targetPerWeek}x each week`;
  }
  return habit.daysOfWeek.map(dayNameShort).join(" • ");
};

const habitTone = (habit: Habit) => {
  if (habit.cadence === "daily") {
    return {
      badge: "bg-sage/15 text-sage",
      icon: "text-sage",
      border: "border-sage/30",
      tick: "border-sage bg-sage/15 text-sage hover:bg-sage/20",
    };
  }
  if (habit.cadence === "weekly") {
    return {
      badge: "bg-lavender/18 text-lavender",
      icon: "text-lavender",
      border: "border-lavender/35",
      tick: "border-lavender bg-lavender/16 text-lavender hover:bg-lavender/22",
    };
  }
  return {
    badge: "bg-terracotta/14 text-terracotta",
    icon: "text-terracotta",
    border: "border-terracotta/35",
    tick: "border-terracotta bg-terracotta/14 text-terracotta hover:bg-terracotta/20",
  };
};

type FrequencyPreset = "every_day" | "weekdays" | "weekends" | "custom";
const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 0];
const EMOJI_OPTIONS = ["", "💪", "🏃", "📚", "🧘", "💧", "🧠", "🎨", "🍎", "😴", "🧹", "🗓️"];

const inferFrequency = (habit: Habit): FrequencyPreset => {
  if (habit.cadence === "daily") {
    return "every_day";
  }
  const sorted = [...habit.daysOfWeek].sort((a, b) => a - b);
  if (sorted.join(",") === "1,2,3,4,5") {
    return "weekdays";
  }
  if (sorted.join(",") === "0,6") {
    return "weekends";
  }
  return "custom";
};

export const HabitCard = ({ habit, streak, onToggle, onUpdateHabit, onDeleteHabit }: HabitCardProps) => {
  const [burstKey, setBurstKey] = useState(0);
  const [toggling, setToggling] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTitleEditing, setIsTitleEditing] = useState(false);
  const [isDetailsEditing, setIsDetailsEditing] = useState(false);
  const [editName, setEditName] = useState(habit.name);
  const [editEmoji, setEditEmoji] = useState(habit.emoji ?? "");
  const [frequency, setFrequency] = useState<FrequencyPreset>(inferFrequency(habit));
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(habit.daysOfWeek);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const tone = habitTone(habit);

  const toggleDay = (dayIndex: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(dayIndex) ? prev.filter((item) => item !== dayIndex) : [...prev, dayIndex].sort((a, b) => a - b),
    );
  };

  const handleToggle = async () => {
    if (toggling || !streak.isScheduledToday) {
      return;
    }
    const wasCompleted = streak.completedToday;
    if (!wasCompleted) {
      setBurstKey((prev) => prev + 1);
    }
    setToggling(true);
    await onToggle(habit.id);
    setToggling(false);
  };

  const handleSave = async () => {
    if (frequency === "custom" && daysOfWeek.length === 0) {
      return;
    }

    const cadence = frequency === "every_day" ? "daily" : "specific_days";
    const selectedDays =
      frequency === "weekdays"
        ? [1, 2, 3, 4, 5]
        : frequency === "weekends"
          ? [0, 6]
          : frequency === "custom"
            ? daysOfWeek
            : [];

    setSaving(true);
    await onUpdateHabit(habit.id, {
      emoji: editEmoji || undefined,
      cadence,
      daysOfWeek: cadence === "specific_days" ? selectedDays : [],
    });
    setSaving(false);
    setIsDetailsEditing(false);
  };

  const handleSaveTitle = async () => {
    if (!editName.trim() || editName.trim() === habit.name) {
      setIsTitleEditing(false);
      return;
    }
    setSaving(true);
    await onUpdateHabit(habit.id, { name: editName.trim() });
    setSaving(false);
    setIsTitleEditing(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDeleteHabit(habit.id);
    setDeleting(false);
  };

  const handleMenuToggle = () => {
    if (isMenuOpen) {
      setIsMenuOpen(false);
      return;
    }
    setIsMenuOpen(true);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className={`relative overflow-hidden rounded-3xl border bg-card p-5 shadow-card ${tone.border}`}
    >
      {burstKey > 0 && <SparkleBurst burstKey={burstKey} />}
      <div className="absolute right-4 top-4 z-20">
        <button
          type="button"
          onClick={handleMenuToggle}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-cream text-ink/70 transition hover:border-lavender/70"
          aria-label="Open habit actions"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
        {isMenuOpen && (
          <div className="absolute right-0 mt-1 w-44 rounded-xl border border-line bg-card p-1.5 shadow-card">
            <button
              type="button"
              onClick={() => {
                setEditEmoji(habit.emoji ?? "");
                setFrequency(inferFrequency(habit));
                setDaysOfWeek(habit.daysOfWeek);
                setIsDetailsEditing(true);
                setIsMenuOpen(false);
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-ink/85 transition hover:bg-cream"
            >
              Edit details
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                void handleDelete();
              }}
              disabled={deleting}
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-terracotta transition hover:bg-cream disabled:opacity-60"
            >
              {deleting ? "Deleting..." : "Delete habit"}
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={`inline-flex rounded-full px-2.5 py-1 text-xs uppercase tracking-[0.15em] ${tone.badge}`}>
            {cadenceLabel(habit)}
          </p>
          {isTitleEditing ? (
            <input
              autoFocus
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
              onBlur={() => void handleSaveTitle()}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  void handleSaveTitle();
                }
                if (event.key === "Escape") {
                  setEditName(habit.name);
                  setIsTitleEditing(false);
                }
              }}
              className="mt-2 h-10 w-full max-w-md rounded-xl border border-line bg-cream px-3 text-lg font-semibold text-ink outline-none ring-lavender/40 focus:ring-2"
            />
          ) : (
            <h3
              className="mt-2 flex cursor-text items-center gap-2 text-xl font-semibold text-ink"
              onClick={() => {
                setEditName(habit.name);
                setIsTitleEditing(true);
              }}
            >
              {habit.emoji && <span className="text-2xl leading-none">{habit.emoji}</span>}
              <span>{habit.name}</span>
              {isMenuOpen && (
                <span className="inline-flex items-center rounded-full bg-cream px-1.5 py-0.5 text-[11px] text-ink/45 ring-1 ring-line">
                  <Pencil className="h-3 w-3" />
                </span>
              )}
            </h3>
          )}
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-ink/85 ring-1 ring-line">
              <Flame className={`h-4 w-4 ${tone.icon}`} />
              Current {streak.current}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-ink/85 ring-1 ring-line">
              <Medal className={`h-4 w-4 ${tone.icon}`} />
              Longest {streak.longest}
            </span>
            {habit.cadence === "weekly" && (
              <span className="rounded-full bg-cream px-3 py-1 text-ink/85 ring-1 ring-line">
                This week {streak.weeklyCompletionsThisWeek}/{streak.weeklyTarget}
              </span>
            )}
          </div>
        </div>

        <motion.button
          type="button"
          onClick={() => void handleToggle()}
          disabled={toggling || !streak.isScheduledToday}
          className={`relative mr-10 inline-flex h-20 w-20 items-center justify-center rounded-full border-2 transition sm:mr-12 sm:h-24 sm:w-24 ${
            streak.completedToday
              ? "border-sage bg-sage text-card shadow-[0_0_0_8px_hsl(var(--color-sage)/0.18)]"
              : streak.isScheduledToday
                ? tone.tick
                : "border-line bg-cream/60 text-ink/35"
          }`}
        >
          <Check className="h-10 w-10" strokeWidth={2.2} />
        </motion.button>
      </div>

      {!streak.isScheduledToday && (
        <p className="mt-3 text-sm text-ink/55">Not scheduled for today. Come back on its active day.</p>
      )}

      {isDetailsEditing && (
        <div className="mt-4 rounded-2xl border border-line bg-cream/65 p-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink/70 inline-flex items-center">
              Edit schedule & icon
            </div>
            <select
              value={editEmoji}
              onChange={(event) => setEditEmoji(event.target.value)}
              className="h-10 min-w-[90px] rounded-xl border border-line bg-card px-2 text-sm text-ink outline-none"
            >
              <option value="">None</option>
              {EMOJI_OPTIONS.filter(Boolean).map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { id: "every_day", label: "Every day" },
              { id: "weekdays", label: "Weekdays" },
              { id: "weekends", label: "Weekends" },
              { id: "custom", label: "Custom days" },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setFrequency(option.id as FrequencyPreset)}
                className={`rounded-full px-3 py-1 text-xs transition ${
                  frequency === option.id
                    ? "bg-sage text-card"
                    : "border border-line bg-card text-ink/75 hover:border-lavender/70"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {frequency === "custom" && (
            <div className="mt-3 flex flex-wrap gap-2">
              {DAY_OPTIONS.map((dayIndex) => {
                const enabled = daysOfWeek.includes(dayIndex);
                return (
                  <button
                    key={dayIndex}
                    type="button"
                    onClick={() => toggleDay(dayIndex)}
                    className={`rounded-full px-3 py-1 text-xs transition ${
                      enabled
                        ? "bg-lavender text-card"
                        : "border border-line bg-card text-ink/75 hover:border-lavender/70"
                    }`}
                  >
                    {dayNameShort(dayIndex)}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsDetailsEditing(false)}
              className="h-9 rounded-xl border border-line bg-card px-3 text-sm text-ink/75 transition hover:bg-cream"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || !editName.trim()}
              className="h-9 rounded-xl bg-terracotta px-3 text-sm font-semibold text-card transition hover:brightness-105 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      )}
    </motion.article>
  );
};
