import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
interface PackageJson {
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  extends?: string;
}
const readJson = (path: string) => JSON.parse(read(path)) as PackageJson;

const APPS = ["web", "api", "agent"];
const PACKAGES = ["shared-types", "validation", "api-contracts"];
const WORKSPACES = [...APPS.map((a) => `apps/${a}`), ...PACKAGES.map((p) => `packages/${p}`)];

const SKIP_DIRS = new Set(["node_modules", ".next", "dist", "coverage", ".turbo"]);

function listFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out;
}

describe("P0-US01 repository and workspace", () => {
  it("P0-TC02: required apps and packages exist", () => {
    for (const ws of WORKSPACES) {
      expect(existsSync(join(root, ws, "package.json")), `${ws}/package.json`).toBe(true);
    }
    expect(readdirSync(join(root, "apps")).sort()).toEqual([...APPS].sort());
  });

  it("P0-TC03: every workspace package defines typecheck, lint, test and build", () => {
    for (const ws of WORKSPACES) {
      const scripts = readJson(`${ws}/package.json`).scripts ?? {};
      for (const name of ["typecheck", "lint", "test", "build"]) {
        expect(scripts[name], `${ws} script ${name}`).toBeTruthy();
      }
    }
  });

  it("P0-TC04: every tsconfig extends tsconfig.base.json", () => {
    expect(existsSync(join(root, "tsconfig.base.json"))).toBe(true);
    for (const ws of WORKSPACES) {
      const tsconfig = readJson(`${ws}/tsconfig.json`);
      expect(tsconfig.extends, `${ws}/tsconfig.json`).toMatch(/tsconfig\.base\.json$/);
    }
  });

  it("P0-TC05: no second React app and no packages -> apps dependency", () => {
    for (const ws of WORKSPACES.filter((w) => w !== "apps/web")) {
      const pkg = readJson(`${ws}/package.json`);
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      expect(deps.react, `${ws} must not depend on react`).toBeUndefined();
      expect(deps.next, `${ws} must not depend on next`).toBeUndefined();
    }
    const appNames = new Set(APPS.map((a) => `@monitor/${a}`));
    for (const p of PACKAGES) {
      const pkg = readJson(`packages/${p}/package.json`);
      const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
      for (const dep of deps) expect(appNames.has(dep), `packages/${p} depends on ${dep}`).toBe(false);
      for (const file of listFiles(join(root, "packages", p, "src"))) {
        expect(readFileSync(file, "utf8"), relative(root, file)).not.toMatch(/from\s+["'][^"']*apps\//);
      }
    }
  });
});

describe("P0-US04 local database environment", () => {
  it("P0-TC14: no Supabase client or service-role key in apps/web or apps/agent", () => {
    for (const app of ["web", "agent"]) {
      const pkg = readJson(`apps/${app}/package.json`);
      const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
      expect(deps.filter((d) => d.includes("supabase")), `apps/${app} deps`).toEqual([]);
      for (const file of listFiles(join(root, "apps", app))) {
        if (!/\.(ts|tsx|js|mjs|cjs|json|env|example)$/.test(file) && !file.endsWith(".env.example")) continue;
        const text = readFileSync(file, "utf8");
        expect(text, relative(root, file)).not.toMatch(/SERVICE_ROLE|service_role|@supabase\//i);
      }
    }
  });
});

describe("P0-US05 secrets and configuration hygiene", () => {
  it("P0-TC15: .env.example files contain variable names only", () => {
    for (const app of APPS) {
      const path = `apps/${app}/.env.example`;
      expect(existsSync(join(root, path)), path).toBe(true);
      for (const line of read(path).split(/\r?\n/)) {
        if (line.trim() === "" || line.trim().startsWith("#")) continue;
        expect(line, `${path}: "${line}"`).toMatch(/^[A-Z][A-Z0-9_]*=$/);
      }
    }
  });

  it("P0-TC16: .gitignore excludes env files, SQLite files and build output", () => {
    const lines = read(".gitignore").split(/\r?\n/).map((l) => l.trim());
    for (const entry of [".env", ".env.*", "!.env.example", "*.sqlite", "*.db", "dist/", ".next/", "node_modules/"]) {
      expect(lines, `.gitignore entry ${entry}`).toContain(entry);
    }
  });
});

describe("P0-US06 documentation scaffold", () => {
  it("P0-TC18: docs layout exists and README lists Phase 0", () => {
    for (const dir of ["user-stories", "test-plans", "test-reports", "architecture"]) {
      expect(existsSync(join(root, "docs", dir)), `docs/${dir}`).toBe(true);
    }
    expect(read("docs/README.md")).toMatch(/\|\s*0\s*\|\s*Foundation/);
  });
});
