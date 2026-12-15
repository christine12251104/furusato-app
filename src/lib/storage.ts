import { seedDonations } from "@/lib/seed";
import { defaultSettings, type Account, type Donation, type Settings } from "@/lib/types";

const STORAGE_KEY = "furulog-state-v1";
const SELECTED_YEAR_KEY = "furulog-selected-year";

export function loadSelectedYear(): number | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SELECTED_YEAR_KEY);
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const year = Number(raw);
  if (!Number.isSafeInteger(year) || year < 2000 || year > 32767) return null;
  return year;
}

export function saveSelectedYear(year: number) {
  window.localStorage.setItem(SELECTED_YEAR_KEY, String(year));
}

export type PersistedState = {
  account: Account | null;
  donations: Donation[];
  settings: Settings;
};

export function emptyState(): PersistedState {
  return {
    account: null,
    donations: seedDonations,
    settings: defaultSettings,
  };
}

function accountFromStorage(value: unknown): { account: Account | null; hadPassword: boolean } {
  if (!value || typeof value !== "object") return { account: null, hadPassword: false };
  const record = value as Record<string, unknown>;
  return {
    account: {
      nickname: typeof record.nickname === "string" ? record.nickname : "",
      email: typeof record.email === "string" ? record.email : "",
    },
    hadPassword: Object.prototype.hasOwnProperty.call(record, "password"),
  };
}

function accountForStorage(account: Account | null): Account | null {
  if (!account) return null;
  return {
    nickname: account.nickname,
    email: account.email,
  };
}

export function loadState(): PersistedState {
  if (typeof window === "undefined") return emptyState();

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyState();

  try {
    const parsed = JSON.parse(raw) as { account?: unknown; donations?: unknown; settings?: Partial<Settings> };
    const { account, hadPassword } = accountFromStorage(parsed.account);
    const state: PersistedState = {
      account,
      donations: Array.isArray(parsed.donations) ? parsed.donations : seedDonations,
      settings: { ...defaultSettings, ...parsed.settings },
    };
    if (hadPassword) saveState(state);
    return state;
  } catch {
    return emptyState();
  }
}

export function saveState(state: PersistedState) {
  const stored: PersistedState = {
    account: accountForStorage(state.account),
    donations: state.donations,
    settings: state.settings,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}
