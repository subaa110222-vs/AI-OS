import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { UserRepository } from "../../../../lib/repositories/user.repository";
import { verifyPassword, setSession } from "../../../../lib/session/cookie-session";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    // 1. Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const emailTrim = email.trim();

    // 2. Lookup User
    const user = await UserRepository.findByEmail(emailTrim);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // 3. Verify Password
    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Check if onboarding is completed
    const { ProfileRepository } = await import("../../../../lib/repositories/profile.repository");
    const profile = await ProfileRepository.findByUserId(user.id);
    const onboardingCompleted = profile ? profile.onboardingCompleted : false;
    const userName = profile ? profile.personal.name : "Builder";

    // 4. Set Session Cookie
    const cookieStore = await cookies();
    setSession(cookieStore, {
      userId: user.id,
      email: user.email,
      name: userName,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: userName,
      },
      onboardingCompleted,
    });
  } catch (error: any) {


    console.error("[Login API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred during authentication." },
      { status: 500 }
    );
  }
}
