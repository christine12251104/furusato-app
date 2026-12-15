import {
  type DbResult,
  donationYearFromInput,
  failureFrom,
  inputResult,
  settingsFromRow,
  settingsToRow,
} from "@/lib/db-map";
import { createClient } from "@/lib/supabase/client";
import type { Settings } from "@/lib/types";

const NETWORK_MESSAGE = "保存できませんでした。通信を確認してください";

async function requireUserId(): Promise<DbResult<string>> {
  try {
    const { data, error } = await createClient().auth.getUser();
    if (error || !data.user) return { ok: false, message: "ログインが必要です" };
    return { ok: true, data: data.user.id };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}

export async function listAnnualSettingYears(): Promise<DbResult<number[]>> {
  const user = await requireUserId();
  if (!user.ok) return user;

  try {
    const { data, error } = await createClient()
      .from("annual_settings")
      .select("donation_year")
      .eq("user_id", user.data);
    if (error) return failureFrom(error);
    const years: number[] = [];
    for (const row of data ?? []) {
      const year = donationYearFromInput(row.donation_year);
      if (year !== null && !years.includes(year)) years.push(year);
    }
    return { ok: true, data: years };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}

export async function getAnnualSettings(donationYear: number): Promise<DbResult<Settings | null>> {
  const year = donationYearFromInput(donationYear);
  if (year === null) return inputResult();

  const user = await requireUserId();
  if (!user.ok) return user;

  try {
    const { data, error } = await createClient()
      .from("annual_settings")
      .select("*")
      .eq("user_id", user.data)
      .eq("donation_year", year)
      .maybeSingle();
    if (error) return failureFrom(error);
    if (!data) return { ok: true, data: null };
    const settings = settingsFromRow(data);
    if (!settings) return inputResult();
    return { ok: true, data: settings };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}

export async function saveAnnualSettings(settings: Settings): Promise<DbResult<Settings>> {
  const user = await requireUserId();
  if (!user.ok) return user;
  const row = settingsToRow(settings, user.data);
  if (!row) return inputResult();

  try {
    const { data, error } = await createClient()
      .from("annual_settings")
      .upsert(row, { onConflict: "user_id,donation_year" })
      .select("*")
      .single();
    if (error) return failureFrom(error);
    const saved = settingsFromRow(data);
    if (!saved) return inputResult();
    return { ok: true, data: saved };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}
