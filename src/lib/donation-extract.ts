import * as z from "zod";
import type { DonationFormValues } from "@/lib/types";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DONATION_AMOUNT = 2_147_483_647;

// Gemini は未記載の項目を null で返すことがある。null を許容し、ほかの正常な項目は残す。
export const extractedDonationSchema = z.object({
  date: z.string().nullish(),
  municipality: z.string().nullish(),
  amount: z.number().nullish(),
  hasGift: z.boolean().nullish(),
  giftName: z.string().nullish(),
  expectedArrival: z.string().nullish(),
  portal: z.string().nullish(),
});

export type ExtractedDonation = z.infer<typeof extractedDonationSchema>;

function isValidDate(value: string | null | undefined): value is string {
  if (!value || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function isFormAmount(value: string) {
  if (!/^[1-9]\d*$/.test(value)) return false;
  const amount = Number(value);
  return Number.isInteger(amount) && amount > 0 && amount <= MAX_DONATION_AMOUNT;
}

const isoDateSchema = z.string().refine((value) => isValidDate(value));

const donationFormExtractValuesSchema = z.object({
  date: isoDateSchema.optional(),
  municipality: z.string().optional(),
  amount: z.string().refine(isFormAmount).optional(),
  hasGift: z.boolean().optional(),
  giftName: z.string().optional(),
  expectedArrival: z.union([z.literal(""), isoDateSchema]).optional(),
  portal: z.string().optional(),
  memo: z.string().optional(),
});

export const extractDonationResponseSchema = z.object({
  values: donationFormExtractValuesSchema,
});

function cleanText(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : undefined;
}

export function toDonationFormValues(extracted: ExtractedDonation): Partial<DonationFormValues> {
  const values: Partial<DonationFormValues> = {};

  if (isValidDate(extracted.date)) values.date = extracted.date;

  const municipality = cleanText(extracted.municipality);
  if (municipality) values.municipality = municipality;

  const amount = extracted.amount;
  if (
    amount != null &&
    Number.isInteger(amount) &&
    amount > 0 &&
    amount <= MAX_DONATION_AMOUNT
  ) {
    values.amount = String(amount);
  }

  const portal = cleanText(extracted.portal);
  if (portal) values.portal = portal;

  // 返礼品なしなら、以前の返礼品名と到着予定日を消し、これ以上は反映しない。
  if (extracted.hasGift === false) {
    values.hasGift = false;
    values.giftName = "";
    values.expectedArrival = "";
    return values;
  }

  if (extracted.hasGift === true) values.hasGift = true;

  const giftName = cleanText(extracted.giftName);
  if (giftName) values.giftName = giftName;

  if (isValidDate(extracted.expectedArrival)) values.expectedArrival = extracted.expectedArrival;

  return values;
}
