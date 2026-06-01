import { handleRouteError } from "../http-error.js";
import {
  cancelActivityForUser,
  createActivityWithHost,
  getActivityDetailOrThrow,
  listActivitiesForUser,
  toPublicActivity,
  updateActivityForUser
} from "../services/activity-service.js";
import { readJson, requireAuth, sendError, sendJson, toPositiveInt } from "../utils.js";
import { parseTagsInput, validateActivityCreate, validateActivityPatch } from "../validators.js";

function parseTags(tagText) {
  return parseTagsInput(tagText);
}

export function registerActivityRoutes(router) {
  router.register("GET", "/activities", async ({ req, res, query }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const category = query.category ? String(query.category) : "";
    const tags = parseTags(query.tags);
    const startAfter = query.startAfter ? new Date(String(query.startAfter)).getTime() : null;
    const location = query.location ? String(query.location) : "";
    const sort = String(query.sort ?? "recommended");
    const page = toPositiveInt(query.page, 1);
    const limit = Math.min(50, toPositiveInt(query.limit, 20));

    try {
      const result = listActivitiesForUser({
        user,
        category,
        tags,
        startAfter,
        location,
        sort,
        page,
        limit
      });
      sendJson(res, 200, {
        items: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("POST", "/activities", async ({ req, res }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const body = await readJson(req, res);
    if (!body) return;

    const validated = validateActivityCreate(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    try {
      const activity = createActivityWithHost({
        hostUserId: user.id,
        payload: validated.data
      });
      sendJson(res, 201, {
        success: true,
        activity: toPublicActivity(activity)
      });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("GET", "/activities/:activityId", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    try {
      const detail = getActivityDetailOrThrow(params.activityId);
      sendJson(res, 200, detail);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("PATCH", "/activities/:activityId", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const body = await readJson(req, res);
    if (!body) return;

    const validated = validateActivityPatch(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    try {
      const updated = updateActivityForUser({
        activityId: params.activityId,
        user,
        patch: validated.data
      });
      sendJson(res, 200, { success: true, activity: toPublicActivity(updated) });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("POST", "/activities/:activityId/cancel", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    try {
      const cancelled = cancelActivityForUser({
        activityId: params.activityId,
        user
      });
      sendJson(res, 200, { success: true, activity: toPublicActivity(cancelled) });
    } catch (error) {
      handleRouteError(res, error);
    }
  });
}
