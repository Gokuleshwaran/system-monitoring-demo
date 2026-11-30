import { describe, expect, it } from "vitest";
import { ConfigError, loadConfig } from "@monitor/validation";
import { webConfigShape } from "./config";

describe("web smoke", () => {
  it("accepts valid configuration", () => {
    const config = loadConfig(webConfigShape, { NEXT_PUBLIC_API_URL: "https://monitor.example.internal" });
    expect(config.NEXT_PUBLIC_API_URL).toContain("https://");
  });

  it("fails fast naming a missing variable", () => {
    expect(() => loadConfig(webConfigShape, {})).toThrow(ConfigError);
    expect(() => loadConfig(webConfigShape, {})).toThrow(/NEXT_PUBLIC_API_URL/);
  });
});
