import { readDb, writeDb } from "../db/json-db";
import { Memory, MemoryCategory } from "./types";
import crypto from "crypto";

export class MemoryRepository {
  static async createMemory(
    userId: string,
    category: MemoryCategory,
    content: string,
    source: "onboarding" | "chat_extraction"
  ): Promise<Memory> {
    const db = await readDb();
    const now = new Date().toISOString();
    const newMemory: Memory = {
      id: crypto.randomUUID(),
      userId,
      category,
      content,
      source,
      createdAt: now,
      updatedAt: now,
    };
    db.memories.push(newMemory);
    await writeDb(db);
    return newMemory;
  }

  static async listMemoriesByUserId(userId: string): Promise<Memory[]> {
    const db = await readDb();
    return db.memories.filter((m) => m.userId === userId);
  }

  static async deleteMemory(memoryId: string): Promise<boolean> {
    const db = await readDb();
    const memoryIndex = db.memories.findIndex((m) => m.id === memoryId);
    if (memoryIndex === -1) return false;

    db.memories.splice(memoryIndex, 1);
    await writeDb(db);
    return true;
  }

  static async bulkCreate(
    userId: string,
    memoriesData: { category: MemoryCategory; content: string; source: "onboarding" | "chat_extraction" }[]
  ): Promise<Memory[]> {
    const db = await readDb();
    const now = new Date().toISOString();
    const newMemories: Memory[] = memoriesData.map((data) => ({
      ...data,
      id: crypto.randomUUID(),
      userId,
      createdAt: now,
      updatedAt: now,
    }));
    
    db.memories.push(...newMemories);
    await writeDb(db);
    return newMemories;
  }
}
