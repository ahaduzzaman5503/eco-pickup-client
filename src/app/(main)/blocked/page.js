import Link from "next/link";

export default function BlockedPage() {
  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="text-3xl font-bold">Account inactive</h1>
      <p className="mt-3 text-muted-foreground">
        Your account is inactive. Please contact EcoPickup support.
      </p>
      <Link href="/" className="mt-6 inline-block text-primary underline">
        Back to home
      </Link>
    </main>
  );
}
