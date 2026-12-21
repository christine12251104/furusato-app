import { Suspense } from "react";
import { RootRedirect } from "@/components/index-redirect";

export default function RootPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <RootRedirect />
    </Suspense>
  );
}
