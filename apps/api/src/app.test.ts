import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { apiConfigShape } from "./config";
import { ConfigError, loadConfig } from "@monitor/validation";

describe("api smoke", () => {
  it("responds to /health", async () => {
    const res = await request(createApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("fails fast naming a missing variable", () => {
    expect(() => loadConfig(apiConfigShape, { API_PORT: "3001" })).toThrow(ConfigError);
    expect(() => loadConfig(apiConfigShape, { API_PORT: "3001" })).toThrow(/SUPABASE_URL/);
  });
});
