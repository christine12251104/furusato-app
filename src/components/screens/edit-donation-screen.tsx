"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DonationForm } from "@/components/donation-form";
import { deleteDonation, getDonation, updateDonation } from "@/lib/donations-db";
import type { Donation, DonationFormValues } from "@/lib/types";

export function EditDonationScreen() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [donation, setDonation] = useState<Donation | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const savingRef = useRef(false);
  const deletingRef = useRef(false);
  const [requestedId, setRequestedId] = useState(params.id);

  if (requestedId !== params.id) {
    setRequestedId(params.id);
    setLoading(true);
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
    if (!saved || !donation) return;
    const timer = window.setTimeout(() => router.push(`/donations/${donation.id}`), 700);
    return () => window.clearTimeout(timer);
  }, [saved, donation, router]);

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

  const current = donation;

  function submit(values: DonationFormValues) {
    if (savingRef.current || deletingRef.current || saved) return;
    savingRef.current = true;
    setSaving(true);
    setActionError("");
    void updateDonation(current.id, {
      date: values.date,
      municipality: values.municipality.trim(),
      amount: Number(values.amount),
      hasGift: values.hasGift,
      giftName: values.hasGift ? values.giftName.trim() : "",
      expectedArrival: values.expectedArrival,
      portal: values.portal.trim(),
      memo: values.memo.trim(),
      applicationStatus: current.applicationStatus,
      deliveryStatus: current.deliveryStatus,
    }).then((result) => {
      if (!result.ok) {
        savingRef.current = false;
        setSaving(false);
        setActionError(result.message);
        return;
      }
      setSaving(false);
      setSaved(true);
    });
  }

  function remove() {
    if (savingRef.current || deletingRef.current || saved) return;
    if (!window.confirm("この寄附記録を削除しますか？")) return;
    deletingRef.current = true;
    setActionError("");
    void deleteDonation(current.id).then((result) => {
      if (!result.ok) {
        deletingRef.current = false;
        setActionError(result.message);
        return;
      }
      router.push("/donations");
    });
  }

  const submitLabel = saved ? "保存しました" : saving ? "保存中..." : "更新する";

  return (
    <>
      {actionError ? (
        <p role="alert" className="mx-auto w-full max-w-5xl px-4 pt-4 text-sm text-danger md:px-10">
          {actionError}
        </p>
      ) : null}
      <DonationForm
        title="寄附編集"
        initial={{
          date: donation.date,
          municipality: donation.municipality,
          amount: String(donation.amount),
          hasGift: donation.hasGift,
          giftName: donation.giftName,
          expectedArrival: donation.expectedArrival,
          portal: donation.portal,
          memo: donation.memo,
        }}
        submitLabel={submitLabel}
        cancelHref={`/donations/${current.id}`}
        onDelete={remove}
        onSubmit={submit}
      />
    </>
  );
}
