"use client";

import { useEffect, useId, useState } from "react";
import { CloseIcon, SparkleIcon } from "@/components/icons";
import { PrimaryButton } from "@/components/ui";
import { parseDonationEmail } from "@/lib/parse-email";
import type { DonationFormValues } from "@/lib/types";

const MAX_LENGTH = 5000;

export function AiAssistDialog({
  open,
  onClose,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (values: Partial<DonationFormValues>) => void;
}) {
  const titleId = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[92dvh] w-full max-w-[420px] flex-col rounded-t-2xl bg-white px-5 pt-5 pb-4 shadow-card sm:rounded-2xl"
      >
        <div className="relative flex h-7 items-center justify-center">
          <h2 id={titleId} className="text-[19px] font-bold text-ink">
            AIアシスト
          </h2>
          <button type="button" aria-label="閉じる" onClick={onClose} className="absolute right-0 text-muted">
            <CloseIcon className="size-5" />
          </button>
        </div>
        <p className="mt-4 px-1 text-sm leading-relaxed text-[#666]">
          ふるさと納税の注文完了メールを貼り付けると、内容を読み取り、フォームに自動で入力します。
        </p>
        <label className="mt-5 block text-[15px] font-bold text-ink" htmlFor="assist-email">
          メール本文
        </label>
        <textarea
          id="assist-email"
          value={email}
          maxLength={MAX_LENGTH}
          onChange={(event) => {
            setEmail(event.target.value);
            setError("");
          }}
          placeholder={"ここに注文完了メールの本文を貼り付けてください\n（例）楽天ふるさと納税、さとふる、ふるなび等の\n注文完了メール"}
          className="mt-2 h-36 w-full resize-none rounded-[9px] border border-line px-3.5 py-2.5 text-sm leading-relaxed text-ink outline-none placeholder:text-muted focus:border-accent"
        />
        <p className="mt-1 text-right text-sm text-muted">
          {email.length.toLocaleString("ja-JP")} / {MAX_LENGTH.toLocaleString("ja-JP")} 文字
        </p>
        <div className="mt-3 rounded-xl bg-blush p-4 text-sm leading-relaxed text-[#666]">
          <p className="font-bold text-accent">読み取り対象の項目</p>
          <p className="mt-2">・寄附日付　　・自治体名　　・寄附金額</p>
          <p>・返礼品の有無　・返礼品名　・到着予定日</p>
          <p>・ポータルサイト</p>
        </div>
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        <PrimaryButton
          type="button"
          className="mt-4 w-full gap-2"
          onClick={() => {
            const parsed = parseDonationEmail(email);
            if (Object.keys(parsed).length === 0) {
              setError("日付・金額・自治体などを読み取れませんでした。本文を確認してください。");
              return;
            }
            onApply(parsed);
            setEmail("");
            onClose();
          }}
        >
          <SparkleIcon className="size-[19px]" />
          AIで読み取る
        </PrimaryButton>
        <button type="button" onClick={onClose} className="mt-4 py-2 text-[15px] font-medium text-muted">
          キャンセル
        </button>
      </div>
    </div>
  );
}
