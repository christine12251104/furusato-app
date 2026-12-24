import type { Database } from "@/lib/database.types";
import type {
  AnnualSettings,
  ApplicationChannel,
  ApplicationMethod,
  ApplicationStatus,
  DeliveryStatus,
  Donation,
} from "@/lib/types";

type DonationRow = Database["public"]["Tables"]["donations"]["Row"];
type AnnualSettingsRow = Database["public"]["Tables"]["annual_settings"]["Row"];

export type DbResult<T> = { ok: true; data: T } | { ok: false; message: string };

export type DonationInput = Omit<Donation, "id">;

const LOGIN_MESSAGE = "ログインが必要です";
const INPUT_MESSAGE = "入力内容を確認してください";
const READ_NETWORK_MESSAGE = "読み込めませんでした。通信を確認してください";
const SAVE_NETWORK_MESSAGE = "保存できませんでした。通信を確認してください";
const DELETE_NETWORK_MESSAGE = "削除できませんでした。通信を確認してください";
export const AUTH_NETWORK_MESSAGE =
  "通信に失敗しました。ネットワークを確認してもう一度お試しください";
const NOT_FOUND_MESSAGE = "寄附が見つかりません";

export type DbIo = "read" | "save" | "delete";

const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

export function donationIdFromRoute(value: string): number | null {
  if (!/^[1-9][0-9]*$/.test(value)) return null;
  const asBig = BigInt(value);
  if (asBig > MAX_SAFE) return null;
  const asNumber = Number(value);
  if (!Number.isSafeInteger(asNumber) || asNumber < 1) return null;
  if (String(asNumber) !== value) return null;
  return asNumber;
}

export function donationIdToRoute(value: unknown): string | null {
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value < 1) return null;
    return String(value);
  }
  if (typeof value === "string") {
    const parsed = donationIdFromRoute(value);
    return parsed === null ? null : String(parsed);
  }
  return null;
}

export function donationYearFromInput(value: number): number | null {
  // donation_year は smallint のため、上限は 32767。
  if (!Number.isSafeInteger(value) || value < 2000 || value > 32767) return null;
  return value;
}

export function notFoundResult(): DbResult<never> {
  return { ok: false, message: NOT_FOUND_MESSAGE };
}

export function invalidInputResult(): DbResult<never> {
  return { ok: false, message: INPUT_MESSAGE };
}

function networkMessage(operation: DbIo): string {
  if (operation === "read") return READ_NETWORK_MESSAGE;
  if (operation === "delete") return DELETE_NETWORK_MESSAGE;
  return SAVE_NETWORK_MESSAGE;
}

export function dbFailureMessage(
  error: { code?: string; message?: string } | null,
  operation: DbIo,
): string {
  const code = error?.code ?? "";
  const message = error?.message ?? "";
  if (
    code === "42501" ||
    code === "PGRST301" ||
    code === "401" ||
    /jwt|not authenticated|auth session missing/i.test(message)
  ) {
    return LOGIN_MESSAGE;
  }
  if (
    code === "23502" ||
    code === "23514" ||
    code === "22P02" ||
    code === "23503" ||
    code === "22003" ||
    code === "22001"
  ) {
    return INPUT_MESSAGE;
  }
  return networkMessage(operation);
}

export function failureFrom(
  error: { code?: string; message?: string } | null,
  operation: DbIo,
): DbResult<never> {
  return { ok: false, message: dbFailureMessage(error, operation) };
}

export function networkResult(operation: DbIo): DbResult<never> {
  return { ok: false, message: networkMessage(operation) };
}

function emptyToNull(value: string): string | null {
  return value === "" ? null : value;
}

function textOrNull(value: unknown): string | null | undefined {
  if (value === null) return null;
  if (typeof value === "string") return value;
  return undefined;
}

function stringOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return value;
}

// bigint は文字列で返ることがある。JavaScript で安全に扱える整数だけを number にする。
function safeInteger(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) ? value : null;
  }
  if (typeof value !== "string" || !/^-?[1-9][0-9]*$|^0$/.test(value)) return null;
  const asBig = value.startsWith("-") ? -BigInt(value.slice(1)) : BigInt(value);
  if (asBig > MAX_SAFE || asBig < -MAX_SAFE) return null;
  const asNumber = Number(value);
  if (!Number.isSafeInteger(asNumber) || String(asNumber) !== value) return null;
  return asNumber;
}

function applicationStatusFrom(value: unknown): ApplicationStatus | null {
  if (value === true) return "submitted";
  if (value === false) return "unsubmitted";
  return null;
}

