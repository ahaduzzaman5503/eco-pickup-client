import Link from "next/link";

export default function PaymentSuccessPage() {
  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <h1 className="text-3xl font-bold">Payment returned successfully</h1>
      <p className="mt-3 text-muted-foreground">
        EcoPickup is verifying your payment with Stripe. Your request will show
        PAID only after server-side verification.
      </p>
      <Link href="/dashboard/payments" className="mt-6 inline-block text-primary underline">
        View Payment History
      </Link>
    </main>
  );
}
