import type { ApplicationChannel, ApplicationMethod, ApplicationStatus, DeliveryStatus, Donation, Settings } from "@/lib/types";

export type DbResult<T> = { ok: true; data: T } | { ok: false; message: string };

export type DonationInput = Omit<Donation, "id">;

const LOGIN_MESSAGE = "ログインが必要です";
const INPUT_MESSAGE = "入力内容を確認してください";
const READ_NETWORK_MESSAGE = "読み込めませんでした。通信を確認してください";
const SAVE_NETWORK_MESSAGE = "保存できませんでした。通信を確認してください";
const DELETE_NETWORK_MESSAGE = "削除できませんでした。通信を確認してください";
export const AUTH_NETWORK_MESSAGE = "通信に失敗しました。ネットワークを確認してもう一度お試しください";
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
  if (!Number.isSafeInteger(value) || value < 2000 || value > 32767) return null;
  return value;
}

export function notFoundResult(): DbResult<never> {
  return { ok: false, message: NOT_FOUND_MESSAGE };
}

export function inputResult(): DbResult<never> {
  return { ok: false, message: INPUT_MESSAGE };
}

function networkMessage(operation: DbIo): string {
  if (operation === "read") return READ_NETWORK_MESSAGE;
  if (operation === "delete") return DELETE_NETWORK_MESSAGE;
  return SAVE_NETWORK_MESSAGE;
}

export function dbFailureMessage(error: { code?: string; message?: string } | null, operation: DbIo): string {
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
  if (code === "23502" || code === "23514" || code === "22P02" || code === "23503" || code === "22003") {
    return INPUT_MESSAGE;
  }
  return networkMessage(operation);
}

export function failureFrom(error: { code?: string; message?: string } | null, operation: DbIo): DbResult<never> {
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

function requiredText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return value;
}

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
  if (input.applicationStatus !== "submitted" && input.applicationStatus !== "unsubmitted") return null;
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

export function donationFromRow(row: unknown): Donation | null {
  if (typeof row !== "object" || row === null) return null;
  const record = row as Record<string, unknown>;
  const id = donationIdToRoute(record.id);
  const date = requiredText(record.donation_date);
  const municipality = requiredText(record.municipality);
  const amount = safeInteger(record.donation_amount);
  const giftName = textOrNull(record.gift_name);
  const expectedArrival = textOrNull(record.expected_arrival_date);
  const portal = textOrNull(record.portal_site);
  const memo = textOrNull(record.memo);
  const applicationStatus = applicationStatusFrom(record.application_completed);
  const deliveryStatus = deliveryStatusFrom(record.gift_received);
  if (id === null || date === null || municipality === null || amount === null) return null;
  if (giftName === undefined || expectedArrival === undefined || portal === undefined || memo === undefined) return null;
  if (typeof record.has_gift !== "boolean" || applicationStatus === null || deliveryStatus === null) return null;

  return {
    id,
    date,
    municipality,
    amount,
    hasGift: record.has_gift,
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

export function settingsToRow(settings: Settings, userId: string): AnnualSettingsWriteRow | null {
  const donationYear = donationYearFromInput(settings.fiscalYear);
  if (donationYear === null || !Number.isSafeInteger(settings.limit)) return null;
  if (settings.method !== "onestop" && settings.method !== "tax-return") return null;
  if (settings.channel !== "paper" && settings.channel !== "online") return null;

  return {
    user_id: userId,
    donation_year: donationYear,
    donation_limit: settings.limit,
    filing_method: settings.method === "onestop",
    application_method: settings.channel === "paper",
  };
}

export function settingsFromRow(row: unknown): Settings | null {
  if (typeof row !== "object" || row === null) return null;
  const record = row as Record<string, unknown>;
  const fiscalYear = safeInteger(record.donation_year);
  const limit = safeInteger(record.donation_limit);
  const method = methodFrom(record.filing_method);
  const channel = channelFrom(record.application_method);
  if (fiscalYear === null || donationYearFromInput(fiscalYear) === null || limit === null) return null;
  if (method === null || channel === null) return null;

  return { fiscalYear, limit, method, channel };
}
