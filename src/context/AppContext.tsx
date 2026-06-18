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
import type {
  AuthProvider,
  CategorySlug,
  MoodSlug,
  PlanId,
  User,
} from "@/lib/types";

export const FREE_READ_LIMIT = 3;

interface PersistedState {
  user: User | null;
  readSlugs: string[];
  savedSlugs: string[];
  mood: MoodSlug | null;
  path: CategorySlug | null;
  streak: number;
  lastReadDate: string | null;
  /** Per-article reflective reaction, keyed by slug. */
  reactions: Record<string, string>;
}

const initialState: PersistedState = {
  user: null,
  readSlugs: [],
  savedSlugs: [],
  mood: null,
  path: null,
  streak: 0,
  lastReadDate: null,
  reactions: {},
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
  login: (name: string, email: string, provider?: AuthProvider) => void;
  signup: (name: string, email: string, provider?: AuthProvider) => void;
  /** A one-tap mock Google sign-in for the prototype. */
  googleLogin: () => void;
  logout: () => void;
  subscribe: (plan: PlanId) => void;
  /** Set the membership to lapse at period end (keeps access until then). */
  cancelMembership: () => void;
  /** Undo a pending cancellation. */
  resumeMembership: () => void;
  /** The reader's private reaction to a piece, if any. */
  getReaction: (slug: string) => string | null;
  /** Toggle a reaction on a piece (choosing the same one clears it). */
  setReaction: (slug: string, key: string) => void;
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

  // A cancelled member still reads freely until the period lapses, so access
  // tracks "has a paid plan", not the active/cancelled flag.
  const isSubscribed = !!state.user && state.user.plan !== "free";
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
  const login = useCallback(
    (name: string, email: string, provider: AuthProvider = "email") => {
      setState((p) => ({
        ...p,
        user: {
          ...p.user,
          name,
          email,
          provider,
          plan: p.user?.plan ?? "free",
        },
      }));
    },
    [],
  );

  const signup = useCallback(
    (name: string, email: string, provider: AuthProvider = "email") => {
      setState((p) => ({
        ...p,
        user: {
          ...p.user,
          name,
          email,
          provider,
          plan: p.user?.plan ?? "free",
        },
      }));
    },
    [],
  );

  // TODO(auth): Swap for a real OAuth flow. The prototype just fills a plausible
  // Google identity so the signed-in experience can be explored.
  const googleLogin = useCallback(() => {
    setState((p) => ({
      ...p,
      user: {
        name: p.user?.name ?? "Aanya",
        email: p.user?.email ?? "aanya@gmail.com",
        provider: "google",
        plan: p.user?.plan ?? "free",
        membershipStatus: p.user?.membershipStatus,
        memberSince: p.user?.memberSince,
      },
    }));
  }, []);

  const logout = useCallback(() => {
    setState((p) => ({ ...p, user: null }));
  }, []);

  // TODO(payments): Wire this to Stripe/Razorpay checkout + webhook so the plan
  // is set by a verified payment, not a button click. This mock flips it locally.
  const subscribe = useCallback((plan: PlanId) => {
    setState((p) => {
      const base: User = p.user ?? { name: "Friend", email: "", plan: "free" };
      return {
        ...p,
        user: {
          ...base,
          plan,
          membershipStatus: "active",
          memberSince: base.memberSince ?? Date.now(),
        },
      };
    });
  }, []);

  const cancelMembership = useCallback(() => {
    setState((p) =>
      p.user ? { ...p, user: { ...p.user, membershipStatus: "cancelled" } } : p,
    );
  }, []);

  const resumeMembership = useCallback(() => {
    setState((p) =>
      p.user && p.user.plan !== "free"
        ? { ...p, user: { ...p.user, membershipStatus: "active" } }
        : p,
    );
  }, []);

  const getReaction = useCallback(
    (slug: string) => state.reactions[slug] ?? null,
    [state.reactions],
  );

  const setReaction = useCallback((slug: string, key: string) => {
    setState((p) => {
      const reactions = { ...p.reactions };
      if (reactions[slug] === key) delete reactions[slug];
      else reactions[slug] = key;
      return { ...p, reactions };
    });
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
      googleLogin,
      logout,
      subscribe,
      cancelMembership,
      resumeMembership,
      getReaction,
      setReaction,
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
      googleLogin,
      logout,
      subscribe,
      cancelMembership,
      resumeMembership,
      getReaction,
      setReaction,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within <AppProvider>");
  return ctx;
}
