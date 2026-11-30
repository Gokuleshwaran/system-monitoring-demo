import { describe, expect, it } from "vitest";
import { PACKAGE_NAME } from "./index";

describe("shared-types", () => {
  it("exposes its package name", () => {
    expect(PACKAGE_NAME).toBe("@monitor/shared-types");
  });
});
