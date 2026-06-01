import { config } from "./config.js";
import { ErrorCodes, defaultErrorCodeByStatus } from "./error-codes.js";
import { repo } from "./repositories/campus-mate-repository.js";

export function nowIso() {
  return new Date().toISOString();
}

export function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  const allowAny = !origin;
  const isAllowed = allowAny || config.allowedOrigins.includes(origin);
  if (isAllowed) {
    res.setHeader("Access-Control-Allow-Origin", allowAny ? "*" : origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Request-Id");
  return isAllowed;
}

export function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(payload, null, 2));
}

export function sendError(res, statusCode, message, details = null, code = null) {
  const requestId = res.getHeader("X-Request-Id") ?? null;
  const finalCode = code ?? defaultErrorCodeByStatus(statusCode);
  sendJson(res, statusCode, {
    error: {
      message,
      details,
      code: finalCode
    },
    requestId
  });
}

export function parseJsonSafe(text) {
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function readRequestBody(req, res) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let aborted = false;
    req.on("data", (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > config.bodyLimitBytes) {
        aborted = true;
        sendError(
          res,
          413,
          "Request body 太大",
          {
            limitBytes: config.bodyLimitBytes
          },
          ErrorCodes.BODY_TOO_LARGE
        );
        req.resume();
        resolve(null);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (aborted) return;
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", (error) => {
      if (aborted) return;
      reject(error);
    });
  });
}

export async function readJson(req, res) {
  const text = await readRequestBody(req, res);
  if (text === null) return null;
  const parsed = parseJsonSafe(text);
  if (parsed === null) {
    sendError(res, 400, "Body 必須是合法 JSON", null, ErrorCodes.INVALID_JSON);
    return null;
  }
  return parsed;
}

export function getBearerToken(req) {
  const value = req.headers.authorization;
  if (!value) return null;
  const [scheme, token] = value.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

export function getAuthedUser(req) {
  const token = getBearerToken(req);
  if (!token) return null;
  const userId = repo.auth.getTokenUserId(token);
  if (!userId) return null;
  return repo.users.findById(userId);
}

export function requireAuth(req, res) {
  const user = getAuthedUser(req);
  if (!user) {
    sendError(res, 401, "需要登入", null, ErrorCodes.UNAUTHORIZED);
    return null;
  }
  if (user.status !== "ACTIVE") {
    sendError(res, 403, "帳號目前不可使用", null, ErrorCodes.USER_INACTIVE);
    return null;
  }
  return user;
}

export function requireRole(res, user, roleList) {
  if (!roleList.includes(user.role)) {
    sendError(res, 403, "權限不足", null, ErrorCodes.FORBIDDEN_ROLE);
    return false;
  }
  return true;
}

export function mapUserTrustLevel(trustScore) {
  if (trustScore >= 160) return "S";
  if (trustScore >= 130) return "A";
  if (trustScore >= 110) return "B";
  if (trustScore >= 90) return "C";
  return "D";
}

export function toPositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return fallback;
  return parsed;
}

export function textContains(haystack, needle) {
  if (!needle) return true;
  if (!haystack) return false;
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

export function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) {
    const first = String(forwarded).split(",")[0].trim();
    if (first) return first;
  }
  return req.socket.remoteAddress ?? "unknown";
}

export function applyRateLimit({ limiter, key, res, message }) {
  const result = limiter.check(key);
  if (result.allowed) return true;

  const retryAfterSeconds = Math.ceil(result.retryAfterMs / 1000);
  res.setHeader("Retry-After", String(retryAfterSeconds));
  sendError(
    res,
    429,
    message,
    {
      retryAfterSeconds
    },
    ErrorCodes.RATE_LIMITED
  );
  return false;
}
