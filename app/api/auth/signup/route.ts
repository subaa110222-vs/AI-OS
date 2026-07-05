import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { UserRepository } from "../../../../lib/repositories/user.repository";
import { hashPassword, setSession } from "../../../../lib/session/cookie-session";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();

    // 1. Validation
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Email, password, and name are required." },
        { status: 400 }
      );
    }

    const emailTrim = email.trim();
    const nameTrim = name.trim();

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTrim)) {
      return NextResponse.json(
        { error: "Invalid email format." },
        { status: 400 }
      );
    }

    // 2. Check if user already exists
    const existingUser = await UserRepository.findByEmail(emailTrim);
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 400 }
      );
    }

    // 3. Hash Password & Create User
    const passwordHash = await hashPassword(password);
    const newUser = await UserRepository.create({
      email: emailTrim,
      passwordHash,
    });

    // Initialize an empty profile for the new user
    const { ProfileRepository } = await import("../../../../lib/repositories/profile.repository");
    await ProfileRepository.createOrUpdate(newUser.id, {
      onboardingCompleted: false,
      onboardingVersion: "0.1",
      goalStage: "Dream",
      personal: {
        name: nameTrim,
        country: "",
        timezone: "",
      },
      education: { school: "", degree: "", currentYear: "" },
      career: { dreamUniversity: "", dreamCompany: "", longTermGoal: "", desiredCareer: "" },
      skills: { languages: [], technical: [], soft: [] },
      interests: [],
      learningStyle: { studyHours: "", workingHours: "" },
      challenges: { biggestWeakness: "", biggestFear: "", biggestChallenge: "" },
      reflection: { whyDream: "", whatMotivates: "", whatProudOf: "", whatHoldsBack: "", desiredLife: "" },
    });

    // 4. Set Session Cookie
    const cookieStore = await cookies();
    setSession(cookieStore, {
      userId: newUser.id,
      email: newUser.email,
      name: nameTrim,
    });

    return NextResponse.json(
      {
        user: {
          id: newUser.id,
          email: newUser.email,
          name: nameTrim,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {

    console.error("[Signup API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred during registration." },
      { status: 500 }
    );
  }
}
