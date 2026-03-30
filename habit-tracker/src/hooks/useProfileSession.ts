import { useCallback, useEffect, useState } from "react";
import { mockDb } from "../services/mockDb";
import type { Profile } from "../types/models";

export const useProfileSession = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfile, setActiveProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfiles = useCallback(async () => {
    const list = await mockDb.listProfiles();
    setProfiles(list);

    const currentId = mockDb.getActiveProfileId();
    if (!currentId) {
      setActiveProfile(null);
      return;
    }

    const current = list.find((item) => item.id === currentId) ?? null;
    setActiveProfile(current);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      const list = await mockDb.listProfiles();
      if (cancelled) {
        return;
      }
      setProfiles(list);

      const currentId = mockDb.getActiveProfileId();
      if (!currentId) {
        setActiveProfile(null);
      } else {
        setActiveProfile(list.find((item) => item.id === currentId) ?? null);
      }
      setLoading(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const createProfile = useCallback(async (name: string) => {
    const profile = await mockDb.createProfile(name);
    await refreshProfiles();
    setActiveProfile(profile);
    return profile;
  }, [refreshProfiles]);

  const switchProfile = useCallback(async (profileId: string) => {
    mockDb.setActiveProfileId(profileId);
    await refreshProfiles();
  }, [refreshProfiles]);

  return {
    profiles,
    activeProfile,
    loading,
    createProfile,
    switchProfile,
    refreshProfiles,
  };
};
