import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInScreen } from "@/components/screens/auth-screen";

export const metadata: Metadata = { title: "ログイン" };

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <SignInScreen />
    </Suspense>
  );
}
