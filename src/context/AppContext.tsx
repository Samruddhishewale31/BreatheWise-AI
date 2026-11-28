import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  AirQualityPayload,
  ChallengeProgressMap,
  DailyRoutineResponse,
  GeoLocation,
  UserPreferences,
} from '../shared/types';
import { getUsAqiCategory } from '../shared/aqi';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'aqi_change' | 'routine' | 'filter' | 'summary';
  createdAt: string;
  read: boolean;
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  selectedLocation: GeoLocation | null;
  airQuality: AirQualityPayload | null;
  aqLoading: boolean;
  aqError: string | null;
  selectLocation: (loc: GeoLocation) => Promise<void>;
  refreshAirQuality: () => Promise<void>;
  useBrowserGeolocation: () => Promise<void>;
  geoLoading: boolean;
  geoError: string | null;
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  routine: DailyRoutineResponse | null;
  setRoutine: (r: DailyRoutineResponse | null) => void;
  routineCompletedIds: string[];
  toggleRoutineTask: (id: string) => void;
  challengeProgress: ChallengeProgressMap;
  updateChallengeProgress: (
    challengeId: string,
    joined: boolean,
    completedSteps: number[]
  ) => Promise<void>;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  locationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
  clearAllLocalData: () => void;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  familySize: 3,
  hasChildren: true,
  hasElderly: false,
  hasRespiratorySensitivity: false,
  workSchedule: 'standard_day',
  transportPreference: 'Public Transit / Carpool',
  budget: 'moderate',
  hasAirPurifier: false,
  remindersEnabled: true,
  filterReminderDays: 90,
};

const STORAGE_KEYS = {
  theme: 'breathewise_theme',
  location: 'breathewise_location',
  cachedAq: 'breathewise_cached_aq',
  preferences: 'breathewise_preferences',
  routine: 'breathewise_routine',
  routineCompleted: 'breathewise_routine_completed',
  challenges: 'breathewise_challenges',
  lastFilterCheck: 'breathewise_last_filter_check',
};

