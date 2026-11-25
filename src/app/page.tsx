import { Suspense } from "react";
import { IndexRedirect } from "@/components/index-redirect";

export default function IndexPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <IndexRedirect />
    </Suspense>
  );
}
