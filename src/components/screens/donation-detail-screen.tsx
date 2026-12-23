"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarIcon, MapPinIcon } from "@/components/icons";
import { Card, PageIntro, PrimaryButton } from "@/components/ui";
import { getAnnualSettings } from "@/lib/annual-settings-db";
import { getDonation, updateDonation } from "@/lib/donations-db";
import { applicationDetailLabel, donationYear, formatDate, formatYen } from "@/lib/format";
import {
  defaultAnnualSettings,
  type AnnualSettings,
  type ApplicationStatus,
  type DeliveryStatus,
  type Donation,
} from "@/lib/types";

function StatusToggle<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-1.5">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`flex-1 rounded-full px-2.5 py-1.5 text-[11px] ${
              active
                ? "bg-accent font-bold text-white"
                : "border border-line bg-canvas font-medium text-muted"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const applicationLabels: Record<ApplicationStatus, string> = {
  unsubmitted: "未申請",
  submitted: "申請済",
};

const deliveryLabels: Record<DeliveryStatus, string> = {
  pending: "未着",
  arrived: "到着済",
};

function StatusEditor({
  donation,
  annualSettings,
}: {
  donation: Donation;
  annualSettings: AnnualSettings;
}) {
  const router = useRouter();
  const savingRef = useRef(false);
  const [applicationStatus, setApplicationStatus] = useState(donation.applicationStatus);
  const [deliveryStatus, setDeliveryStatus] = useState(donation.deliveryStatus);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => router.push("/donations"), 700);
    return () => window.clearTimeout(timer);
  }, [saved, router]);
  const applicationChanged = applicationStatus !== donation.applicationStatus;
  const deliveryChanged = donation.hasGift && deliveryStatus !== donation.deliveryStatus;
  const changes = [
    applicationChanged
      ? `${applicationDetailLabel(annualSettings)}: ${applicationLabels[donation.applicationStatus]} → ${applicationLabels[applicationStatus]}`
      : null,
    deliveryChanged
      ? `返礼品の到着状況: ${deliveryLabels[donation.deliveryStatus]} → ${deliveryLabels[deliveryStatus]}`
      : null,
  ].filter((change): change is string => change !== null);

  return (
    <>
      <div>
        <p className="mb-2 text-xs font-medium text-muted">
          {applicationDetailLabel(annualSettings)}
        </p>
        <StatusToggle<ApplicationStatus>
          value={applicationStatus}
          options={[
            { value: "unsubmitted", label: "未申請" },
            { value: "submitted", label: "申請済" },
          ]}
          onChange={(value) => {
            setSaved(false);
            setSaveError("");
            setApplicationStatus(value);
          }}
        />
      </div>
      {donation.hasGift ? (
        <>
          <div className="h-px bg-line" />
          <div>
            <p className="mb-2 text-xs font-medium text-muted">返礼品の到着状況</p>
            <StatusToggle<DeliveryStatus>
              value={deliveryStatus}
              options={[
                { value: "pending", label: "未着" },
                { value: "arrived", label: "到着済" },
              ]}
              onChange={(value) => {
                setSaved(false);
                setSaveError("");
                setDeliveryStatus(value);
              }}
            />
          </div>
        </>
      ) : null}
      {changes.length > 0 ? (
        <p className="text-xs leading-relaxed text-accent">変更内容: {changes.join(" / ")}</p>
      ) : null}
      {saveError ? <p className="text-xs text-danger">{saveError}</p> : null}
      <div className="flex justify-end">
        <PrimaryButton
          type="button"
          disabled={saving || (!saved && changes.length === 0)}
          onClick={() => {
            if (savingRef.current || saved) return;
            savingRef.current = true;
            setSaving(true);
            setSaveError("");
            void updateDonation(donation.id, {
              date: donation.date,
              municipality: donation.municipality,
              amount: donation.amount,
              hasGift: donation.hasGift,
              giftName: donation.giftName,
              expectedArrival: donation.expectedArrival,
              portal: donation.portal,
              memo: donation.memo,
              applicationStatus,
              deliveryStatus: donation.hasGift ? deliveryStatus : donation.deliveryStatus,
            }).then((result) => {
              if (!result.ok) {
                savingRef.current = false;
                setSaving(false);
                setSaveError(result.message);
                return;
              }
              setSaving(false);
              setSaved(true);
            });
          }}
          className="px-5 py-2 text-sm"
        >
          {saved ? "保存しました" : "変更を保存"}
        </PrimaryButton>
      </div>
    </>
  );
}

