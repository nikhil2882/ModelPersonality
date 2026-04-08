export interface EnvValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateEnv(): EnvValidationResult {
  const errors: string[] = [];

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    errors.push("OPENAI_API_KEY is not set. Please add it to your .env.local file.");
  } else if (apiKey.startsWith("sk-...") && apiKey.length < 40) {
    errors.push("OPENAI_API_KEY appears to be a placeholder. Please replace it with a real key.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}