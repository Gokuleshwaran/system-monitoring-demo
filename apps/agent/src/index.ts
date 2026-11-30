import { loadAgentConfig } from "./config";

// Phase 0 placeholder: no collectors, queue or network calls yet.
const config = loadAgentConfig();
console.log(`agent configured for ${new URL(config.AGENT_API_URL).origin}`);
