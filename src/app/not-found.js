import Link from "next/link";

export default function NotFound() {
  return (
    <main className="py-24 text-center">
      <h1 className="text-5xl font-bold text-primary">404</h1>
      <p className="my-4">Page not found.</p>
      <Link href="/" className="text-primary underline">Back to Home</Link>
    </main>
  );
}
