import { MemoryRepository } from "../repositories/memory.repository";
import { Memory, Message } from "../repositories/types";
import { PromptTemplates } from "../prompt/templates";
import { activeAIProvider } from "../ai/provider";

export class MemoryService {
  /**
   * Retrieves all memories associated with a user.
   */
  static async getUserMemories(userId: string): Promise<Memory[]> {
    return MemoryRepository.listMemoriesByUserId(userId);
  }

  /**
   * Retrieves memories that are relevant to the user's current request.
   * Splits request into tokens to find matching content, while always returning core goals
   * and challenges as a base context.
   */
  static async getRelevantMemories(userId: string, currentMessageText: string): Promise<Memory[]> {
    const allMemories = await MemoryRepository.listMemoriesByUserId(userId);
    if (allMemories.length === 0) return [];

    // 1. Normalize and extract keywords from the user's request
    const cleanText = currentMessageText.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "");
    const queryTokens = cleanText.split(/\s+/).filter((token) => token.length > 3);

    // If query has no substantial keywords, return core career goals and challenges as fallback
    if (queryTokens.length === 0) {
      return allMemories.filter((m) => 
        m.category === "career_goal" || m.category === "challenge"
      ).slice(0, 5);
    }

    // 2. Score memories based on keyword intersection
    const scoredMemories = allMemories.map((memory) => {
      const memoryText = memory.content.toLowerCase();
      let score = 0;
      
      // Match keywords
      for (const token of queryTokens) {
        if (memoryText.includes(token)) {
          score += 2;
        }
      }

      // Elevate career goals and challenges slightly for general grounding
      if (memory.category === "career_goal") score += 1;
      if (memory.category === "challenge") score += 0.5;

      return { memory, score };
    });

    // 3. Sort by score descending and filter out zero scores
    const relevant = scoredMemories
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.memory);

    // If we have matches, return them (capped at 5).
    // Otherwise, return top core career/challenge fallback memories.
    if (relevant.length > 0) {
      return relevant.slice(0, 5);
    }

    return allMemories.filter((m) => 
      m.category === "career_goal" || m.category === "challenge"
    ).slice(0, 5);
  }

  /**
   * Analyzes a recent segment of conversation, extracts relevant structured memories,
   * performs strict deduplication, and saves only new memories.
   */
  static async extractAndSaveMemories(userId: string, recentMessages: Message[]): Promise<Memory[]> {
    if (recentMessages.length < 2) return [];

    // Format conversation history for the prompt
    const conversationHistory = recentMessages
      .map((msg) => `${msg.role === "user" ? "User" : "AI OS"}: ${msg.content}`)
      .join("\n\n");

    const extractionPrompt = PromptTemplates.buildMemoryExtractionPrompt(conversationHistory);

    try {
      // Execute the call using the AI provider.
      const rawJson = await activeAIProvider.generateText("", [], extractionPrompt);
      
      const jsonStart = rawJson.indexOf("[");
      const jsonEnd = rawJson.lastIndexOf("]");
      
      if (jsonStart === -1 || jsonEnd === -1) {
        return [];
      }
      
      const cleanJson = rawJson.substring(jsonStart, jsonEnd + 1);
      const extractedList = JSON.parse(cleanJson) as { category: any; content: string }[];

      if (!Array.isArray(extractedList) || extractedList.length === 0) {
        return [];
      }

      // --- Deduplication Step ---
      const existingMemories = await MemoryRepository.listMemoriesByUserId(userId);
      const existingNorms = new Set(
        existingMemories.map((m) => m.content.toLowerCase().trim().replace(/[.\s]/g, ""))
      );

      const itemsToSave: { category: any; content: string; source: "chat_extraction" }[] = [];

      for (const item of extractedList) {
        const normContent = item.content.toLowerCase().trim().replace(/[.\s]/g, "");
        
        // Prevent duplicate memory saves
        if (!existingNorms.has(normContent)) {
          itemsToSave.push({
            category: item.category,
            content: item.content,
            source: "chat_extraction",
          });
          // Avoid internal duplication within the same extraction batch
          existingNorms.add(normContent);
        }
      }

      if (itemsToSave.length === 0) return [];

      return await MemoryRepository.bulkCreate(userId, itemsToSave);
    } catch (error) {
      console.error("[Memory Service Warning] Failed to extract memories:", error);
      return [];
    }
  }

  /**
   * Manually adds a structured memory.
   */
  static async addManualMemory(userId: string, category: any, content: string): Promise<Memory> {
    return MemoryRepository.createMemory(userId, category, content, "chat_extraction");
  }

  /**
   * Deletes a specific memory.
   */
  static async deleteMemory(memoryId: string): Promise<boolean> {
    return MemoryRepository.deleteMemory(memoryId);
  }
}
