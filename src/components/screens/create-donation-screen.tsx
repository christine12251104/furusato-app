"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DonationForm, createEmptyDonationForm } from "@/components/donation-form";
import { createDonation } from "@/lib/donations-db";
import type { DonationFormValues } from "@/lib/types";

export function CreateDonationScreen() {
  const router = useRouter();
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function submit(values: DonationFormValues) {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError("");

    void createDonation({
      date: values.date,
      municipality: values.municipality.trim(),
      amount: Number(values.amount),
      hasGift: values.hasGift,
      giftName: values.hasGift ? values.giftName.trim() : "",
      expectedArrival: values.expectedArrival,
      portal: values.portal.trim(),
      memo: values.memo.trim(),
      applicationStatus: "unsubmitted",
      deliveryStatus: "pending",
    }).then((result) => {
      if (!result.ok) {
        savingRef.current = false;
        setSaving(false);
        setError(result.message);
        return;
      }
      router.push(`/donations/${result.data.id}`);
    });
  }

  return (
    <>
      {error ? (
        <p role="alert" className="mx-auto w-full max-w-5xl px-4 pt-4 text-sm text-danger md:px-10">
          {error}
        </p>
      ) : null}
      <DonationForm
        title="寄附登録"
        initial={createEmptyDonationForm()}
        submitLabel={saving ? "保存中..." : "登録する"}
        cancelHref="/donations"
        showAssist
        onSubmit={submit}
      />
    </>
  );
}
