"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FlagIcon } from "@/components/icons";
import { Card, FieldLabel, PageIntro, PrimaryButton, TextField } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import type { ApplicationChannel, ApplicationMethod, Settings } from "@/lib/types";

function RadioCard({
  selected,
  title,
  description,
  onSelect,
}: {
  selected: boolean;
  title: string;
  description: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${
        selected ? "border-accent bg-blush" : "border-line bg-white"
      }`}
    >
      <span
        className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
          selected ? "border-accent" : "border-muted"
        }`}
      >
        {selected ? <span className="size-2.5 rounded-full bg-accent" /> : null}
      </span>
      <span>
        <span className="block text-[15px] font-bold text-ink">{title}</span>
        <span className="mt-0.5 block text-[11px] text-muted">{description}</span>
      </span>
    </button>
  );
}

export function SettingsScreen() {
  const router = useRouter();
  const { settings, saveSettings, signOut } = useApp();
  const [draft, setDraft] = useState<Settings>(settings);
  const [saved, setSaved] = useState(false);

  function patch(partial: Partial<Settings>) {
    setSaved(false);
    setDraft((current) => ({ ...current, ...partial }));
  }

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => router.push("/home"), 700);
    return () => window.clearTimeout(timer);
  }, [saved, router]);

  return (
    <form
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-4 pb-8 md:px-10 md:pt-10"
      onSubmit={(event) => {
        event.preventDefault();
        const fiscalYear = Number(draft.fiscalYear);
        const limit = Number(draft.limit);
        if (!Number.isInteger(fiscalYear) || fiscalYear < 2000) return;
        if (!Number.isFinite(limit) || limit < 0) return;
        saveSettings({ ...draft, fiscalYear, limit });
        setSaved(true);
      }}
    >
      <PageIntro title="設定" />
      <Card className="flex flex-col gap-4 p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <FlagIcon className="size-4 text-accent" />
          対象年・上限額の設定
        </h2>
        <div className="h-px bg-line" />
        <div>
          <FieldLabel>対象年</FieldLabel>
          <TextField
            inputMode="numeric"
            value={draft.fiscalYear}
            placeholder="例: 2026"
            onChange={(event) => patch({ fiscalYear: Number(event.target.value.replace(/[^\d]/g, "")) || 0 })}
          />
        </div>
        <div>
          <FieldLabel>寄附上限額</FieldLabel>
          <TextField
            inputMode="numeric"
            value={draft.limit ? `¥${draft.limit.toLocaleString("ja-JP")}` : ""}
            placeholder="¥60,000"
            onChange={(event) => patch({ limit: Number(event.target.value.replace(/[^\d]/g, "")) || 0 })}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-4 p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <FlagIcon className="size-4 text-accent" />
          申請方法の選択
        </h2>
        <div className="h-px bg-line" />
        <RadioCard
          selected={draft.method === "onestop"}
          title="ワンストップ特例制度"
          description="確定申告が不要で、5自治体までの方に最適"
          onSelect={() => patch({ method: "onestop" satisfies ApplicationMethod })}
        />
        <RadioCard
          selected={draft.method === "tax-return"}
          title="確定申告"
          description="6自治体以上に寄附した方や自営業の方など"
          onSelect={() => patch({ method: "tax-return" })}
        />
      </Card>

      <Card className="flex flex-col gap-4 p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <FlagIcon className="size-4 text-accent" />
          申請手段の選択
        </h2>
        <div className="h-px bg-line" />
        <RadioCard
          selected={draft.channel === "paper"}
          title="紙での申請"
          description="申請書を印刷し、自治体に郵送します"
          onSelect={() => patch({ channel: "paper" satisfies ApplicationChannel })}
        />
        <RadioCard
          selected={draft.channel === "online"}
          title="オンライン申請"
          description="マイナンバーカード等を使用しスマホで完結"
          onSelect={() => patch({ channel: "online" })}
        />
      </Card>

      <div className="sticky bottom-0 -mx-4 bg-white/95 px-4 pt-3 pb-4 shadow-[0_-1px_4px_rgba(0,0,0,0.06)] md:static md:mx-0 md:bg-transparent md:px-0 md:shadow-none">
        <PrimaryButton type="submit" className="w-full">
          {saved ? "保存しました" : "設定を保存する"}
        </PrimaryButton>
        <div className="mt-3 flex flex-col items-center gap-1">
          <button
            type="button"
            className="text-sm font-bold text-accent underline"
            onClick={() => {
              signOut();
              router.replace("/signin");
            }}
          >
            ログアウト
          </button>
          <p className="text-[11px] font-medium text-muted">※現在のセッションを終了します</p>
        </div>
      </div>
    </form>
  );
}
