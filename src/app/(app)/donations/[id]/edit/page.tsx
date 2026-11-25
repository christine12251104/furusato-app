import type { Metadata } from "next";
import { EditDonationScreen } from "@/components/screens/edit-donation-screen";

export const metadata: Metadata = { title: "寄附編集" };

export default function EditDonationPage() {
  return <EditDonationScreen />;
}
