// Tiny context-based store so screens can read + mutate the demo log.
// Keeps the prototype's auto-resolve "thinking → ai" behavior on home.
// Also persists onboarding flags + notification preferences via AsyncStorage.

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { emptyAppData, LogEntry, Macros, AppData, DEFAULT_PROFILE, UserProfile } from './mockData';
import {
  cancel as cancelNotif,
  cancelAll as cancelAllNotifs,
  ensureHandler,
  schedule as scheduleNotif,
  permissionsGranted,
  requestPermissions,
} from '../lib/notifications';
import type { Units } from '../lib/units';
import { dayKey } from '../lib/units';
import { estimateMacros, hasApiKey, PerplexityError } from '../lib/perplexity';
import type { AppleProfile } from '../lib/apple';

const ONBOARDED_KEY = 'bodyfactor.onboarded.v1';
const GOAL_KEY = 'bodyfactor.goal.v1';
const NOTIF_MASTER_KEY = 'bodyfactor.notif.master.v1';
const NOTIF_NUDGE_KEY = 'bodyfactor.notif.nudge.v1';
const NOTIF_EOD_KEY = 'bodyfactor.notif.eod.v1';
const UNITS_KEY = 'bodyfactor.units.v1';
const WEIGHTS_KEY = 'bodyfactor.weights.v1';
const WORKOUTS_KEY = 'bodyfactor.workouts.v1';
const PROFILE_KEY = 'bodyfactor.profile.v1';
const LOG_KEY = 'bodyfactor.log.v1';

// Weight is stored in lbs as the canonical unit. Display layer converts.
export type WeightEntry = {
  id: number;
  date: string; // YYYY-MM-DD local
  value: number; // lbs
  note?: string;
};

export type WorkoutSet = {
  weight: number; // lbs
  reps: number;
  done: boolean;
};

export type WorkoutExercise = {
  id: number; // unique per workout
  exerciseId: string; // slug from EXERCISES
  sets: WorkoutSet[];
};

export type Workout = {
  id: number;
  date: string; // YYYY-MM-DD local
  name: string;
  exercises: WorkoutExercise[];
  startedAt: number; // epoch ms
  endedAt?: number;
};

export type OnboardingGoal =
  | 'lose'
  | 'build'
  | 'mindful'
  | 'energy'
  | 'condition'
  | 'other';

type StoreCtx = {
  data: AppData;
  appendLogged: (name: string, macros: Macros) => number;
  appendThinking: (name: string) => number;
  resolveEntry: (id: number, macros: Macros) => void;
  updateEntry: (id: number, patch: Partial<LogEntry>) => void;
  deleteEntry: (id: number) => void;
  retryEstimate: (id: number) => Promise<void>;
  // Calls Perplexity Sonar and resolves the entry inline.
  estimateAndResolve: (id: number, description: string) => Promise<void>;
  hasNutritionApi: boolean;
  // Profile
  profile: AppleProfile | null;
  setAppleProfile: (p: AppleProfile | null) => Promise<void>;
  // Onboarding
  onboarded: boolean | null; // null while loading
  goal: OnboardingGoal | null;
  completeOnboarding: (goal: OnboardingGoal) => Promise<void>;
  resetOnboarding: () => Promise<void>;
  // Notifications
  notifPermission: boolean; // OS-level grant
  notifMaster: boolean; // user toggle
  notifNudge: boolean;
  notifEndOfDay: boolean;
  enableNotifications: () => Promise<boolean>; // requests OS perm, persists, schedules
  disableNotifications: () => Promise<void>;
  setNotifNudge: (on: boolean) => Promise<void>;
  setNotifEndOfDay: (on: boolean) => Promise<void>;
  // Units
  units: Units;
  setUnits: (u: Units) => Promise<void>;
  // Weight tracking
  weights: WeightEntry[];
  addWeight: (lbs: number, opts?: { date?: string; note?: string }) => Promise<WeightEntry>;
  deleteWeight: (id: number) => Promise<void>;
  // Workouts
  workouts: Workout[];
  activeWorkoutId: number | null;
  startWorkout: (name?: string) => Promise<Workout>;
  addExerciseToWorkout: (workoutId: number, exerciseId: string) => void;
  updateSet: (workoutId: number, exerciseLocalId: number, setIndex: number, set: Partial<WorkoutSet>) => void;
  addSet: (workoutId: number, exerciseLocalId: number) => void;
  removeSet: (workoutId: number, exerciseLocalId: number, setIndex: number) => void;
  removeExercise: (workoutId: number, exerciseLocalId: number) => void;
  finishWorkout: (workoutId: number) => Promise<void>;
  discardWorkout: (workoutId: number) => Promise<void>;
};

