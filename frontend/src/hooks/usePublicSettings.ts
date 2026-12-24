// src/hooks/usePublicSettings.ts
// Fetches public settings + enabled feature flags from the backend.
// Use anywhere in the app to read dynamic site configuration.
//
// Usage:
//   const { settings, features, isFeatureEnabled } = usePublicSettings();
//   if (isFeatureEnabled('live_stream')) { ... }
//   const eventDate = settings.event_date;

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface PublicSettingsResult {
  settings: Record<string, string | number | boolean | object>;
  features: string[];
  isLoading: boolean;
  isFeatureEnabled: (name: string) => boolean;
  getSetting: <T = string>(key: string, fallback?: T) => T;
}

export const usePublicSettings = (): PublicSettingsResult => {
  const { data, isLoading } = useQuery({
    queryKey: ["public-settings"],
    queryFn: async () => {
      const { data } = await api.get("/settings/public");
      return data.data;
    },
    staleTime: 5 * 60 * 1000, // cache 5 min — settings rarely change
    retry: 1,
  });

  const settings = data?.settings || {};
  const features: string[] = data?.features || [];

  const isFeatureEnabled = (name: string) => features.includes(name);

  const getSetting = <T = string>(key: string, fallback?: T): T => {
    return (key in settings ? settings[key] : fallback) as T;
  };

  return { settings, features, isLoading, isFeatureEnabled, getSetting };
};
