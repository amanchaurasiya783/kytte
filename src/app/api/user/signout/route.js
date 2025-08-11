import { signOut } from "@/server/auth";
import { NextResponse } from "next/server";

export async function POST() {
  await signOut();
  return NextResponse.json({
    status: "success",
    message: "User signed out successfully",
  });
}
