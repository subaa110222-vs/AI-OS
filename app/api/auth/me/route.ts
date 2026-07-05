import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../../lib/session/cookie-session";
import { UserRepository } from "../../../../lib/repositories/user.repository";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const session = getSession(cookieStore);

    if (!session || !session.userId) {
      return NextResponse.json({ authenticated: false }, { status: 200 });
    }

    // Double check that the user still exists in our JSON DB
    const user = await UserRepository.findById(session.userId);
    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 200 });
    }

    const { ProfileRepository } = await import("../../../../lib/repositories/profile.repository");
    const profile = await ProfileRepository.findByUserId(user.id);
    const onboardingCompleted = profile ? profile.onboardingCompleted : false;
    const userName = profile ? profile.personal.name : "Builder";

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        name: userName,
      },
      onboardingCompleted,
    });
  } catch (error: any) {


    console.error("[Session Validation API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred while verifying the session." },
      { status: 500 }
    );
  }
}
