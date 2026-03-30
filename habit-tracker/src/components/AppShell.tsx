import { Crown, UserRound } from "lucide-react";
import type { Profile } from "../types/models";
import { TabButton } from "./ui/TabButton";

type AppTab = "habits" | "leaderboard";

interface AppShellProps {
  activeProfile: Profile;
  activeTab: AppTab;
  totalPoints: number;
  onTabChange: (tab: AppTab) => void;
  onSwitchProfile: (profileId: string) => Promise<void>;
  profiles: Profile[];
}

export const AppShell = ({
  activeProfile,
  activeTab,
  totalPoints,
  onTabChange,
  onSwitchProfile,
  profiles,
}: AppShellProps) => {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-cream/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-lavender">Habit Quest</p>
            <h1 className="text-2xl font-semibold text-ink">Hey, {activeProfile.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-card px-3 py-2 text-sm text-ink shadow-soft">
              <Crown className="h-4 w-4 text-terracotta" />
              <span>{totalPoints} points</span>
            </div>

            <label className="flex items-center gap-2 rounded-2xl border border-line bg-card px-3 py-2 text-sm shadow-soft">
              <UserRound className="h-4 w-4 text-sage" />
              <select
                value={activeProfile.id}
                onChange={(event) => void onSwitchProfile(event.target.value)}
                className="bg-transparent text-ink outline-none"
              >
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id} className="bg-card text-ink">
                    {profile.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <TabButton active={activeTab === "habits"} onClick={() => onTabChange("habits")}>
            Habits
          </TabButton>
          <TabButton active={activeTab === "leaderboard"} onClick={() => onTabChange("leaderboard")}>
            Leaderboard
          </TabButton>
        </div>
      </div>
    </header>
  );
};
