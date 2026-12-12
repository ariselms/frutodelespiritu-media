import fs from "node:fs";
import path from "node:path";

/**
 * Canonical server logging scopes across Next.js API routes, Neon Postgres
 * repositories, authentication handlers, and Bible Brain upstream requests.
 */
export type LogScope = "API" | "DB" | "AUTH" | "BIBLE" | "CRON";

export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogMetadata = Readonly<Record<string, unknown>>;

export interface StructuredLogEntry {
  readonly timestamp: string;
  readonly level: LogLevel;
  readonly scope: LogScope;
  readonly service: string;
  readonly message: string;
  readonly meta?: Record<string, unknown>;
}

export interface CreateLoggerOptions {
  readonly scope: LogScope;
  readonly service?: string;
  /**
   * Optional explicit file path for local dev log teeing.
   * Defaults to `<monorepoRoot>/.logs/api.log` when `NODE_ENV !== "production"`.
   * Pass `null` to disable file teeing explicitly.
   */
  readonly logFilePath?: string | null;
  /**
   * Optional writer override used in deterministic unit tests.
   */
  readonly sink?: (formattedLine: string, level: LogLevel) => void;
}

export interface ScopedLogger {
  debug(message: string, meta?: LogMetadata): StructuredLogEntry;
  info(message: string, meta?: LogMetadata): StructuredLogEntry;
  warn(message: string, meta?: LogMetadata): StructuredLogEntry;
  error(message: string, meta?: LogMetadata): StructuredLogEntry;
}

const DEFAULT_SERVICE_NAME = "frutodelespiritu-visual-api";

const SENSITIVE_KEY_PATTERN =
  /(password|pass|secret|token|authorization|cookie|api[-_]?key|database[-_]?url|otp|code[-_]?hash)/i;

/**
 * Walks upward from `startDir` (defaults to `process.cwd()`) to locate the
 * monorepo root containing `pnpm-workspace.yaml` or `turbo.json`, returning
 * `<root>/.logs/api.log`.
 */
export function resolveDevApiLogPath(startDir: string = process.cwd()): string {
  let current = path.resolve(/*turbopackIgnore: true*/ startDir);

  while (true) {
    const hasWorkspace =
      fs.existsSync(
        /*turbopackIgnore: true*/ path.join(
          /*turbopackIgnore: true*/ current,
          "pnpm-workspace.yaml",
        ),
      ) ||
      fs.existsSync(
        /*turbopackIgnore: true*/ path.join(
          /*turbopackIgnore: true*/ current,
          "turbo.json",
        ),
      );

    if (hasWorkspace) {
      return path.join(/*turbopackIgnore: true*/ current, ".logs", "api.log");
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return path.join(
        /*turbopackIgnore: true*/ path.resolve(
          /*turbopackIgnore: true*/ startDir,
        ),
        ".logs",
        "api.log",
      );
    }
    current = parent;
  }
}

function sanitizeValue(value: unknown, depth: number = 0): unknown {
  if (depth > 4) {
    return "[MaxDepth]";
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
    };
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }
  if (value !== null && typeof value === "object") {
    return redactSensitiveMeta(value as Record<string, unknown>, depth + 1);
  }
  return value;
}

/**
 * Deeply redacts credentials, tokens, secrets, cookies, and database URLs
 * so sensitive material never reaches stdout or `.logs/api.log`.
 */
export function redactSensitiveMeta(
  meta: LogMetadata,
  depth: number = 0,
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, rawValue] of Object.entries(meta)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      sanitized[key] = "[REDACTED]";
    } else {
      sanitized[key] = sanitizeValue(rawValue, depth);
    }
  }

  return sanitized;
}

/**
 * Formats a structured log entry into a concise, human- and TUI-friendly single line:
 * `2026-12-12T22:00:00.000Z INFO [API] GET /api/health {"status":200}`
 */
export function formatLogLine(entry: StructuredLogEntry): string {
  const metaSuffix =
    entry.meta && Object.keys(entry.meta).length > 0
      ? ` ${JSON.stringify(entry.meta)}`
      : "";
  return `${entry.timestamp} ${entry.level.toUpperCase()} [${entry.scope}] ${entry.message}${metaSuffix}`;
}

function defaultConsoleSink(line: string, level: LogLevel): void {
  if (level === "error") {
    console.error(line);
    return;
  }
  if (level === "warn") {
    console.warn(line);
    return;
  }
  console.info(line);
}

function appendToLogFileSafely(filePath: string, line: string): void {
  try {
    fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(filePath), {
      recursive: true,
    });
    fs.appendFileSync(/*turbopackIgnore: true*/ filePath, `${line}\n`, "utf8");
  } catch {
    // Read-only serverless filesystems (e.g. Vercel production) gracefully skip local file teeing.
  }
}

/**
 * Creates a scoped, strictly typed server logger that writes structured
 * `[API]` / `[DB]` / `[AUTH]` / `[BIBLE]` / `[CRON]` lines to console AND tees
 * to `.logs/api.log` during local development so `pnpm dev` renders an isolated
 * API/Neon console view inside Turborepo TUI.
 */
export function createLogger(options: CreateLoggerOptions): ScopedLogger {
  const service = options.service ?? DEFAULT_SERVICE_NAME;
  const sink = options.sink ?? defaultConsoleSink;
  const resolvedTeePath =
    options.logFilePath !== undefined
      ? options.logFilePath
      : process.env.NODE_ENV === "production" || process.env.NODE_ENV === "test"
        ? null
        : resolveDevApiLogPath();

  function write(
    level: LogLevel,
    message: string,
    meta?: LogMetadata,
  ): StructuredLogEntry {
    const sanitizedMeta =
      meta && Object.keys(meta).length > 0
        ? redactSensitiveMeta(meta)
        : undefined;

    const entry: StructuredLogEntry =
      sanitizedMeta !== undefined
        ? {
            timestamp: new Date().toISOString(),
            level,
            scope: options.scope,
            service,
            message,
            meta: sanitizedMeta,
          }
        : {
            timestamp: new Date().toISOString(),
            level,
            scope: options.scope,
            service,
            message,
          };

    const line = formatLogLine(entry);
    sink(line, level);

    if (resolvedTeePath) {
      appendToLogFileSafely(resolvedTeePath, line);
    }

    return entry;
  }

  return {
    debug: (message, meta) => write("debug", message, meta),
    info: (message, meta) => write("info", message, meta),
    warn: (message, meta) => write("warn", message, meta),
    error: (message, meta) => write("error", message, meta),
  };
}
