"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { getAnnualSettings } from "@/lib/annual-settings-db";
import { donationYearFromInput } from "@/lib/db-map";
import { emptyState, loadSelectedYear, loadState, saveSelectedYear, saveState, type PersistedState } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";
import { defaultSettings, type Donation, type Settings } from "@/lib/types";

export type SignUpResult =
  | { status: "signed-in" }
  | { status: "confirm-email" }
  | { status: "error"; message: string };

export type SignOutResult = { ok: true } | { ok: false; message: string };

const SIGN_IN_INVALID = "メールアドレスまたはパスワードが正しくありません";
const SIGN_IN_NETWORK = "通信に失敗しました。ネットワークを確認してもう一度お試しください";

function isSignInNetworkFailure(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const record = error as { name?: unknown; status?: unknown };
  if (record.name === "AuthRetryableFetchError") return true;
  return typeof record.status === "number" && (record.status === 0 || record.status >= 500);
}

function signUpErrorMessage(error: { code?: string; message?: string }) {
  const code = error.code ?? "";
  const message = error.message ?? "";
  if (code === "user_already_exists" || code === "email_exists" || /already registered|already exists/i.test(message)) {
    return "このメールアドレスは登録済みです";
  }
  if (code === "over_request_rate_limit" || /rate limit/i.test(message)) {
    return "しばらく待ってから、もう一度登録してください";
  }
  return "登録できませんでした。入力内容を確認してください";
}

type AppContextValue = {
  ready: boolean;
  authReady: boolean;
  authUser: User | null;
  account: PersistedState["account"];
  donations: Donation[];
  settings: Settings;
  selectedYear: number | null;
  settingsLoading: boolean;
  settingsError: string;
  selectYear: (year: number) => void;
  replaceSettings: (settings: Settings) => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, nickname: string) => Promise<SignUpResult>;
  signOut: () => Promise<SignOutResult>;
  saveSettings: (settings: Settings) => void;
  addDonation: (donation: Donation) => void;
  updateDonation: (donation: Donation) => void;
  removeDonation: (id: string) => void;
};

let current = emptyState();
let loaded = false;
const listeners = new Set<() => void>();
const serverSnapshot = emptyState();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit(next: PersistedState) {
  current = next;
  saveState(next);
  listeners.forEach((listener) => listener());
}

function writeSettings(settings: Settings) {
  current = { ...getSnapshot(), settings };
  listeners.forEach((listener) => listener());
}

function initialSelectedYear() {
  const stored = loadSelectedYear();
  if (stored !== null) return stored;
  const fromSettings = donationYearFromInput(loadState().settings.fiscalYear);
  if (fromSettings !== null) return fromSettings;
  return defaultSettings.fiscalYear;
}

function settingsForYear(year: number, settings: Settings | null): Settings {
  if (settings) return settings;
  return { ...defaultSettings, fiscalYear: year };
}

function getSnapshot() {
  if (!loaded) {
    current = loadState();
    loaded = true;
  }
  return current;
}

function getServerSnapshot() {
  return serverSnapshot;
}

function subscribeHydration() {
  return () => {};
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const ready = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState("");
  const authGeneration = useRef(0);
  const settingsGeneration = useRef(0);
  const settingsUserId = authUser?.id ?? null;

  function fetchAnnualSettings(year: number, generation: number, isActive: () => boolean) {
    setSettingsLoading(true);
    setSettingsError("");
    getAnnualSettings(year).then((result) => {
      if (!isActive() || settingsGeneration.current !== generation) return;
      if (!result.ok) {
        setSettingsError(result.message);
        setSettingsLoading(false);
        return;
      }
      writeSettings(settingsForYear(year, result.data));
      setSettingsError("");
      setSettingsLoading(false);
    });
  }

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === "INITIAL_SESSION") return;
      authGeneration.current += 1;
      setAuthUser(session?.user ?? null);
      setAuthReady(true);
    });

    const generationAtStart = authGeneration.current;
    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active || authGeneration.current !== generationAtStart) return;
        setAuthUser(error ? null : (data.user ?? null));
        setAuthReady(true);
      })
      .catch(() => {
        if (!active || authGeneration.current !== generationAtStart) return;
        setAuthUser(null);
        setAuthReady(true);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authReady || !settingsUserId) return;
    let active = true;
    const generation = settingsGeneration.current;
    const year = initialSelectedYear();
    setSelectedYear(year);
    fetchAnnualSettings(year, generation, () => active);
    return () => {
      active = false;
    };
  }, [authReady, settingsUserId]);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      authReady,
      authUser,
      account: state.account,
      donations: state.donations,
      settings: state.settings,
      selectedYear,
      settingsLoading,
      settingsError,
      selectYear(year) {
        const valid = donationYearFromInput(year);
        if (valid === null) return;
        if (valid === selectedYear && !settingsLoading && !settingsError) return;
        settingsGeneration.current += 1;
        const generation = settingsGeneration.current;
        setSelectedYear(valid);
        saveSelectedYear(valid);
        fetchAnnualSettings(valid, generation, () => true);
      },
      replaceSettings(settings) {
        const year = donationYearFromInput(settings.fiscalYear);
        settingsGeneration.current += 1;
        writeSettings(settings);
        if (year !== null) {
          setSelectedYear(year);
          saveSelectedYear(year);
        }
        setSettingsError("");
        setSettingsLoading(false);
      },
      async signIn(email, password) {
        const normalized = email.trim().toLowerCase();
        try {
          const { error } = await createClient().auth.signInWithPassword({
            email: normalized,
            password,
          });
          if (error) return isSignInNetworkFailure(error) ? SIGN_IN_NETWORK : SIGN_IN_INVALID;
        } catch {
          return SIGN_IN_NETWORK;
        }
        return null;
      },
      async signUp(email, password, nickname) {
        const normalized = email.trim().toLowerCase();
        try {
          const { data, error } = await createClient().auth.signUp({
            email: normalized,
            password,
            options: { data: { nickname: nickname.trim() } },
          });
          if (error) return { status: "error" as const, message: signUpErrorMessage(error) };
          if (!data.session) return { status: "confirm-email" as const };
        } catch {
          return { status: "error" as const, message: "登録できませんでした。通信を確認してください" };
        }
        return { status: "signed-in" as const };
      },
      async signOut() {
        const failed = "ログアウトできませんでした。通信を確認してください";
        try {
          const { error } = await createClient().auth.signOut();
          if (error) return { ok: false as const, message: failed };
        } catch {
          return { ok: false as const, message: failed };
        }
        return { ok: true as const };
      },
      saveSettings(settings) {
        emit({ ...getSnapshot(), settings });
      },
      addDonation(donation) {
        const snapshot = getSnapshot();
        emit({ ...snapshot, donations: [donation, ...snapshot.donations] });
      },
      updateDonation(donation) {
        const snapshot = getSnapshot();
        emit({
          ...snapshot,
          donations: snapshot.donations.map((item) => (item.id === donation.id ? donation : item)),
        });
      },
      removeDonation(id) {
        const snapshot = getSnapshot();
        emit({ ...snapshot, donations: snapshot.donations.filter((item) => item.id !== id) });
      },
    }),
    [ready, authReady, authUser, state, selectedYear, settingsLoading, settingsError],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
