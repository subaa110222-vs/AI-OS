import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../lib/session/cookie-session";
import { ProfileRepository } from "../../../lib/repositories/profile.repository";

export async function PUT(req: NextRequest) {
  try {
    // 1. Session verification
    const cookieStore = await cookies();
    const session = getSession(cookieStore);
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const { dreamCompany, dreamUniversity, longTermGoal, goalStage } = await req.json();

    // 2. Fetch existing profile
    const profile = await ProfileRepository.findByUserId(session.userId);
    if (!profile) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    // 3. Merge fields
    const updatedProfileData = {
      ...profile,
      goalStage: goalStage || profile.goalStage,
      career: {
        ...profile.career,
        dreamCompany: dreamCompany !== undefined ? dreamCompany : profile.career.dreamCompany,
        dreamUniversity: dreamUniversity !== undefined ? dreamUniversity : profile.career.dreamUniversity,
        longTermGoal: longTermGoal !== undefined ? longTermGoal : profile.career.longTermGoal,
      },
    };

    // Strip id, userId, updatedAt before passing to createOrUpdate
    const { id, userId, updatedAt, ...cleanData } = updatedProfileData;

    // 4. Update DB
    const savedProfile = await ProfileRepository.createOrUpdate(session.userId, cleanData);

    return NextResponse.json({ profile: savedProfile });
  } catch (error: any) {
    console.error("[Profile Update API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred while updating profile goals." },
      { status: 500 }
    );
  }
}
