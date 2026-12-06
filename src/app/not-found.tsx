import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-secondary/40 px-4 py-8 text-foreground">
      <div className="w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-6 text-center shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground tabular-nums">
          404
        </p>
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="text-xs leading-relaxed text-muted-foreground">
          The page or listing you&apos;re looking for isn&apos;t here.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Back to AbangDVO Map
          </Link>
        </div>
      </div>
    </main>
  );
}
