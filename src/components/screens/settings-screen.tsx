"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FlagIcon, UserIcon } from "@/components/icons";
import { Card, FieldLabel, PageIntro, PrimaryButton, TextField } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { getAnnualSettings, saveAnnualSettings } from "@/lib/annual-settings-db";
import { createClient } from "@/lib/supabase/client";
import {
  defaultAnnualSettings,
  type AnnualSettings,
  type ApplicationChannel,
  type ApplicationMethod,
} from "@/lib/types";

function nicknameFromMetadata(metadata: unknown): string {
  if (typeof metadata !== "object" || metadata === null || !("nickname" in metadata)) return "";
  const nickname: unknown = metadata.nickname;
  return typeof nickname === "string" ? nickname.trim() : "";
}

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
  const { selectedYear, replaceAnnualSettings, signOut, authUser } = useApp();
  const [draft, setDraft] = useState<AnnualSettings>(defaultAnnualSettings);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const savingRef = useRef(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const signingOutRef = useRef(false);
  const [nickname, setNickname] = useState(() => nicknameFromMetadata(authUser?.user_metadata));
  const [nicknameMessage, setNicknameMessage] = useState("");
  const [nicknameFailed, setNicknameFailed] = useState(false);
  const [savingNickname, setSavingNickname] = useState(false);
  const savingNicknameRef = useRef(false);
  const [requestedYear, setRequestedYear] = useState(selectedYear);

  if (requestedYear !== selectedYear) {
    setRequestedYear(selectedYear);
    if (selectedYear !== null) {
      setLoading(true);
      setLoadError("");
    }
  }

  function patch(partial: Partial<AnnualSettings>) {
    setSaved(false);
    setDraft((current) => ({ ...current, ...partial }));
  }

  useEffect(() => {
    if (selectedYear === null) return;
    let active = true;
    getAnnualSettings(selectedYear).then((result) => {
      if (!active) return;
      const fallback = { ...defaultAnnualSettings, donationYear: selectedYear };
      if (!result.ok) {
        setDraft(fallback);
        setLoadError(result.message);
      } else {
        setDraft(result.data ?? fallback);
        setLoadError("");
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedYear]);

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
        if (loading || savingRef.current || saved) return;
        const donationYear = Number(draft.donationYear);
        const limit = Number(draft.limit);
        if (!Number.isInteger(donationYear) || donationYear < 2000 || donationYear > 32767) return;
        if (!Number.isSafeInteger(limit) || limit < 0) return;
        savingRef.current = true;
        setSaving(true);
        setSaveError("");
        void saveAnnualSettings({ ...draft, donationYear, limit }).then((result) => {
          if (!result.ok) {
            savingRef.current = false;
            setSaving(false);
            setSaveError(result.message);
            return;
          }
          replaceAnnualSettings(result.data);
          setSaving(false);
          setSaved(true);
        });
      }}
    >
      <PageIntro title="設定" />
      <Card className="flex flex-col gap-4 p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <UserIcon className="size-4 text-accent" />
          ニックネーム
        </h2>
        <div className="h-px bg-line" />
        <div>
          <FieldLabel>ニックネーム</FieldLabel>
          <TextField
            maxLength={20}
            autoComplete="nickname"
            value={nickname}
            placeholder="ふるさと太郎"
            onChange={(event) => {
              setNickname(event.target.value);
              setNicknameMessage("");
            }}
          />
        </div>
        {nicknameMessage ? (
          <p className={`text-sm ${nicknameFailed ? "text-danger" : "font-medium text-accent"}`}>
            {nicknameMessage}
          </p>
        ) : null}
        <PrimaryButton
          type="button"
          disabled={savingNickname}
          onClick={async () => {
            if (savingNicknameRef.current) return;
            const trimmed = nickname.trim();
            if (!trimmed) {
              setNicknameFailed(true);
              setNicknameMessage("ニックネームを入力してください");
              return;
            }
            if (trimmed.length > 20) {
              setNicknameFailed(true);
              setNicknameMessage("ニックネームは20文字以内で入力してください");
              return;
            }
            savingNicknameRef.current = true;
            setSavingNickname(true);
            setNicknameMessage("");
            try {
              const { error } = await createClient().auth.updateUser({
                data: { nickname: trimmed },
              });
              if (error) {
                setNicknameFailed(true);
                setNicknameMessage("保存できませんでした。通信を確認してください");
              } else {
                setNickname(trimmed);
                setNicknameFailed(false);
                setNicknameMessage("保存しました");
              }
            } catch {
              setNicknameFailed(true);
              setNicknameMessage("保存できませんでした。通信を確認してください");
            } finally {
              savingNicknameRef.current = false;
              setSavingNickname(false);
            }
          }}
        >
          ニックネームを保存する
        </PrimaryButton>
      </Card>
      {loading ? (
        <p className="text-sm text-muted">読み込み中</p>
      ) : (
        <>
          {loadError ? (
            <p role="alert" className="text-sm text-danger">
              {loadError}
            </p>
          ) : null}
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
                value={draft.donationYear}
                placeholder="例: 2026"
                onChange={(event) =>
                  patch({ donationYear: Number(event.target.value.replace(/[^\d]/g, "")) || 0 })
                }
              />
            </div>
            <div>
              <FieldLabel>寄附上限額</FieldLabel>
              <TextField
                inputMode="numeric"
                value={draft.limit ? `¥${draft.limit.toLocaleString("ja-JP")}` : ""}
                placeholder="¥60,000"
                onChange={(event) =>
                  patch({ limit: Number(event.target.value.replace(/[^\d]/g, "")) || 0 })
                }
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
        </>
      )}

      <div className="sticky bottom-0 -mx-4 bg-white/95 px-4 pt-3 pb-4 shadow-[0_-1px_4px_rgba(0,0,0,0.06)] md:static md:mx-0 md:bg-transparent md:px-0 md:shadow-none">
        {saveError ? (
          <p role="alert" className="mb-2 text-sm text-danger">
            {saveError}
          </p>
        ) : null}
        <PrimaryButton type="submit" disabled={loading || saving} className="w-full">
          {saved ? "保存しました" : "設定を保存する"}
        </PrimaryButton>
        <div className="mt-3 flex flex-col items-center gap-1">
          <button
            type="button"
            disabled={signingOut}
            className="text-sm font-bold text-accent underline disabled:cursor-not-allowed disabled:opacity-60"
            onClick={async () => {
              if (signingOutRef.current) return;
              signingOutRef.current = true;
              setSigningOut(true);
              setSignOutError("");
              const result = await signOut();
              if (!result.ok) {
                setSignOutError(result.message);
                signingOutRef.current = false;
                setSigningOut(false);
                return;
              }
              router.replace("/signin");
            }}
          >
            ログアウト
          </button>
          {signOutError ? <p className="text-center text-xs text-danger">{signOutError}</p> : null}
          <p className="text-[11px] font-medium text-muted">※現在のセッションを終了します</p>
        </div>
      </div>
    </form>
  );
}
