import {
  type DbResult,
  AUTH_NETWORK_MESSAGE,
  donationYearFromInput,
  failureFrom,
  invalidInputResult,
  networkResult,
  annualSettingsFromRow,
  annualSettingsToRow,
} from "@/lib/db-map";
import { createClient } from "@/lib/supabase/client";
import type { AnnualSettings } from "@/lib/types";

async function getAuthenticatedUserId(): Promise<DbResult<string>> {
  try {
    const { data, error } = await createClient().auth.getUser();
    if (error || !data.user) return { ok: false, message: "ログインが必要です" };
    return { ok: true, data: data.user.id };
  } catch {
    return { ok: false, message: AUTH_NETWORK_MESSAGE };
  }
}

export async function listAnnualSettingYears(): Promise<DbResult<number[]>> {
  const userIdResult = await getAuthenticatedUserId();
  if (!userIdResult.ok) return userIdResult;

  try {
    const { data, error } = await createClient()
      .from("annual_settings")
      .select("donation_year")
      .eq("user_id", userIdResult.data);
    if (error) return failureFrom(error, "read");
    const years: number[] = [];
    for (const row of data ?? []) {
      const year = donationYearFromInput(row.donation_year);
      if (year !== null && !years.includes(year)) years.push(year);
    }
    return { ok: true, data: years };
  } catch {
    return networkResult("read");
  }
}

export async function getAnnualSettings(
  donationYear: number,
): Promise<DbResult<AnnualSettings | null>> {
  const year = donationYearFromInput(donationYear);
  if (year === null) return invalidInputResult();

  const userIdResult = await getAuthenticatedUserId();
  if (!userIdResult.ok) return userIdResult;

  try {
    const { data, error } = await createClient()
      .from("annual_settings")
      .select("*")
      .eq("user_id", userIdResult.data)
      .eq("donation_year", year)
      .maybeSingle();
    if (error) return failureFrom(error, "read");
    if (!data) return { ok: true, data: null };
    const annualSettings = annualSettingsFromRow(data);
    if (!annualSettings) return invalidInputResult();
    return { ok: true, data: annualSettings };
  } catch {
    return networkResult("read");
  }
}

export async function saveAnnualSettings(
  annualSettings: AnnualSettings,
): Promise<DbResult<AnnualSettings>> {
  const userIdResult = await getAuthenticatedUserId();
  if (!userIdResult.ok) return userIdResult;
  const row = annualSettingsToRow(annualSettings, userIdResult.data);
  if (!row) return invalidInputResult();

  try {
    const { data, error } = await createClient()
      .from("annual_settings")
      .upsert(row, { onConflict: "user_id,donation_year" })
      .select("*")
      .single();
    if (error) return failureFrom(error, "save");
    if (!data) return invalidInputResult();
    const saved = annualSettingsFromRow(data);
    if (!saved) return invalidInputResult();
    return { ok: true, data: saved };
  } catch {
    return networkResult("save");
  }
}
