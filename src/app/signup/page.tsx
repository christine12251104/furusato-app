import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpScreen } from "@/components/screens/auth-screen";

export const metadata: Metadata = { title: "新規登録" };

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <SignUpScreen />
    </Suspense>
  );
}
