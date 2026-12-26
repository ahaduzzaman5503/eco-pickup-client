import PaymentResult from "@/components/dashboard/customer/PaymentResult";

export default async function PaymentSuccessPage({ searchParams }) {
  const params = await searchParams;
  const sessionId =
    typeof params?.session_id === "string" ? params.session_id : "";

  return (
    <div className="px-4 py-8 sm:px-6">
      <PaymentResult sessionId={sessionId} />
    </div>
  );
}
