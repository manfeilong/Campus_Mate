import { makeId } from "../db.js";
import { DomainError } from "../domain-error.js";
import { ErrorCodes } from "../error-codes.js";
import { repo } from "../repositories/campus-mate-repository.js";
import { nowIso } from "../utils.js";
import { syncOpenOrFullStatus } from "../modules/activity-state.js";

function getActivityOrThrow(activityId) {
  const activity = repo.activities.findById(activityId);
  if (!activity) {
    throw new DomainError(404, "Activity not found", ErrorCodes.ACTIVITY_NOT_FOUND);
  }
  return activity;
}

function getApplicationOrThrow(applicationId) {
  const application = repo.applications.findById(applicationId);
  if (!application) {
    throw new DomainError(404, "Application not found", ErrorCodes.APPLICATION_NOT_FOUND);
  }
  return application;
}

function ensureCanReviewApplications(activity, reviewer) {
  if (activity.hostUserId !== reviewer.id && reviewer.role !== "ADMIN") {
    throw new DomainError(403, "No permission to review applications", ErrorCodes.APPLICATION_FORBIDDEN);
  }
}

function ensureChatRoomForActivity(activityId) {
  let room = repo.chatRooms.findActiveByActivityId(activityId);
  if (room) return room;

  room = {
    id: makeId("room"),
    activityId,
    status: "ACTIVE",
    archivedAt: null,
    createdAt: nowIso()
  };
  repo.chatRooms.add(room);
  return room;
}

export function createApplicationRecord({ activityId, applicantUserId, message }) {
  const application = {
    id: makeId("application"),
    activityId,
    applicantUserId,
    message: String(message ?? "").trim(),
    status: "PENDING",
    reviewedBy: null,
    reviewedAt: null,
    createdAt: nowIso()
  };
  repo.applications.add(application);
  return application;
}

export function submitApplication({ activityId, userId, message }) {
  const activity = getActivityOrThrow(activityId);
  if (!["OPEN", "FULL"].includes(activity.status)) {
    throw new DomainError(
      409,
      "Activity status does not allow applications",
      ErrorCodes.ACTIVITY_APPLICATION_INVALID_STATUS
    );
  }
  if (activity.hostUserId === userId) {
    throw new DomainError(400, "Host cannot apply to own activity", ErrorCodes.HOST_CANNOT_APPLY);
  }

  const duplicate = repo.applications.all().find(
    (item) =>
      item.activityId === activity.id &&
      item.applicantUserId === userId &&
      ["PENDING", "ACCEPTED"].includes(item.status)
  );
  if (duplicate) {
    throw new DomainError(409, "Application already exists for this user", ErrorCodes.APPLICATION_DUPLICATE);
  }

  const application = createApplicationRecord({
    activityId: activity.id,
    applicantUserId: userId,
    message
  });
  return { application, activity };
}

export function acceptApplicationRecord({ application, activity, reviewedBy }) {
  application.status = "ACCEPTED";
  application.reviewedBy = reviewedBy;
  application.reviewedAt = nowIso();
  repo.applications.save(application);

  const participantExists = Boolean(
    repo.participants.findByActivityAndUser(activity.id, application.applicantUserId)
  );
  if (!participantExists) {
    repo.participants.add({
      id: makeId("participant"),
      activityId: activity.id,
      userId: application.applicantUserId,
      role: "PARTICIPANT",
      status: "JOINED",
      joinedAt: nowIso(),
      completedAt: null
    });
  }

  activity.currentPeople += 1;
  activity.updatedAt = nowIso();
  const statusResult = syncOpenOrFullStatus(activity);
  if (!statusResult.ok) {
    throw new DomainError(409, statusResult.error, ErrorCodes.ACTIVITY_STATE_INVALID);
  }
  repo.activities.save(activity);

  const room = ensureChatRoomForActivity(activity.id);
  repo.chatMessages.add({
    id: makeId("msg"),
    roomId: room.id,
    senderUserId: null,
    type: "SYSTEM",
    content: "A new member has joined. Please confirm meetup time and location.",
    status: "SENT",
    createdAt: nowIso()
  });

  return { application, activity };
}

export function rejectApplicationRecord({ application, reviewedBy }) {
  application.status = "REJECTED";
  application.reviewedBy = reviewedBy;
  application.reviewedAt = nowIso();
  repo.applications.save(application);
  return application;
}

export function listActivityApplicationsForUser({ activityId, user }) {
  const activity = getActivityOrThrow(activityId);
  ensureCanReviewApplications(activity, user);
  return repo.applications.listByActivityId(activity.id);
}

export function acceptApplicationByUser({ applicationId, user }) {
  const application = getApplicationOrThrow(applicationId);
  if (application.status !== "PENDING") {
    throw new DomainError(409, "Application already processed", ErrorCodes.APPLICATION_ALREADY_PROCESSED);
  }

  const activity = getActivityOrThrow(application.activityId);
  ensureCanReviewApplications(activity, user);
  if (activity.currentPeople >= activity.maxPeople) {
    throw new DomainError(409, "Activity is full", ErrorCodes.ACTIVITY_FULL);
  }

  return acceptApplicationRecord({
    application,
    activity,
    reviewedBy: user.id
  });
}

export function rejectApplicationByUser({ applicationId, user }) {
  const application = getApplicationOrThrow(applicationId);
  if (application.status !== "PENDING") {
    throw new DomainError(409, "Application already processed", ErrorCodes.APPLICATION_ALREADY_PROCESSED);
  }

  const activity = getActivityOrThrow(application.activityId);
  ensureCanReviewApplications(activity, user);
  return rejectApplicationRecord({
    application,
    reviewedBy: user.id
  });
}
