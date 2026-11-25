"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";

export function IndexRedirect() {
  const router = useRouter();
  const { ready, sessionEmail } = useApp();

  useEffect(() => {
    if (!ready) return;
    router.replace(sessionEmail ? "/home" : "/signin");
  }, [ready, router, sessionEmail]);

  return <div className="min-h-dvh bg-canvas" />;
}
