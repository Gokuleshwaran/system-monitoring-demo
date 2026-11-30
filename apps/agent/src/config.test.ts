import { describe, expect, it } from "vitest";
import { ConfigError, loadConfig } from "@monitor/validation";
import { agentConfigShape } from "./config";

describe("agent smoke", () => {
  it("accepts valid configuration", () => {
    const config = loadConfig(agentConfigShape, {
      AGENT_API_URL: "https://monitor.example.internal",
      AGENT_QUEUE_PATH: "queue.sqlite",
    });
    expect(config.AGENT_QUEUE_PATH).toBe("queue.sqlite");
  });

  it("fails fast naming a missing variable", () => {
    expect(() => loadConfig(agentConfigShape, {})).toThrow(ConfigError);
    expect(() => loadConfig(agentConfigShape, {})).toThrow(/AGENT_API_URL/);
  });
});
