"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";

export function IndexRedirect() {
  const router = useRouter();
  const { authReady, authUser } = useApp();

  useEffect(() => {
    if (!authReady) return;
    router.replace(authUser ? "/home" : "/signin");
  }, [authReady, authUser, router]);

  return <div className="min-h-dvh bg-canvas" />;
}
