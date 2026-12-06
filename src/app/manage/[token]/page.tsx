export default async function ManageListingPage({
  params,
}: PageProps<"/manage/[token]">) {
  await params;

  return (
    <main className="min-h-dvh w-full bg-background text-foreground flex items-center justify-center p-6">
      <h1 className="text-lg font-semibold tracking-tight">
        Manage Listing
      </h1>
    </main>
  );
}
