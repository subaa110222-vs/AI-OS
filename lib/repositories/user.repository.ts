import { readDb, writeDb } from "../db/json-db";
import { User } from "./types";
import crypto from "crypto";

export class UserRepository {
  static async findById(id: string): Promise<User | null> {
    const db = await readDb();
    const user = db.users.find((u) => u.id === id);
    return user || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const db = await readDb();
    const normalizedEmail = email.toLowerCase().trim();
    const user = db.users.find((u) => u.email.toLowerCase().trim() === normalizedEmail);
    return user || null;
  }

  static async create(userData: Omit<User, "id" | "createdAt">): Promise<User> {
    const db = await readDb();
    const newUser: User = {
      ...userData,
      id: crypto.randomUUID(),
      email: userData.email.toLowerCase().trim(),
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    await writeDb(db);
    return newUser;
  }
}
