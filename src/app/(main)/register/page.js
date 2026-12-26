"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  LockKeyhole,
  Mail,
  Phone,
  Recycle,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import GuestOnly from "@/components/auth/GuestOnly";
import GoogleButton from "@/components/auth/GoogleButton";

function validatePassword(password) {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    return "Password must contain uppercase and lowercase letters";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number";
  }
  return "";
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const passwordError = validatePassword(form.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);
    try {
      const { error: authError } = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        role: "customer",
      });

      if (authError) {
        setError(authError.message || "Registration failed");
        return;
      }

      setSuccess("Account created successfully. Redirecting to your dashboard...");
      await new Promise((resolve) => setTimeout(resolve, 700));
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not connect to the authentication service. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GuestOnly>
      <main className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-[#edf7ef] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-lime-300/20 blur-3xl" />
        <div className="absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-[32px] border border-green-950/10 bg-white shadow-[0_30px_90px_-40px_rgba(6,78,59,.55)] lg:grid-cols-[.9fr_1.1fr]">
          <section className="relative hidden overflow-hidden bg-green-950 p-10 text-white lg:flex lg:flex-col">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-lime-300/10 blur-3xl" />

            <div className="relative">
              <Link href="/" className="inline-flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300 text-green-950">
                  <Leaf className="h-6 w-6" />
                </span>
                <span className="text-xl font-black">EcoPickup</span>
              </Link>

              <p className="mt-12 text-xs font-bold uppercase tracking-[0.18em] text-lime-300">
                Customer registration
              </p>
              <h1 className="mt-4 text-4xl font-black leading-tight">
                Start with a smarter waste pickup.
              </h1>
              <p className="mt-5 max-w-md leading-7 text-emerald-100/70">
                Create a Customer account to request collection, track request
                status, make verified payments, and view recycling records.
              </p>
            </div>

            <div className="relative mt-auto space-y-3 pt-12">
              {[
                ["Request multiple waste categories", CheckCircle2],
                ["Track every collection status", Recycle],
                ["Secure account and payment flow", ShieldCheck],
              ].map(([label, Icon]) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-300 text-green-950">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold">{label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="p-6 sm:p-10 lg:p-14">
            <div className="mx-auto max-w-md">
              <div className="mb-8 lg:hidden">
                <Link href="/" className="inline-flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-950 text-lime-300">
                    <Leaf className="h-5 w-5" />
                  </span>
                  <span className="text-xl font-black text-green-950">
                    EcoPickup
                  </span>
                </Link>
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Create account
              </p>
              <h2 className="mt-3 text-3xl font-black text-green-950">
                Join EcoPickup
              </h2>
              <p className="mt-3 text-sm leading-6 text-green-950/60">
                Public registration creates a Customer account. Admin and Operator
                roles are assigned through secure setup and administration.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                {[
                  {
                    field: "name",
                    label: "Full name",
                    placeholder: "Your full name",
                    type: "text",
                    icon: UserRound,
                    autoComplete: "name",
                  },
                  {
                    field: "email",
                    label: "Email address",
                    placeholder: "you@example.com",
                    type: "email",
                    icon: Mail,
                    autoComplete: "email",
                  },
                  {
                    field: "phone",
                    label: "Phone number",
                    placeholder: "+880 1XXX-XXXXXX",
                    type: "tel",
                    icon: Phone,
                    autoComplete: "tel",
                  },
                ].map(({ field, label, placeholder, type, icon: Icon, autoComplete }) => (
                  <label className="block" key={field}>
                    <span className="text-sm font-bold text-green-950">
                      {label}
                    </span>
                    <div className="relative mt-2">
                      <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700" />
                      <input
                        className="h-12 w-full rounded-2xl border border-green-950/10 bg-green-50/60 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                        type={type}
                        placeholder={placeholder}
                        required
                        autoComplete={autoComplete}
                        value={form[field]}
                        onChange={(event) =>
                          updateField(field, event.target.value)
                        }
                      />
                    </div>
                  </label>
                ))}

                <label className="block">
                  <span className="text-sm font-bold text-green-950">
                    Password
                  </span>
                  <div className="relative mt-2">
                    <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700" />
                    <input
                      className="h-12 w-full rounded-2xl border border-green-950/10 bg-green-50/60 pl-11 pr-12 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a secure password"
                      required
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(event) =>
                        updateField("password", event.target.value)
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-green-950/50 hover:text-green-950"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-green-950/45">
                    Use 8+ characters with uppercase, lowercase, and a number.
                  </p>
                </label>

                {error && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                  >
                    {success}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-green-950 px-5 text-sm font-bold text-white shadow-lg shadow-green-950/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create Customer Account
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <div className="flex items-center gap-3 text-xs text-green-950/40">
                  <span className="h-px flex-1 bg-green-950/10" />
                  or continue with
                  <span className="h-px flex-1 bg-green-950/10" />
                </div>

                <GoogleButton disabled={loading} />
              </form>

              <p className="mt-7 text-center text-sm text-green-950/60">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-emerald-700 hover:text-green-950"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>
    </GuestOnly>
  );
}
