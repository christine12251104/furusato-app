"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { emptyState, loadState, saveState, type PersistedState } from "@/lib/storage";
import type { Donation, Settings } from "@/lib/types";

type AppContextValue = {
  ready: boolean;
  account: PersistedState["account"];
  sessionEmail: string | null;
  donations: Donation[];
  settings: Settings;
  signIn: (email: string, password: string) => string | null;
  signUp: (email: string, password: string, nickname: string) => void;
  signOut: () => void;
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

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      account: state.account,
      sessionEmail: state.sessionEmail,
      donations: state.donations,
      settings: state.settings,
      signIn(email, password) {
        const snapshot = getSnapshot();
        const normalized = email.trim().toLowerCase();
        if (!snapshot.account || snapshot.account.email !== normalized || snapshot.account.password !== password) {
          return "メールアドレスまたはパスワードが正しくありません";
        }
        emit({ ...snapshot, sessionEmail: normalized });
        return null;
      },
      signUp(email, password, nickname) {
        const snapshot = getSnapshot();
        const normalized = email.trim().toLowerCase();
        emit({
          ...snapshot,
          account: { nickname: nickname.trim(), email: normalized, password },
          sessionEmail: normalized,
        });
      },
      signOut() {
        emit({ ...getSnapshot(), sessionEmail: null });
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
    [ready, state],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
