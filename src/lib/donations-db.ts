import {
  type DbResult,
  type DonationInput,
  type DonationWriteRow,
  donationFromRow,
  donationIdFromRoute,
  donationToRow,
  AUTH_NETWORK_MESSAGE,
  failureFrom,
  invalidInputResult,
  networkResult,
  notFoundResult,
} from "@/lib/db-map";
import { createClient } from "@/lib/supabase/client";
import type { Donation } from "@/lib/types";

async function getAuthenticatedUserId(): Promise<DbResult<string>> {
  try {
    const { data, error } = await createClient().auth.getUser();
    if (error || !data.user) return { ok: false, message: "ログインが必要です" };
    return { ok: true, data: data.user.id };
  } catch {
    return { ok: false, message: AUTH_NETWORK_MESSAGE };
  }
}

function toDonationWriteRow(input: DonationInput, userId: string): DbResult<DonationWriteRow> {
  const row = donationToRow(input, userId);
  if (!row) return invalidInputResult();
  return { ok: true, data: row };
}

export async function listDonations(): Promise<DbResult<Donation[]>> {
  const userIdResult = await getAuthenticatedUserId();
  if (!userIdResult.ok) return userIdResult;

  try {
    const { data, error } = await createClient()
      .from("donations")
      .select("*")
      .eq("user_id", userIdResult.data);
    if (error) return failureFrom(error, "read");
    if (!Array.isArray(data)) return invalidInputResult();
    const donations: Donation[] = [];
    for (const row of data) {
      const donation = donationFromRow(row);
      if (!donation) return invalidInputResult();
      donations.push(donation);
    }
    return { ok: true, data: donations };
  } catch {
    return networkResult("read");
  }
}

export async function getDonation(id: string): Promise<DbResult<Donation>> {
  const numericId = donationIdFromRoute(id);
  if (numericId === null) return notFoundResult();

  const userIdResult = await getAuthenticatedUserId();
  if (!userIdResult.ok) return userIdResult;

  try {
    const { data, error } = await createClient()
      .from("donations")
      .select("*")
      .eq("id", numericId)
      .eq("user_id", userIdResult.data)
      .maybeSingle();
    if (error) return failureFrom(error, "read");
    if (!data) return notFoundResult();
    const donation = donationFromRow(data);
    if (!donation) return invalidInputResult();
    return { ok: true, data: donation };
  } catch {
    return networkResult("read");
  }
}

export async function createDonation(input: DonationInput): Promise<DbResult<Donation>> {
  const userIdResult = await getAuthenticatedUserId();
  if (!userIdResult.ok) return userIdResult;
  const row = toDonationWriteRow(input, userIdResult.data);
  if (!row.ok) return row;

  try {
    const { data, error } = await createClient()
      .from("donations")
      .insert(row.data)
      .select("*")
      .single();
    if (error) return failureFrom(error, "save");
    if (!data) return invalidInputResult();
    const donation = donationFromRow(data);
    if (!donation) return invalidInputResult();
    return { ok: true, data: donation };
  } catch {
    return networkResult("save");
  }
}

export async function updateDonation(
  id: string,
  input: DonationInput,
): Promise<DbResult<Donation>> {
  const numericId = donationIdFromRoute(id);
  if (numericId === null) return notFoundResult();

  const userIdResult = await getAuthenticatedUserId();
  if (!userIdResult.ok) return userIdResult;
  const row = toDonationWriteRow(input, userIdResult.data);
  if (!row.ok) return row;
  const changes = {
    donation_date: row.data.donation_date,
    municipality: row.data.municipality,
    donation_amount: row.data.donation_amount,
    has_gift: row.data.has_gift,
    gift_name: row.data.gift_name,
    expected_arrival_date: row.data.expected_arrival_date,
    portal_site: row.data.portal_site,
    application_completed: row.data.application_completed,
    gift_received: row.data.gift_received,
    memo: row.data.memo,
  };

  try {
    const { data, error } = await createClient()
      .from("donations")
      .update(changes)
      .eq("id", numericId)
      .eq("user_id", userIdResult.data)
      .select("*")
      .maybeSingle();
    if (error) return failureFrom(error, "save");
    if (!data) return notFoundResult();
    const donation = donationFromRow(data);
    if (!donation) return invalidInputResult();
    return { ok: true, data: donation };
  } catch {
    return networkResult("save");
  }
}

export async function deleteDonation(id: string): Promise<DbResult<null>> {
  const numericId = donationIdFromRoute(id);
  if (numericId === null) return notFoundResult();

  const userIdResult = await getAuthenticatedUserId();
  if (!userIdResult.ok) return userIdResult;

  try {
    const { data, error } = await createClient()
      .from("donations")
      .delete()
      .eq("id", numericId)
      .eq("user_id", userIdResult.data)
      .select("id");
    if (error) return failureFrom(error, "delete");
    if (!Array.isArray(data) || data.length === 0) return notFoundResult();
    return { ok: true, data: null };
  } catch {
    return networkResult("delete");
  }
}
