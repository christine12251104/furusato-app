"use client";

import Link from "next/link";
import { useState } from "react";
import { AiAssistDialog } from "@/components/ai-assist-dialog";
import {
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  SparkleIcon,
} from "@/components/icons";
import {
  Card,
  FieldLabel,
  GhostButton,
  PageIntro,
  PrimaryButton,
  TextArea,
  TextField,
} from "@/components/ui";
import type { DonationFormValues } from "@/lib/types";

export const createEmptyDonationForm = (): DonationFormValues => ({
  date: "",
  municipality: "",
  amount: "",
  hasGift: true,
  giftName: "",
  expectedArrival: "",
  portal: "",
  memo: "",
});

function todayLocalDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function validate(values: DonationFormValues) {
  const errors: Partial<Record<keyof DonationFormValues, string>> = {};
  if (!values.date) errors.date = "寄附日を入力してください";
  else if (values.date > todayLocalDate()) errors.date = "未来の日付は登録できません";
  if (!values.municipality.trim()) errors.municipality = "自治体を入力してください";
  else if (values.municipality.trim().length > 100) {
    errors.municipality = "自治体名は100文字以内で入力してください";
  }
  const amount = Number(values.amount.replace(/,/g, ""));
  if (!values.amount || !Number.isFinite(amount) || amount <= 0) {
    errors.amount = "寄附金額を入力してください";
  }
  if (values.hasGift && !values.giftName.trim()) {
    errors.giftName = "返礼品ありの場合は返礼品名を入力してください";
  } else if (values.hasGift && values.giftName.trim().length > 255) {
    errors.giftName = "返礼品名は255文字以内で入力してください";
  }
  if (values.portal.trim().length > 100) {
    errors.portal = "ポータルサイト名は100文字以内で入力してください";
  }
  return errors;
}

