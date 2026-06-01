import { createApi } from "./api.js";
import { state } from "./state.js";
import { createLogger } from "./utils/logger.js";
import { initActivitiesModule } from "./views/activities.js";
import { initAdminModule } from "./views/admin.js";
import { initAuthModule } from "./views/auth.js";
import { initChatModule } from "./views/chat.js";
import { initProfileModule } from "./views/profile.js";

const { api, ensureLogin } = createApi(state);
const { appendLog, setAdminOutput } = createLogger();

let activitiesModule;

const authModule = initAuthModule({
  state,
  api,
  appendLog,
  onLogin: async () => {
    await activitiesModule.loadActivities({ sort: "recommended" });
  }
});

const profileModule = initProfileModule({
  api,
  ensureLogin,
  appendLog,
  refreshMe: authModule.refreshMe
});

activitiesModule = initActivitiesModule({
  state,
  api,
  ensureLogin,
  appendLog,
  refreshMe: authModule.refreshMe
});

const chatModule = initChatModule({
  state,
  api,
  ensureLogin,
  appendLog
});

const adminModule = initAdminModule({
  state,
  api,
  appendLog,
  setAdminOutput
});

async function init() {
  authModule.init();
  await profileModule.init();
  activitiesModule.init();
  chatModule.init();
  adminModule.init();
  appendLog("Prototype 初始化完成");
}

init().catch((error) => appendLog(`初始化失敗: ${error.message}`));
