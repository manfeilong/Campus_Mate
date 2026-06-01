import { nowIso } from "../utils.js";

const transitions = new Map([
  ["OPEN", new Set(["FULL", "ONGOING", "COMPLETED", "CANCELLED"])],
  ["FULL", new Set(["OPEN", "ONGOING", "COMPLETED", "CANCELLED"])],
  ["ONGOING", new Set(["COMPLETED", "CANCELLED"])],
  ["COMPLETED", new Set([])],
  ["CANCELLED", new Set([])]
]);

function canTransition(from, to) {
  return transitions.get(from)?.has(to) ?? false;
}

export function transitionActivityStatus(activity, nextStatus) {
  if (activity.status === nextStatus) return { ok: true };
  if (!canTransition(activity.status, nextStatus)) {
    return {
      ok: false,
      error: `活動狀態不可由 ${activity.status} 轉換到 ${nextStatus}`
    };
  }
  activity.status = nextStatus;
  activity.updatedAt = nowIso();
  return { ok: true };
}

export function syncOpenOrFullStatus(activity) {
  if (!["OPEN", "FULL"].includes(activity.status)) return { ok: true };
  if (activity.currentPeople >= activity.maxPeople) {
    return transitionActivityStatus(activity, "FULL");
  }
  return transitionActivityStatus(activity, "OPEN");
}

export function markActivityOngoing(activity) {
  if (["OPEN", "FULL"].includes(activity.status)) {
    return transitionActivityStatus(activity, "ONGOING");
  }
  return { ok: true };
}

export function markActivityCompleted(activity) {
  return transitionActivityStatus(activity, "COMPLETED");
}

export function markActivityCancelled(activity) {
  return transitionActivityStatus(activity, "CANCELLED");
}