export function DonationDetailScreen() {
  const params = useParams<{ id: string }>();
  const [donation, setDonation] = useState<Donation | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [requestedId, setRequestedId] = useState(params.id);
  const [annualSettings, setAnnualSettings] = useState<AnnualSettings>(defaultAnnualSettings);
  const [annualSettingsLoading, setAnnualSettingsLoading] = useState(true);
  const [annualSettingsError, setAnnualSettingsError] = useState("");
  const [annualSettingsDonationId, setAnnualSettingsDonationId] = useState<string | null>(null);

  if (requestedId !== params.id) {
    setRequestedId(params.id);
    setLoading(true);
    setAnnualSettingsLoading(true);
    setAnnualSettingsError("");
  }

  if (donation && annualSettingsDonationId !== donation.id) {
    setAnnualSettingsDonationId(donation.id);
    setAnnualSettingsLoading(true);
    setAnnualSettingsError("");
  }

  useEffect(() => {
    let active = true;
    getDonation(params.id).then((result) => {
      if (!active) return;
      if (!result.ok) {
        setDonation(null);
        setLoadError(result.message);
      } else {
        setDonation(result.data);
        setLoadError("");
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [params.id]);

  useEffect(() => {
    if (!donation) return;
    let active = true;
    const year = donationYear(donation.date);
    if (year === null) return;
    getAnnualSettings(year).then((result) => {
      if (!active) return;
      const fallback = { ...defaultAnnualSettings, donationYear: year };
      if (!result.ok) {
        setAnnualSettings(fallback);
        setAnnualSettingsError(result.message);
      } else {
        setAnnualSettings(result.data ?? fallback);
        setAnnualSettingsError("");
      }
      setAnnualSettingsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [donation]);

  if (loading) {
    return <div className="px-4 py-10 text-sm text-muted md:px-10">読み込み中</div>;
  }

  if (!donation) {
    if (loadError !== "寄附が見つかりません") {
      return <div className="px-4 py-10 text-sm text-danger md:px-10">{loadError}</div>;
    }
    return (
      <div className="px-4 py-10 text-sm text-muted md:px-10">
        寄附が見つかりません。{" "}
        <Link href="/donations" className="font-bold text-accent">
          一覧へ戻る
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-4 md:px-10 md:py-10">
      <PageIntro
        title="寄附詳細"
        action={
          <Link href={`/donations/${donation.id}/edit`}>
            <PrimaryButton type="button" className="text-sm">
              編集
            </PrimaryButton>
          </Link>
        }
      />
      <Card className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted">
            <CalendarIcon className="size-3.5" />
            寄附日
          </p>
          <p className="font-numeric text-sm font-semibold text-ink">{formatDate(donation.date)}</p>
        </div>
        <div className="h-px bg-line" />
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
            <MapPinIcon className="size-3.5" />
            自治体
          </p>
          <p className="mt-1 text-lg font-bold text-ink">{donation.municipality}</p>
        </div>
        <div className="h-px bg-line" />
        <div>
          <p className="text-xs font-medium text-muted">寄附金額</p>
          <p className="font-numeric mt-1 text-[32px] font-extrabold text-ink">
            {formatYen(donation.amount)}
          </p>
        </div>
      </Card>

      <Card className="flex flex-col gap-4 p-5">
        <h2 className="text-sm font-bold text-ink">ステータス</h2>
        {donationYear(donation.date) === null ? (
          <p role="alert" className="text-sm text-danger">
            入力内容を確認してください
          </p>
        ) : annualSettingsLoading ? (
          <p className="text-sm text-muted">読み込み中</p>
        ) : annualSettingsError ? (
          <p role="alert" className="text-sm text-danger">
            {annualSettingsError}
          </p>
        ) : (
          <StatusEditor key={donation.id} donation={donation} annualSettings={annualSettings} />
        )}
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 text-sm font-bold text-ink">詳細情報</h2>
        <dl className="flex flex-col gap-2.5 text-[13px]">
          {[
            ["返礼品", donation.hasGift ? donation.giftName || "未設定" : "なし"],
            ["到着予定日", formatDate(donation.expectedArrival)],
            ["ポータルサイト", donation.portal || "未設定"],
          ].map(([label, value], index) => (
            <div key={label}>
              {index > 0 ? <div className="mb-2.5 h-px bg-line" /> : null}
              <div className="flex items-start justify-between gap-4">
                <dt className="shrink-0 text-muted">{label}</dt>
                <dd
                  className={`text-right font-bold ${value === "未設定" ? "font-medium text-muted" : "text-ink"}`}
                >
                  {value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="p-5">
        <h2 className="mb-2.5 text-sm font-bold text-ink">メモ</h2>
        <div className="rounded-lg bg-canvas p-3 text-[13px] leading-relaxed text-ink">
          {donation.memo || "メモはありません"}
        </div>
      </Card>
    </div>
  );
}
