import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIProvider, StreamOptions } from "./types";
import { Message } from "../repositories/types";
import { env } from "../core/env";

export class GeminiProvider implements AIProvider {
  public name = "gemini";
  private genAI: GoogleGenerativeAI;

  constructor() {
    this.genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  }

  private mapHistory(history: Message[], currentPrompt: string) {
    const contents = history.map((msg) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    contents.push({
      role: "user",
      parts: [{ text: currentPrompt }],
    });

    return contents;
  }

  async generateText(systemPrompt: string, history: Message[], prompt: string): Promise<string> {
    const model = this.genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: systemPrompt,
    });

    const contents = this.mapHistory(history, prompt);
    const result = await model.generateContent({ contents });
    const response = await result.response;
    return response.text();
  }

  async streamText(
    systemPrompt: string,
    history: Message[],
    prompt: string,
    options: StreamOptions
  ): Promise<void> {
    const model = this.genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: systemPrompt,
    });

    const contents = this.mapHistory(history, prompt);
    const result = await model.generateContentStream({ contents });

    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      if (chunkText) {
        options.onChunk(chunkText);
      }
    }
  }
}

// Export singleton instance of active provider
export const activeAIProvider: AIProvider = new GeminiProvider();
export function getAIProvider(name?: string): AIProvider {
  if (name && name !== "gemini") {
    throw new Error(`AI Provider "${name}" is not implemented in v0.1`);
  }
  return activeAIProvider;
}
