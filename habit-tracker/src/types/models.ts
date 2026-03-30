export type CadenceType = "daily" | "specific_days" | "weekly";

export interface Profile {
  id: string;
  name: string;
  totalStreakPoints: number;
  createdAt: string;
}

export interface Habit {
  id: string;
  profileId: string;
  name: string;
  emoji?: string;
  cadence: CadenceType;
  daysOfWeek: number[];
  targetPerWeek: number;
  completionDates: string[];
  createdAt: string;
}

export interface HabitInput {
  name: string;
  emoji?: string;
  cadence: CadenceType;
  daysOfWeek?: number[];
  targetPerWeek?: number;
}

export interface HabitUpdateInput {
  name?: string;
  emoji?: string;
  cadence?: CadenceType;
  daysOfWeek?: number[];
  targetPerWeek?: number;
}

export interface HabitStreakStats {
  current: number;
  longest: number;
  points: number;
  completedToday: boolean;
  isScheduledToday: boolean;
  weeklyTarget: number;
  weeklyCompletionsThisWeek: number;
}

export type WeekDayStatus = "complete" | "missed" | "pending" | "future";

export interface WeekStreakDay {
  isoDate: string;
  label: string;
  status: WeekDayStatus;
  requiredCount: number;
  completedCount: number;
}

export interface WeekStreakProgress {
  days: WeekStreakDay[];
  perfectWeek: boolean;
  habitsCompleted: number;
  habitsTotal: number;
  weeklyGoalsCompleted: number;
  weeklyGoalsTotal: number;
}
