import { getTodayISO, shiftISODateByDays } from "../lib/date";
import { calculateTotalStreakPoints } from "../lib/streaks";
import type { Habit, HabitInput, HabitUpdateInput, Profile } from "../types/models";

interface MockState {
  profiles: Profile[];
  habits: Habit[];
}

const DB_KEY = "habit_quest_mock_db_v1";
const SESSION_KEY = "habit_quest_active_profile_id";

const id = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id_${Math.random().toString(36).slice(2, 10)}`;
};

const seedState = (): MockState => {
  const today = getTodayISO();
  const day = (n: number) => shiftISODateByDays(today, -n);

  const profiles: Profile[] = [
    { id: "p_alex", name: "Alex", totalStreakPoints: 0, createdAt: day(18) },
    { id: "p_rin", name: "Rin", totalStreakPoints: 0, createdAt: day(14) },
    { id: "p_sol", name: "Sol", totalStreakPoints: 0, createdAt: day(12) },
  ];

  const habits: Habit[] = [
    {
      id: "h_alex_1",
      profileId: "p_alex",
      name: "Deep Work Sprint",
      emoji: "🧠",
      cadence: "daily",
      daysOfWeek: [],
      targetPerWeek: 1,
      completionDates: [day(6), day(5), day(4), day(3), day(2), day(1), day(0)],
      createdAt: day(18),
    },
    {
      id: "h_alex_2",
      profileId: "p_alex",
      name: "Strength Training",
      emoji: "💪",
      cadence: "specific_days",
      daysOfWeek: [1, 3, 5],
      targetPerWeek: 1,
      completionDates: [day(11), day(9), day(7), day(4), day(2)],
      createdAt: day(17),
    },
    {
      id: "h_rin_1",
      profileId: "p_rin",
      name: "Weekly Planning",
      emoji: "🗓️",
      cadence: "weekly",
      daysOfWeek: [],
      targetPerWeek: 1,
      completionDates: [day(16), day(9), day(2)],
      createdAt: day(14),
    },
    {
      id: "h_sol_1",
      profileId: "p_sol",
      name: "Hydration Goal",
      emoji: "💧",
      cadence: "daily",
      daysOfWeek: [],
      targetPerWeek: 1,
      completionDates: [day(5), day(4), day(2), day(1)],
      createdAt: day(12),
    },
  ];

  const hydratedProfiles = profiles.map((profile) => {
    const score = calculateTotalStreakPoints(habits.filter((habit) => habit.profileId === profile.id), today);
    return { ...profile, totalStreakPoints: score };
  });

  return { profiles: hydratedProfiles, habits };
};

const readState = (): MockState => {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const seeded = seedState();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    const parsed = JSON.parse(raw) as MockState;
    if (!Array.isArray(parsed.profiles) || !Array.isArray(parsed.habits)) {
      const seeded = seedState();
      localStorage.setItem(DB_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = seedState();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
};

const writeState = (state: MockState): void => {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
};

const withLatency = async <T,>(value: T): Promise<T> => {
  await new Promise((resolve) => setTimeout(resolve, 120));
  return value;
};

const recalcProfilePoints = (state: MockState, profileId: string): MockState => {
  const today = getTodayISO();
  const points = calculateTotalStreakPoints(
    state.habits.filter((habit) => habit.profileId === profileId),
    today,
  );

  return {
    ...state,
    profiles: state.profiles.map((profile) =>
      profile.id === profileId ? { ...profile, totalStreakPoints: points } : profile,
    ),
  };
};

export const mockDb = {
  async listProfiles(): Promise<Profile[]> {
    const state = readState();
    const profiles = [...state.profiles].sort((a, b) => b.totalStreakPoints - a.totalStreakPoints);
    return withLatency(profiles);
  },

  async createProfile(name: string): Promise<Profile> {
    const cleanName = name.trim();
    const profile: Profile = {
      id: id(),
      name: cleanName,
      totalStreakPoints: 0,
      createdAt: getTodayISO(),
    };

    const state = readState();
    const updated: MockState = {
      ...state,
      profiles: [profile, ...state.profiles],
    };
    writeState(updated);
    localStorage.setItem(SESSION_KEY, profile.id);
    return withLatency(profile);
  },

  async listHabits(profileId: string): Promise<Habit[]> {
    const state = readState();
    return withLatency(state.habits.filter((habit) => habit.profileId === profileId));
  },

  async listAllHabits(): Promise<Habit[]> {
    const state = readState();
    return withLatency([...state.habits]);
  },

  async createHabit(profileId: string, input: HabitInput): Promise<Habit> {
    const habit: Habit = {
      id: id(),
      profileId,
      name: input.name.trim(),
      emoji: input.emoji?.trim() || undefined,
      cadence: input.cadence,
      daysOfWeek: input.cadence === "specific_days" ? input.daysOfWeek ?? [] : [],
      targetPerWeek: input.cadence === "weekly" ? Math.max(1, input.targetPerWeek ?? 1) : 1,
      completionDates: [],
      createdAt: getTodayISO(),
    };

    const state = readState();
    let updated: MockState = { ...state, habits: [habit, ...state.habits] };
    updated = recalcProfilePoints(updated, profileId);
    writeState(updated);
    return withLatency(habit);
  },

  async updateHabit(profileId: string, habitId: string, input: HabitUpdateInput): Promise<Habit | null> {
    const state = readState();
    const current = state.habits.find((habit) => habit.id === habitId && habit.profileId === profileId);
    if (!current) {
      return withLatency(null);
    }

    const updatedHabit: Habit = {
      ...current,
      name: input.name?.trim() || current.name,
      emoji: input.emoji !== undefined ? input.emoji.trim() || undefined : current.emoji,
      cadence: input.cadence ?? current.cadence,
      daysOfWeek:
        (input.cadence ?? current.cadence) === "specific_days"
          ? (input.daysOfWeek ?? current.daysOfWeek).slice().sort((a, b) => a - b)
          : [],
      targetPerWeek:
        (input.cadence ?? current.cadence) === "weekly"
          ? Math.max(1, input.targetPerWeek ?? current.targetPerWeek)
          : 1,
    };

    let updated: MockState = {
      ...state,
      habits: state.habits.map((habit) => (habit.id === habitId ? updatedHabit : habit)),
    };
    updated = recalcProfilePoints(updated, profileId);
    writeState(updated);
    return withLatency(updatedHabit);
  },

  async deleteHabit(profileId: string, habitId: string): Promise<void> {
    const state = readState();
    let updated: MockState = {
      ...state,
      habits: state.habits.filter((habit) => !(habit.id === habitId && habit.profileId === profileId)),
    };
    updated = recalcProfilePoints(updated, profileId);
    writeState(updated);
    await withLatency(undefined);
  },

  async toggleHabitCompletion(profileId: string, habitId: string, completionDate: string): Promise<Habit | null> {
    const state = readState();
    const habit = state.habits.find((item) => item.id === habitId && item.profileId === profileId);
    if (!habit) {
      return withLatency(null);
    }

    const completionSet = new Set(habit.completionDates);
    if (completionSet.has(completionDate)) {
      completionSet.delete(completionDate);
    } else {
      completionSet.add(completionDate);
    }

    const updatedHabit: Habit = {
      ...habit,
      completionDates: [...completionSet].sort((a, b) => a.localeCompare(b)),
    };

    let updated: MockState = {
      ...state,
      habits: state.habits.map((item) => (item.id === habitId ? updatedHabit : item)),
    };
    updated = recalcProfilePoints(updated, profileId);
    writeState(updated);
    return withLatency(updatedHabit);
  },

  getActiveProfileId(): string | null {
    return localStorage.getItem(SESSION_KEY);
  },

  setActiveProfileId(profileId: string): void {
    localStorage.setItem(SESSION_KEY, profileId);
  },
};
