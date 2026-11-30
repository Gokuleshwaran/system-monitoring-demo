import { loadConfigOrExit, z } from "@monitor/validation";

export const agentConfigShape = {
  AGENT_API_URL: z.string().url(),
  AGENT_QUEUE_PATH: z.string().min(1),
};

export function loadAgentConfig(env: Record<string, string | undefined> = process.env) {
  return loadConfigOrExit(agentConfigShape, env);
}
