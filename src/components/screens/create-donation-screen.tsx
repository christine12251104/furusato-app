"use client";

import { useRouter } from "next/navigation";
import { DonationForm, emptyDonationForm } from "@/components/donation-form";
import { useApp } from "@/lib/app-context";

export function CreateDonationScreen() {
  const router = useRouter();
  const { addDonation } = useApp();

  return (
    <DonationForm
        title="新規登録"
        initial={emptyDonationForm()}
        submitLabel="登録する"
        cancelHref="/donations"
        showAssist
        onSubmit={(values) => {
          const id = crypto.randomUUID();
          addDonation({
            id,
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
          });
          router.push(`/donations/${id}`);
        }}
      />
  );
}
