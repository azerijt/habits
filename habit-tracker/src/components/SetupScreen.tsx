import { type FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { UserCircle2 } from "lucide-react";
import type { Profile } from "../types/models";

interface SetupScreenProps {
  profiles: Profile[];
  loading: boolean;
  onCreateProfile: (name: string) => Promise<void>;
  onSwitchProfile: (profileId: string) => Promise<void>;
}

export const SetupScreen = ({ profiles, loading, onCreateProfile, onSwitchProfile }: SetupScreenProps) => {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      return;
    }
    setSubmitting(true);
    await onCreateProfile(name);
    setSubmitting(false);
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-10 sm:px-8">
      <motion.section
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full rounded-3xl border border-line bg-card/95 p-6 shadow-card sm:p-9"
      >
        <p className="text-sm uppercase tracking-[0.22em] text-lavender">Habit Quest</p>
        <h1 className="mt-2 text-3xl font-semibold text-ink sm:text-4xl">Enter your name to begin</h1>
        <p className="mt-2 max-w-xl text-ink/70">
          You can switch this to Supabase later. Right now this runs entirely from local dummy data.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-12 flex-1 rounded-2xl border border-line bg-card px-4 text-ink outline-none ring-sage/35 transition focus:ring-2"
          />
          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="h-12 rounded-2xl bg-terracotta px-6 font-semibold text-card transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Start Tracking"}
          </button>
        </form>

        <div className="mt-8 border-t border-line pt-6">
          <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-ink/70">Or continue as</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {!loading && profiles.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line p-4 text-sm text-ink/60">
                No existing profiles yet.
              </p>
            )}
            {profiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => void onSwitchProfile(profile.id)}
                className="flex items-center justify-between rounded-2xl border border-line bg-cream/75 p-4 text-left shadow-soft transition hover:border-lavender/60 hover:bg-card"
              >
                <div className="flex items-center gap-3">
                  <UserCircle2 className="h-6 w-6 text-sage" />
                  <span className="font-semibold text-ink">{profile.name}</span>
                </div>
                <span className="text-sm text-ink/70">{profile.totalStreakPoints} pts</span>
              </button>
            ))}
          </div>
        </div>
      </motion.section>
    </main>
  );
};
