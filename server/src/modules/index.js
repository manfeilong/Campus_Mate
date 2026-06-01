import { registerActivityRoutes } from "./activities.js";
import { registerAdminRoutes } from "./admin.js";
import { registerApplicationRoutes } from "./applications.js";
import { registerAuthRoutes } from "./auth.js";
import { registerAvatarRoutes } from "./avatar.js";
import { registerChatRoutes } from "./chat.js";
import { registerProfileRoutes } from "./profile.js";
import { registerReportRoutes } from "./reports.js";
import { registerTrustRoutes } from "./trust.js";

export function registerAllRoutes(router) {
  registerAuthRoutes(router);
  registerProfileRoutes(router);
  registerAvatarRoutes(router);
  registerActivityRoutes(router);
  registerApplicationRoutes(router);
  registerChatRoutes(router);
  registerTrustRoutes(router);
  registerReportRoutes(router);
  registerAdminRoutes(router);
}
