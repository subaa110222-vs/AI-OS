import fs from "fs/promises";
import path from "path";
import { DatabaseError } from "../core/errors";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "db.json");

// Define basic interface for the database structure
export interface DatabaseSchema {
  users: any[];
  profiles: any[];
  chats: any[];
  messages: any[];
  memories: any[];
}

const DEFAULT_DB: DatabaseSchema = {
  users: [],
  profiles: [],
  chats: [],
  messages: [],
  memories: [],
};

// Queue/Mutex to prevent race conditions during concurrent writes
let writeQueue: Promise<void> = Promise.resolve();

export async function readDb(): Promise<DatabaseSchema> {
  try {
    // Ensure data directory exists
    await fs.mkdir(DB_DIR, { recursive: true });
    
    try {
      const data = await fs.readFile(DB_FILE, "utf-8");
      return JSON.parse(data) as DatabaseSchema;
    } catch (err: any) {
      if (err.code === "ENOENT") {
        // If file does not exist, write the default database template
        await writeDb(DEFAULT_DB);
        return DEFAULT_DB;
      }
      throw err;
    }
  } catch (error: any) {
    throw new DatabaseError(`Failed to read database: ${error.message}`);
  }
}

export async function writeDb(data: DatabaseSchema): Promise<void> {
  // We queue all writes to serialize file accesses and avoid corruptions
  const executeWrite = async () => {
    try {
      await fs.mkdir(DB_DIR, { recursive: true });
      const tempFile = `${DB_FILE}.tmp`;
      const jsonString = JSON.stringify(data, null, 2);
      
      // Atomic write using a temp file and rename
      await fs.writeFile(tempFile, jsonString, "utf-8");
      await fs.rename(tempFile, DB_FILE);
    } catch (error: any) {
      throw new DatabaseError(`Failed to write database atomically: ${error.message}`);
    }
  };

  // Chain the write operation to the queue
  writeQueue = writeQueue.then(executeWrite).catch((err) => {
    // Log the error and recover the queue for subsequent writes
    console.error("[JSON DB Error]", err);
    throw err;
  });

  return writeQueue;
}

/**
 * Helper to clear/reset the database (primarily for testing or reset triggers)
 */
export async function resetDb(): Promise<void> {
  await writeDb(DEFAULT_DB);
}
