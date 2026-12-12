import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createLogger,
  formatLogLine,
  redactSensitiveMeta,
  resolveDevApiLogPath,
  type LogLevel,
} from "./index.js";

describe("@repo/logger", () => {
  const tempDirs: string[] = [];

  function createTempDir(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "repo-logger-test-"));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("formats structured [API] and [DB] log lines cleanly", () => {
    const captured: Array<{ line: string; level: LogLevel }> = [];
    const apiLogger = createLogger({
      scope: "API",
      logFilePath: null,
      sink: (line, level) => captured.push({ line, level }),
    });
    const dbLogger = createLogger({
      scope: "DB",
      logFilePath: null,
      sink: (line, level) => captured.push({ line, level }),
    });

    const apiEntry = apiLogger.info("GET /api/health", { status: 200 });
    const dbEntry = dbLogger.warn("Slow query detected", { durationMs: 245 });

    expect(apiEntry.scope).toBe("API");
    expect(apiEntry.level).toBe("info");
    expect(dbEntry.scope).toBe("DB");
    expect(captured).toHaveLength(2);
    expect(captured[0]?.line).toContain("INFO [API] GET /api/health");
    expect(captured[0]?.line).toContain('"status":200');
    expect(captured[1]?.line).toContain("WARN [DB] Slow query detected");
    expect(captured[1]?.level).toBe("warn");
  });

  it("redacts sensitive credentials, tokens, cookies, and database URLs recursively", () => {
    const sanitized = redactSensitiveMeta({
      route: "/api/auth",
      dbpApiKey: "secret-dbp-key",
      DATABASE_URL: "postgres://user:pass@neon.tech/db",
      nested: {
        passwordHash: "$2a$12$abcdef",
        sessionToken: "raw-session-token",
        safeCount: 3,
      },
      err: new Error("Upstream timeout"),
    });

    expect(sanitized).toEqual({
      route: "/api/auth",
      dbpApiKey: "[REDACTED]",
      DATABASE_URL: "[REDACTED]",
      nested: {
        passwordHash: "[REDACTED]",
        sessionToken: "[REDACTED]",
        safeCount: 3,
      },
      err: {
        name: "Error",
        message: "Upstream timeout",
      },
    });
  });

  it("tees formatted entries to a local dev log file when logFilePath is configured", () => {
    const dir = createTempDir();
    const logFile = path.join(dir, ".logs", "api.log");
    const logger = createLogger({
      scope: "API",
      logFilePath: logFile,
      sink: () => undefined,
    });

    logger.debug("Booting API", { env: "development" });
    logger.error("Health check degraded", { authorization: "Bearer secret" });

    const contents = fs.readFileSync(logFile, "utf8").trim().split("\n");
    expect(contents).toHaveLength(2);
    expect(contents[0]).toContain("DEBUG [API] Booting API");
    expect(contents[1]).toContain("ERROR [API] Health check degraded");
    expect(contents[1]).toContain('"authorization":"[REDACTED]"');
    expect(contents[1]).not.toContain("Bearer secret");
  });

  it("resolves <monorepoRoot>/.logs/api.log by walking upward to pnpm-workspace.yaml", () => {
    const rootDir = createTempDir();
    const nestedAppDir = path.join(rootDir, "apps", "web", "src");
    fs.mkdirSync(nestedAppDir, { recursive: true });
    fs.writeFileSync(
      path.join(rootDir, "pnpm-workspace.yaml"),
      'packages:\n  - "apps/*"\n',
      "utf8",
    );

    expect(resolveDevApiLogPath(nestedAppDir)).toBe(
      path.join(rootDir, ".logs", "api.log"),
    );
  });

  it("formats entries without trailing JSON when meta is omitted", () => {
    const line = formatLogLine({
      timestamp: "2026-12-12T00:00:00.000Z",
      level: "info",
      scope: "BIBLE",
      service: "frutodelespiritu-visual-api",
      message: "Catalog cache warmed",
    });

    expect(line).toBe(
      "2026-12-12T00:00:00.000Z INFO [BIBLE] Catalog cache warmed",
    );
  });

  it("handles array values, deep object nesting truncation, default console sinks, and unwritable log paths gracefully", () => {
    const sanitized = redactSensitiveMeta({
      items: [{ token: "hidden-array-token" }, "plain"],
      d1: { d2: { d3: { d4: { d5: { d6: "too-deep" } } } } },
    });

    expect(sanitized.items).toEqual([{ token: "[REDACTED]" }, "plain"]);
    expect(sanitized.d1).toEqual({
      d2: { d3: { d4: { d5: { d6: "[MaxDepth]" } } } },
    });

    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      const dir = createTempDir();
      const blockingFile = path.join(dir, "not-a-directory");
      fs.writeFileSync(blockingFile, "file", "utf8");

      const defaultSinkLogger = createLogger({
        scope: "AUTH",
        service: "custom-auth-service",
        // Points inside an existing regular file so mkdirSync throws and exercises graceful catch
        logFilePath: path.join(blockingFile, "api.log"),
      });

      defaultSinkLogger.info("Session verified");
      defaultSinkLogger.warn("Rate limit approaching");
      defaultSinkLogger.error("OTP invalid");

      expect(infoSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(errorSpy).toHaveBeenCalledTimes(1);
    } finally {
      infoSpy.mockRestore();
      warnSpy.mockRestore();
      errorSpy.mockRestore();
    }

    // Fallback when walking from filesystem root with no workspace marker
    expect(resolveDevApiLogPath(path.parse(process.cwd()).root)).toBe(
      path.join(path.parse(process.cwd()).root, ".logs", "api.log"),
    );
  });
});
