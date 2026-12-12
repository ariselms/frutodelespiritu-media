import fs from "node:fs";
import path from "node:path";
import { resolveDevApiLogPath } from "@repo/logger";

/**
 * Persistent Turborepo TUI log stream for `[API]`, `[DB]`, `[AUTH]`, `[BIBLE]`,
 * and `[CRON]` server entries teed by `@repo/logger` into `.logs/api.log`.
 *
 * Launching `pnpm dev` runs `@repo/web#dev`, `@repo/api-logs#dev`, and
 * `@repo/mobile#dev` simultaneously with isolated console views in Turborepo TUI.
 */
function startApiLogStream(): void {
  const logFilePath = resolveDevApiLogPath();
  fs.mkdirSync(path.dirname(logFilePath), { recursive: true });
  if (!fs.existsSync(logFilePath)) {
    fs.writeFileSync(logFilePath, "", "utf8");
  }

  let byteOffset = fs.statSync(logFilePath).size;

  process.stdout.write(
    `[API/Neon TUI] Streaming structured server & DB logs from ${logFilePath}\n`,
  );

  function flushNewContent(): void {
    try {
      const stats = fs.statSync(logFilePath);
      if (stats.size < byteOffset) {
        // File was truncated or rotated
        byteOffset = 0;
      }
      if (stats.size === byteOffset) {
        return;
      }

      const lengthToRead = stats.size - byteOffset;
      const buffer = Buffer.alloc(lengthToRead);
      const fd = fs.openSync(logFilePath, "r");
      try {
        fs.readSync(fd, buffer, 0, lengthToRead, byteOffset);
      } finally {
        fs.closeSync(fd);
      }

      byteOffset = stats.size;
      process.stdout.write(buffer.toString("utf8"));
    } catch {
      // Ignore transient rename/unlink events during rotation
    }
  }

  const watcher = fs.watch(logFilePath, () => {
    flushNewContent();
  });

  // Fallback heartbeat poll for filesystems where fs.watch coalesces rapid appends
  const pollTimer = setInterval(flushNewContent, 500);

  function shutdown(): void {
    clearInterval(pollTimer);
    watcher.close();
    process.exit(0);
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startApiLogStream();
