import { motion } from "framer-motion";
import { Flame, Lock, X } from "lucide-react";
import { calculateWeekStreakProgress } from "../../lib/streaks";
import type { Habit, WeekStreakDay } from "../../types/models";

interface WeeklyStreakPathProps {
  habits: Habit[];
}

const dayNodeClass = (day: WeekStreakDay): string => {
  if (day.status === "complete") {
    return "border-sage bg-sage text-card shadow-[0_0_0_6px_hsl(var(--color-sage)/0.2)]";
  }
  if (day.status === "missed") {
    return "border-terracotta/60 bg-card text-terracotta";
  }
  if (day.status === "pending") {
    return "border-lavender bg-lavender/20 text-lavender";
  }
  return "border-line bg-cream text-ink/40";
};

export const WeeklyStreakPath = ({ habits }: WeeklyStreakPathProps) => {
  const progress = calculateWeekStreakProgress(habits);

  if (habits.length === 0) {
    return null;
  }

  return (
    <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-lavender">Weekly Quest</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">Streak</h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-sm text-ink/85 ring-1 ring-line">
          <Flame className="h-4 w-4 text-terracotta" />
          <span>{progress.habitsCompleted}/{progress.habitsTotal} habits done</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-2 sm:gap-3">
        {progress.days.map((day, index) => (
          <motion.div
            key={day.isoDate}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            className="relative flex flex-col items-center"
          >
            {index > 0 && (
              <span
                className={`absolute -left-[52%] top-5 h-1 w-[calc(100%-6px)] rounded ${
                  progress.days[index - 1].status === "complete" && day.status !== "future"
                    ? "bg-sage/70"
                    : "bg-line"
                }`}
              />
            )}

            <motion.div
              animate={day.status === "pending" ? { scale: [1, 1.05, 1] } : { scale: 1 }}
              transition={{ repeat: day.status === "pending" ? Number.POSITIVE_INFINITY : 0, duration: 1.6 }}
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${dayNodeClass(day)}`}
            >
              {day.status === "complete" && <Flame className="h-5 w-5" />}
              {day.status === "missed" && <X className="h-5 w-5" />}
              {day.status === "pending" && <Flame className="h-5 w-5" />}
              {day.status === "future" && <Lock className="h-4 w-4" />}
            </motion.div>
            <span className="mt-2 text-xs font-medium text-ink/75">{day.label}</span>
          </motion.div>
        ))}
      </div>

      <p className="mt-4 text-sm text-ink/75">
        {progress.perfectWeek
          ? "Perfect week complete: every habit met its cadence requirements."
          : "Perfect week unlocks only when every habit hits its required cadence for this week."}
      </p>
      {progress.weeklyGoalsTotal > 0 && (
        <p className="mt-1 text-xs text-ink/60">
          Weekly-cadence goals: {progress.weeklyGoalsCompleted}/{progress.weeklyGoalsTotal}
        </p>
      )}
    </section>
  );
};
