import { loadConfig, z } from "@monitor/validation";

export const webConfigShape = {
  NEXT_PUBLIC_API_URL: z.string().url(),
};

export function loadWebConfig(env: Record<string, string | undefined> = process.env) {
  return loadConfig(webConfigShape, env);
}
