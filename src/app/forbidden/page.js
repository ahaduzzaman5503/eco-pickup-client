import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="text-3xl font-bold">Access denied</h1>
      <p className="mt-3 text-muted-foreground">
        Your account does not have permission to view this page.
      </p>
      <Link href="/" className="mt-6 inline-block text-primary underline">
        Back to home
      </Link>
    </main>
  );
}
