import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "../../../lib/session/cookie-session";
import { AIOrchestrator } from "../../../lib/ai/orchestrator";
import { ChatRepository } from "../../../lib/repositories/chat.repository";

export async function POST(req: NextRequest) {
  try {
    // 1. Session verification
    const cookieStore = await cookies();
    const session = getSession(cookieStore);
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const { chatId, message } = await req.json();
    if (!message) {
      return NextResponse.json({ error: "Message content is required." }, { status: 400 });
    }

    const textEncoder = new TextEncoder();

    // 2. Set up ReadableStream for Server-Sent Events (SSE)
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const { chatId: resolvedChatId } = await AIOrchestrator.chat(
            session.userId,
            chatId,
            message,
            (chunk) => {
              // Send text chunk to the browser
              const sseMessage = `data: ${JSON.stringify({ chunk, chatId: resolvedChatId })}\n\n`;
              controller.enqueue(textEncoder.encode(sseMessage));
            }
          );

          // Close signal
          controller.enqueue(textEncoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err: any) {
          const errorMsg = `data: ${JSON.stringify({ error: err.message || "Orchestration failed" })}\n\n`;
          controller.enqueue(textEncoder.encode(errorMsg));
          controller.close();
        }
      },
    });

    // 3. Return Streaming response
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "Content-Encoding": "none",
      },
    });
  } catch (error: any) {
    console.error("[Chat Stream API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred during streaming." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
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

    // 4. Delete from DB
    await ChatRepository.deleteChat(chatId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[Chat Delete API Error]", error);
    return NextResponse.json(
      { error: "An internal server error occurred while deleting the chat thread." },
      { status: 500 }
    );
  }
}
