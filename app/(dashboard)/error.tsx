"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function DashboardErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    const msg = error?.message ?? "unknown";
    console.error("[dashboard]", msg, error.digest ?? "");
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8">
      <div className="max-w-md text-center">
        <h1 className="text-lg font-semibold">页面出错了</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          请稍后重试。若问题持续，请联系支持。
        </p>
      </div>
      <Button type="button" onClick={() => reset()}>
        重试
      </Button>
    </div>
  );
}
