import { makeId } from "../db.js";
import { repo } from "../repositories/campus-mate-repository.js";
import { nowIso } from "../utils.js";

const highRiskTypes = new Set(["HARASSMENT", "THREAT", "ILLEGAL"]);

export function createReport({ user, payload }) {
  if (payload.blockedUserId) {
    const blockedId = String(payload.blockedUserId);
    if (!user.blockedUserIds.includes(blockedId)) {
      user.blockedUserIds.push(blockedId);
      user.updatedAt = nowIso();
      repo.users.save(user);
    }
  }

  const report = {
    id: makeId("report"),
    reporterUserId: user.id,
    reportedUserId: payload.reportedUserId,
    activityId: payload.activityId,
    messageId: payload.messageId,
    type: payload.type,
    description: payload.description,
    evidenceUrls: payload.evidenceUrls,
    status: "PENDING",
    adminNote: null,
    resolvedBy: null,
    resolvedAt: null,
    highRisk: highRiskTypes.has(payload.type),
    createdAt: nowIso()
  };
  repo.reports.add(report);
  return report;
}
