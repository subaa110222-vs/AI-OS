import { readDb, writeDb } from "../db/json-db";
import { Chat, Message } from "./types";
import crypto from "crypto";

export class ChatRepository {
  static async createChat(userId: string, title: string): Promise<Chat> {
    const db = await readDb();
    const newChat: Chat = {
      id: crypto.randomUUID(),
      userId,
      title,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.chats.push(newChat);
    await writeDb(db);
    return newChat;
  }

  static async findChatById(chatId: string): Promise<Chat | null> {
    const db = await readDb();
    const chat = db.chats.find((c) => c.id === chatId);
    return chat || null;
  }

  static async listChatsByUserId(userId: string): Promise<Chat[]> {
    const db = await readDb();
    return db.chats
      .filter((c) => c.userId === userId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  static async addMessage(chatId: string, role: "user" | "model", content: string): Promise<Message> {
    const db = await readDb();
    const newMessage: Message = {
      id: crypto.randomUUID(),
      chatId,
      role,
      content,
      createdAt: new Date().toISOString(),
    };
    db.messages.push(newMessage);

    // Update the parent chat's updatedAt field
    const chatIndex = db.chats.findIndex((c) => c.id === chatId);
    if (chatIndex > -1) {
      db.chats[chatIndex].updatedAt = new Date().toISOString();
    }

    await writeDb(db);
    return newMessage;
  }

  static async getMessages(chatId: string): Promise<Message[]> {
    const db = await readDb();
    return db.messages
      .filter((m) => m.chatId === chatId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  static async deleteChat(chatId: string): Promise<boolean> {
    const db = await readDb();
    const chatIndex = db.chats.findIndex((c) => c.id === chatId);
    if (chatIndex === -1) return false;

    db.chats.splice(chatIndex, 1);
    db.messages = db.messages.filter((m) => m.chatId !== chatId);
    await writeDb(db);
    return true;
  }

  static async updateChatTitle(chatId: string, title: string): Promise<void> {
    const db = await readDb();
    const chatIndex = db.chats.findIndex((c) => c.id === chatId);
    if (chatIndex > -1) {
      db.chats[chatIndex].title = title;
      db.chats[chatIndex].updatedAt = new Date().toISOString();
      await writeDb(db);
    }
  }
}
