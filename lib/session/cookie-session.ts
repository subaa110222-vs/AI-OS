import crypto from "crypto";
import { AuthenticationError } from "../core/errors";
import { env } from "../core/env";

// --- Password Hashing with PBKDF2 ---

const PBKDF2_ITERATIONS = 10000;
const PBKDF2_KEY_LEN = 64;
const PBKDF2_DIGEST = "sha256";

export async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");
    crypto.pbkdf2(
      password,
      salt,
      PBKDF2_ITERATIONS,
      PBKDF2_KEY_LEN,
      PBKDF2_DIGEST,
      (err, derivedKey) => {
        if (err) reject(err);
        resolve(`${salt}:${derivedKey.toString("hex")}`);
      }
    );
  });
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, hash] = storedHash.split(":");
    if (!salt || !hash) {
      resolve(false);
      return;
    }
    crypto.pbkdf2(
      password,
      salt,
      PBKDF2_ITERATIONS,
      PBKDF2_KEY_LEN,
      PBKDF2_DIGEST,
      (err, derivedKey) => {
        if (err) reject(err);
        resolve(derivedKey.toString("hex") === hash);
      }
    );
  });
}

// --- Session Encryption with AES-256-GCM ---

function getEncryptionKey(): Buffer {
  const secret = env.JWT_SECRET;
  // Derive a 256-bit key from the JWT_SECRET using SHA-256
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptSession(payload: any, expiresInDays: number = 7): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12); // GCM standard IV size is 12 bytes
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const data = JSON.stringify({
    ...payload,
    expiresAt: Date.now() + expiresInDays * 24 * 60 * 60 * 1000,
  });

  const encrypted = Buffer.concat([cipher.update(data, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  // Combine IV, ciphertext, and tag into a single string formatted: iv:ciphertext:tag (hex encoded)
  return `${iv.toString("hex")}:${encrypted.toString("hex")}:${tag.toString("hex")}`;
}

export function decryptSession(token: string): any | null {
  try {
    const parts = token.split(":");
    if (parts.length !== 3) return null;

    const [ivHex, encryptedHex, tagHex] = parts;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivHex, "hex");
    const tag = Buffer.from(tagHex, "hex");
    const encrypted = Buffer.from(encryptedHex, "hex");

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);

    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    const payload = JSON.parse(decrypted.toString("utf8"));

    // Check expiration
    if (payload.expiresAt && Date.now() > payload.expiresAt) {
      return null;
    }

    return payload;
  } catch (error) {
    // Session decryption failed (modified cookie, invalid key, etc.)
    return null;
  }
}

// Next.js App Router Session helpers using standard HTTP cookies
const SESSION_COOKIE_NAME = "ai_os_session";

export function getSession(cookies: any): any | null {
  const cookie = cookies.get(SESSION_COOKIE_NAME);
  if (!cookie) return null;
  return decryptSession(cookie.value);
}

export function setSession(cookies: any, payload: any): void {
  const token = encryptSession(payload);
  cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
  });
}

export function clearSession(cookies: any): void {
  cookies.delete(SESSION_COOKIE_NAME);
}
