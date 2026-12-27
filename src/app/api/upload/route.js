import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

async function hasValidImageSignature(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches = (signature, offset = 0) =>
    signature.every((byte, index) => bytes[offset + index] === byte);

  switch (file.type) {
    case "image/jpeg":
      return matches([0xff, 0xd8, 0xff]);
    case "image/png":
      return matches([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/webp":
      return (
        matches([0x52, 0x49, 0x46, 0x46]) &&
        matches([0x57, 0x45, 0x42, 0x50], 8)
      );
    case "image/gif":
      return (
        matches([0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
        matches([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
      );
    default:
      return false;
  }
}

function fail(message, status) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) {
      return fail("Authentication required", 401);
    }

    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return fail("No image file was provided", 400);
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return fail("Only JPG, PNG, WebP or GIF images are allowed", 400);
    }
    if (file.size <= 0 || file.size > MAX_SIZE) {
      return fail("Image must be larger than 0 bytes and no more than 5 MB", 400);
    }
    if (!(await hasValidImageSignature(file))) {
      return fail("Image contents do not match the selected image type", 400);
    }
    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_UPLOAD_PRESET
    ) {
      return fail("Image upload is not configured", 500);
    }

    const body = new FormData();
    body.append("file", file);
    body.append("upload_preset", process.env.CLOUDINARY_UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body }
    );
    const result = await response.json();

    if (!response.ok || !result?.secure_url) {
      return fail("Cloudinary rejected the upload", 502);
    }

    return NextResponse.json({ success: true, url: result.secure_url });
  } catch (error) {
    console.error("Image upload failed:", error);
    return fail("Image upload failed", 500);
  }
}
