import { handleRouteError } from "../http-error.js";
import { getAvatarAssets, updateMyAvatar } from "../services/avatar-service.js";
import { readJson, requireAuth, sendJson } from "../utils.js";

export function registerAvatarRoutes(router) {
  router.register("GET", "/avatars/assets", async ({ res }) => {
    try {
      sendJson(res, 200, getAvatarAssets());
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("PUT", "/me/avatar", async ({ req, res }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const body = await readJson(req, res);
    if (!body) return;

    try {
      const avatar = updateMyAvatar(user.id, body);
      sendJson(res, 200, { success: true, avatar });
    } catch (error) {
      handleRouteError(res, error);
    }
  });
}
