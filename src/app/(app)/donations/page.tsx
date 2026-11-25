import type { Metadata } from "next";
import { Suspense } from "react";
import { DonationsScreen } from "@/components/screens/donations-screen";

export const metadata: Metadata = { title: "寄附一覧" };

export default function DonationsPage() {
  return (
    <Suspense fallback={<div className="min-h-40" />}>
      <DonationsScreen />
    </Suspense>
  );
}
