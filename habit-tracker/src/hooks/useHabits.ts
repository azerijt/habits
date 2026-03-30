import { useCallback, useEffect, useMemo, useState } from "react";
import { getTodayISO } from "../lib/date";
import { calculateHabitStreak, calculateTotalStreakPoints } from "../lib/streaks";
import { mockDb } from "../services/mockDb";
import type { Habit, HabitInput, HabitStreakStats, HabitUpdateInput } from "../types/models";

export const useHabits = (profileId: string | null, onDataChanged?: () => Promise<void> | void) => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(false);

  const loadHabits = useCallback(async () => {
    if (!profileId) {
      setHabits([]);
      return;
    }
    setLoading(true);
    const list = await mockDb.listHabits(profileId);
    setHabits(list);
    setLoading(false);
  }, [profileId]);

  useEffect(() => {
    void loadHabits();
  }, [loadHabits]);

  const addHabit = useCallback(
    async (input: HabitInput) => {
      if (!profileId) {
        return;
      }
      await mockDb.createHabit(profileId, input);
      await loadHabits();
      await onDataChanged?.();
    },
    [loadHabits, onDataChanged, profileId],
  );

  const toggleHabitToday = useCallback(
    async (habitId: string) => {
      if (!profileId) {
        return;
      }
      await mockDb.toggleHabitCompletion(profileId, habitId, getTodayISO());
      await loadHabits();
      await onDataChanged?.();
    },
    [loadHabits, onDataChanged, profileId],
  );

  const updateHabit = useCallback(
    async (habitId: string, input: HabitUpdateInput) => {
      if (!profileId) {
        return;
      }
      await mockDb.updateHabit(profileId, habitId, input);
      await loadHabits();
      await onDataChanged?.();
    },
    [loadHabits, onDataChanged, profileId],
  );

  const deleteHabit = useCallback(
    async (habitId: string) => {
      if (!profileId) {
        return;
      }
      await mockDb.deleteHabit(profileId, habitId);
      await loadHabits();
      await onDataChanged?.();
    },
    [loadHabits, onDataChanged, profileId],
  );

  const streakByHabit = useMemo<Map<string, HabitStreakStats>>(() => {
    const today = getTodayISO();
    return new Map(habits.map((habit) => [habit.id, calculateHabitStreak(habit, today)]));
  }, [habits]);

  const totalPoints = useMemo(() => calculateTotalStreakPoints(habits, getTodayISO()), [habits]);

  return {
    habits,
    loading,
    addHabit,
    toggleHabitToday,
    updateHabit,
    deleteHabit,
    streakByHabit,
    totalPoints,
  };
};
