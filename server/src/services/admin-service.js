import { markActivityCancelled } from "../modules/activity-state.js";
import { DomainError } from "../domain-error.js";
import { ErrorCodes } from "../error-codes.js";
import { repo } from "../repositories/campus-mate-repository.js";
import { nowIso } from "../utils.js";

export function buildAdminDashboard() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTime = today.getTime();

  return {
    users: {
      total: repo.users.all().length,
      active: repo.users.all().filter((item) => item.status === "ACTIVE").length,
      suspended: repo.users.all().filter((item) => item.status === "SUSPENDED").length,
      newToday: repo.users.all().filter((item) => new Date(item.createdAt).getTime() >= todayTime).length
    },
    activities: {
      total: repo.activities.all().length,
      open: repo.activities.all().filter((item) => item.status === "OPEN").length,
      ongoing: repo.activities.all().filter((item) => item.status === "ONGOING").length,
      completed: repo.activities.all().filter((item) => item.status === "COMPLETED").length
    },
    applications: {
      total: repo.applications.all().length,
      pending: repo.applications.all().filter((item) => item.status === "PENDING").length,
      accepted: repo.applications.all().filter((item) => item.status === "ACCEPTED").length
    },
    reports: {
      total: repo.reports.all().length,
      pending: repo.reports.all().filter((item) => item.status === "PENDING").length,
      highRiskPending: repo.reports.all().filter((item) => item.status === "PENDING" && item.highRisk).length
    }
  };
}

export function updateUserStatus(target, status) {
  target.status = status;
  target.updatedAt = nowIso();
  repo.users.save(target);
  return target;
}

export function listReportsNewestFirst() {
  return [...repo.reports.all()].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function resolveReport({ report, status, adminNote, adminUserId }) {
  report.status = status;
  report.adminNote = adminNote ?? null;
  report.resolvedBy = adminUserId;
  report.resolvedAt = nowIso();
  repo.reports.save(report);

  if (status === "ACCEPTED" && report.reportedUserId) {
    const target = repo.users.findById(report.reportedUserId);
    if (target) {
      target.trustScore = Math.max(0, target.trustScore - 15);
      target.updatedAt = nowIso();
      repo.users.save(target);
    }
  }
  return report;
}

export function hideActivity(activity) {
  const result = markActivityCancelled(activity);
  if (!result.ok) {
    throw new DomainError(409, result.error, ErrorCodes.ACTIVITY_STATE_INVALID);
  }
  repo.activities.save(activity);
  return activity;
}
