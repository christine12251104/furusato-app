"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CloseIcon, SparkleIcon } from "@/components/icons";
import { PrimaryButton } from "@/components/ui";
import { extractDonationResponseSchema } from "@/lib/donation-extract";
import type { DonationFormValues } from "@/lib/types";

const MAX_LENGTH = 5000;

type ExtractResponse = { values: Partial<DonationFormValues> };

function isExtractResponse(data: unknown): data is ExtractResponse {
  return extractDonationResponseSchema.safeParse(data).success;
}

function errorMessageFrom(data: unknown) {
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string" &&
    data.message
  ) {
    return data.message;
  }
  return "読み取りに失敗しました。時間をおいて、もう一度お試しください。";
}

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
  const [emailBody, setEmailBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const closeDialog = useCallback(() => {
    requestIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    onClose();
  }, [onClose]);

  async function extractDonationFromEmail() {
    if (loading) return;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/extract-donation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailBody }),
        signal: controller.signal,
      });
      const data: unknown = await response.json().catch(() => null);
      if (requestId !== requestIdRef.current) return;
      if (!response.ok || !isExtractResponse(data)) {
        setError(errorMessageFrom(data));
        return;
      }
      onApply(data.values);
      setEmailBody("");
      closeDialog();
    } catch (caught) {
      if (requestId !== requestIdRef.current) return;
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError("通信できませんでした。接続を確認して、もう一度お試しください。");
    } finally {
      if (requestId === requestIdRef.current) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDialog();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeDialog, open]);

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
          <button
            type="button"
            aria-label="閉じる"
            onClick={closeDialog}
            className="absolute right-0 text-muted"
          >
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
          value={emailBody}
          maxLength={MAX_LENGTH}
          onChange={(event) => {
            setEmailBody(event.target.value);
            setError("");
          }}
          placeholder={
            "ここに注文完了メールの本文を貼り付けてください\n（例）楽天ふるさと納税、さとふる、ふるなび等の\n注文完了メール"
          }
          className="mt-2 h-36 w-full resize-none rounded-[9px] border border-line px-3.5 py-2.5 text-sm leading-relaxed text-ink outline-none placeholder:text-muted focus:border-accent"
        />
        <p className="mt-1 text-right text-sm text-muted">
          {emailBody.length.toLocaleString("ja-JP")} / {MAX_LENGTH.toLocaleString("ja-JP")} 文字
        </p>
        <div className="mt-3 rounded-xl bg-blush p-4 text-sm leading-relaxed text-[#666]">
          <p className="font-bold text-accent">読み取り対象の項目</p>
          <p className="mt-2">・寄附日　　・自治体名　　・寄附金額</p>
          <p>・返礼品の有無　・返礼品名　・到着予定日</p>
          <p>・ポータルサイト</p>
        </div>
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        <PrimaryButton
          type="button"
          className="mt-4 w-full gap-2"
          disabled={loading}
          onClick={() => void extractDonationFromEmail()}
        >
          <SparkleIcon className="size-[19px]" />
          {loading ? "読み取り中..." : "AIで読み取る"}
        </PrimaryButton>
        <button
          type="button"
          onClick={closeDialog}
          className="mt-4 py-2 text-[15px] font-medium text-muted"
        >
          キャンセル
        </button>
      </div>
    </div>
  );
}
