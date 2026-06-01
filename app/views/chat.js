import { $, escapeHtml } from "../utils/dom.js";

export function initChatModule({ state, api, ensureLogin, appendLog }) {
  function renderRooms() {
    const select = $("#room-select");
    select.innerHTML = "";
    for (const room of state.rooms) {
      const opt = document.createElement("option");
      opt.value = room.id;
      opt.textContent = `${room.activity?.title ?? room.id} (${room.id})`;
      select.appendChild(opt);
    }
    if (state.rooms.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "目前無聊天室";
      select.appendChild(opt);
    }
  }

  function renderMessages(messages) {
    const container = $("#message-list");
    if (!messages || messages.length === 0) {
      container.innerHTML = '<p class="meta">目前沒有訊息</p>';
      return;
    }
    container.innerHTML = messages
      .map((msg) => {
        const sender = msg.senderUserId ?? "SYSTEM";
        return `<div class="chat-item"><strong>${escapeHtml(sender)}</strong>: ${escapeHtml(msg.content)}<br/><span class="meta">${escapeHtml(
          msg.createdAt
        )}</span></div>`;
      })
      .join("");
  }

  function bindEvents() {
    $("#load-rooms-btn").addEventListener("click", async () => {
      try {
        ensureLogin();
        const payload = await api("/chat/rooms");
        state.rooms = payload.items ?? [];
        renderRooms();
        appendLog("聊天室列表已更新");
      } catch (error) {
        appendLog(`讀取聊天室失敗: ${error.message}`);
      }
    });

    $("#load-messages-btn").addEventListener("click", async () => {
      try {
        ensureLogin();
        const roomId = $("#room-select").value;
        if (!roomId) throw new Error("尚未選擇聊天室");
        const payload = await api(`/chat/rooms/${roomId}/messages`);
        renderMessages(payload.items ?? []);
        appendLog("訊息已載入");
      } catch (error) {
        appendLog(`讀取訊息失敗: ${error.message}`);
      }
    });

    $("#send-message-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        ensureLogin();
        const roomId = $("#room-select").value;
        const content = $("#chat-message-input").value.trim();
        if (!roomId) throw new Error("請先選擇聊天室");
        await api(`/chat/rooms/${roomId}/messages`, {
          method: "POST",
          body: { content }
        });
        $("#chat-message-input").value = "";
        $("#load-messages-btn").click();
        appendLog("訊息已送出");
      } catch (error) {
        appendLog(`送出訊息失敗: ${error.message}`);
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
