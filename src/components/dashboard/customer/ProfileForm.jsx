"use client";

import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Camera,
  LoaderCircle,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Truck,
  Upload,
  UserRound,
} from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { uploadImage } from "@/lib/upload";

const profileDetails = {
  customer: {
    title: "Customer Profile",
    label: "Customer account",
    description:
      "Keep your contact details up to date so your pickup experience stays simple and smooth.",
    icon: UserRound,
  },
  operator: {
    title: "Operator Profile",
    label: "Collection team",
    description:
      "Keep your profile current so customers and the Admin team can coordinate collections smoothly.",
    icon: Truck,
  },
  admin: {
    title: "Admin Profile",
    label: "Platform administrator",
    description:
      "Manage your account details and keep your platform contact information up to date.",
    icon: ShieldCheck,
  },
};

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function ProfileFormInner({ user, refetch, role }) {
  const details = profileDetails[role] || profileDetails.customer;
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    image: user.image || "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef(null);

  useEffect(
    () => () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    },
    [imagePreview]
  );

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      let image = form.image;
      if (imageFile) {
        setUploadingImage(true);
        try {
          image = await uploadImage(imageFile);
        } finally {
          setUploadingImage(false);
        }
      }

      const updatedForm = { ...form, image };
      const result = await apiFetch("/api/profile", {
        method: "PATCH",
        body: updatedForm,
      });
      setForm(updatedForm);
      setImageFile(null);
      setImagePreview("");
      if (imageInputRef.current) imageInputRef.current.value = "";
      await refetch();
      toast.success(result.message || "Profile updated successfully.");
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const ProfileIcon = details.icon;
  const displayedImage = imagePreview || form.image;
  const inputClassName =
    "w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10 disabled:cursor-not-allowed disabled:opacity-70";

  return (
    <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-950 via-green-900 to-emerald-700 px-6 py-7 text-white shadow-sm sm:px-9 sm:py-9">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-28 -z-10 h-72 w-72 rounded-full bg-lime-300/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 left-1/3 -z-10 h-72 w-72 rounded-full bg-emerald-300/10 blur-2xl"
        />
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-lime-100">
              <ProfileIcon aria-hidden="true" className="h-4 w-4" />
              Account settings
            </p>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              {details.title}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50 sm:text-base">
              {details.description}
            </p>
          </div>
          <div className="hidden rounded-2xl border border-white/15 bg-white/10 p-4 text-lime-100 sm:block">
            <ShieldCheck aria-hidden="true" className="h-7 w-7" />
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.55fr)]">
        <aside className="space-y-6">
          <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-green-950">
                Profile overview
              </h2>
              <BadgeCheck
                aria-label="Account profile"
                className="h-5 w-5 text-emerald-700"
              />
            </div>

            <div className="mt-7 flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-lime-200 to-emerald-500 p-1 ring-4 ring-emerald-50">
                  <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white text-3xl font-black text-green-900">
                    {displayedImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={displayedImage}
                        alt={`${form.name || "Profile"} avatar`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(form.name) || (
                        <UserRound aria-hidden="true" className="h-12 w-12" />
                      )
                    )}
                  </div>
                </div>
                <label
                  htmlFor="profile-image"
                  className="absolute bottom-1 right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-green-900 text-white shadow-md transition hover:bg-emerald-800 focus-within:ring-4 focus-within:ring-emerald-500/25"
                  title="Choose a profile image"
                >
                  <Camera aria-hidden="true" className="h-4 w-4" />
                  <span className="sr-only">Choose a profile image</span>
                </label>
              </div>
              <p className="mt-5 max-w-full truncate text-xl font-black text-green-950">
                {form.name || "Your profile"}
              </p>
              <p className="mt-1 max-w-full truncate text-sm text-slate-500">
                {user.email}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                <ProfileIcon aria-hidden="true" className="h-3.5 w-3.5" />
                {details.label}
              </span>
            </div>

            <div className="mt-7 rounded-2xl bg-green-50 p-4">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-white p-2 text-emerald-800 shadow-sm">
                  <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-green-950">
                    Your account is protected
                  </p>
                  <p className="mt-1 text-xs leading-5 text-green-900/70">
                    Your profile details are only used to support your EcoPickup
                    account and collection workflow.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <span className="rounded-xl bg-lime-100 p-2.5 text-green-900">
                <UserRound aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-bold text-green-950">Profile photo</h2>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                  Choose a clear image so your account is easy to recognize.
                </p>
              </div>
            </div>
            <label
              htmlFor="profile-image"
              className="mt-4 flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/60 p-4 transition hover:border-emerald-400 hover:bg-emerald-50"
            >
              <span className="rounded-xl bg-white p-2.5 text-emerald-800 shadow-sm">
                <Upload aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-green-950">
                  {imageFile?.name ||
                    (form.image ? "Replace profile image" : "Upload an image")}
                </span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  JPG, PNG, WebP, or GIF
                </span>
              </span>
            </label>
            <input
              ref={imageInputRef}
              id="profile-image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={saving}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0] || null;
                setImageFile(file);
                setImagePreview(file ? URL.createObjectURL(file) : "");
              }}
            />
          </section>
        </aside>

        <form
          onSubmit={submit}
          aria-busy={saving}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 px-5 py-5 sm:px-8 sm:py-6">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-700">
              Personal information
            </p>
            <h2 className="mt-1 text-xl font-black text-green-950 sm:text-2xl">
              Keep your details current
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Update your name, phone number, or profile image. Your email
              address cannot be changed here.
            </p>
          </div>

          <div className="space-y-5 px-5 py-6 sm:px-8 sm:py-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-slate-700">
                Full name
                <span className="relative mt-2 block">
                  <UserRound
                    aria-hidden="true"
                    className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700"
                  />
                  <input
                    required
                    minLength={2}
                    maxLength={60}
                    autoComplete="name"
                    className={inputClassName}
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                  />
                </span>
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Phone number
                <span className="relative mt-2 block">
                  <Phone
                    aria-hidden="true"
                    className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700"
                  />
                  <input
                    maxLength={20}
                    pattern={"(?:\\+|[0-9]|\\(|\\)|\\s|\\x2d){7,20}"}
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="Add a contact number"
                    className={inputClassName}
                    value={form.phone}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        phone: event.target.value,
                      }))
                    }
                  />
                </span>
              </label>
            </div>

            <label className="block text-sm font-semibold text-slate-700">
              Email address
              <span className="relative mt-2 block">
                <Mail
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  className={inputClassName}
                  value={user.email || ""}
                  disabled
                  aria-describedby="profile-email-help"
                />
              </span>
              <span
                id="profile-email-help"
                className="mt-1.5 block text-xs font-normal text-slate-500"
              >
                Email changes are not available from this page.
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs leading-5 text-slate-500">
              {imageFile
                ? "Your selected image will upload when you save."
                : "Your changes are saved to your EcoPickup account."}
            </p>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-green-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                />
              ) : (
                <Save aria-hidden="true" className="h-4 w-4" />
              )}
              {uploadingImage
                ? "Uploading image..."
                : saving
                  ? "Saving changes..."
                  : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProfileForm({ role = "customer" }) {
  const { data: session, refetch } = authClient.useSession();
  const user = session?.user;

  if (!user) {
    return (
      <div
        className="mx-auto max-w-6xl space-y-6"
        aria-label="Loading profile"
      >
        <div className="h-40 animate-pulse rounded-[2rem] bg-emerald-100" />
        <div className="grid gap-6 lg:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.55fr)]">
          <div className="h-80 animate-pulse rounded-3xl bg-slate-100" />
          <div className="h-[32rem] animate-pulse rounded-3xl bg-slate-100" />
        </div>
      </div>
    );
  }

  return (
    <ProfileFormInner
      key={user.id}
      user={user}
      refetch={refetch}
      role={role}
    />
  );
}
