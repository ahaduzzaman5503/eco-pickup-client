"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { uploadImage } from "@/lib/upload";

function ProfileFormInner({ user, refetch, title }) {
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    image: user.image || "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      let image = form.image;
      if (imageFile) {
        image = await uploadImage(imageFile);
      }
      const result = await apiFetch("/api/profile", {
        method: "PATCH",
        body: { ...form, image },
      });
      await refetch();
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="max-w-xl rounded-xl border bg-white p-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          Full name
          <input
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
            className="mt-1 w-full rounded border p-2"
            onChange={(event) => setImageFile(event.target.files?.[0] || null)}
          />
          {form.image && !imageFile && (
            <p className="mt-1 text-xs text-muted-foreground">
              Current profile image is saved.
            </p>
          )}
        </label>
        {message && <p className="text-green-700">{message}</p>}
        {error && <p className="text-red-600">{error}</p>}
        <button type="submit" className="rounded bg-primary px-4 py-2 text-primary-foreground">
          Save Changes
        </button>
      </form>
    </div>
  );
}

export default function ProfileForm({ title = "Customer Profile" }) {
  const { data: session, refetch } = authClient.useSession();
  const user = session?.user;

  if (!user) return <p>Loading profile...</p>;
  return (
    <ProfileFormInner
      key={user.id}
      user={user}
      refetch={refetch}
      title={title}
    />
  );
}
