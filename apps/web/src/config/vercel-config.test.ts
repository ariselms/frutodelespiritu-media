import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

interface VercelGitConfig {
  readonly deploymentEnabled?: Readonly<Record<string, boolean>>;
}

interface VercelProjectConfig {
  readonly $schema?: string;
  readonly framework?: string;
  readonly buildCommand?: string;
  readonly git?: VercelGitConfig;
  readonly ignoreCommand?: string;
}

describe("apps/web/vercel.json strict 2-branch deployment policy", () => {
  const vercelJsonPath = path.resolve(
    import.meta.dirname,
    "../../vercel.json",
  );

  it("allows Vercel deployments ONLY for main and preview branches and disables all wildcards", () => {
    const raw = fs.readFileSync(vercelJsonPath, "utf8");
    const parsed = JSON.parse(raw) as VercelProjectConfig;

    expect(parsed.framework).toBe("nextjs");
    expect(parsed.buildCommand).toBe(
      "cd ../.. && pnpm turbo run build --filter=@repo/web",
    );
    expect(parsed.git?.deploymentEnabled).toBeDefined();

    const deploymentEnabled = parsed.git?.deploymentEnabled ?? {};
    expect(deploymentEnabled["**"]).toBe(false);
    expect(deploymentEnabled["*"]).toBe(false);
    expect(deploymentEnabled["main"]).toBe(true);
    expect(deploymentEnabled["preview"]).toBe(true);

    const enabledBranches = Object.entries(deploymentEnabled)
      .filter(([, enabled]) => enabled)
      .map(([branch]) => branch)
      .sort();

    expect(enabledBranches).toEqual(["main", "preview"]);
  });

  it("enforces an ignoreCommand guard blocking non-main/preview refs before turbo-ignore", () => {
    const raw = fs.readFileSync(vercelJsonPath, "utf8");
    const parsed = JSON.parse(raw) as VercelProjectConfig;

    expect(parsed.ignoreCommand).toBeDefined();
    expect(parsed.ignoreCommand).toContain(
      '"$VERCEL_GIT_COMMIT_REF" != "main"',
    );
    expect(parsed.ignoreCommand).toContain(
      '"$VERCEL_GIT_COMMIT_REF" != "preview"',
    );
    expect(parsed.ignoreCommand).toContain("exit 0");
    expect(parsed.ignoreCommand).toContain("npx --yes turbo-ignore");
  });
});