const Ctx = createContext<StoreCtx | null>(null);

function defaultWorkoutName(d: Date = new Date()) {
  const hour = d.getHours();
  if (hour < 11) return 'Morning Workout';
  if (hour < 17) return 'Afternoon Workout';
  return 'Evening Workout';
}

// Entry IDs are Date.now() ms — derive the local day key from them so we can
// filter "today's" log on boot without storing the date on every entry.
function entryDateKey(id: number): string {
  return dayKey(new Date(id));
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(emptyAppData);
  const [profile, setProfileState] = useState<AppleProfile | null>(null);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const [goal, setGoal] = useState<OnboardingGoal | null>(null);

  // Notification state. master + sub-toggles are persisted; permission is
  // queried from the OS at boot so it stays accurate if user changed it
  // in system settings.
  const [notifPermission, setNotifPermission] = useState(false);
  const [notifMaster, setNotifMaster] = useState(false);
  const [notifNudge, setNotifNudgeState] = useState(true);
  const [notifEndOfDay, setNotifEndOfDayState] = useState(true);

  // Body data.
  const [units, setUnitsState] = useState<Units>('imperial');
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [activeWorkoutId, setActiveWorkoutId] = useState<number | null>(null);

  // Boot: load all persisted flags + current OS permission state.
  useEffect(() => {
    ensureHandler();
    (async () => {
      try {
        const [
          done,
          savedGoal,
          master,
          nudge,
          eod,
          granted,
          savedUnits,
          savedWeights,
          savedWorkouts,
          savedProfile,
          savedLog,
        ] = await Promise.all([
          AsyncStorage.getItem(ONBOARDED_KEY),
          AsyncStorage.getItem(GOAL_KEY),
          AsyncStorage.getItem(NOTIF_MASTER_KEY),
          AsyncStorage.getItem(NOTIF_NUDGE_KEY),
          AsyncStorage.getItem(NOTIF_EOD_KEY),
          permissionsGranted(),
          AsyncStorage.getItem(UNITS_KEY),
          AsyncStorage.getItem(WEIGHTS_KEY),
          AsyncStorage.getItem(WORKOUTS_KEY),
          AsyncStorage.getItem(PROFILE_KEY),
          AsyncStorage.getItem(LOG_KEY),
        ]);
        setOnboarded(done === '1');
        if (savedGoal) setGoal(savedGoal as OnboardingGoal);
        setNotifPermission(granted);
        // If OS permission was revoked, we keep the user's preferences in
        // storage but treat the master switch as off until they re-enable.
        setNotifMaster(master === '1' && granted);
        if (nudge !== null) setNotifNudgeState(nudge !== '0');
        if (eod !== null) setNotifEndOfDayState(eod !== '0');
        if (savedUnits === 'metric' || savedUnits === 'imperial') {
          setUnitsState(savedUnits);
        }
        if (savedWeights) {
          try {
            setWeights(JSON.parse(savedWeights));
          } catch {}
        }
        if (savedWorkouts) {
          try {
            setWorkouts(JSON.parse(savedWorkouts));
          } catch {}
        }
        if (savedProfile) {
          try {
            const p: AppleProfile = JSON.parse(savedProfile);
            setProfileState(p);
            if (p.name) {
              setData((d) => ({ ...d, user: { ...d.user, name: p.name as string } }));
            }
          } catch {}
        }
        // Restore today's log entries (food). Filter to entries from today only —
        // older entries are dropped from the visible "today" list at midnight.
        if (savedLog) {
          try {
            const entries: LogEntry[] = JSON.parse(savedLog);
            const todayKey = dayKey();
            const filtered = entries.filter((e) => entryDateKey(e.id) === todayKey);
            // Discard any orphaned "thinking" entries from a previous session that
            // never resolved (the app was killed mid-request).
            const cleaned = filtered.filter((e) => e.status !== 'thinking');
            setData((d) => ({ ...d, today: cleaned }));
          } catch {}
        }
      } catch {
        setOnboarded(false);
      }
    })();
  }, []);

  // Persist today's log whenever it changes.
  useEffect(() => {
    AsyncStorage.setItem(LOG_KEY, JSON.stringify(data.today)).catch(() => {});
  }, [data.today]);

  // Persist weights / workouts whenever they change. Fire-and-forget; AsyncStorage
  // serializes writes itself so we don't need to guard concurrency.
  useEffect(() => {
    AsyncStorage.setItem(WEIGHTS_KEY, JSON.stringify(weights)).catch(() => {});
  }, [weights]);
  useEffect(() => {
    AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(workouts)).catch(() => {});
  }, [workouts]);

  const appendLogged = useCallback((name: string, macros: Macros) => {
    const id = Date.now();
    setData((d) => ({
      ...d,
      today: [
        ...d.today,
        { id, name, status: 'logged', cal: macros.cal, p: macros.p, c: macros.c, f: macros.f, time: 'now' },
      ],
    }));
    return id;
  }, []);

  const appendThinking = useCallback((name: string) => {
    const id = Date.now();
    setData((d) => ({
      ...d,
      today: [...d.today, { id, name, status: 'thinking', time: 'now' } as LogEntry],
    }));
    return id;
  }, []);

  const resolveEntry = useCallback((id: number, macros: Macros) => {
    setData((d) => ({
      ...d,
      today: d.today.map((e) =>
        e.id === id ? { ...e, status: 'ai', ...macros } : e
      ),
    }));
  }, []);

  const updateEntry = useCallback((id: number, patch: Partial<LogEntry>) => {
    setData((d) => ({
      ...d,
      today: d.today.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const deleteEntry = useCallback((id: number) => {
    setData((d) => ({ ...d, today: d.today.filter((e) => e.id !== id) }));
  }, []);

  const markEntryError = useCallback((id: number, msg: string) => {
    setData((d) => ({
      ...d,
      today: d.today.map((e) =>
        e.id === id ? { ...e, status: 'error', errorMessage: msg } : e
      ),
    }));
  }, []);

  const estimateAndResolve = useCallback(
    async (id: number, description: string) => {
      try {
        const macros = await estimateMacros(description);
        setData((d) => ({
          ...d,
          today: d.today.map((e) => {
            if (e.id !== id) return e;
            // Don't clobber user edits: if the entry has progressed past
            // "thinking" or "error" while we were waiting on Sonar, leave it.
            if (e.status !== 'thinking' && e.status !== 'error') return e;
            return {
              ...e,
              status: 'ai',
              cal: macros.cal,
              p: macros.p,
              c: macros.c,
              f: macros.f,
              sources: macros.sources,
              errorMessage: undefined,
            };
          }),
        }));
      } catch (err) {
        const msg =
          err instanceof PerplexityError
            ? err.code === 'no-key'
              ? 'set EXPO_PUBLIC_PERPLEXITY_API_KEY in .env'
              : err.message
            : "couldn't reach the coach right now";
        markEntryError(id, msg);
      }
    },
    [markEntryError]
  );

  // Retry the estimate for an existing entry — re-uses its current `name` as
  // the description and flips it back to "thinking" while in flight.
  const retryEstimate = useCallback(
    async (id: number) => {
      let desc = '';
      setData((d) => ({
        ...d,
        today: d.today.map((e) => {
          if (e.id !== id) return e;
          desc = e.name;
          return { ...e, status: 'thinking', errorMessage: undefined };
        }),
      }));
      if (desc) await estimateAndResolve(id, desc);
    },
    [estimateAndResolve]
  );

  const setAppleProfile = useCallback(async (p: AppleProfile | null) => {
    setProfileState(p);
    try {
      if (p) await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));
      else await AsyncStorage.removeItem(PROFILE_KEY);
    } catch {}
    if (p?.name) {
      setData((d) => ({ ...d, user: { ...d.user, name: p.name as string } }));
    } else if (!p) {
      setData((d) => ({ ...d, user: { ...d.user, name: '' } }));
    }
  }, []);

  const completeOnboarding = useCallback(async (g: OnboardingGoal) => {
    setGoal(g);
    setOnboarded(true);
    try {
      await Promise.all([
        AsyncStorage.setItem(ONBOARDED_KEY, '1'),
        AsyncStorage.setItem(GOAL_KEY, g),
      ]);
    } catch {}
  }, []);

  const resetOnboarding = useCallback(async () => {
    setGoal(null);
    setOnboarded(false);
    try {
      await Promise.all([
        AsyncStorage.removeItem(ONBOARDED_KEY),
        AsyncStorage.removeItem(GOAL_KEY),
      ]);
    } catch {}
  }, []);

  // Re-apply the current schedule based on master + sub-toggles.
  const applySchedule = useCallback(
    async (master: boolean, nudge: boolean, eod: boolean) => {
      if (!master) {
        await cancelAllNotifs();
        return;
      }
      await Promise.all([
        nudge ? scheduleNotif('nudge') : cancelNotif('nudge'),
        eod ? scheduleNotif('endOfDay') : cancelNotif('endOfDay'),
      ]);
    },
    []
  );

  const enableNotifications = useCallback(async () => {
    const ok = await requestPermissions();
    setNotifPermission(ok);
    if (!ok) {
      setNotifMaster(false);
      try {
        await AsyncStorage.setItem(NOTIF_MASTER_KEY, '0');
      } catch {}
      return false;
    }
    setNotifMaster(true);
    try {
      await AsyncStorage.setItem(NOTIF_MASTER_KEY, '1');
    } catch {}
    await applySchedule(true, notifNudge, notifEndOfDay);
    return true;
  }, [applySchedule, notifNudge, notifEndOfDay]);

  const disableNotifications = useCallback(async () => {
    setNotifMaster(false);
    try {
      await AsyncStorage.setItem(NOTIF_MASTER_KEY, '0');
    } catch {}
    await cancelAllNotifs();
  }, []);

  const setNotifNudge = useCallback(
    async (on: boolean) => {
      setNotifNudgeState(on);
      try {
        await AsyncStorage.setItem(NOTIF_NUDGE_KEY, on ? '1' : '0');
      } catch {}
      if (notifMaster) {
        if (on) await scheduleNotif('nudge');
        else await cancelNotif('nudge');
      }
    },
    [notifMaster]
  );

  const setNotifEndOfDay = useCallback(
    async (on: boolean) => {
      setNotifEndOfDayState(on);
      try {
        await AsyncStorage.setItem(NOTIF_EOD_KEY, on ? '1' : '0');
      } catch {}
      if (notifMaster) {
        if (on) await scheduleNotif('endOfDay');
        else await cancelNotif('endOfDay');
      }
    },
    [notifMaster]
  );

  const setUnits = useCallback(async (u: Units) => {
    setUnitsState(u);
    try {
      await AsyncStorage.setItem(UNITS_KEY, u);
    } catch {}
  }, []);

  const addWeight = useCallback(
    async (lbs: number, opts?: { date?: string; note?: string }) => {
      const entry: WeightEntry = {
        id: Date.now(),
        date: opts?.date ?? dayKey(),
        value: lbs,
        note: opts?.note,
      };
      setWeights((w) => {
        // Replace existing entry for the same day so we keep one per day; also
        // sort ascending by date so trend math is straightforward.
        const filtered = w.filter((x) => x.date !== entry.date);
        return [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date));
      });
      return entry;
    },
    []
  );

  const deleteWeight = useCallback(async (id: number) => {
    setWeights((w) => w.filter((x) => x.id !== id));
  }, []);

  const startWorkout = useCallback(async (name?: string) => {
    const w: Workout = {
      id: Date.now(),
      date: dayKey(),
      name: name?.trim() || defaultWorkoutName(),
      exercises: [],
      startedAt: Date.now(),
    };
    setWorkouts((prev) => [...prev, w]);
    setActiveWorkoutId(w.id);
    return w;
  }, []);

  const addExerciseToWorkout = useCallback(
    (workoutId: number, exerciseId: string) => {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id !== workoutId
            ? w
            : {
                ...w,
                exercises: [
                  ...w.exercises,
                  {
                    id: Date.now() + Math.floor(Math.random() * 1000),
                    exerciseId,
                    sets: [{ weight: 0, reps: 0, done: false }],
                  },
                ],
              }
        )
      );
    },
    []
  );

  const updateSet = useCallback(
    (workoutId: number, exerciseLocalId: number, setIndex: number, set: Partial<WorkoutSet>) => {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id !== workoutId
            ? w
            : {
                ...w,
                exercises: w.exercises.map((e) =>
                  e.id !== exerciseLocalId
                    ? e
                    : {
                        ...e,
                        sets: e.sets.map((s, i) =>
                          i === setIndex ? { ...s, ...set } : s
                        ),
                      }
                ),
              }
        )
      );
    },
    []
  );

  const addSet = useCallback((workoutId: number, exerciseLocalId: number) => {
    setWorkouts((prev) =>
      prev.map((w) =>
        w.id !== workoutId
          ? w
          : {
              ...w,
              exercises: w.exercises.map((e) => {
                if (e.id !== exerciseLocalId) return e;
                // New set defaults to the prior set's values (typical lyftr/Hevy pattern).
                const last = e.sets[e.sets.length - 1] ?? { weight: 0, reps: 0, done: false };
                return {
                  ...e,
                  sets: [...e.sets, { weight: last.weight, reps: last.reps, done: false }],
                };
              }),
            }
      )
    );
  }, []);

  const removeSet = useCallback(
    (workoutId: number, exerciseLocalId: number, setIndex: number) => {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id !== workoutId
            ? w
            : {
                ...w,
                exercises: w.exercises.map((e) =>
                  e.id !== exerciseLocalId
                    ? e
                    : { ...e, sets: e.sets.filter((_, i) => i !== setIndex) }
                ),
              }
        )
      );
    },
    []
  );

  const removeExercise = useCallback((workoutId: number, exerciseLocalId: number) => {
    setWorkouts((prev) =>
      prev.map((w) =>
        w.id !== workoutId
          ? w
          : { ...w, exercises: w.exercises.filter((e) => e.id !== exerciseLocalId) }
      )
    );
  }, []);

  const finishWorkout = useCallback(async (workoutId: number) => {
    setWorkouts((prev) =>
      prev.map((w) =>
        w.id !== workoutId ? w : { ...w, endedAt: Date.now() }
      )
    );
    setActiveWorkoutId((curr) => (curr === workoutId ? null : curr));
  }, []);

  const discardWorkout = useCallback(async (workoutId: number) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
    setActiveWorkoutId((curr) => (curr === workoutId ? null : curr));
  }, []);

  const value = useMemo(
    () => ({
      data,
      appendLogged,
      appendThinking,
      resolveEntry,
      updateEntry,
      deleteEntry,
      retryEstimate,
      estimateAndResolve,
      hasNutritionApi: hasApiKey(),
      profile,
      setAppleProfile,
      onboarded,
      goal,
      completeOnboarding,
      resetOnboarding,
      notifPermission,
      notifMaster,
      notifNudge,
      notifEndOfDay,
      enableNotifications,
      disableNotifications,
      setNotifNudge,
      setNotifEndOfDay,
      units,
      setUnits,
      weights,
      addWeight,
      deleteWeight,
      workouts,
      activeWorkoutId,
      startWorkout,
      addExerciseToWorkout,
      updateSet,
      addSet,
      removeSet,
      removeExercise,
      finishWorkout,
      discardWorkout,
    }),
    [
      data,
      appendLogged,
      appendThinking,
      resolveEntry,
      updateEntry,
      deleteEntry,
      retryEstimate,
      estimateAndResolve,
      profile,
      setAppleProfile,
      onboarded,
      goal,
      completeOnboarding,
      resetOnboarding,
      notifPermission,
      notifMaster,
      notifNudge,
      notifEndOfDay,
      enableNotifications,
      disableNotifications,
      setNotifNudge,
      setNotifEndOfDay,
      units,
      setUnits,
      weights,
      addWeight,
      deleteWeight,
      workouts,
      activeWorkoutId,
      startWorkout,
      addExerciseToWorkout,
      updateSet,
      addSet,
      removeSet,
      removeExercise,
      finishWorkout,
      discardWorkout,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used within StoreProvider');
  return v;
}
