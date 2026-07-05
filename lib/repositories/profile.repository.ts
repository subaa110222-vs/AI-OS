import { readDb, writeDb } from "../db/json-db";
import { Profile } from "./types";
import crypto from "crypto";

export class ProfileRepository {
  static async findByUserId(userId: string): Promise<Profile | null> {
    const db = await readDb();
    const profile = db.profiles.find((p) => p.userId === userId);
    return profile || null;
  }

  static async createOrUpdate(userId: string, profileData: Omit<Profile, "id" | "userId" | "updatedAt">): Promise<Profile> {
    const db = await readDb();
    const existingIndex = db.profiles.findIndex((p) => p.userId === userId);

    const now = new Date().toISOString();
    let updatedProfile: Profile;

    if (existingIndex > -1) {
      updatedProfile = {
        ...db.profiles[existingIndex],
        ...profileData,
        userId,
        updatedAt: now,
      };
      db.profiles[existingIndex] = updatedProfile;
    } else {
      updatedProfile = {
        ...profileData,
        id: crypto.randomUUID(),
        userId,
        updatedAt: now,
      };
      db.profiles.push(updatedProfile);
    }

    await writeDb(db);
    return updatedProfile;
  }
}
