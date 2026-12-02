import { signOut } from "@/auth";
import { revokeSession } from "@/services/session.service";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const secret = process.env.AUTH_SECRET;

    if (!secret) {
      throw new Error("AUTH_SECRET is not configured");
    }

    const token = await getToken({
      req: request,
      secret,
      cookieName: "auth_token",
    });

    if (typeof token?.id === "string" && typeof token?.sessionId === "string") {
      await revokeSession({
        sessionId: token.sessionId,
        userId: token.id,
      });
    }

    await signOut({ redirect: false });

    return NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to end this session",
      },
      { status: 500 },
    );
  }
}
