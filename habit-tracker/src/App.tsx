import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell } from "./components/AppShell";
import { SetupScreen } from "./components/SetupScreen";
import { HabitsTab } from "./components/tabs/HabitsTab";
import { LeaderboardTab } from "./components/tabs/LeaderboardTab";
import { useHabits } from "./hooks/useHabits";
import { useProfileSession } from "./hooks/useProfileSession";

type AppTab = "habits" | "leaderboard";

const App = () => {
  const [activeTab, setActiveTab] = useState<AppTab>("habits");
  const { profiles, activeProfile, loading, createProfile, switchProfile, refreshProfiles } = useProfileSession();
  const { habits, loading: habitsLoading, addHabit, toggleHabitToday, updateHabit, deleteHabit, streakByHabit, totalPoints } =
    useHabits(activeProfile?.id ?? null, refreshProfiles);

  if (!activeProfile) {
    return (
      <SetupScreen
        profiles={profiles}
        loading={loading}
        onCreateProfile={async (name) => {
          await createProfile(name);
        }}
        onSwitchProfile={switchProfile}
      />
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <AppShell
        activeProfile={activeProfile}
        activeTab={activeTab}
        totalPoints={totalPoints}
        onTabChange={setActiveTab}
        onSwitchProfile={switchProfile}
        profiles={profiles}
      />

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
        <AnimatePresence mode="wait">
          {activeTab === "habits" ? (
            <motion.div
              key="tab-habits"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <HabitsTab
                habits={habits}
                streakByHabit={streakByHabit}
                loading={habitsLoading}
                onCreateHabit={addHabit}
                onToggleHabit={toggleHabitToday}
                onUpdateHabit={updateHabit}
                onDeleteHabit={deleteHabit}
              />
            </motion.div>
          ) : (
            <motion.div
              key="tab-leaderboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <LeaderboardTab profiles={profiles} activeProfileId={activeProfile.id} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default App;
