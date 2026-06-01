import { clampTrustScore, makeId } from "../db.js";
import { DomainError } from "../domain-error.js";
import { ErrorCodes } from "../error-codes.js";
import { markActivityCompleted, markActivityOngoing } from "../modules/activity-state.js";
import { repo } from "../repositories/campus-mate-repository.js";
import { nowIso } from "../utils.js";

function getActivityOrThrow(activityId) {
  const activity = repo.activities.findById(activityId);
  if (!activity) {
    throw new DomainError(404, "Activity not found", ErrorCodes.ACTIVITY_NOT_FOUND);
  }
  return activity;
}

function getParticipantOrThrow(activity, user) {
  const participantRecord = repo.participants.findByActivityAndUser(activity.id, user.id);
  if (!participantRecord && user.role !== "ADMIN") {
    throw new DomainError(
      403,
      "You are not a participant of this activity",
      ErrorCodes.ACTIVITY_PARTICIPANT_REQUIRED
    );
  }
  return participantRecord;
}

function isNewAccount(user) {
  if (!user?.createdAt) return false;
  const days = (Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24);
  return days <= 14;
}

function hasExistingReviewForPair({ activityId, raterUserId, targetUserId }) {
  return repo.trustEvents.all().some(
    (event) =>
      event.activityId === activityId &&
      event.createdBy === raterUserId &&
      event.userId === targetUserId &&
      (event.reason === "POSITIVE_REVIEW" || event.reason === "NEGATIVE_REVIEW")
  );
}

function addTrustEvent({ userId, activityId, delta, reason, createdBy }) {
  const user = repo.users.findById(userId);
  if (!user) return null;

  user.trustScore = clampTrustScore(user.trustScore + delta);
  user.updatedAt = nowIso();
  repo.users.save(user);

  const event = {
    id: makeId("trust"),
    userId,
    activityId: activityId ?? null,
    delta,
    reason,
    createdBy: createdBy ?? null,
    createdAt: nowIso()
  };
  repo.trustEvents.add(event);
  return event;
}

export function completeActivityForUser({ activity, user, participantRecord, payload }) {
  if (participantRecord) {
    if (["COMPLETED", "NO_SHOW"].includes(participantRecord.status)) {
      throw new DomainError(409, "Activity completion already submitted", ErrorCodes.ALREADY_COMPLETED);
    }

    participantRecord.status = payload.attended === false ? "NO_SHOW" : "COMPLETED";
    participantRecord.completedAt = nowIso();
    repo.participants.save(participantRecord);

    if (payload.attended === false) {
      addTrustEvent({
        userId: user.id,
        activityId: activity.id,
        delta: -20,
        reason: "NO_SHOW",
        createdBy: user.id
      });
    } else {
      addTrustEvent({
        userId: user.id,
        activityId: activity.id,
        delta: 5,
        reason: "COMPLETE_ACTIVITY",
        createdBy: user.id
      });
    }
  }

  const ratingEvents = [];
  const participantUserIdSet = new Set(
    repo.participants.listByActivityId(activity.id).map((item) => item.userId)
  );

  for (const rating of payload.ratings) {
    if (!rating.userId) continue;
    if (rating.userId === user.id) continue;
    if (!participantUserIdSet.has(rating.userId)) continue;
    if (
      hasExistingReviewForPair({
        activityId: activity.id,
        raterUserId: user.id,
        targetUserId: rating.userId
      })
    ) {
      continue;
    }

    let delta = rating.positive ? 8 : -8;
    const rater = repo.users.findById(user.id);
    const target = repo.users.findById(rating.userId);
    if (rater && target && isNewAccount(rater) && isNewAccount(target)) {
      delta = Math.trunc(delta * 0.25);
    }

    const reason = rating.positive ? "POSITIVE_REVIEW" : "NEGATIVE_REVIEW";
    const event = addTrustEvent({
      userId: rating.userId,
      activityId: activity.id,
      delta,
      reason,
      createdBy: user.id
    });
    if (event) ratingEvents.push(event);
  }

  const joinedParticipants = repo.participants.listByActivityId(activity.id).filter(
    (item) => item.activityId === activity.id && ["HOST", "PARTICIPANT"].includes(item.role)
  );
  const allCompleted = joinedParticipants.every((item) =>
    ["COMPLETED", "NO_SHOW", "LEFT"].includes(item.status)
  );

  if (allCompleted) {
    const result = markActivityCompleted(activity);
    if (!result.ok) {
      throw new DomainError(409, result.error, ErrorCodes.ACTIVITY_STATE_INVALID);
    }

    repo.activities.save(activity);
    const room = repo.chatRooms.findActiveByActivityId(activity.id);
    if (room) {
      room.status = "ARCHIVED";
      room.archivedAt = nowIso();
      repo.chatRooms.save(room);
    }
  } else {
    const result = markActivityOngoing(activity);
    if (!result.ok) {
      throw new DomainError(409, result.error, ErrorCodes.ACTIVITY_STATE_INVALID);
    }
    repo.activities.save(activity);
  }

  return {
    participantStatus: participantRecord?.status ?? null,
    activityStatus: activity.status,
    ratingEvents
  };
}

export function submitActivityCompletion({ activityId, user, payload }) {
  const activity = getActivityOrThrow(activityId);
  const participantRecord = getParticipantOrThrow(activity, user);
  return completeActivityForUser({
    activity,
    user,
    participantRecord,
    payload
  });
}

export function listTrustEventsForUser(user) {
  if (user.role === "ADMIN") return repo.trustEvents.all();
  return repo.trustEvents.all().filter((item) => item.userId === user.id || item.createdBy === user.id);
}
