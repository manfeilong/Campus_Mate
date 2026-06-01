import { config } from "../config.js";
import { handleRouteError } from "../http-error.js";
import { createMemoryRateLimiter } from "../rate-limit.js";
import { createTextMessage, listAccessibleRooms, listRoomMessages } from "../services/chat-service.js";
import { applyRateLimit, getClientIp, readJson, requireAuth, sendError, sendJson } from "../utils.js";
import { validateChatMessage } from "../validators.js";

const chatMessageLimiter = createMemoryRateLimiter(config.rateLimit.chatMessage);

export function registerChatRoutes(router) {
  router.register("GET", "/chat/rooms", async ({ req, res }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    try {
      const rooms = listAccessibleRooms(user);
      sendJson(res, 200, { items: rooms });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("GET", "/chat/rooms/:roomId/messages", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    try {
      const messages = listRoomMessages({
        user,
        roomId: params.roomId
      });
      sendJson(res, 200, { items: messages });
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  router.register("POST", "/chat/rooms/:roomId/messages", async ({ req, res, params }) => {
    const user = requireAuth(req, res);
    if (!user) return;

    const body = await readJson(req, res);
    if (!body) return;
    const validated = validateChatMessage(body);
    if (!validated.ok) {
      sendError(res, 400, validated.error);
      return;
    }

    const ip = getClientIp(req);
    if (
      !applyRateLimit({
        limiter: chatMessageLimiter,
        key: `chat_user:${user.id}`,
        res,
        message: "聊天訊息送出過快，請稍後再試"
      })
    ) {
      return;
    }
    if (
      !applyRateLimit({
        limiter: chatMessageLimiter,
        key: `chat_ip:${ip}`,
        res,
        message: "此 IP 訊息送出過快，請稍後再試"
      })
    ) {
      return;
    }

    try {
      const message = createTextMessage({
        user,
        roomId: params.roomId,
        content: validated.data.content
      });
      sendJson(res, 201, { success: true, message });
    } catch (error) {
      handleRouteError(res, error);
    }
  });
}
