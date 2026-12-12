import { describe, expect, it } from "vitest";
import { createLogger, type LogLevel } from "@repo/logger";
import {
  buildHealthResponse,
  GET,
  type HealthApiEnvelope,
} from "./route";

describe("GET /api/health", () => {
  it("returns the canonical { success, message, data } envelope and emits an [API] log entry", async () => {
    const capturedLogs: Array<{ line: string; level: LogLevel }> = [];
    const testLogger = createLogger({
      scope: "API",
      logFilePath: null,
      sink: (line, level) => capturedLogs.push({ line, level }),
    });

    const response = buildHealthResponse(testLogger);
    const body = (await response.json()) as HealthApiEnvelope;

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(body.success).toBe(true);
    expect(body.message).toBe("Service healthy");
    expect(body.data.service).toBe("frutodelespiritu-visual-api");
    expect(body.data.status).toBe("ok");
    expect(Number.isNaN(Date.parse(body.data.timestamp))).toBe(false);

    expect(capturedLogs).toHaveLength(1);
    expect(capturedLogs[0]?.level).toBe("info");
    expect(capturedLogs[0]?.line).toContain("INFO [API] GET /api/health");
  });

  it("exposes a standard Next.js GET route handler returning HTTP 200", async () => {
    const response = GET();
    const body = (await response.json()) as HealthApiEnvelope;

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("ok");
  });
});
