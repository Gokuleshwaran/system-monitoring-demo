import { describe, expect, it } from "vitest";
import { ConfigError, loadConfig, z } from "./index";

const shape = {
  API_PORT: z.coerce.number().int().positive(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
};

describe("loadConfig", () => {
  it("returns typed values when all variables are valid", () => {
    const config = loadConfig(shape, { API_PORT: "3001", SUPABASE_SERVICE_ROLE_KEY: "x" });
    expect(config.API_PORT).toBe(3001);
  });

  it("names the missing variable (P0-TC17)", () => {
    expect(() => loadConfig(shape, { API_PORT: "3001" })).toThrow(/SUPABASE_SERVICE_ROLE_KEY/);
  });

  it("never includes secret values in the error message (P0-TC17)", () => {
    try {
      loadConfig(shape, { API_PORT: "not-a-number", SUPABASE_SERVICE_ROLE_KEY: "super-secret-value" });
      throw new Error("expected loadConfig to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigError);
      expect((error as Error).message).not.toContain("super-secret-value");
      expect((error as Error).message).not.toContain("not-a-number");
      expect((error as Error).message).toContain("API_PORT");
    }
  });
});
