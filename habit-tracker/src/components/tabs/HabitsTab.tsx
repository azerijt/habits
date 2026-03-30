import { useState } from "react";
import { Plus } from "lucide-react";
import type { Habit, HabitInput, HabitStreakStats, HabitUpdateInput } from "../../types/models";
import { HabitCard } from "../habits/HabitCard";
import { HabitForm } from "../habits/HabitForm";
import { WeeklyStreakPath } from "../habits/WeeklyStreakPath";

interface HabitsTabProps {
  habits: Habit[];
  streakByHabit: Map<string, HabitStreakStats>;
  loading: boolean;
  onCreateHabit: (input: HabitInput) => Promise<void>;
  onToggleHabit: (habitId: string) => Promise<void>;
  onUpdateHabit: (habitId: string, input: HabitUpdateInput) => Promise<void>;
  onDeleteHabit: (habitId: string) => Promise<void>;
}

export const HabitsTab = ({
  habits,
  streakByHabit,
  loading,
  onCreateHabit,
  onToggleHabit,
  onUpdateHabit,
  onDeleteHabit,
}: HabitsTabProps) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <section className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-2xl bg-terracotta px-4 font-semibold text-card shadow-soft transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          <span>Add Habit</span>
        </button>
      </div>

      <HabitForm isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onCreateHabit={onCreateHabit} />
      {!loading && <WeeklyStreakPath habits={habits} />}

      {loading && (
        <p className="rounded-3xl border border-line bg-card p-5 text-ink/70 shadow-soft">Loading habits...</p>
      )}

      {!loading && habits.length === 0 && (
        <div className="rounded-3xl border border-dashed border-line bg-card/75 p-8 text-center shadow-soft">
          <p className="text-lg font-semibold text-ink">No habits yet</p>
          <p className="mt-1 text-ink/65">Create your first habit above and start stacking streaks.</p>
        </div>
      )}

      {!loading && habits.length > 0 && (
        <div className="space-y-4">
          {habits.map((habit) => {
            const streak = streakByHabit.get(habit.id);
            if (!streak) {
              return null;
            }
            return (
              <HabitCard
                key={habit.id}
                habit={habit}
                streak={streak}
                onToggle={onToggleHabit}
                onUpdateHabit={onUpdateHabit}
                onDeleteHabit={onDeleteHabit}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
