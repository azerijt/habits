import { motion } from "framer-motion";
import { Crown, Medal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getTodayISO, toISODate } from "../../lib/date";
import { mockDb } from "../../services/mockDb";
import type { Profile } from "../../types/models";

interface LeaderboardTabProps {
  profiles: Profile[];
  activeProfileId: string;
}

export const LeaderboardTab = ({ profiles, activeProfileId }: LeaderboardTabProps) => {
  const [completionMap, setCompletionMap] = useState<Map<string, Set<string>>>(new Map());
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const ordered = [...profiles].sort((a, b) => b.totalStreakPoints - a.totalStreakPoints);
  const usersWithStreak = ordered.filter((profile) => profile.totalStreakPoints > 0);
  const showLeaderboard = ordered.length > 1 && usersWithStreak.length > 0;
  const totalPoints = ordered.reduce((sum, profile) => sum + profile.totalStreakPoints, 0);

  useEffect(() => {
    let cancelled = false;

    const loadCalendar = async () => {
      try {
        const habits =
          typeof mockDb.listAllHabits === "function" ? await mockDb.listAllHabits() : [];
        if (cancelled) {
          return;
        }

        // Group completion days by profile so each day can show user initials once.
        const map = new Map<string, Set<string>>();
        for (const habit of habits) {
          for (const completedDate of habit.completionDates) {
            const set = map.get(completedDate) ?? new Set<string>();
            set.add(habit.profileId);
            map.set(completedDate, set);
          }
        }
        setCompletionMap(map);
        setCalendarError(null);
      } catch {
        if (cancelled) {
          return;
        }
        setCompletionMap(new Map());
        setCalendarError("Calendar data unavailable");
      }
    };

    void loadCalendar();
    return () => {
      cancelled = true;
    };
  }, [profiles]);

  const monthCalendar = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);

    const mondayOffset = first.getDay() === 0 ? 6 : first.getDay() - 1;
    const daysInMonth = last.getDate();
    const leading = Array.from({ length: mondayOffset }, () => null as number | null);
    const days = Array.from({ length: daysInMonth }, (_, index) => index + 1);
    const cells = [...leading, ...days];
    const trailingCount = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
    const trailing = Array.from({ length: trailingCount }, () => null as number | null);
    return [...cells, ...trailing];
  }, []);

  const monthTitle = useMemo(() => {
    return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date());
  }, []);

  const initialsByProfile = useMemo(() => {
    const map = new Map<string, string>();
    for (const profile of profiles) {
      const initials = profile.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");
      map.set(profile.id, initials || "U");
    }
    return map;
  }, [profiles]);

  const profileColorClass = (profileId: string): string => {
    const palette = [
      "bg-sage text-card",
      "bg-terracotta text-card",
      "bg-lavender text-card",
      "bg-ink text-card",
    ];
    const hash = [...profileId].reduce((total, char) => total + char.charCodeAt(0), 0);
    return palette[hash % palette.length];
  };

  const currentDate = getTodayISO();

  return (
    <section className={`grid gap-4 ${showLeaderboard ? "lg:grid-cols-[1.1fr_0.9fr]" : "grid-cols-1"}`}>
      {showLeaderboard && (
        <div className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2 text-ink">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-terracotta" />
              <h2 className="text-xl font-semibold">Leaderboard</h2>
            </div>
            <div className="rounded-full bg-cream px-3 py-1 text-sm text-ink/75 ring-1 ring-line">
              Total points: <span className="font-semibold text-ink">{totalPoints}</span>
            </div>
          </div>

          <div className="space-y-2">
            {ordered.length === 0 && (
              <div className="rounded-2xl border border-line bg-cream/70 px-4 py-3 text-sm text-ink/70">
                No profiles yet.
              </div>
            )}
            {ordered.map((profile, index) => {
              const isActive = profile.id === activeProfileId;
              return (
                <motion.div
                  key={profile.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                    isActive ? "border-lavender bg-lavender/16" : "border-line bg-cream/75"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {index === 0 ? (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F5C542]/25 text-[#C9971B]">
                        <Medal className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="w-7 text-center text-sm font-semibold text-ink/70">#{index + 1}</span>
                    )}
                    <span className="font-semibold text-ink">{profile.name}</span>
                  </div>
                  <span className="font-semibold text-ink">{profile.totalStreakPoints} pts</span>
                </motion.div>
              );
            })}
          </div>
          {calendarError && <p className="mt-3 text-xs text-terracotta">{calendarError}</p>}
        </div>
      )}

      <div
        className={`rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5 ${
          showLeaderboard ? "" : "mx-auto w-full max-w-3xl"
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-ink">{monthTitle}</h3>
          <span className="text-xs uppercase tracking-[0.16em] text-ink/55">Completions</span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-ink/55">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <span key={day} className="py-1">
              {day}
            </span>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {monthCalendar.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="h-20 rounded-xl bg-transparent" />;
            }
            const date = new Date(new Date().getFullYear(), new Date().getMonth(), day);
            const isoDate = toISODate(date);
            const completedProfiles = [...(completionMap.get(isoDate) ?? new Set<string>())];
            const isToday = isoDate === currentDate;

            return (
              <div
                key={isoDate}
                className={`h-20 rounded-xl border p-1.5 ${
                  isToday ? "border-terracotta bg-terracotta/10" : "border-line bg-cream/65"
                }`}
              >
                <div className="text-[11px] font-semibold text-ink/80">{day}</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {completedProfiles.slice(0, 4).map((profileId) => (
                    <span
                      key={`${isoDate}-${profileId}`}
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-semibold ${profileColorClass(
                        profileId,
                      )}`}
                      title={profiles.find((profile) => profile.id === profileId)?.name ?? "User"}
                    >
                      {initialsByProfile.get(profileId)}
                    </span>
                  ))}
                  {completedProfiles.length > 4 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink/8 px-1 text-[9px] font-semibold text-ink">
                      +{completedProfiles.length - 4}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
