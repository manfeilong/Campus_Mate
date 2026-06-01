import { handleRouteError } from "../http-error.js";
import { listTrustEventsForUser, submitActivityCompletion } from "../services/trust-service.js";
import { readJson, requireAuth, sendError, sendJson } from "../utils.js";
import { validateActivityComplete } from "../validators.js";

export function registerTrustRoutes(router) {
  router.register("POST", "/activities/:activityId/complete", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const body = await readJson(req, res);
    if (!body) return;
    const validated = validateActivityComplete(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    try {
      const result = submitActivityCompletion({
        activityId: params.activityId,
        user,
        payload: validated.data
      });
      sendJson(res, 200, {
        success: true,
        participantStatus: result.participantStatus,
        activityStatus: result.activityStatus,
        ratingEvents: result.ratingEvents
      });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("GET", "/trust/events", async ({ req, res }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    try {
      const items = listTrustEventsForUser(user);
      sendJson(res, 200, { items });
    } catch (error) {
      handleRouteError(res, error);
    }
  });
}
