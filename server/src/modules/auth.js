import { config } from "../config.js";
import { handleRouteError } from "../http-error.js";
import { createMemoryRateLimiter } from "../rate-limit.js";
import { debugGetUserById, mockLoginAdmin, requestOtpForEmail, verifyOtpAndLogin } from "../services/auth-service.js";
import { applyRateLimit, getClientIp, readJson, sendError, sendJson } from "../utils.js";
import { validateNcuEmail, validateOtpCode } from "../validators.js";

const otpRequestLimiter = createMemoryRateLimiter(config.rateLimit.otpRequest);
const otpVerifyLimiter = createMemoryRateLimiter(config.rateLimit.otpVerify);

export function registerAuthRoutes(router) {
  router.register("POST", "/auth/request-otp", async ({ req, res }) => {
    const body = await readJson(req, res);
    if (!body) return;

    const email = String(body.email ?? "").trim().toLowerCase();
    if (!validateNcuEmail(email)) {
      sendError(res, 400, "Email must be @g.ncu.edu.tw");
      return;
    }

    const ip = getClientIp(req);
    if (
      !applyRateLimit({
        limiter: otpRequestLimiter,
        key: `otp_request_ip:${ip}`,
        res,
        message: "OTP request rate exceeded"
      })
    ) {
      return;
    }
    if (
      !applyRateLimit({
        limiter: otpRequestLimiter,
        key: `otp_request_email:${email}`,
        res,
        message: "OTP request rate exceeded for this email"
      })
    ) {
      return;
    }

    try {
      const payload = requestOtpForEmail(email, config.enableDebugOtp);
      sendJson(res, 200, payload);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("POST", "/auth/verify-otp", async ({ req, res }) => {
    const body = await readJson(req, res);
    if (!body) return;

    const email = String(body.email ?? "").trim().toLowerCase();
    const otp = String(body.otp ?? "").trim();
    if (!validateNcuEmail(email)) {
      sendError(res, 400, "Invalid email");
      return;
    }
    if (!validateOtpCode(otp)) {
      sendError(res, 400, "Invalid OTP format");
      return;
    }

    const ip = getClientIp(req);
    if (
      !applyRateLimit({
        limiter: otpVerifyLimiter,
        key: `otp_verify_ip:${ip}`,
        res,
        message: "OTP verify rate exceeded"
      })
    ) {
      return;
    }
    if (
      !applyRateLimit({
        limiter: otpVerifyLimiter,
        key: `otp_verify_email:${email}`,
        res,
        message: "OTP verify rate exceeded for this email"
      })
    ) {
      return;
    }

    try {
      const payload = verifyOtpAndLogin({ email, otp });
      sendJson(res, 200, payload);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("POST", "/auth/mock-login-admin", async ({ res }) => {
    if (!config.enableDemoAuthTools) {
      sendError(res, 404, "Not Found");
      return;
    }

    try {
      const payload = mockLoginAdmin();
      sendJson(res, 200, payload);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("GET", "/auth/debug-user", async ({ res, query }) => {
    if (!config.enableDemoAuthTools) {
      sendError(res, 404, "Not Found");
      return;
    }

    try {
      const user = debugGetUserById(query.id);
      sendJson(res, 200, user);
    } catch (error) {
      handleRouteError(res, error);
    }
  });
}
