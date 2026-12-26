import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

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
    if (file.size > MAX_SIZE) {
      return fail("Image must be smaller than 5 MB", 400);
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
