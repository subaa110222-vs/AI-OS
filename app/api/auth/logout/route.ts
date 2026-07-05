import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clearSession } from "../../../../lib/session/cookie-session";

export async function POST() {
  try {
    const cookieStore = await cookies();
    clearSession(cookieStore);
    return NextResponse.json({ message: "Logged out successfully" });
  } catch (error: any) {
    console.error("[Logout API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred during logout." },
      { status: 500 }
    );
  }
}
