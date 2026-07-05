import { ProfileRepository } from "../repositories/profile.repository";
import { ChatRepository } from "../repositories/chat.repository";
import { MemoryService } from "../services/memory.service";
import { activeAIProvider } from "./provider";
import { PromptTemplates } from "../prompt/templates";
import { AIOrchestrationError } from "../core/errors";

export class AIOrchestrator {
  /**
   * Orchestrates the entire chat process:
   * 1. Loads profile and relevant memories using keyword matching.
   * 2. Builds system prompt context.
   * 3. Streams response via AIProvider interface (Gemini 2.5 Flash).
   * 4. Saves message threads.
   * 5. Automatically re-extracts memories and deduplicates.
   * 6. Generates thread titles in the background for new chats.
   */
  static async chat(
    userId: string,
    chatId: string | null,
    messageContent: string,
    onChunk: (text: string) => void
  ): Promise<{ chatId: string }> {
    try {
      // 1. Resolve or create chat thread
      let activeChatId = chatId;
      let isNewChat = false;
      if (!activeChatId) {
        isNewChat = true;
        // Setup a temporary title; we will overwrite this dynamically in the background
        const newChat = await ChatRepository.createChat(
          userId,
          messageContent.substring(0, 30) + (messageContent.length > 30 ? "..." : "")
        );
        activeChatId = newChat.id;
      }

      // 2. Fetch User Profile
      const profile = await ProfileRepository.findByUserId(userId);

      // 3. Intelligent Memory Retrieval (keyword matched, PostgreSQL-ready)
      const relevantMemories = await MemoryService.getRelevantMemories(userId, messageContent);

      // 4. Fetch past messages for thread history
      const messageHistory = await ChatRepository.getMessages(activeChatId);

      // 5. Save the user's incoming message
      await ChatRepository.addMessage(activeChatId, "user", messageContent);

      // 6. Build the personalized system instructions prompt
      const systemPrompt = PromptTemplates.buildChatSystemPrompt(profile, relevantMemories);

      // 7. Stream text chunks using the active AIProvider wrapper
      let fullResponse = "";
      await activeAIProvider.streamText(
        systemPrompt,
        messageHistory,
        messageContent,
        {
          onChunk: (chunk) => {
            fullResponse += chunk;
            onChunk(chunk);
          },
        }
      );

      // 8. Save AI's response to the database
      await ChatRepository.addMessage(activeChatId, "model", fullResponse);

      // 9. Post-processing background tasks (non-blocking)
      // A. Extract new memories from this segment (deduplicated internally)
      const updatedHistory = await ChatRepository.getMessages(activeChatId);
      const recentSegment = updatedHistory.slice(-4);
      MemoryService.extractAndSaveMemories(userId, recentSegment).catch((err) => {
        console.error("[Orchestrator Async Memory Extraction Warning]", err);
      });

      // B. If it's a new chat thread, generate a dynamic conversational title
      if (isNewChat) {
        (async () => {
          try {
            const titlePrompt = `Generate a very short, 3-5 word topic title representing this user query. Do not wrap in quotes or add comments. Output only the title. Query: "${messageContent}"`;
            const rawTitle = await activeAIProvider.generateText("", [], titlePrompt);
            const cleanTitle = rawTitle.trim().replace(/^"|"$/g, "").replace(/[.#]/g, "");
            if (cleanTitle) {
              await ChatRepository.updateChatTitle(activeChatId!, cleanTitle);
            }
          } catch (e) {
            console.error("[Orchestrator Title Generation Warning]", e);
          }
        })();
      }

      return { chatId: activeChatId };
    } catch (error: any) {
      console.error("[AI Orchestrator Error]", error);
      throw new AIOrchestrationError(`Chat orchestration failed: ${error.message}`);
    }
  }
}
