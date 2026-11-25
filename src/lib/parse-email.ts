import type { DonationFormValues } from "@/lib/types";

const PORTALS = ["楽天ふるさと納税", "さとふる", "ふるなび", "ふるさとチョイス", "Amazon", "au PAY ふるさと納税"];

function toIso(year: string, month: string, day: string) {
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

export function parseDonationEmail(text: string): Partial<DonationFormValues> {
  const values: Partial<DonationFormValues> = {};
  const date = text.match(/(20\d{2})\s*[\/年.\-]\s*(\d{1,2})\s*[\/月.\-]\s*(\d{1,2})/);
  if (date) values.date = toIso(date[1], date[2], date[3]);

  const labeledAmount = text.match(/(?:寄附金額|寄付金額|合計金額|お支払い金額|寄附金)[^\d]{0,16}([\d,]+)/);
  const yenAmount = text.match(/[¥￥]\s*([\d,]+)/);
  const amount = labeledAmount?.[1] ?? yenAmount?.[1];
  if (amount) values.amount = String(Number(amount.replace(/,/g, "")));

  const labeledMunicipality = text.match(/(?:自治体名?|寄附先|寄付先)[:：\s]*([^\n]{2,40})/);
  const plainMunicipality = text.match(
    /((?:北海道|東京都|京都府|大阪府|[\u4e00-\u9faf]{2,3}県)\s*[\u4e00-\u9faf]{1,12}(?:市|区|町|村))/,
  );
  const municipality = (labeledMunicipality?.[1] ?? plainMunicipality?.[1])?.trim();
  if (municipality) values.municipality = municipality.replace(/[。．].*$/, "").trim();

  const portal = PORTALS.find((name) => text.includes(name));
  if (portal) values.portal = portal;

  if (/返礼品なし|お礼の品なし|返礼品の有無[:：\s]*なし/.test(text)) {
    values.hasGift = false;
    values.giftName = "";
  }

  const gift = text.match(/(?:返礼品名?|お礼の品)[:：\s]*([^\n]{2,60})/);
  if (gift && !/なし/.test(gift[1])) {
    values.hasGift = true;
    values.giftName = gift[1].trim();
  }

  const arrival = text.match(
    /(?:到着予定日?|お届け予定日?|発送予定日?)[^\d]{0,10}(20\d{2})\s*[\/年.\-]\s*(\d{1,2})\s*[\/月.\-]\s*(\d{1,2})/,
  );
  if (arrival) values.expectedArrival = toIso(arrival[1], arrival[2], arrival[3]);

  return values;
}
