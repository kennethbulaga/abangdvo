import { Suspense } from "react";
import Link from "next/link";
import { z } from "zod";
import { SUPPORT_CONTACT_URL } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { ManageListingPanel } from "./_components/manage-listing-panel";

function ManageNotFoundCard() {
  return (
    <div className="mx-auto w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-6 text-center shadow-sm">
      <h1 className="text-lg font-semibold tracking-tight text-foreground">
        Manage link not found
      </h1>
      <p className="text-xs leading-relaxed text-muted-foreground">
        This manage link is invalid or no longer active.
      </p>
      <div className="flex flex-col gap-2 pt-2">
        <a
          href={SUPPORT_CONTACT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Lost your edit link? Message us
        </a>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
        >
          Back to AbangDVO Map
        </Link>
      </div>
    </div>
  );
}

function ManageSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-sm"
      aria-busy="true"
      aria-label="Loading listing controls"
    >
      <div className="space-y-4">
        <div className="h-5 w-24 rounded-full bg-secondary" />
        <div className="h-6 w-3/4 rounded bg-secondary" />
        <div className="h-12 w-full rounded-lg bg-secondary" />
        <div className="h-12 w-full rounded-lg bg-secondary" />
      </div>
    </div>
  );
}

async function ManageListingLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const parsedToken = z.uuid().safeParse(token);

  if (!parsedToken.success) {
    return <ManageNotFoundCard />;
  }

  const admin = createAdminClient();
  const { data: secret, error: secretError } = await admin
    .from("listing_secrets")
    .select("listing_id")
    .eq("manage_token", parsedToken.data)
    .maybeSingle();

  if (secretError || !secret) {
    return <ManageNotFoundCard />;
  }

  const { data: listing, error: listingError } = await admin
    .from("listings")
    .select("*")
    .eq("id", secret.listing_id)
    .maybeSingle();

  if (listingError || !listing) {
    return <ManageNotFoundCard />;
  }

  return <ManageListingPanel token={parsedToken.data} listing={listing} />;
}

export default function ManageListingPage({
  params,
}: PageProps<"/manage/[token]">) {
  return (
    <main className="min-h-dvh w-full bg-secondary/40 px-4 py-6 text-foreground">
      <Suspense fallback={<ManageSkeleton />}>
        <ManageListingLoader params={params} />
      </Suspense>
    </main>
  );
}
