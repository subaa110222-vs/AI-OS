/**
 * Environment Variable Validator
 * Ensures all required environment variables are present at runtime.
 */

export function validateEnv() {
  const required = {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    JWT_SECRET: process.env.JWT_SECRET,
  };

  const missing = Object.entries(required)
    .filter(([_, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `[AI OS Config Error] Missing required environment variables: ${missing.join(", ")}. Please check your .env.local file.`
    );
  }
}

export const env = {
  get GEMINI_API_KEY(): string {
    validateEnv();
    return process.env.GEMINI_API_KEY as string;
  },
  get JWT_SECRET(): string {
    validateEnv();
    return process.env.JWT_SECRET as string;
  },
};
