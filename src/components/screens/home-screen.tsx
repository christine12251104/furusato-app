"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertIcon, CalendarIcon, GiftIcon, PencilIcon } from "@/components/icons";
import { Card, DetailLink, PageIntro, PrimaryButton } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { listAnnualSettingYears } from "@/lib/annual-settings-db";
import { listDonations } from "@/lib/donations-db";
import { applicationBadge, donationYear, formatYen } from "@/lib/format";
import type { Donation } from "@/lib/types";

export function HomeScreen() {
  const router = useRouter();
  const { annualSettings, selectedYear, annualSettingsLoading, annualSettingsError, selectYear } =
    useApp();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [settingYears, setSettingYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [settingYearsError, setSettingYearsError] = useState("");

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

  const annualSettingsReady = !annualSettingsLoading && !annualSettingsError;
  const years = [
    ...new Set(
      [selectedYear, ...settingYears, ...donations.map((item) => donationYear(item.date))].filter(
        (value): value is number => value !== null,
      ),
    ),
  ].sort((a, b) => b - a);
  const yearDonations = donations.filter((item) => donationYear(item.date) === selectedYear);
  const total = yearDonations.reduce((sum, item) => sum + item.amount, 0);
  const remaining = Math.max(annualSettings.limit - total, 0);
  const progress =
    annualSettings.limit > 0 ? Math.min((total / annualSettings.limit) * 100, 100) : 0;
  const unsubmittedCount = yearDonations.filter(
    (item) => item.applicationStatus === "unsubmitted",
  ).length;
  const recent = [...yearDonations].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <div className="px-4 pt-4 pb-28 md:px-10 md:pt-10 md:pb-10">
      <PageIntro
        title="ホーム"
        extra={
          annualSettingsReady ? (
            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3.5 py-1.5 text-xs font-bold text-accent"
            >
              <span className="size-1.5 rounded-full bg-accent" />
              {applicationBadge(annualSettings)}
              <PencilIcon className="size-3" />
            </Link>
          ) : undefined
        }
        action={
          <PrimaryButton
            type="button"
            className="text-sm"
            onClick={() => router.push("/donations/create")}
          >
            ＋ 新規寄附を登録
          </PrimaryButton>
        }
      />

      {selectedYear === null ? (
        <p className="text-sm text-muted">読み込み中</p>
      ) : (
        <>
          <div className="mb-4">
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
          </div>
          {settingYearsError ? (
            <p role="alert" className="mb-4 text-sm text-danger">
              {settingYearsError}
            </p>
          ) : null}
          {annualSettingsReady ? (
            <div className="mb-4 md:hidden">
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 rounded-[14px] bg-blush-soft py-1.5 pr-2.5 pl-3 text-xs font-bold text-accent"
              >
                <span className="size-1.5 rounded-full bg-accent" />
                {applicationBadge(annualSettings)}
                <PencilIcon className="size-3" />
              </Link>
            </div>
          ) : null}

          {loading ? (
            <p className="text-sm text-muted">読み込み中</p>
          ) : loadError ? (
            <p role="alert" className="text-sm text-danger">
              {loadError}
            </p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
              <div className="flex flex-col gap-4">
                <Card className="shadow-card transition-[background-color,border-color,box-shadow] duration-200 ease-out hover:border-[#F3DDE3] hover:bg-[#FFF5F7] hover:shadow-[0_12px_22px_rgba(216,167,177,0.22)] md:h-[260px]">
                  <Link
                    href="/donations"
                    className="flex h-full cursor-pointer flex-col gap-4 p-5 md:p-6"
                  >
                    <div className="flex items-center justify-between">
                      <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted md:text-sm">
                        <GiftIcon className="size-4" />
                        合計寄附額 ({selectedYear}年)
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-accent">
                        一覧へ
                        <span aria-hidden="true">›</span>
                      </span>
                    </div>
                    <p className="font-numeric text-4xl font-extrabold text-ink md:text-[40px]">
                      {formatYen(total)}
                    </p>
                    <div className="mt-auto">
                      {annualSettingsLoading ? (
                        <p className="text-sm text-muted">読み込み中</p>
                      ) : annualSettingsError ? (
                        <p role="alert" className="text-sm text-danger">
                          {annualSettingsError}
                        </p>
                      ) : (
                        <>
                          <div className="h-2 overflow-hidden rounded-full bg-canvas">
                            <div
                              className="h-full rounded-full bg-accent"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="mt-2 flex items-center justify-between text-[11px] md:text-xs">
                            <p className="text-muted">
                              設定上限:{" "}
                              <span className="font-numeric font-semibold">
                                {formatYen(annualSettings.limit)}
                              </span>
                            </p>
                            <p className="font-semibold text-accent">あと {formatYen(remaining)}</p>
                          </div>
                        </>
                      )}
                    </div>
                  </Link>
                </Card>

                <Link
                  href="/donations?status=unsubmitted"
                  className="flex cursor-pointer items-center gap-3 rounded-[20px] border border-line bg-white p-4 shadow-[0_4px_6px_rgba(0,34,102,0.04)] transition-[background-color,border-color,box-shadow] duration-200 ease-out hover:border-[#F3DDE3] hover:bg-[#FFF5F7] hover:shadow-[0_12px_22px_rgba(216,167,177,0.22)] md:h-[140px] md:p-5"
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-blush text-accent md:size-11">
                    <AlertIcon className="size-5" />
                  </span>
                  <span className="flex flex-1 items-center gap-1.5">
                    <span className="text-sm font-bold text-ink md:text-[15px]">未申請件数</span>
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-white">
                      {unsubmittedCount}件
                    </span>
                  </span>
                  <span className="text-xs font-bold text-accent md:text-sm">詳細へ ›</span>
                </Link>
              </div>

              <section>
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <h2 className="text-[15px] font-bold text-ink md:text-base">最近の寄附</h2>
                  <DetailLink href="/donations">すべて見る</DetailLink>
                </div>
                <Card className="overflow-hidden">
                  {recent.length === 0 ? (
                    <p className="p-5 text-sm text-muted">この年の寄附はまだありません。</p>
                  ) : (
                    recent.map((item, index) => (
                      <Link
                        key={item.id}
                        href={`/donations/${item.id}`}
                        className={`flex cursor-pointer items-center justify-between gap-3 p-4 transition-colors duration-200 ease-out hover:bg-blush md:p-5 ${
                          index < recent.length - 1 ? "border-b border-line" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink">{item.municipality}</p>
                          <p className="mt-1 truncate text-[11px] text-muted md:text-xs">
                            返礼品：{item.hasGift ? item.giftName || "未設定" : "なし"}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 md:gap-6">
                          <p className="font-numeric text-sm font-bold text-ink md:text-[15px]">
                            {formatYen(item.amount)}
                          </p>
                          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-accent">
                            詳細へ
                            <span aria-hidden="true">›</span>
                          </span>
                        </div>
                      </Link>
                    ))
                  )}
                </Card>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
