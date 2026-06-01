import { config } from "../config.js";
import { createMemoryRateLimiter } from "../rate-limit.js";
import { createReport } from "../services/report-service.js";
import { applyRateLimit, getClientIp, readJson, requireAuth, sendError, sendJson } from "../utils.js";
import { validateReportCreate } from "../validators.js";

const reportLimiter = createMemoryRateLimiter(config.rateLimit.reportCreate);

export function registerReportRoutes(router) {
  router.register("POST", "/reports", async ({ req, res }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const ip = getClientIp(req);
    if (
      !applyRateLimit({
        limiter: reportLimiter,
        key: `report_ip:${ip}`,
        res,
        message: "檢舉送出過於頻繁，請稍後再試"
      })
    ) {
      return;
    }

    const body = await readJson(req, res);
    if (!body) return;

    const validated = validateReportCreate(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    const report = createReport({
      user,
      payload: validated.data
    });
    sendJson(res, 201, { success: true, report });
  });
}
