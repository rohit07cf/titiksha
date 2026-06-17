"use client";

// The quiet keeper of the reader's state: who they are, what they've read,
// what they've saved, and how gently the paywall should appear.
//
// Everything here is mock + localStorage for the prototype. The integration
// seams (auth, database, payments) are marked with TODO comments.

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  STORAGE_KEY,
  readJSON,
  writeJSON,
  today,
  daysBetween,
} from "@/lib/storage";
import type { CategorySlug, MoodSlug, PlanId, User } from "@/lib/types";

export const FREE_READ_LIMIT = 3;

interface PersistedState {
  user: User | null;
  readSlugs: string[];
  savedSlugs: string[];
  mood: MoodSlug | null;
  path: CategorySlug | null;
  streak: number;
  lastReadDate: string | null;
}

const initialState: PersistedState = {
  user: null,
  readSlugs: [],
  savedSlugs: [],
  mood: null,
  path: null,
  streak: 0,
  lastReadDate: null,
};

interface AppContextValue extends PersistedState {
  hydrated: boolean;
  freeReadsUsed: number;
  freeReadsLeft: number;
  isSubscribed: boolean;
  /** Has this exact blog already been opened (so it stays free to revisit)? */
  hasRead: (slug: string) => boolean;
  isSaved: (slug: string) => boolean;
  /** Can the reader open this blog right now, given the free limit? */
  canRead: (slug: string) => boolean;
  /** Record a read (updates the counter and the reading streak). */
  markRead: (slug: string) => void;
  toggleSave: (slug: string) => void;
  setMood: (mood: MoodSlug | null) => void;
  setPath: (path: CategorySlug | null) => void;
  login: (name: string, email: string) => void;
  signup: (name: string, email: string) => void;
  logout: () => void;
  subscribe: (plan: PlanId) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  // Rehydrate from localStorage on mount (client only).
  useEffect(() => {
    setState(readJSON<PersistedState>(STORAGE_KEY, initialState));
    setHydrated(true);
  }, []);

  // Persist on every change, once hydrated.
  useEffect(() => {
    if (hydrated) writeJSON(STORAGE_KEY, state);
  }, [state, hydrated]);

  const isSubscribed = state.user?.plan === "monthly" || state.user?.plan === "premium";
  const freeReadsUsed = state.readSlugs.length;
  const freeReadsLeft = Math.max(0, FREE_READ_LIMIT - freeReadsUsed);

  const hasRead = useCallback(
    (slug: string) => state.readSlugs.includes(slug),
    [state.readSlugs],
  );

  const isSaved = useCallback(
    (slug: string) => state.savedSlugs.includes(slug),
    [state.savedSlugs],
  );

  const canRead = useCallback(
    (slug: string) => {
      if (isSubscribed) return true; // members read freely
      if (state.readSlugs.includes(slug)) return true; // already-opened stays open
      return state.readSlugs.length < FREE_READ_LIMIT; // the 4th *new* one is gated
    },
    [isSubscribed, state.readSlugs],
  );

  const markRead = useCallback(
    (slug: string) => {
      setState((prev) => {
        if (prev.readSlugs.includes(slug)) return prev; // count each piece once

        // Gentle, forgiving streak: +1 on a new day, unbroken if it's the
        // next day; reset to 1 if a day was skipped.
        const t = today();
        let streak = prev.streak;
        if (prev.lastReadDate !== t) {
          const gap = prev.lastReadDate ? daysBetween(prev.lastReadDate, t) : 1;
          streak = gap === 1 ? prev.streak + 1 : 1;
        }

        return {
          ...prev,
          readSlugs: [...prev.readSlugs, slug],
          streak: Math.max(streak, 1),
          lastReadDate: t,
        };
      });
    },
    [],
  );

  const toggleSave = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      savedSlugs: prev.savedSlugs.includes(slug)
        ? prev.savedSlugs.filter((s) => s !== slug)
        : [...prev.savedSlugs, slug],
    }));
  }, []);

  const setMood = useCallback(
    (mood: MoodSlug | null) => setState((p) => ({ ...p, mood })),
    [],
  );
  const setPath = useCallback(
    (path: CategorySlug | null) => setState((p) => ({ ...p, path })),
    [],
  );

  // TODO(auth): Replace mock login/signup with real authentication
  // (e.g. NextAuth / Clerk / a custom API). For now we simply remember a name.
  const login = useCallback((name: string, email: string) => {
    setState((p) => ({
      ...p,
      user: { name, email, plan: p.user?.plan ?? "free" },
    }));
  }, []);

  const signup = useCallback((name: string, email: string) => {
    setState((p) => ({
      ...p,
      user: { name, email, plan: p.user?.plan ?? "free" },
    }));
  }, []);

  const logout = useCallback(() => {
    setState((p) => ({ ...p, user: null }));
  }, []);

  // TODO(payments): Wire this to Stripe/Razorpay checkout + webhook so the plan
  // is set by a verified payment, not a button click. This mock flips it locally.
  const subscribe = useCallback((plan: PlanId) => {
    setState((p) => ({
      ...p,
      user: p.user
        ? { ...p.user, plan }
        : // allow a graceful "subscribe then we'll get your details" demo flow
          { name: "Friend", email: "", plan },
    }));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      hydrated,
      freeReadsUsed,
      freeReadsLeft,
      isSubscribed,
      hasRead,
      isSaved,
      canRead,
      markRead,
      toggleSave,
      setMood,
      setPath,
      login,
      signup,
      logout,
      subscribe,
    }),
    [
      state,
      hydrated,
      freeReadsUsed,
      freeReadsLeft,
      isSubscribed,
      hasRead,
      isSaved,
      canRead,
      markRead,
      toggleSave,
      setMood,
      setPath,
      login,
      signup,
      logout,
      subscribe,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within <AppProvider>");
  return ctx;
}
