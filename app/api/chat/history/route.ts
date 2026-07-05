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

    // 2. Parse search parameters
    const { searchParams } = new URL(req.url);
    const chatId = searchParams.get("chatId");

    if (!chatId) {
      return NextResponse.json({ error: "chatId parameter is required." }, { status: 400 });
    }

    // 3. Verify chat belongs to this user
    const chat = await ChatRepository.findChatById(chatId);
    if (!chat || chat.userId !== session.userId) {
      return NextResponse.json({ error: "Chat thread not found." }, { status: 404 });
    }

    // 4. Retrieve messages
    const messages = await ChatRepository.getMessages(chatId);

    return NextResponse.json({ messages });
  } catch (error: any) {
    console.error("[Chat History API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred while retrieving history." },
      { status: 500 }
    );
  }
}
