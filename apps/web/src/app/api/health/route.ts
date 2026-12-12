import { NextResponse } from "next/server";
import { createLogger, type ScopedLogger } from "@repo/logger";

export interface HealthStatusPayload {
  readonly service: "frutodelespiritu-visual-api";
  readonly status: "ok";
  readonly timestamp: string;
}

export interface HealthApiEnvelope {
  readonly success: true;
  readonly message: "Service healthy";
  readonly data: HealthStatusPayload;
}

const defaultApiLogger = createLogger({ scope: "API" });

export function buildHealthResponse(
  logger: ScopedLogger = defaultApiLogger,
): NextResponse<HealthApiEnvelope> {
  const timestamp = new Date().toISOString();
  const payload: HealthApiEnvelope = {
    success: true,
    message: "Service healthy",
    data: {
      service: "frutodelespiritu-visual-api",
      status: "ok",
      timestamp,
    },
  };

  logger.info("GET /api/health", {
    status: 200,
    service: payload.data.service,
  });

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export function GET(): NextResponse<HealthApiEnvelope> {
  return buildHealthResponse();
}
