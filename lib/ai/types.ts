import { Message } from "../repositories/types";

export interface StreamOptions {
  onChunk: (text: string) => void;
}

export interface AIProvider {
  name: string;
  generateText(systemPrompt: string, history: Message[], prompt: string): Promise<string>;
  streamText(systemPrompt: string, history: Message[], prompt: string, options: StreamOptions): Promise<void>;
}