const DEFAULT_LOCATION: GeoLocation = {
  id: 1273294,
  name: 'New Delhi',
  country: 'India',
  admin1: 'Delhi',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

const AppContext = createContext<AppContextValue | null>(null);

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [selectedLocation, setSelectedLocation] = useState<GeoLocation | null>(() =>
    safeJsonParse<GeoLocation | null>(
      localStorage.getItem(STORAGE_KEYS.location),
      DEFAULT_LOCATION
    )
  );

  const [airQuality, setAirQuality] = useState<AirQualityPayload | null>(() =>
    safeJsonParse<AirQualityPayload | null>(
      localStorage.getItem(STORAGE_KEYS.cachedAq),
      null
    )
  );

  const [aqLoading, setAqLoading] = useState(false);
  const [aqError, setAqError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const [preferences, setPreferences] = useState<UserPreferences>(() => ({
    ...DEFAULT_PREFERENCES,
    ...safeJsonParse<Partial<UserPreferences>>(
      localStorage.getItem(STORAGE_KEYS.preferences),
      {}
    ),
  }));

  const [routine, setRoutineState] = useState<DailyRoutineResponse | null>(() =>
    safeJsonParse<DailyRoutineResponse | null>(
      localStorage.getItem(STORAGE_KEYS.routine),
      null
    )
  );

  const [routineCompletedIds, setRoutineCompletedIds] = useState<string[]>(() =>
    safeJsonParse<string[]>(
      localStorage.getItem(STORAGE_KEYS.routineCompleted),
      []
    )
  );

  const [challengeProgress, setChallengeProgress] = useState<ChallengeProgressMap>(
    () =>
      safeJsonParse<ChallengeProgressMap>(
        localStorage.getItem(STORAGE_KEYS.challenges),
        {}
      )
  );

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const previousAqiRef = useRef<number | null>(airQuality?.usAqi ?? null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const pushNotification = useCallback(
    (item: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => {
      if (!preferences.remindersEnabled) return;
      setNotifications((prev) => {
        if (prev.some((n) => n.title === item.title && n.body === item.body)) {
          return prev;
        }
        return [
          {
            ...item,
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            createdAt: new Date().toISOString(),
            read: false,
          },
          ...prev.slice(0, 14),
        ];
      });
    },
    [preferences.remindersEnabled]
  );

  // Generate transparent in-app reminders from real preferences & data
  useEffect(() => {
    if (!preferences.remindersEnabled) return;
    if (preferences.hasAirPurifier) {
      pushNotification({
        title: 'Filter maintenance reminder',
        body: `Inspect your HEPA pre-filter and vacuum intake vents on your ${preferences.filterReminderDays}-day maintenance schedule.`,
        category: 'filter',
      });
    }
    const joinedCount = Object.values(challengeProgress).filter((c) => c.joined).length;
    if (joinedCount > 0) {
      pushNotification({
        title: 'Active sustainability challenge',
        body: `You have ${joinedCount} active challenge${joinedCount > 1 ? 's' : ''} in progress. Mark today’s completed actions to track your savings.`,
        category: 'summary',
      });
    }
  }, [
    preferences.remindersEnabled,
    preferences.hasAirPurifier,
    preferences.filterReminderDays,
    challengeProgress,
    pushNotification,
  ]);

  const fetchAirQualityForLocation = useCallback(
    async (loc: GeoLocation) => {
      setAqLoading(true);
      setAqError(null);
      try {
        const params = new URLSearchParams({
          lat: String(loc.latitude),
          lon: String(loc.longitude),
          name: loc.name,
          country: loc.country,
          admin1: loc.admin1 ?? '',
        });
        const res = await fetch(`/api/air-quality?${params.toString()}`);
        const json = (await res.json()) as {
          ok: boolean;
          data?: AirQualityPayload;
          error?: string;
        };
        if (!res.ok || !json.ok || !json.data) {
          throw new Error(json.error ?? 'Failed to fetch air quality data');
        }

        const fresh = json.data;
        const prevAqi = previousAqiRef.current;
        if (
          prevAqi !== null &&
          fresh.usAqi !== null &&
          Math.abs(fresh.usAqi - prevAqi) >= 15
        ) {
          const cat = getUsAqiCategory(fresh.usAqi);
          pushNotification({
            title: `Air quality updated in ${loc.name}`,
            body: `US AQI shifted from ${prevAqi} to ${fresh.usAqi} (${cat.label}). Review today’s Smart Daily Planner if outdoor plans changed.`,
            category: 'aqi_change',
          });
        } else if (fresh.usAqi !== null && fresh.usAqi > 150) {
          const cat = getUsAqiCategory(fresh.usAqi);
          pushNotification({
            title: `Elevated air pollution in ${loc.name}`,
            body: `Current model estimate is ${fresh.usAqi} US AQI (${cat.label}). Consider shifting strenuous outdoor exercise indoors.`,
            category: 'routine',
          });
        }

        previousAqiRef.current = fresh.usAqi;
        setAirQuality(fresh);
        localStorage.setItem(STORAGE_KEYS.cachedAq, JSON.stringify(fresh));
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach live air quality service.';
        setAqError(msg);
      } finally {
        setAqLoading(false);
      }
    },
    [pushNotification]
  );

  useEffect(() => {
    if (selectedLocation) {
      void fetchAirQualityForLocation(selectedLocation);
    }
  }, [selectedLocation, fetchAirQualityForLocation]);

  const selectLocation = useCallback(async (loc: GeoLocation) => {
    setSelectedLocation(loc);
    localStorage.setItem(STORAGE_KEYS.location, JSON.stringify(loc));
    setLocationModalOpen(false);
  }, []);

  const refreshAirQuality = useCallback(async () => {
    if (selectedLocation) {
      await fetchAirQualityForLocation(selectedLocation);
    }
  }, [selectedLocation, fetchAirQualityForLocation]);

  const useBrowserGeolocation = useCallback(async () => {
    if (!('geolocation' in navigator)) {
      setGeoError('Browser geolocation is not supported in this browser.');
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    await new Promise<void>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const loc: GeoLocation = {
            id: Math.round(pos.coords.latitude * 1000 + pos.coords.longitude * 1000),
            name: 'Current Location',
            country: 'Browser Geolocation',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          setSelectedLocation(loc);
          localStorage.setItem(STORAGE_KEYS.location, JSON.stringify(loc));
          setLocationModalOpen(false);
          setGeoLoading(false);
          resolve();
        },
        (err) => {
          setGeoError(
            err.code === err.PERMISSION_DENIED
              ? 'Location permission was denied. Please search for your city manually.'
              : 'Unable to determine your coordinates. Try searching by city name.'
          );
          setGeoLoading(false);
          resolve();
        },
        { enableHighAccuracy: false, timeout: 8000 }
      );
    });
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(next));
      return next;
    });
  }, []);

  const setRoutine = useCallback((r: DailyRoutineResponse | null) => {
    setRoutineState(r);
    if (r) {
      localStorage.setItem(STORAGE_KEYS.routine, JSON.stringify(r));
      setRoutineCompletedIds([]);
      localStorage.setItem(STORAGE_KEYS.routineCompleted, JSON.stringify([]));
    } else {
      localStorage.removeItem(STORAGE_KEYS.routine);
    }
  }, []);

  const toggleRoutineTask = useCallback((id: string) => {
    setRoutineCompletedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      localStorage.setItem(STORAGE_KEYS.routineCompleted, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateChallengeProgress = useCallback(
    async (challengeId: string, joined: boolean, completedSteps: number[]) => {
      setChallengeProgress((prev) => {
        const next: ChallengeProgressMap = {
          ...prev,
          [challengeId]: {
            joined,
            completedSteps,
            completedAt:
              completedSteps.length > 0 ? new Date().toISOString() : undefined,
          },
        };
        localStorage.setItem(STORAGE_KEYS.challenges, JSON.stringify(next));
        return next;
      });

      try {
        await fetch('/api/challenges/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ challengeId, joined, completedSteps }),
        });
      } catch {
        // LocalStorage remains source of user progress if network call fails
      }
    },
    []
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearAllLocalData = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setPreferences(DEFAULT_PREFERENCES);
    setRoutineState(null);
    setRoutineCompletedIds([]);
    setChallengeProgress({});
    setNotifications([]);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      selectedLocation,
      airQuality,
      aqLoading,
      aqError,
      selectLocation,
      refreshAirQuality,
      useBrowserGeolocation,
      geoLoading,
      geoError,
      preferences,
      updatePreferences,
      routine,
      setRoutine,
      routineCompletedIds,
      toggleRoutineTask,
      challengeProgress,
      updateChallengeProgress,
      notifications,
      markAllNotificationsRead,
      locationModalOpen,
      setLocationModalOpen,
      clearAllLocalData,
    }),
    [
      theme,
      toggleTheme,
      selectedLocation,
      airQuality,
      aqLoading,
      aqError,
      selectLocation,
      refreshAirQuality,
      useBrowserGeolocation,
      geoLoading,
      geoError,
      preferences,
      updatePreferences,
      routine,
      setRoutine,
      routineCompletedIds,
      toggleRoutineTask,
      challengeProgress,
      updateChallengeProgress,
      notifications,
      markAllNotificationsRead,
      locationModalOpen,
      clearAllLocalData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
