import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../lib/session/cookie-session";
import { ProfileRepository } from "../../../lib/repositories/profile.repository";
import { MemoryRepository } from "../../../lib/repositories/memory.repository";
import { activeAIProvider } from "../../../lib/ai/provider";
import { PromptTemplates } from "../../../lib/prompt/templates";
import {
  validateSchool,
  validateDegree,
  validateCurrentYear,
  validateStudyHours,
  validateGoals,
  validateInterests,
} from "../../../lib/validation";

export async function POST(req: NextRequest) {
  try {
    // 1. Session verification
    const cookieStore = await cookies();
    const session = getSession(cookieStore);
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const { profileData } = await req.json();
    if (!profileData) {
      return NextResponse.json({ error: "Profile data is required." }, { status: 400 });
    }

    // Backend validation of profile fields before database write
    const schoolCheck = validateSchool(profileData.education?.school);
    if (!schoolCheck.isValid) {
      return NextResponse.json({ error: schoolCheck.error }, { status: 400 });
    }

    const degreeCheck = validateDegree(profileData.education?.degree);
    if (!degreeCheck.isValid) {
      return NextResponse.json({ error: degreeCheck.error }, { status: 400 });
    }

    const yearCheck = validateCurrentYear(profileData.education?.currentYear);
    if (!yearCheck.isValid) {
      return NextResponse.json({ error: yearCheck.error }, { status: 400 });
    }

    const hoursCheck = validateStudyHours(profileData.learningStyle?.studyHours);
    if (!hoursCheck.isValid) {
      return NextResponse.json({ error: hoursCheck.error }, { status: 400 });
    }

    const goalsCheck = validateGoals(profileData.career?.longTermGoal);
    if (!goalsCheck.isValid) {
      return NextResponse.json({ error: goalsCheck.error }, { status: 400 });
    }

    const interestsCheck = validateInterests(profileData.interests);
    if (!interestsCheck.isValid) {
      return NextResponse.json({ error: interestsCheck.error }, { status: 400 });
    }

    // 2. Format and write Profile to DB
    const profile = await ProfileRepository.createOrUpdate(session.userId, {
      onboardingCompleted: true,
      onboardingVersion: "0.1",
      goalStage: profileData.goalStage || "Dream",
      personal: profileData.personal,
      education: profileData.education,
      career: profileData.career,
      skills: profileData.skills,
      interests: profileData.interests,
      learningStyle: profileData.learningStyle,
      challenges: profileData.challenges,
      reflection: profileData.reflection,
    });

    // 3. Structured Memory Extraction using Gemini 2.5 Flash
    // We construct a text profile summary of the onboarding results and run a structured extraction prompt
    const profileSummary = `
User Profile:
- Name: ${profile.personal.name}
- Country: ${profile.personal.country} (Timezone: ${profile.personal.timezone})
- School: ${profile.education.school}
- Degree: ${profile.education.degree} (${profile.education.currentYear} Year)
- Long-Term Goal: ${profile.career.longTermGoal}
- Desired Role: ${profile.career.desiredCareer}
- Dream Company: ${profile.career.dreamCompany}
- Dream University: ${profile.career.dreamUniversity}
- Goal Stage: ${profile.goalStage}
- Programming Languages: ${profile.skills.languages.join(", ")}
- Technical Skills: ${profile.skills.technical.join(", ")}
- Soft Skills: ${profile.skills.soft.join(", ")}
- Interests: ${profile.interests.join(", ")}
- Study Daily Hours: ${profile.learningStyle.studyHours}
- Preferred Working Hours: ${profile.learningStyle.workingHours}
- Weakness: ${profile.challenges.biggestWeakness}
- Fear: ${profile.challenges.biggestFear}
- Obstacle: ${profile.challenges.biggestChallenge}

Reflections:
- Why Dream: ${profile.reflection.whyDream}
- Motivations: ${profile.reflection.whatMotivates}
- Proudest achievement: ${profile.reflection.whatProudOf}
- What holds back: ${profile.reflection.whatHoldsBack}
- Desired life to build: ${profile.reflection.desiredLife}
`;

    try {
      const memoryPrompt = PromptTemplates.buildMemoryExtractionPrompt(
        `Onboarding Profile Data:\n${profileSummary}`
      );

      // Query Gemini
      const rawJson = await activeAIProvider.generateText("", [], memoryPrompt);

      // Parse output
      const jsonStart = rawJson.indexOf("[");
      const jsonEnd = rawJson.lastIndexOf("]");
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const cleanJson = rawJson.substring(jsonStart, jsonEnd + 1);
        const parsedMemories = JSON.parse(cleanJson) as { category: any; content: string }[];
        
        if (Array.isArray(parsedMemories) && parsedMemories.length > 0) {
          // Format for repo bulk creation
          const memoriesToSave = parsedMemories.map((m) => ({
            category: m.category,
            content: m.content,
            source: "onboarding" as const,
          }));

          // Bulk write to memory storage
          await MemoryRepository.bulkCreate(session.userId, memoriesToSave);
        }
      }
    } catch (memError) {
      // Async memory extraction failure should NOT block onboarding completion
      console.error("[Onboarding Memory Extraction Warning]", memError);
    }

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    console.error("[Onboarding API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred while processing onboarding." },
      { status: 500 }
    );
  }
}
