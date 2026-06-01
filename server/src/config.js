import path from "node:path";

function parseIntSafe(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (Number.isNaN(parsed) || parsed <= 0) return fallback;
  return parsed;
}

function parseList(value) {
  if (!value) return [];
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";
const envAllowedOrigins = parseList(process.env.ALLOWED_ORIGINS);

const defaultAllowedOrigins = [
  "http://localhost:8787",
  "http://127.0.0.1:8787"
];
const defaultDbFilePath = process.env.TEMP
  ? path.join(process.env.TEMP, "CampusMate", "campus-mate.sqlite")
  : "server/data/campus-mate.sqlite";

export const config = {
  nodeEnv,
  isProduction,
  enableDebugOtp: process.env.ENABLE_DEBUG_OTP
    ? process.env.ENABLE_DEBUG_OTP === "true"
    : !isProduction,
  enableDemoAuthTools: process.env.ENABLE_DEMO_AUTH_TOOLS
    ? process.env.ENABLE_DEMO_AUTH_TOOLS === "true"
    : !isProduction,
  allowedOrigins: envAllowedOrigins.length > 0 ? envAllowedOrigins : defaultAllowedOrigins,
  bodyLimitBytes: parseIntSafe(process.env.BODY_LIMIT_BYTES, 100 * 1024),
  dbFilePath: process.env.DB_FILE_PATH ?? defaultDbFilePath,
  rateLimit: {
    otpRequest: {
      windowMs: parseIntSafe(process.env.RATE_LIMIT_OTP_REQUEST_WINDOW_MS, 15 * 60 * 1000),
      max: parseIntSafe(process.env.RATE_LIMIT_OTP_REQUEST_MAX, 8)
    },
    otpVerify: {
      windowMs: parseIntSafe(process.env.RATE_LIMIT_OTP_VERIFY_WINDOW_MS, 10 * 60 * 1000),
      max: parseIntSafe(process.env.RATE_LIMIT_OTP_VERIFY_MAX, 20)
    },
    chatMessage: {
      windowMs: parseIntSafe(process.env.RATE_LIMIT_CHAT_WINDOW_MS, 60 * 1000),
      max: parseIntSafe(process.env.RATE_LIMIT_CHAT_MAX, 30)
    },
    reportCreate: {
      windowMs: parseIntSafe(process.env.RATE_LIMIT_REPORT_WINDOW_MS, 10 * 60 * 1000),
      max: parseIntSafe(process.env.RATE_LIMIT_REPORT_MAX, 10)
    }
  }
};
