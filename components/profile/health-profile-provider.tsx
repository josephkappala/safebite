"use client";

import * as React from "react";

import { defaultHealthProfile } from "@/lib/safety";
import type { HealthProfile } from "@/lib/types";

type HealthProfileContextValue = {
  profile: HealthProfile;
  updateProfile: (profile: HealthProfile) => void;
  resetProfile: () => void;
};

const STORAGE_KEY = "safebite-health-profile-v1";
const HealthProfileContext = React.createContext<HealthProfileContextValue | null>(null);

export function HealthProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = React.useState<HealthProfile>(defaultHealthProfile);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      setProfile(stored ? { ...defaultHealthProfile, ...JSON.parse(stored) } : defaultHealthProfile);
    } catch {
      setProfile(defaultHealthProfile);
    } finally {
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    }
  }, [hydrated, profile]);

  const updateProfile = React.useCallback((nextProfile: HealthProfile) => {
    setProfile({
      allergies: cleanList(nextProfile.allergies),
      avoidIngredients: cleanList(nextProfile.avoidIngredients),
      dietaryPreferences: cleanList(nextProfile.dietaryPreferences),
      spicePreference: nextProfile.spicePreference,
      healthGoals: cleanList(nextProfile.healthGoals)
    });
  }, []);

  const resetProfile = React.useCallback(() => setProfile(defaultHealthProfile), []);

  const value = React.useMemo(
    () => ({ profile, updateProfile, resetProfile }),
    [profile, resetProfile, updateProfile]
  );

  return <HealthProfileContext.Provider value={value}>{children}</HealthProfileContext.Provider>;
}

export function useHealthProfile() {
  const context = React.useContext(HealthProfileContext);

  if (!context) {
    throw new Error("useHealthProfile must be used within HealthProfileProvider");
  }

  return context;
}

function cleanList(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}
