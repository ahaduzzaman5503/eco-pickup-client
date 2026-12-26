import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth, authDb } from "@/lib/auth";

export async function POST(request) {
  const secret = request.headers.get("x-admin-setup-secret");
  if (!process.env.ADMIN_SETUP_SECRET || secret !== process.env.ADMIN_SETUP_SECRET) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const existingAdmin = await authDb.collection("user").findOne({ role: "admin" });
  if (existingAdmin) {
    return NextResponse.json(
      { message: "An admin account already exists" },
      { status: 409 }
    );
  }

  const body = await request.json();
  if (
    typeof body.name !== "string" ||
    typeof body.email !== "string" ||
    typeof body.password !== "string"
  ) {
    return NextResponse.json(
      { message: "Name, email and password are required" },
      { status: 400 }
    );
  }

  try {
    const result = await auth.api.signUpEmail({
      body: {
        name: body.name.trim(),
        email: body.email.trim(),
        password: body.password,
        role: "customer",
      },
    });

    const userId = result?.user?.id;
    if (!userId || !ObjectId.isValid(userId)) {
      return NextResponse.json(
        { message: "Admin account could not be created" },
        { status: 500 }
      );
    }

    await authDb.collection("user").updateOne(
      { _id: new ObjectId(userId) },
      { $set: { role: "admin", active: true } }
    );

    return NextResponse.json({
      success: true,
      message: "Admin account created",
    });
  } catch (error) {
    return NextResponse.json(
      { message: error?.message || "Admin setup failed" },
      { status: 400 }
    );
  }
}
