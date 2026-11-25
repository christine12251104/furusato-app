import { seedDonations } from "@/lib/seed";
import { defaultSettings, type Account, type Donation, type Settings } from "@/lib/types";

const STORAGE_KEY = "furulog-state-v1";

export type PersistedState = {
  account: Account | null;
  sessionEmail: string | null;
  donations: Donation[];
  settings: Settings;
};

export function emptyState(): PersistedState {
  return {
    account: null,
    sessionEmail: null,
    donations: seedDonations,
    settings: defaultSettings,
  };
}

export function loadState(): PersistedState {
  if (typeof window === "undefined") return emptyState();

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyState();

  try {
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      account: parsed.account ? { ...parsed.account, nickname: parsed.account.nickname ?? "" } : null,
      sessionEmail: parsed.sessionEmail ?? null,
      donations: Array.isArray(parsed.donations) ? parsed.donations : seedDonations,
      settings: { ...defaultSettings, ...parsed.settings },
    };
  } catch {
    return emptyState();
  }
}

export function saveState(state: PersistedState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
