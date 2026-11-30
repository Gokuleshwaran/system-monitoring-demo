import { loadConfigOrExit, z } from "@monitor/validation";

export const apiConfigShape = {
  API_PORT: z.coerce.number().int().positive(),
  SUPABASE_URL: z.string().url(),
  // Server-side only. Must never appear in apps/web or apps/agent.
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
};

export function loadApiConfig(env: Record<string, string | undefined> = process.env) {
  return loadConfigOrExit(apiConfigShape, env);
}
