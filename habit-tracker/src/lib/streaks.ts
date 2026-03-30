import type { Habit, HabitStreakStats, WeekStreakDay, WeekStreakProgress } from "../types/models";
import {
  differenceInDays,
  fromISOToLocalDate,
  getStartOfWeekISO,
  getWeekKey,
  getTodayISO,
  listDatesInRange,
  shiftISODateByDays,
} from "./date";

const uniqueSortedDates = (dates: string[]): string[] => {
  return [...new Set(dates)].sort((a, b) => a.localeCompare(b));
};

const computeExpectedRunStats = (expectedDates: string[], completedSet: Set<string>) => {
  let longest = 0;
  let currentRun = 0;

  for (const date of expectedDates) {
    if (completedSet.has(date)) {
      currentRun += 1;
      longest = Math.max(longest, currentRun);
    } else {
      currentRun = 0;
    }
  }

  let current = 0;
  for (let index = expectedDates.length - 1; index >= 0; index -= 1) {
    const date = expectedDates[index];
    if (completedSet.has(date)) {
      current += 1;
      continue;
    }
    break;
  }

  return { current, longest };
};

const dailyStreak = (completionDates: string[], todayISO: string) => {
  const dates = uniqueSortedDates(completionDates);
  if (dates.length === 0) {
    return { current: 0, longest: 0 };
  }
  const expected = listDatesInRange(dates[0], todayISO);
  return computeExpectedRunStats(expected, new Set(dates));
};

const specificDaysStreak = (habit: Habit, todayISO: string) => {
  const dates = uniqueSortedDates(habit.completionDates);
  if (dates.length === 0) {
    return { current: 0, longest: 0 };
  }

  const daySet = new Set(habit.daysOfWeek);
  const expectedDates = listDatesInRange(dates[0], todayISO).filter((isoDate) =>
    daySet.has(fromISOToLocalDate(isoDate).getDay()),
  );

  return computeExpectedRunStats(expectedDates, new Set(dates));
};

const weeklyStreak = (habit: Habit, todayISO: string) => {
  const dates = uniqueSortedDates(habit.completionDates);
  const target = Math.max(1, habit.targetPerWeek || 1);
  if (dates.length === 0) {
    return { current: 0, longest: 0, weeklyCompletionsThisWeek: 0 };
  }

  const countByWeek = new Map<string, number>();
  for (const isoDate of dates) {
    const weekKey = getWeekKey(isoDate);
    countByWeek.set(weekKey, (countByWeek.get(weekKey) ?? 0) + 1);
  }

  const startWeek = getStartOfWeekISO(dates[0]);
  const currentWeek = getStartOfWeekISO(todayISO);
  const totalWeeks = Math.floor(differenceInDays(startWeek, currentWeek) / 7);
  const weekKeys = Array.from({ length: totalWeeks + 1 }, (_, index) => shiftISODateByDays(startWeek, index * 7));

  let longest = 0;
  let rolling = 0;
  for (const key of weekKeys) {
    if ((countByWeek.get(key) ?? 0) >= target) {
      rolling += 1;
      longest = Math.max(longest, rolling);
    } else {
      rolling = 0;
    }
  }

  let current = 0;
  for (let index = weekKeys.length - 1; index >= 0; index -= 1) {
    const key = weekKeys[index];
    if ((countByWeek.get(key) ?? 0) >= target) {
      current += 1;
      continue;
    }
    break;
  }

  return {
    current,
    longest,
    weeklyCompletionsThisWeek: countByWeek.get(getWeekKey(todayISO)) ?? 0,
  };
};

export const isHabitScheduledForDate = (habit: Habit, isoDate: string): boolean => {
  if (habit.cadence === "daily") {
    return true;
  }
  if (habit.cadence === "specific_days") {
    const day = fromISOToLocalDate(isoDate).getDay();
    return habit.daysOfWeek.includes(day);
  }
  return true;
};

export const calculateHabitStreak = (habit: Habit, todayISO = getTodayISO()): HabitStreakStats => {
  const completedSet = new Set(habit.completionDates);
  const isScheduledToday = isHabitScheduledForDate(habit, todayISO);
  const completedToday = completedSet.has(todayISO);

  const { current, longest, weeklyCompletionsThisWeek } =
    habit.cadence === "weekly"
      ? weeklyStreak(habit, todayISO)
      : habit.cadence === "specific_days"
        ? specificDaysStreak(habit, todayISO)
        : dailyStreak(habit.completionDates, todayISO);

  return {
    current,
    longest,
    completedToday,
    isScheduledToday,
    weeklyTarget: Math.max(1, habit.targetPerWeek || 1),
    weeklyCompletionsThisWeek: weeklyCompletionsThisWeek ?? 0,
    points: current * 8 + longest * 3 + (completedToday ? 2 : 0),
  };
};

export const calculateTotalStreakPoints = (habits: Habit[], todayISO = getTodayISO()): number => {
  return habits.reduce((total, habit) => total + calculateHabitStreak(habit, todayISO).points, 0);
};

const DAY_LABELS_MON_FIRST = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const calculateWeekStreakProgress = (habits: Habit[], todayISO = getTodayISO()): WeekStreakProgress => {
  const weekStart = getStartOfWeekISO(todayISO);
  const weekDates = Array.from({ length: 7 }, (_, index) => shiftISODateByDays(weekStart, index));
  const daySummaries: WeekStreakDay[] = [];

  for (let index = 0; index < weekDates.length; index += 1) {
    const isoDate = weekDates[index];
    const inFuture = isoDate > todayISO;

    let requiredCount = 0;
    let completedCount = 0;

    for (const habit of habits) {
      if (habit.cadence === "weekly") {
        continue;
      }
      const due = isHabitScheduledForDate(habit, isoDate);
      if (!due) {
        continue;
      }
      requiredCount += 1;
      if (habit.completionDates.includes(isoDate)) {
        completedCount += 1;
      }
    }

    const status = inFuture
      ? "future"
      : requiredCount === 0 || completedCount === requiredCount
        ? "complete"
        : isoDate === todayISO
          ? "pending"
          : "missed";

    daySummaries.push({
      isoDate,
      label: DAY_LABELS_MON_FIRST[index],
      status,
      requiredCount,
      completedCount,
    });
  }

  let habitsCompleted = 0;
  let weeklyGoalsCompleted = 0;
  let weeklyGoalsTotal = 0;

  for (const habit of habits) {
    if (habit.cadence === "weekly") {
      const doneThisWeek = habit.completionDates.filter((date) => getWeekKey(date) === weekStart).length;
      const target = Math.max(1, habit.targetPerWeek || 1);
      weeklyGoalsTotal += target;
      weeklyGoalsCompleted += Math.min(doneThisWeek, target);
      if (doneThisWeek >= target) {
        habitsCompleted += 1;
      }
      continue;
    }

    const requiredDates = weekDates.filter((date) => isHabitScheduledForDate(habit, date));
    const allRequiredDone = requiredDates.every((date) => habit.completionDates.includes(date));
    if (allRequiredDone) {
      habitsCompleted += 1;
    }
  }

  const perfectWeek = habits.length > 0 && habitsCompleted === habits.length;

  return {
    days: daySummaries,
    perfectWeek,
    habitsCompleted,
    habitsTotal: habits.length,
    weeklyGoalsCompleted,
    weeklyGoalsTotal,
  };
};
