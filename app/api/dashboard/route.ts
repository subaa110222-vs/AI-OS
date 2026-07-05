import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../lib/session/cookie-session";
import { ProfileRepository } from "../../../lib/repositories/profile.repository";
import { MemoryService } from "../../../lib/services/memory.service";
import { ChatRepository } from "../../../lib/repositories/chat.repository";
import { activeAIProvider } from "../../../lib/ai/provider";
import { PromptTemplates } from "../../../lib/prompt/templates";

export async function GET(req: NextRequest) {
  try {
    // 1. Session verification
    const cookieStore = await cookies();
    const session = getSession(cookieStore);
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const userId = session.userId;

    // 2. Fetch User Profile
    const profile = await ProfileRepository.findByUserId(userId);
    if (!profile) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    // 3. Fetch User Memories & Chat list
    const memories = await MemoryService.getUserMemories(userId);
    const chats = await ChatRepository.listChatsByUserId(userId);

    // Calculate profile completion percentage based on core filled fields
    let filledFields = 0;
    let totalFields = 8;
    if (profile.personal.name && profile.personal.country) filledFields++;
    if (profile.education.school && profile.education.degree) filledFields++;
    if (profile.career.dreamCompany && profile.career.desiredCareer) filledFields++;
    if (profile.career.longTermGoal) filledFields++;
    if (profile.skills.languages.length > 0 || profile.skills.technical.length > 0) filledFields++;
    if (profile.interests.length > 0) filledFields++;
    if (profile.learningStyle.studyHours) filledFields++;
    if (profile.reflection.whyDream && profile.reflection.whatMotivates) filledFields++;
    const profileCompletion = Math.round((filledFields / totalFields) * 100);

    // 4. Generate dynamic AI observation and focus recommendations from memories
    let observation = "Initializing system memory. Let's chat to map your goals.";
    let focusSuggestions = [
      "Open AI Chat to start mapping goals",
      "Calibrate study schedules in options",
      "Draft first project roadmap"
    ];

    // Check if we have active memories to generate dynamic insights
    if (memories.length > 0) {
      try {
        // A. Dynamic Observation
        const observationPrompt = PromptTemplates.buildDashboardInsightPrompt(profile, memories);
        const rawObs = await activeAIProvider.generateText("", [], observationPrompt);
        if (rawObs && rawObs.trim()) {
          observation = rawObs.trim();
        }

        // B. Dynamic Focus Tasks
        const focusPrompt = `
You are the goal scheduler of AI OS.
Based on the following user profile and saved long-term memories, generate 3 highly concrete, actionable study, building, or writing suggestions for the user to focus on today.
Keep suggestions short (under 8 words each). Output ONLY a JSON array of strings.

USER PROFILE:
- Goal: ${profile.career.longTermGoal}
- Desired Role: ${profile.career.desiredCareer}
- Weakness: ${profile.challenges.biggestWeakness}
- Obstacle: ${profile.challenges.biggestChallenge}

USER SAVED MEMORIES:
${memories.map((m) => `- [${m.category}] ${m.content}`).join("\n")}

OUTPUT FORMAT:
["suggestion 1", "suggestion 2", "suggestion 3"]
`;
        const rawFocus = await activeAIProvider.generateText("", [], focusPrompt);
        const jsonStart = rawFocus.indexOf("[");
        const jsonEnd = rawFocus.lastIndexOf("]");
        if (jsonStart !== -1 && jsonEnd !== -1) {
          const cleanJson = rawFocus.substring(jsonStart, jsonEnd + 1);
          const parsed = JSON.parse(cleanJson) as string[];
          if (Array.isArray(parsed) && parsed.length === 3) {
            focusSuggestions = parsed;
          }
        }
      } catch (err) {
        // Fail silently and keep default static suggestions in case of rate limits or API key missing
        console.error("[Dashboard API Warning] Dynamic generation fallback:", err);
      }
    }

    return NextResponse.json({
      profile,
      observation,
      focusSuggestions,
      recentChats: chats.slice(0, 5), // return top 5 recent chats
      profileCompletion,
    });
  } catch (error: any) {
    console.error("[Dashboard API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred while retrieving dashboard details." },
      { status: 500 }
    );
  }
}
