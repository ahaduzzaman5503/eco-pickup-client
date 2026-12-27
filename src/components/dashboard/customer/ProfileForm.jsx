"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { uploadImage } from "@/lib/upload";

function ProfileFormInner({ user, refetch, title }) {
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    image: user.image || "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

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
      const result = await apiFetch("/api/profile", {
        method: "PATCH",
        body: { ...form, image },
      });
      await refetch();
      toast.success(result.message || "Profile updated successfully.");
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl rounded-xl border bg-white p-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          Full name
          <input
            required
            minLength={2}
            maxLength={60}
            className="mt-1 w-full rounded border p-2"
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
          />
        </label>
        <label className="block">
          Email
          <input className="mt-1 w-full rounded border p-2" value={user.email} disabled />
        </label>
        <label className="block">
          Phone
          <input
            maxLength={20}
            pattern="[+0-9() -]{7,20}"
            className="mt-1 w-full rounded border p-2"
            value={form.phone}
            onChange={(event) =>
              setForm((current) => ({ ...current, phone: event.target.value }))
            }
          />
        </label>
        <label className="block">
          Profile image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={saving}
            className="mt-1 w-full rounded border p-2"
            onChange={(event) => setImageFile(event.target.files?.[0] || null)}
          />
          {form.image && !imageFile && (
            <p className="mt-1 text-xs text-muted-foreground">
              Current profile image is saved.
            </p>
          )}
        </label>
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
        >
          {uploadingImage ? "Uploading image..." : saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default function ProfileForm({ title = "Customer Profile" }) {
  const { data: session, refetch } = authClient.useSession();
  const user = session?.user;

  if (!user) {
    return (
      <div className="max-w-xl space-y-4" aria-label="Loading profile">
        <div className="h-10 w-48 animate-pulse rounded bg-slate-100" />
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-14 animate-pulse rounded-xl bg-slate-100"
          />
        ))}
      </div>
    );
  }
  return (
    <ProfileFormInner
      key={user.id}
      user={user}
      refetch={refetch}
      title={title}
    />
  );
}