export function DonationForm({
  title,
  initial,
  submitLabel,
  cancelHref,
  showAssist = false,
  onSubmit,
  onDelete,
}: {
  title: string;
  initial: DonationFormValues;
  submitLabel: string;
  cancelHref: string;
  showAssist?: boolean;
  onSubmit: (values: DonationFormValues) => void;
  onDelete?: () => void;
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof DonationFormValues, string>>>({});
  const [assistOpen, setAssistOpen] = useState(false);
  const [autofilled, setAutofilled] = useState(false);

  function update<K extends keyof DonationFormValues>(key: K, value: DonationFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return (
    <form
      className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pt-4 pb-36 md:px-10 md:pt-10 md:pb-10"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const nextErrors = validate(values);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0) onSubmit(values);
      }}
    >
      <PageIntro title={title} />
      {showAssist ? (
        <div className="flex flex-col gap-4">
          {autofilled ? (
            <div className="flex h-[52px] items-center gap-3 rounded-xl bg-success px-4 text-xs text-[#11141e]">
              <CheckIcon className="size-[17px] shrink-0 text-[#1f8a5b]" />
              <p className="flex-1 leading-relaxed">
                メールの内容から情報を読み取り、入力しました。内容を確認し、必要に応じて修正してください。
              </p>
              <button type="button" aria-label="確認を閉じる" onClick={() => setAutofilled(false)}>
                <CloseIcon className="size-4 text-muted" />
              </button>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setAssistOpen(true)}
            className="flex h-[72px] w-full items-center gap-3 rounded-[20px] border border-line bg-blush px-4 text-left shadow-card"
          >
            <SparkleIcon className="size-[34px] shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold text-accent">AIアシスト</span>
              <span className="block text-xs leading-relaxed text-[#666]">
                注文完了メールをコピペして、入力を自動で行えます。
              </span>
            </span>
            <ChevronRightIcon className="size-[19px] shrink-0 text-accent" />
          </button>
        </div>
      ) : null}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-[18px] p-5">
          <div>
            <FieldLabel required>寄附日</FieldLabel>
            <div className="relative">
              <CalendarIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
              <TextField
                type="date"
                required
                max={todayLocalDate()}
                value={values.date}
                onChange={(event) => update("date", event.target.value)}
                className="pl-10"
              />
            </div>
            {errors.date ? <p className="mt-1 text-xs text-danger">{errors.date}</p> : null}
          </div>
          <div>
            <FieldLabel required>自治体</FieldLabel>
            <TextField
              value={values.municipality}
              maxLength={100}
              placeholder="例: 北海道 上士幌町"
              onChange={(event) => update("municipality", event.target.value)}
            />
            {errors.municipality ? (
              <p className="mt-1 text-xs text-danger">{errors.municipality}</p>
            ) : null}
          </div>
          <div>
            <FieldLabel required>寄附金額</FieldLabel>
            <div className="flex items-center gap-2 rounded-[10px] border border-line bg-white px-3.5 py-3 focus-within:border-accent">
              <input
                inputMode="numeric"
                value={values.amount}
                placeholder="金額を入力"
                onChange={(event) => update("amount", event.target.value.replace(/[^\d]/g, ""))}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              />
              <span className="text-[13px] font-bold text-ink">円</span>
            </div>
            {errors.amount ? <p className="mt-1 text-xs text-danger">{errors.amount}</p> : null}
          </div>
          <div>
            <FieldLabel required>返礼品</FieldLabel>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: true, label: "あり" },
                { value: false, label: "なし" },
              ].map((option) => {
                const selected = values.hasGift === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => update("hasGift", option.value)}
                    className={`flex items-center gap-2 rounded-[10px] border px-4 py-2.5 text-sm ${
                      selected
                        ? "border-accent bg-blush font-bold text-accent"
                        : "border-line bg-white font-medium text-ink"
                    }`}
                  >
                    <span
                      className={`flex size-4 items-center justify-center rounded-full border-2 ${
                        selected ? "border-accent" : "border-muted"
                      }`}
                    >
                      {selected ? <span className="size-2 rounded-full bg-accent" /> : null}
                    </span>
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-[18px] p-5">
            <div className="border-b border-line pb-3">
              <p className="text-sm font-bold text-ink">
                <span className="mr-2 text-accent">＋</span>詳細を入力
              </p>
            </div>
            <div>
              <FieldLabel required={values.hasGift} muted={!values.hasGift}>
                返礼品名
              </FieldLabel>
              <TextField
                value={values.giftName}
                maxLength={255}
                placeholder="例: 十勝ハーブ牛ステーキセット"
                disabled={!values.hasGift}
                onChange={(event) => update("giftName", event.target.value)}
              />
              {errors.giftName ? (
                <p className="mt-1 text-xs text-danger">{errors.giftName}</p>
              ) : null}
            </div>
            <div>
              <FieldLabel optional={values.hasGift} muted={!values.hasGift}>
                到着予定日
              </FieldLabel>
              <div className="relative">
                <CalendarIcon
                  className={`pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 ${
                    values.hasGift ? "text-muted" : "text-[#c8c8c8]"
                  }`}
                />
                <TextField
                  type="date"
                  value={values.expectedArrival}
                  disabled={!values.hasGift}
                  onChange={(event) => update("expectedArrival", event.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <FieldLabel optional>ポータルサイト</FieldLabel>
              <TextField
                value={values.portal}
                maxLength={100}
                placeholder="例: さとふる、ふるなび など"
                onChange={(event) => update("portal", event.target.value)}
              />
              {errors.portal ? (
                <p className="mt-1 text-xs text-danger">{errors.portal}</p>
              ) : null}
            </div>
          </Card>
          <Card className="p-5">
            <p className="mb-2.5 text-sm font-bold text-ink">メモ</p>
            <TextArea
              rows={4}
              value={values.memo}
              placeholder="例: 到着後連絡先、配送注意事項など"
              onChange={(event) => update("memo", event.target.value)}
            />
          </Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-canvas/95 px-4 pt-4 pb-4 md:static md:border-0 md:bg-transparent md:px-0 md:pt-2">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="hidden text-sm text-muted md:block">
            {onDelete
              ? "必須項目を入力してから更新してください"
              : "必須項目を入力してから登録してください"}
          </p>
          <div className="flex flex-col gap-3 md:flex-row">
            <Link href={cancelHref} className="hidden md:inline-flex">
              <GhostButton type="button">キャンセル</GhostButton>
            </Link>
            <PrimaryButton type="submit" className="w-full md:w-auto">
              {submitLabel}
            </PrimaryButton>
            {onDelete ? (
              <button
                type="button"
                onClick={onDelete}
                className="py-2 text-sm font-bold text-danger underline"
              >
                この寄附記録を削除する
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <AiAssistDialog
        open={assistOpen}
        onClose={() => setAssistOpen(false)}
        onApply={(parsed) => {
          setValues((current) => ({ ...current, ...parsed }));
          setAutofilled(true);
          setErrors({});
        }}
      />
    </form>
  );
}
