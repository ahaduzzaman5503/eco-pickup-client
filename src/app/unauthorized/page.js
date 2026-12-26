import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="text-3xl font-bold">Unauthorized</h1>
      <p className="mt-3 text-muted-foreground">
        Please login to access this page.
      </p>
      <Link href="/login" className="mt-6 inline-block text-primary underline">
        Login
      </Link>
    </main>
  );
}
