"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-secondary/40 px-4 py-8 text-foreground">
      <div className="w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-6 text-center shadow-sm">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Something went wrong
        </h1>
        <p className="text-xs leading-relaxed text-muted-foreground">
          We couldn&apos;t load this page right now. Please try again.
        </p>
        <div className="flex flex-col gap-2 pt-2">
          <Button
            type="button"
            onClick={reset}
            className="min-h-11 w-full text-xs font-medium"
          >
            Try Again
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
          >
            Back to AbangDVO Map
          </Link>
        </div>
      </div>
    </main>
  );
}
