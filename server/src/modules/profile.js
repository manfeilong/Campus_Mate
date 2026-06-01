import { handleRouteError } from "../http-error.js";
import { buildMeView, updateMyProfile } from "../services/profile-service.js";
import { readJson, requireAuth, sendError, sendJson } from "../utils.js";
import { validateProfilePatch } from "../validators.js";

export function registerProfileRoutes(router) {
  router.register("GET", "/me", async ({ req, res }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    try {
      const payload = buildMeView(user);
      sendJson(res, 200, payload);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("PATCH", "/me/profile", async ({ req, res }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const body = await readJson(req, res);
    if (!body) return;
    const validated = validateProfilePatch(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    try {
      const profile = updateMyProfile(user.id, validated.data);
      sendJson(res, 200, { success: true, profile });
    } catch (error) {
      handleRouteError(res, error);
    }
  });
}
