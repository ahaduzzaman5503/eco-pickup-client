export async function uploadImage(file) {
  const body = new FormData();
  body.append("image", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body,
  });
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || "Image upload failed");
  }

  return result.url;
}
