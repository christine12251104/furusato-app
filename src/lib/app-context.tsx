"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { User } from "@supabase/supabase-js";
import { getAnnualSettings, listAnnualSettingYears } from "@/lib/annual-settings-db";
import { donationYearFromInput, type DbResult } from "@/lib/db-map";
import { listDonations } from "@/lib/donations-db";
import { donationYear } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { defaultAnnualSettings, type AnnualSettings } from "@/lib/types";

export type SignUpResult =
  { status: "signed-in" } | { status: "confirm-email" } | { status: "error"; message: string };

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
  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    /already registered|already exists/i.test(message)
  ) {
    return "このメールアドレスは登録済みです";
  }
  if (code === "over_request_rate_limit" || /rate limit/i.test(message)) {
    return "しばらく待ってから、もう一度登録してください";
  }
  return "登録できませんでした。入力内容を確認してください";
}

type AppContextValue = {
  hydrated: boolean;
  authReady: boolean;
  authUser: User | null;
  annualSettings: AnnualSettings;
  selectedYear: number | null;
  annualSettingsLoading: boolean;
  annualSettingsError: string;
  selectYear: (year: number) => void;
  replaceAnnualSettings: (annualSettings: AnnualSettings) => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, nickname: string) => Promise<SignUpResult>;
  signOut: () => Promise<SignOutResult>;
};

type AnnualSettingsState = {
  annualSettings: AnnualSettings;
};

function defaultAnnualSettingsState(): AnnualSettingsState {
  return { annualSettings: defaultAnnualSettings };
}

let current = defaultAnnualSettingsState();
const listeners = new Set<() => void>();
const serverSnapshot = defaultAnnualSettingsState();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function writeAnnualSettings(annualSettings: AnnualSettings) {
  current = { ...getSnapshot(), annualSettings };
  listeners.forEach((listener) => listener());
}

function annualSettingsForYear(
  year: number,
  annualSettings: AnnualSettings | null,
): AnnualSettings {
  if (annualSettings) return annualSettings;
  return { ...defaultAnnualSettings, donationYear: year };
}

function yearsFromDonations(donations: { date: string }[]) {
  const years: number[] = [];
  for (const item of donations) {
    const raw = donationYear(item.date);
    const year = raw === null ? null : donationYearFromInput(raw);
    if (year !== null && !years.includes(year)) years.push(year);
  }
  return years;
}

async function resolveInitialYear(): Promise<DbResult<number>> {
  const [settingYears, donations] = await Promise.all([listAnnualSettingYears(), listDonations()]);
  if (!settingYears.ok && !donations.ok) return settingYears;

  const years = [
    ...(settingYears.ok ? settingYears.data : []),
    ...(donations.ok ? yearsFromDonations(donations.data) : []),
  ];
  if (years.length === 0) return { ok: true, data: defaultAnnualSettings.donationYear };
  return { ok: true, data: Math.max(...years) };
}

function getSnapshot() {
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
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [annualSettingsLoading, setAnnualSettingsLoading] = useState(true);
  const [annualSettingsError, setAnnualSettingsError] = useState("");
  const [selectedYearUserId, setSelectedYearUserId] = useState<string | null>(null);
  // ログイン確認と年次設定の取得は非同期です。
  // 画面を離れたり年を切り替えたりしたあと、古い応答が新しい状態を上書きしないよう、開始時の番号と一致する応答だけを採用します。
  const authGeneration = useRef(0);
  const annualSettingsGeneration = useRef(0);
  const annualSettingsUserId = authUser?.id ?? null;

  if (authReady && selectedYearUserId !== annualSettingsUserId) {
    setSelectedYearUserId(annualSettingsUserId);
    setSelectedYear(null);
    setAnnualSettingsLoading(annualSettingsUserId !== null);
    setAnnualSettingsError("");
  }

  function fetchAnnualSettings(year: number, generation: number, isActive: () => boolean) {
    setAnnualSettingsLoading(true);
    setAnnualSettingsError("");
    getAnnualSettings(year).then((result) => {
      if (!isActive() || annualSettingsGeneration.current !== generation) return;
      if (!result.ok) {
        setAnnualSettingsError(result.message);
        setAnnualSettingsLoading(false);
        return;
      }
      writeAnnualSettings(annualSettingsForYear(year, result.data));
      setAnnualSettingsError("");
      setAnnualSettingsLoading(false);
    });
  }

  useEffect(() => {
    // Supabase へ移す前にブラウザへ保存していたデータです。読む処理はないため、起動時に削除します。
    window.localStorage.removeItem("furulog-state-v1");
    window.localStorage.removeItem("furulog-selected-year");
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // 初回のログイン状態は直下の getUser() で確定する。ここでは INITIAL_SESSION を処理しない。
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
    if (!authReady || !annualSettingsUserId) return;
    let active = true;
    const generation = annualSettingsGeneration.current;
    resolveInitialYear().then((resolved) => {
      if (!active || annualSettingsGeneration.current !== generation) return;
      const year = resolved.ok ? resolved.data : defaultAnnualSettings.donationYear;
      setSelectedYear(year);
      if (!resolved.ok) {
        setAnnualSettingsError(resolved.message);
        setAnnualSettingsLoading(false);
        return;
      }
      getAnnualSettings(year).then((result) => {
        if (!active || annualSettingsGeneration.current !== generation) return;
        if (!result.ok) {
          setAnnualSettingsError(result.message);
          setAnnualSettingsLoading(false);
          return;
        }
        writeAnnualSettings(annualSettingsForYear(year, result.data));
        setAnnualSettingsError("");
        setAnnualSettingsLoading(false);
      });
    });
    return () => {
      active = false;
    };
  }, [authReady, annualSettingsUserId]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      authReady,
      authUser,
      annualSettings: state.annualSettings,
      selectedYear,
      annualSettingsLoading,
      annualSettingsError,
      selectYear(year) {
        const valid = donationYearFromInput(year);
        if (valid === null) return;
        if (valid === selectedYear && !annualSettingsLoading && !annualSettingsError) return;
        annualSettingsGeneration.current += 1;
        const generation = annualSettingsGeneration.current;
        setSelectedYear(valid);
        fetchAnnualSettings(valid, generation, () => true);
      },
      replaceAnnualSettings(annualSettings) {
        const year = donationYearFromInput(annualSettings.donationYear);
        annualSettingsGeneration.current += 1;
        writeAnnualSettings(annualSettings);
        if (year !== null) {
          setSelectedYear(year);
        }
        setAnnualSettingsError("");
        setAnnualSettingsLoading(false);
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
            options: {
              emailRedirectTo: `${window.location.origin}/auth/callback`,
              data: { nickname: nickname.trim() },
            },
          });
          if (error) return { status: "error" as const, message: signUpErrorMessage(error) };
          if (!data.session) return { status: "confirm-email" as const };
        } catch {
          return {
            status: "error" as const,
            message: "登録できませんでした。通信を確認してください",
          };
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
    }),
    [
      hydrated,
      authReady,
      authUser,
      state,
      selectedYear,
      annualSettingsLoading,
      annualSettingsError,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
