import { handleRouteError } from "../http-error.js";
import { repo } from "../repositories/campus-mate-repository.js";
import {
  buildAdminDashboard,
  hideActivity,
  listReportsNewestFirst,
  resolveReport,
  updateUserStatus
} from "../services/admin-service.js";
import { readJson, requireAuth, requireRole, sendError, sendJson } from "../utils.js";
import { validateAdminReportResolve, validateAdminUserStatusPatch } from "../validators.js";

function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (!requireRole(res, user, ["ADMIN"])) return null;
  return user;
}

export function registerAdminRoutes(router) {
  router.register("GET", "/admin/dashboard", async ({ req, res }) => {
    const user = requireAdmin(req, res);
    if (!user) return;

    try {
      sendJson(res, 200, buildAdminDashboard());
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("GET", "/admin/users", async ({ req, res }) => {
    const user = requireAdmin(req, res);
    if (!user) return;
    sendJson(res, 200, { items: repo.users.all() });
  });

  router.register("PATCH", "/admin/users/:id/status", async ({ req, res, params }) => {
    const user = requireAdmin(req, res);
    if (!user) return;

    const target = repo.users.findById(params.id);
    if (!target) {
      sendError(res, 404, "User not found");
      return;
    }

    const body = await readJson(req, res);
    if (!body) return;
    const validated = validateAdminUserStatusPatch(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    try {
      updateUserStatus(target, validated.data.status);
      sendJson(res, 200, { success: true, user: target });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("GET", "/admin/reports", async ({ req, res }) => {
    const user = requireAdmin(req, res);
    if (!user) return;

    try {
      sendJson(res, 200, { items: listReportsNewestFirst() });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("POST", "/admin/reports/:id/resolve", async ({ req, res, params }) => {
    const user = requireAdmin(req, res);
    if (!user) return;

    const report = repo.reports.findById(params.id);
    if (!report) {
      sendError(res, 404, "Report not found");
      return;
    }
    if (report.status !== "PENDING") {
      sendError(res, 400, "Report already resolved");
      return;
    }

    const body = await readJson(req, res);
    if (!body) return;
    const validated = validateAdminReportResolve(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    try {
      resolveReport({
        report,
        status: validated.data.status,
        adminNote: validated.data.adminNote,
        adminUserId: user.id
      });
      sendJson(res, 200, { success: true, report });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("GET", "/admin/activities", async ({ req, res }) => {
    const user = requireAdmin(req, res);
    if (!user) return;
    sendJson(res, 200, { items: repo.activities.all() });
  });

  router.register("PATCH", "/admin/activities/:id/hide", async ({ req, res, params }) => {
    const user = requireAdmin(req, res);
    if (!user) return;

    const activity = repo.activities.findById(params.id);
    if (!activity) {
      sendError(res, 404, "Activity not found");
      return;
    }

    try {
      const hidden = hideActivity(activity);
      sendJson(res, 200, { success: true, activity: hidden });
    } catch (error) {
      handleRouteError(res, error);
    }
  });
}
