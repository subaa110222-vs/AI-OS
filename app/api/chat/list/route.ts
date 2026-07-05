import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../../lib/session/cookie-session";
import { ChatRepository } from "../../../../lib/repositories/chat.repository";

export async function GET(req: NextRequest) {
  try {
    // 1. Session verification
    const cookieStore = await cookies();
    const session = getSession(cookieStore);
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    // 2. Load all chats sorted by updatedAt
    const chats = await ChatRepository.listChatsByUserId(session.userId);

    return NextResponse.json({ chats });
  } catch (error: any) {
    console.error("[Chat List API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred while listing chat threads." },
      { status: 500 }
    );
  }
}
