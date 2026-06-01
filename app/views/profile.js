import { setSelectOptions, toCsv, $ } from "../utils/dom.js";

export function initProfileModule({ api, ensureLogin, appendLog, refreshMe }) {
  async function initAvatarAssets() {
    const assets = await api("/avatars/assets", { token: null });
    setSelectOptions("#face-select", assets.faces ?? []);
    setSelectOptions("#hair-select", assets.hairs ?? []);
    setSelectOptions("#eyes-select", assets.eyes ?? []);
    setSelectOptions("#outfit-select", assets.outfits ?? []);
    setSelectOptions("#accessory-select", assets.accessories ?? []);
    setSelectOptions("#background-select", assets.backgrounds ?? []);
  }

  function bindEvents() {
    $("#profile-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        ensureLogin();
        const form = new FormData(event.target);
        const payload = {
          nickname: form.get("nickname"),
          department: form.get("department"),
          grade: form.get("grade"),
          bio: form.get("bio"),
          interests: toCsv(form.get("interests"))
        };
        await api("/me/profile", { method: "PATCH", body: payload });
        await refreshMe();
        appendLog("個人檔案已更新", payload);
      } catch (error) {
        appendLog(`更新個人檔案失敗: ${error.message}`);
      }
    });

    $("#avatar-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        ensureLogin();
        const payload = {
          faceId: $("#face-select").value,
          hairId: $("#hair-select").value,
          eyesId: $("#eyes-select").value,
          outfitId: $("#outfit-select").value,
          accessoryId: $("#accessory-select").value,
          backgroundId: $("#background-select").value
        };
        await api("/me/avatar", { method: "PUT", body: payload });
        await refreshMe();
        appendLog("Avatar 已更新", payload);
      } catch (error) {
        appendLog(`更新 Avatar 失敗: ${error.message}`);
      }
    });
  }

  async function init() {
    await initAvatarAssets();
    bindEvents();
  }

  return {
    init
  };
}
