"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { DonationForm } from "@/components/donation-form";
import { useApp } from "@/lib/app-context";
import type { DonationFormValues } from "@/lib/types";

export function EditDonationScreen() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { donations, updateDonation, removeDonation } = useApp();
  const donation = donations.find((item) => item.id === params.id);

  if (!donation) {
    return (
      <div className="px-4 py-10 text-sm text-muted md:px-10">
        寄附が見つかりません。{" "}
        <Link href="/donations" className="font-bold text-accent">
          一覧へ戻る
        </Link>
      </div>
    );
  }

  const initial: DonationFormValues = {
    date: donation.date,
    municipality: donation.municipality,
    amount: String(donation.amount),
    hasGift: donation.hasGift,
    giftName: donation.giftName,
    expectedArrival: donation.expectedArrival,
    portal: donation.portal,
    memo: donation.memo,
  };

  return (
    <DonationForm
        title="寄附編集"
        initial={initial}
        submitLabel="更新する"
        cancelHref={`/donations/${donation.id}`}
        onDelete={() => {
          if (!window.confirm("この寄附記録を削除しますか？")) return;
          removeDonation(donation.id);
          router.push("/donations");
        }}
        onSubmit={(values) => {
          updateDonation({
            ...donation,
            date: values.date,
            municipality: values.municipality.trim(),
            amount: Number(values.amount),
            hasGift: values.hasGift,
            giftName: values.hasGift ? values.giftName.trim() : "",
            expectedArrival: values.expectedArrival,
            portal: values.portal.trim(),
            memo: values.memo.trim(),
          });
          router.push(`/donations/${donation.id}`);
        }}
      />
  );
}
