import { handleRouteError } from "../http-error.js";
import {
  acceptApplicationByUser,
  listActivityApplicationsForUser,
  rejectApplicationByUser,
  submitApplication
} from "../services/application-service.js";
import { readJson, requireAuth, sendError, sendJson } from "../utils.js";
import { validateApplicationCreate } from "../validators.js";

export function registerApplicationRoutes(router) {
  router.register("POST", "/activities/:activityId/applications", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const body = await readJson(req, res);
    if (!body) return;
    const validated = validateApplicationCreate(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    try {
      const result = submitApplication({
        activityId: params.activityId,
        userId: user.id,
        message: validated.data.message
      });
      sendJson(res, 201, { success: true, application: result.application });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("GET", "/activities/:activityId/applications", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;
    try {
      const items = listActivityApplicationsForUser({
        activityId: params.activityId,
        user
      });
      sendJson(res, 200, { items });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("POST", "/applications/:applicationId/accept", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    try {
      const result = acceptApplicationByUser({
        applicationId: params.applicationId,
        user
      });
      sendJson(res, 200, {
        success: true,
        application: result.application,
        activity: result.activity
      });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("POST", "/applications/:applicationId/reject", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    try {
      const updated = rejectApplicationByUser({
        applicationId: params.applicationId,
        user
      });
      sendJson(res, 200, { success: true, application: updated });
    } catch (error) {
      handleRouteError(res, error);
    }
  });
}
