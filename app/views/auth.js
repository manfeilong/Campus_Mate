import { $ } from "../utils/dom.js";

function setDefaultDateTimeInputs() {
  const startInput = $('#create-activity-form [name="startAt"]');
  const endInput = $('#create-activity-form [name="endAt"]');
  const now = new Date();
  const start = new Date(now.getTime() + 60 * 60 * 1000);
  const end = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  if (startInput) startInput.value = start.toISOString().slice(0, 16);
  if (endInput) endInput.value = end.toISOString().slice(0, 16);
}

export function initAuthModule({ state, api, appendLog, onLogin }) {
  function updateAuthView() {
    const meLabel = $("#me-label");
    if (meLabel) {
      meLabel.textContent = state.me
        ? `${state.me.email} (${state.me.role}) / 信譽 ${state.me.trustScore}`
        : "尚未登入";
    }

    const tokenLabel = $("#token-label");
    if (tokenLabel) {
      tokenLabel.textContent = state.token ? "[hidden]" : "-";
    }
  }

  async function refreshMe() {
    if (!state.token) {
      throw new Error("請先登入");
    }
    state.me = await api("/me");
    updateAuthView();
  }

  function bindEvents() {
    $("#otp-request-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const email = $("#email-input").value.trim();
        const payload = await api("/auth/request-otp", {
          method: "POST",
          token: null,
          body: { email }
        });
        if (payload.debugOtp) $("#otp-input").value = payload.debugOtp;
        appendLog("OTP 已送出", payload);
      } catch (error) {
        appendLog(`OTP 請求失敗: ${error.message}`);
      }
    });

    $("#otp-verify-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const email = $("#email-input").value.trim();
        const otp = $("#otp-input").value.trim();
        const payload = await api("/auth/verify-otp", {
          method: "POST",
          token: null,
          body: { email, otp }
        });
        state.token = payload.accessToken;
        await refreshMe();
        if (onLogin) {
          await onLogin();
        }
        appendLog("登入成功", payload.user);
      } catch (error) {
        appendLog(`登入失敗: ${error.message}`);
      }
    });
  }

  function init() {
    setDefaultDateTimeInputs();
    updateAuthView();
    bindEvents();
  }

  return {
    init,
    refreshMe,
    updateAuthView
  };
}