function deliveryStatusFrom(value: unknown): DeliveryStatus | null {
  if (value === true) return "arrived";
  if (value === false) return "pending";
  return null;
}

export type DonationWriteRow = {
  user_id: string;
  donation_date: string;
  municipality: string;
  donation_amount: number;
  has_gift: boolean;
  gift_name: string | null;
  expected_arrival_date: string | null;
  portal_site: string | null;
  application_completed: boolean;
  gift_received: boolean;
  memo: string | null;
};

export function donationToRow(input: DonationInput, userId: string): DonationWriteRow | null {
  if (!Number.isSafeInteger(input.amount)) return null;
  if (typeof input.date !== "string" || typeof input.municipality !== "string") return null;
  if (typeof input.giftName !== "string" || typeof input.expectedArrival !== "string") return null;
  if (typeof input.portal !== "string" || typeof input.memo !== "string") return null;
  if (typeof input.hasGift !== "boolean") return null;
  if (input.applicationStatus !== "submitted" && input.applicationStatus !== "unsubmitted")
    return null;
  if (input.deliveryStatus !== "arrived" && input.deliveryStatus !== "pending") return null;

  return {
    user_id: userId,
    donation_date: input.date,
    municipality: input.municipality,
    donation_amount: input.amount,
    has_gift: input.hasGift,
    gift_name: emptyToNull(input.giftName),
    expected_arrival_date: emptyToNull(input.expectedArrival),
    portal_site: emptyToNull(input.portal),
    application_completed: input.applicationStatus === "submitted",
    gift_received: input.deliveryStatus === "arrived",
    memo: emptyToNull(input.memo),
  };
}

export function donationFromRow(row: DonationRow): Donation | null {
  if (typeof row !== "object" || row === null) return null;
  const id = donationIdToRoute(row.id);
  const date = stringOrNull(row.donation_date);
  const municipality = stringOrNull(row.municipality);
  const amount = safeInteger(row.donation_amount);
  const giftName = textOrNull(row.gift_name);
  const expectedArrival = textOrNull(row.expected_arrival_date);
  const portal = textOrNull(row.portal_site);
  const memo = textOrNull(row.memo);
  const applicationStatus = applicationStatusFrom(row.application_completed);
  const deliveryStatus = deliveryStatusFrom(row.gift_received);
  if (id === null || date === null || municipality === null || amount === null) return null;
  if (
    giftName === undefined ||
    expectedArrival === undefined ||
    portal === undefined ||
    memo === undefined
  )
    return null;
  if (typeof row.has_gift !== "boolean" || applicationStatus === null || deliveryStatus === null)
    return null;

  return {
    id,
    date,
    municipality,
    amount,
    hasGift: row.has_gift,
    giftName: giftName ?? "",
    expectedArrival: expectedArrival ?? "",
    portal: portal ?? "",
    memo: memo ?? "",
    applicationStatus,
    deliveryStatus,
  };
}

export type AnnualSettingsWriteRow = {
  user_id: string;
  donation_year: number;
  donation_limit: number;
  filing_method: boolean;
  application_method: boolean;
};

// filing_method: true = ワンストップ、false = 確定申告
function methodFrom(value: unknown): ApplicationMethod | null {
  if (value === true) return "onestop";
  if (value === false) return "tax-return";
  return null;
}

// application_method: true = 紙、false = オンライン
function channelFrom(value: unknown): ApplicationChannel | null {
  if (value === true) return "paper";
  if (value === false) return "online";
  return null;
}

export function annualSettingsToRow(
  annualSettings: AnnualSettings,
  userId: string,
): AnnualSettingsWriteRow | null {
  const donationYear = donationYearFromInput(annualSettings.donationYear);
  if (donationYear === null || !Number.isSafeInteger(annualSettings.limit)) return null;
  if (annualSettings.method !== "onestop" && annualSettings.method !== "tax-return") return null;
  if (annualSettings.channel !== "paper" && annualSettings.channel !== "online") return null;

  return {
    user_id: userId,
    donation_year: donationYear,
    donation_limit: annualSettings.limit,
    filing_method: annualSettings.method === "onestop",
    application_method: annualSettings.channel === "paper",
  };
}

export function annualSettingsFromRow(row: AnnualSettingsRow): AnnualSettings | null {
  if (typeof row !== "object" || row === null) return null;
  const donationYear = safeInteger(row.donation_year);
  const limit = safeInteger(row.donation_limit);
  const method = methodFrom(row.filing_method);
  const channel = channelFrom(row.application_method);
  if (donationYear === null || donationYearFromInput(donationYear) === null || limit === null)
    return null;
  if (method === null || channel === null) return null;

  return { donationYear, limit, method, channel };
}
