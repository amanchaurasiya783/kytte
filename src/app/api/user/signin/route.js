import { auth } from "@/server/auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (session) {
      return NextResponse.json({
        status: "success",
        message: "authenticated",
        session: {
          user: {
            name: session.user?.name,
            email: session.user?.email,
            id: session.user?.id,
          },
        },
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        status: "failed",
        message:
          error instanceof Error ? error.message : "An unknown error occurred",
      },
      { status: 401 },
    );
  }
}
