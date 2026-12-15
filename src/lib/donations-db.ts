import {
  type DbResult,
  type DonationInput,
  type DonationWriteRow,
  donationFromRow,
  donationIdFromRoute,
  donationToRow,
  failureFrom,
  inputResult,
  notFoundResult,
} from "@/lib/db-map";
import { createClient } from "@/lib/supabase/client";
import type { Donation } from "@/lib/types";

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

function writeRow(input: DonationInput, userId: string): DbResult<DonationWriteRow> {
  const row = donationToRow(input, userId);
  if (!row) return inputResult();
  return { ok: true, data: row };
}

export async function listDonations(): Promise<DbResult<Donation[]>> {
  const user = await requireUserId();
  if (!user.ok) return user;

  try {
    const { data, error } = await createClient().from("donations").select("*").eq("user_id", user.data);
    if (error) return failureFrom(error);
    if (!Array.isArray(data)) return inputResult();
    const donations: Donation[] = [];
    for (const row of data) {
      const donation = donationFromRow(row);
      if (!donation) return inputResult();
      donations.push(donation);
    }
    return { ok: true, data: donations };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}

export async function getDonation(id: string): Promise<DbResult<Donation>> {
  const numericId = donationIdFromRoute(id);
  if (numericId === null) return notFoundResult();

  const user = await requireUserId();
  if (!user.ok) return user;

  try {
    const { data, error } = await createClient()
      .from("donations")
      .select("*")
      .eq("id", numericId)
      .eq("user_id", user.data)
      .maybeSingle();
    if (error) return failureFrom(error);
    if (!data) return notFoundResult();
    const donation = donationFromRow(data);
    if (!donation) return inputResult();
    return { ok: true, data: donation };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}

export async function createDonation(input: DonationInput): Promise<DbResult<Donation>> {
  const user = await requireUserId();
  if (!user.ok) return user;
  const row = writeRow(input, user.data);
  if (!row.ok) return row;

  try {
    const { data, error } = await createClient().from("donations").insert(row.data).select("*").single();
    if (error) return failureFrom(error);
    const donation = donationFromRow(data);
    if (!donation) return inputResult();
    return { ok: true, data: donation };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}

export async function updateDonation(id: string, input: DonationInput): Promise<DbResult<Donation>> {
  const numericId = donationIdFromRoute(id);
  if (numericId === null) return notFoundResult();

  const user = await requireUserId();
  if (!user.ok) return user;
  const row = writeRow(input, user.data);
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
      .eq("user_id", user.data)
      .select("*")
      .maybeSingle();
    if (error) return failureFrom(error);
    if (!data) return notFoundResult();
    const donation = donationFromRow(data);
    if (!donation) return inputResult();
    return { ok: true, data: donation };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}

export async function deleteDonation(id: string): Promise<DbResult<null>> {
  const numericId = donationIdFromRoute(id);
  if (numericId === null) return notFoundResult();

  const user = await requireUserId();
  if (!user.ok) return user;

  try {
    const { data, error } = await createClient()
      .from("donations")
      .delete()
      .eq("id", numericId)
      .eq("user_id", user.data)
      .select("id");
    if (error) return failureFrom(error);
    if (!Array.isArray(data) || data.length === 0) return notFoundResult();
    return { ok: true, data: null };
  } catch {
    return { ok: false, message: NETWORK_MESSAGE };
  }
}
