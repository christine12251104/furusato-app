"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarIcon } from "@/components/icons";
import { Card, PageIntro, PrimaryButton } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { listAnnualSettingYears } from "@/lib/annual-settings-db";
import { listDonations } from "@/lib/donations-db";
import { donationYear, formatDate, formatYen, methodName } from "@/lib/format";
import type { Donation } from "@/lib/types";

type StatusFilter = "all" | "unsubmitted" | "pending";
type SortKey = "date" | "municipality" | "amount";

function statusFilterFrom(value: string | null): StatusFilter {
  if (value === "unsubmitted" || value === "pending") return value;
  return "all";
}

function matchesFilter(item: Donation, filter: StatusFilter) {
  if (filter === "unsubmitted") return item.applicationStatus === "unsubmitted";
  if (filter === "pending") return item.hasGift && item.deliveryStatus === "pending";
  return true;
}

function compareDonations(a: Donation, b: Donation, key: SortKey, ascending: boolean) {
  const factor = ascending ? 1 : -1;
  if (key === "amount") return (a.amount - b.amount) * factor;
  if (key === "municipality") return a.municipality.localeCompare(b.municipality, "ja") * factor;
  return a.date.localeCompare(b.date) * factor;
}

function StatusBadge({
  children,
  tone,
}: {
  children: string;
  tone: "alert" | "neutral" | "plain";
}) {
  if (tone === "plain") {
    return <span className="text-xs font-medium text-muted">{children}</span>;
  }
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-[11px] font-bold ${
        tone === "alert" ? "bg-blush text-accent group-hover:bg-white" : "bg-canvas text-muted"
      }`}
    >
      {children}
    </span>
  );
}

export function DonationsScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const statusFilter = statusFilterFrom(params.get("status"));
  const { annualSettings, selectedYear, annualSettingsLoading, annualSettingsError, selectYear } =
    useApp();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [settingYears, setSettingYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settingYearsError, setSettingYearsError] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortAscending, setSortAscending] = useState(false);

  useEffect(() => {
    let active = true;
    listDonations().then((result) => {
      if (!active) return;
      if (!result.ok) {
        setDonations([]);
        setLoadError(result.message);
      } else {
        setDonations(result.data);
        setLoadError("");
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    listAnnualSettingYears().then((result) => {
      if (!active) return;
      if (!result.ok) {
        setSettingYears([]);
        setSettingYearsError(
          result.message === "ログインが必要です"
            ? result.message
            : "年の一覧を読み込めませんでした。通信を確認してください。",
        );
        return;
      }
      setSettingYears(result.data);
      setSettingYearsError("");
    });
    return () => {
      active = false;
    };
  }, []);

  const years = [
    ...new Set(
      [selectedYear, ...settingYears, ...donations.map((item) => donationYear(item.date))].filter(
        (value): value is number => value !== null,
      ),
    ),
  ].sort((a, b) => b - a);

  const yearDonations = donations.filter((item) => donationYear(item.date) === selectedYear);
  const counts = {
    all: yearDonations.length,
    unsubmitted: yearDonations.filter((item) => matchesFilter(item, "unsubmitted")).length,
    pending: yearDonations.filter((item) => matchesFilter(item, "pending")).length,
  };
  const rows = yearDonations
    .filter((item) => matchesFilter(item, statusFilter))
    .sort((a, b) => compareDonations(a, b, sortKey, sortAscending));

  function setStatus(next: StatusFilter) {
    router.push(next === "all" ? "/donations" : `/donations?status=${next}`);
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAscending((current) => !current);
      return;
    }
    setSortKey(key);
    setSortAscending(key !== "date");
  }

  return (
    <div className="min-w-0 px-4 pt-4 pb-28 md:px-10 md:pt-10 md:pb-10">
      <PageIntro
        title="寄附一覧"
        action={
          <Link href="/donations/create">
            <PrimaryButton type="button" className="text-sm">
              ＋ 新規寄附を登録
            </PrimaryButton>
          </Link>
        }
      />
      {selectedYear === null ? (
        <p className="text-sm text-muted">読み込み中</p>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3">
            <h2 className="px-1 text-sm font-bold text-ink">寄附履歴 ({selectedYear}年)</h2>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-xs font-bold text-ink">
                <CalendarIcon className="size-3.5 text-muted" />
                <select
                  aria-label="対象年"
                  value={selectedYear}
                  onChange={(event) => selectYear(Number(event.target.value))}
                  className="bg-transparent pr-1 font-bold outline-none"
                >
                  {years.map((value) => (
                    <option key={value} value={value}>
                      {value}年
                    </option>
                  ))}
                </select>
              </label>
              {(
                [
                  ["all", `すべて ${counts.all}`],
                  ["unsubmitted", `未申請 ${counts.unsubmitted}`],
                  ["pending", `未着 ${counts.pending}`],
                ] as const
              ).map(([value, label]) => {
                const active = statusFilter === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStatus(value)}
                    className={`h-9 rounded-full px-3.5 text-xs font-bold ${
                      active ? "bg-accent text-white" : "border border-line bg-white text-ink"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          {annualSettingsError ? (
            <p role="alert" className="mb-4 text-sm text-danger">
              {annualSettingsError}
            </p>
          ) : null}
          {settingYearsError ? (
            <p role="alert" className="mb-4 text-sm text-danger">
              {settingYearsError}
            </p>
          ) : null}

          <p className="mb-2 text-[11px] font-medium text-muted md:hidden">
            表は横にスクロールできます
          </p>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
                <caption className="sr-only">寄附履歴</caption>
                <thead>
                  <tr className="bg-blush-soft text-xs text-muted">
                    <SortHeader
                      label="寄附日"
                      active={sortKey === "date"}
                      ascending={sortAscending}
                      onClick={() => toggleSort("date")}
                    />
                    <SortHeader
                      label="自治体"
                      active={sortKey === "municipality"}
                      ascending={sortAscending}
                      onClick={() => toggleSort("municipality")}
                    />
                    <th scope="col" className="px-4 py-3 font-bold">
                      返礼品
                    </th>
                    <SortHeader
                      label="寄附金額"
                      align="right"
                      active={sortKey === "amount"}
                      ascending={sortAscending}
                      onClick={() => toggleSort("amount")}
                    />
                    <th
                      scope="col"
                      className="px-4 py-3 font-bold"
                      title={
                        annualSettingsLoading || annualSettingsError
                          ? undefined
                          : methodName(annualSettings.method)
                      }
                    >
                      {annualSettingsLoading || annualSettingsError
                        ? "申請"
                        : methodName(annualSettings.method)}
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      返礼品到着
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-bold">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-sm text-muted">
                        読み込み中
                      </td>
                    </tr>
                  ) : loadError ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-sm text-danger">
                        {loadError}
                      </td>
                    </tr>
                  ) : rows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-sm text-muted">
                        該当する寄附はありません。
                      </td>
                    </tr>
                  ) : (
                    rows.map((item) => (
                      <tr
                        key={item.id}
                        className="group relative cursor-pointer border-t border-line transition-colors duration-200 hover:bg-blush"
                      >
                        <td className="px-4 py-3.5 font-numeric whitespace-nowrap text-ink">
                          <Link
                            href={`/donations/${item.id}`}
                            className="absolute inset-0 z-10"
                            aria-label={`${item.municipality}の寄附詳細`}
                          />
                          {formatDate(item.date)}
                        </td>
                        <td className="max-w-40 px-4 py-3.5 font-bold text-ink">
                          {item.municipality}
                        </td>
                        <td className="max-w-52 px-4 py-3.5 text-ink">
                          {item.hasGift ? item.giftName || "未設定" : "なし"}
                        </td>
                        <td className="px-4 py-3.5 text-right font-numeric font-bold whitespace-nowrap text-ink">
                          {formatYen(item.amount)}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <StatusBadge
                            tone={item.applicationStatus === "unsubmitted" ? "alert" : "neutral"}
                          >
                            {item.applicationStatus === "unsubmitted" ? "未申請" : "申請済"}
                          </StatusBadge>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {item.hasGift ? (
                            <StatusBadge
                              tone={item.deliveryStatus === "pending" ? "alert" : "neutral"}
                            >
                              {item.deliveryStatus === "pending" ? "未着" : "到着済"}
                            </StatusBadge>
                          ) : (
                            <StatusBadge tone="plain">対象外</StatusBadge>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right text-xs font-bold whitespace-nowrap text-accent">
                          詳細を見る
                          <span aria-hidden="true"> ›</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <p className="border-t border-line px-4 py-3 text-xs text-muted">
              全{rows.length}件を表示
            </p>
          </Card>
        </>
      )}
    </div>
  );
}

function SortHeader({
  label,
  active,
  ascending,
  align = "left",
  onClick,
}: {
  label: string;
  active: boolean;
  ascending: boolean;
  align?: "left" | "right";
  onClick: () => void;
}) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 font-bold ${align === "right" ? "text-right" : "text-left"}`}
      aria-sort={active ? (ascending ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 ${align === "right" ? "flex-row-reverse" : ""}`}
      >
        {label}
        <span aria-hidden="true" className={active ? "text-accent" : "text-muted/70"}>
          {active ? (ascending ? "↑" : "↓") : "↕"}
        </span>
      </button>
    </th>
  );
}
