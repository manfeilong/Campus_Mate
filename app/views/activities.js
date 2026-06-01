import { $, escapeHtml, toCsv } from "../utils/dom.js";

function buildActivityQuery(extraQuery) {
  const query = new URLSearchParams();
  Object.entries(extraQuery).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      query.set(key, value);
    }
  });
  return query.toString();
}

export function initActivitiesModule({ state, api, ensureLogin, appendLog, refreshMe }) {
  function renderActivities() {
    const container = $("#activity-list");
    if (state.activities.length === 0) {
      container.innerHTML = '<div class="card"><p class="meta">目前沒有符合條件的活動。</p></div>';
      return;
    }
    container.innerHTML = state.activities
      .map((activity) => {
        const tags = (activity.tags ?? []).join(" / ");
        return `
          <article class="card">
            <h3>${escapeHtml(activity.title)}</h3>
            <p class="meta">ID: <code>${escapeHtml(activity.id)}</code></p>
            <p class="meta">分類: ${escapeHtml(activity.category)} | 標籤: ${escapeHtml(tags || "-")}</p>
            <p class="meta">時間: ${escapeHtml(activity.startAt)} ~ ${escapeHtml(activity.endAt)}</p>
            <p class="meta">地點: ${escapeHtml(activity.locationName)}</p>
            <p class="meta">人數: ${activity.currentPeople}/${activity.maxPeople} | 狀態: ${escapeHtml(activity.status)}</p>
            <p class="meta">Host: ${escapeHtml(activity.host?.nickname ?? "-")} (${escapeHtml(activity.host?.trustLevel ?? "-")})</p>
            <button data-apply="${escapeHtml(activity.id)}">申請加入</button>
          </article>
        `;
      })
      .join("");
  }

  async function loadActivities(extraQuery = {}) {
    ensureLogin();
    const queryString = buildActivityQuery(extraQuery);
    const payload = await api(`/activities?${queryString}`);
    state.activities = payload.items ?? [];
    renderActivities();
  }

  function renderApplications(items) {
    const container = $("#applications-list");
    if (!items || items.length === 0) {
      container.innerHTML = '<div class="card"><p class="meta">此活動目前沒有申請。</p></div>';
      return;
    }

    container.innerHTML = items
      .map(
        (item) => `
        <article class="card">
          <h3>${escapeHtml(item.id)}</h3>
          <p class="meta">申請者: <code>${escapeHtml(item.applicantUserId)}</code></p>
          <p class="meta">狀態: ${escapeHtml(item.status)}</p>
          <p class="meta">留言: ${escapeHtml(item.message || "(無)")}</p>
          <div class="inline-form">
            <button data-accept="${escapeHtml(item.id)}">接受</button>
            <button class="danger" data-reject="${escapeHtml(item.id)}">拒絕</button>
          </div>
        </article>
      `
      )
      .join("");
  }

  function bindEvents() {
    $("#activity-filter-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const form = new FormData(event.target);
        await loadActivities({
          category: form.get("category"),
          tags: form.get("tags"),
          location: form.get("location"),
          sort: form.get("sort")
        });
        appendLog("已更新活動列表篩選");
      } catch (error) {
        appendLog(`載入活動失敗: ${error.message}`);
      }
    });

    $("#activity-list").addEventListener("click", async (event) => {
      const button = event.target.closest("button[data-apply]");
      if (!button) return;
      try {
        ensureLogin();
        const activityId = button.dataset.apply;
        const message = window.prompt("輸入申請留言", "我可以一起參加。") ?? "";
        const payload = await api(`/activities/${activityId}/applications`, {
          method: "POST",
          body: { message }
        });
        appendLog("申請已送出", payload.application);
      } catch (error) {
        appendLog(`申請失敗: ${error.message}`);
      }
    });

    $("#create-activity-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        ensureLogin();
        const form = new FormData(event.target);
        const payload = {
          title: form.get("title"),
          description: form.get("description"),
          category: form.get("category"),
          tags: toCsv(form.get("tags")),
          locationName: form.get("locationName"),
          startAt: new Date(form.get("startAt")).toISOString(),
          endAt: new Date(form.get("endAt")).toISOString(),
          minPeople: Number(form.get("minPeople")),
          maxPeople: Number(form.get("maxPeople")),
          requireApproval: form.get("requireApproval") === "true"
        };
        const created = await api("/activities", { method: "POST", body: payload });
        appendLog("活動建立成功", created.activity);
        $("#applications-activity-id").value = created.activity.id;
        await loadActivities({ sort: "latest" });
      } catch (error) {
        appendLog(`建立活動失敗: ${error.message}`);
      }
    });

    $("#load-applications-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        ensureLogin();
        const activityId = $("#applications-activity-id").value.trim();
        if (!activityId) throw new Error("請輸入 Activity ID");
        const payload = await api(`/activities/${activityId}/applications`);
        renderApplications(payload.items ?? []);
        appendLog("已載入申請列表");
      } catch (error) {
        appendLog(`載入申請失敗: ${error.message}`);
      }
    });

    $("#applications-list").addEventListener("click", async (event) => {
      const acceptBtn = event.target.closest("button[data-accept]");
      const rejectBtn = event.target.closest("button[data-reject]");
      if (!acceptBtn && !rejectBtn) return;
      try {
        ensureLogin();
        if (acceptBtn) {
          const appId = acceptBtn.dataset.accept;
          await api(`/applications/${appId}/accept`, { method: "POST", body: {} });
          appendLog(`已接受申請: ${appId}`);
        }
        if (rejectBtn) {
          const appId = rejectBtn.dataset.reject;
          await api(`/applications/${appId}/reject`, { method: "POST", body: {} });
          appendLog(`已拒絕申請: ${appId}`);
        }
        $("#load-applications-form").dispatchEvent(new Event("submit"));
      } catch (error) {
        appendLog(`審核失敗: ${error.message}`);
      }
    });

    $("#complete-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        ensureLogin();
        const form = new FormData(event.target);
        const activityId = String(form.get("activityId") ?? "").trim();
        if (!activityId) throw new Error("請填入 activityId");

        const targetUserId = String(form.get("targetUserId") ?? "").trim();
        const ratings = targetUserId
          ? [
              {
                userId: targetUserId,
                positive: form.get("positive") === "true",
                note: form.get("note")
              }
            ]
          : [];

        const payload = await api(`/activities/${activityId}/complete`, {
          method: "POST",
          body: {
            attended: form.get("attended") === "true",
            ratings
          }
        });
        appendLog("完成確認已送出", payload);
        await refreshMe();
      } catch (error) {
        appendLog(`提交完成失敗: ${error.message}`);
      }
    });

    $("#report-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        ensureLogin();
        const form = new FormData(event.target);
        const payload = await api("/reports", {
          method: "POST",
          body: {
            reportedUserId: String(form.get("reportedUserId") ?? "").trim() || null,
            activityId: String(form.get("activityId") ?? "").trim() || null,
            type: form.get("type"),
            description: form.get("description"),
            blockedUserId: String(form.get("blockedUserId") ?? "").trim() || null
          }
        });
        appendLog("檢舉已送出", payload.report);
      } catch (error) {
        appendLog(`檢舉失敗: ${error.message}`);
      }
    });
  }

  function init() {
    bindEvents();
  }

  return {
    init,
    loadActivities
  };
}
