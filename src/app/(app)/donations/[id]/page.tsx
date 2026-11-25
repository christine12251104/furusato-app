import type { Metadata } from "next";
import { DonationDetailScreen } from "@/components/screens/donation-detail-screen";

export const metadata: Metadata = { title: "寄附詳細" };

export default function DonationDetailPage() {
  return <DonationDetailScreen />;
}
