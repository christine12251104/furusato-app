import type { Metadata } from "next";
import { CreateDonationScreen } from "@/components/screens/create-donation-screen";

export const metadata: Metadata = { title: "新規登録" };

export default function CreateDonationPage() {
  return <CreateDonationScreen />;
}
