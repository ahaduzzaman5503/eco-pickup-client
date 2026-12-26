import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="text-3xl font-bold">Payment cancelled</h1>
      <p className="mt-3 text-muted-foreground">
        No payment was confirmed. You can retry from your collection request.
      </p>
      <Link href="/dashboard/requests" className="mt-6 inline-block text-primary underline">
        Back to Requests
      </Link>
    </main>
  );
}
