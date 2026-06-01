import { $ } from "../utils/dom.js";

export function initAdminModule({ state, api, appendLog, setAdminOutput }) {
  async function runAdminAction(path) {
    if (!state.adminToken) throw new Error("請先完成 Admin 登入");
    const payload = await api(path, { token: state.adminToken });
    setAdminOutput(payload);
    appendLog(`Admin API 呼叫成功: ${path}`);
  }

  function bindEvents() {
    $("#admin-login-btn").addEventListener("click", async () => {
      try {
        const payload = await api("/auth/mock-login-admin", {
          method: "POST",
          token: null,
          body: {}
        });
        state.adminToken = payload.token;
        appendLog("Admin 登入成功", payload.user);
      } catch (error) {
        appendLog(`Admin 登入失敗: ${error.message}`);
      }
    });

    $("#admin-dashboard-btn").addEventListener("click", async () => {
      try {
        await runAdminAction("/admin/dashboard");
      } catch (error) {
        appendLog(`Dashboard 讀取失敗: ${error.message}`);
      }
    });

    $("#admin-users-btn").addEventListener("click", async () => {
      try {
        await runAdminAction("/admin/users");
      } catch (error) {
        appendLog(`Users 讀取失敗: ${error.message}`);
      }
    });

    $("#admin-reports-btn").addEventListener("click", async () => {
      try {
        await runAdminAction("/admin/reports");
      } catch (error) {
        appendLog(`Reports 讀取失敗: ${error.message}`);
      }
    });

    $("#admin-activities-btn").addEventListener("click", async () => {
      try {
        await runAdminAction("/admin/activities");
      } catch (error) {
        appendLog(`Activities 讀取失敗: ${error.message}`);
      }
    });
  }

  function init() {
    bindEvents();
  }

  return {
    init
  };
}
