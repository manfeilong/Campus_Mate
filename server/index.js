import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Router } from "./src/router.js";
import { db } from "./src/db.js";
import { registerAllRoutes } from "./src/modules/index.js";
import { initSqliteStore } from "./src/persistence/sqlite-store.js";
import { sendError, sendJson, setCorsHeaders } from "./src/utils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..", "app");

const router = new Router();
registerAllRoutes(router);
const sqliteStore = initSqliteStore(db);

router.register("GET", "/health", async ({ res }) => {
  sendJson(res, 200, {
    name: "Campus Mate MVP Prototype API",
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};

function serveStatic(res, pathname) {
  const normalized = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.resolve(appRoot, `.${normalized}`);

  if (!filePath.startsWith(appRoot)) {
    sendError(res, 403, "禁止存取此路徑");
    return true;
  }
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    return false;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] ?? "application/octet-stream";
  res.writeHead(200, { "Content-Type": contentType });
  createReadStream(filePath).pipe(res);
  return true;
}

const server = createServer(async (req, res) => {
  const requestId = `req_${randomUUID()}`;
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  const corsAllowed = setCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    if (!corsAllowed) {
      sendError(res, 403, "Origin 不被允許");
      return;
    }
    res.writeHead(204);
    res.end();
    return;
  }

  if (!corsAllowed) {
    sendError(res, 403, "Origin 不被允許");
    return;
  }

  const baseUrl = `http://${req.headers.host ?? "localhost:8787"}`;
  const url = new URL(req.url ?? "/", baseUrl);
  const pathname = url.pathname;
  const query = Object.fromEntries(url.searchParams.entries());

  const handled = await router.handle(req, res, pathname, query);
  if (handled) {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method.toUpperCase())) {
      try {
        sqliteStore.flush();
      } catch (error) {
        console.error("sqlite flush failed", error);
      }
    }
    return;
  }

  if (serveStatic(res, pathname)) return;

  sendError(res, 404, "找不到 API 或頁面");
});

const port = Number.parseInt(process.env.PORT ?? "8787", 10);
server.listen(port, () => {
  console.log(`Campus Mate MVP prototype running on http://localhost:${port}`);
  console.log(`SQLite store ready: ${sqliteStore.dbFilePath}`);
});

process.on("SIGINT", () => {
  try {
    sqliteStore.flush(true);
  } catch (error) {
    console.error("sqlite final flush failed", error);
  }
  try {
    sqliteStore.close();
  } catch (error) {
    console.error("sqlite close failed", error);
  }
  process.exit(0);
});
