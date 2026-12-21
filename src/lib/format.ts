import type { AnnualSettings } from "@/lib/types";

export function formatYen(amount: number) {
  return `¥${amount.toLocaleString("ja-JP")}`;
}

export function formatDate(iso: string) {
  if (!iso) return "未設定";
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return iso;
  return `${year}/${month}/${day}`;
}

export function methodName(method: AnnualSettings["method"]) {
  return method === "onestop" ? "ワンストップ" : "確定申告";
}

export function channelName(channel: AnnualSettings["channel"]) {
  return channel === "paper" ? "紙" : "オンライン";
}

export function applicationBadge(annualSettings: AnnualSettings) {
  return `申請：${methodName(annualSettings.method)} ／ ${channelName(annualSettings.channel)}`;
}

export function applicationDetailLabel(annualSettings: AnnualSettings) {
  return `${methodName(annualSettings.method)}（${channelName(annualSettings.channel)}）`;
}

export function donationYear(date: string) {
  const year = Number(date.slice(0, 4));
  return Number.isFinite(year) ? year : null;
}
