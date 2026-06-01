import { makeId } from "../db.js";
import { DomainError } from "../domain-error.js";
import { ErrorCodes } from "../error-codes.js";
import { repo } from "../repositories/campus-mate-repository.js";
import { mapUserTrustLevel, nowIso, textContains } from "../utils.js";
import { markActivityCancelled, syncOpenOrFullStatus } from "../modules/activity-state.js";

function scoreTime(startAt) {
  const diffHours = Math.abs(new Date(startAt).getTime() - Date.now()) / (1000 * 60 * 60);
  return Math.max(0, 1 - diffHours / 48);
}

function scoreLocation(activityLocation, userPreferredLocation, queryLocation) {
  const expected = (queryLocation || userPreferredLocation || "").trim().toLowerCase();
  if (!expected) return 0.5;
  if (!activityLocation) return 0.1;
  return activityLocation.toLowerCase().includes(expected) ? 1 : 0.2;
}

function scoreTags(activityTags, userInterests) {
  if (!Array.isArray(activityTags) || activityTags.length === 0) return 0.2;
  if (!Array.isArray(userInterests) || userInterests.length === 0) return 0.3;

  const interestSet = new Set(userInterests.map((item) => String(item).toLowerCase()));
  const hitCount = activityTags.reduce((acc, tag) => acc + (interestSet.has(String(tag).toLowerCase()) ? 1 : 0), 0);
  return hitCount / activityTags.length;
}

function scoreTrust(hostTrustScore) {
  return Math.min(1, Math.max(0, hostTrustScore / 180));
}

function scorePopularity(currentPeople, maxPeople) {
  if (!maxPeople) return 0;
  return Math.max(0, Math.min(1, currentPeople / maxPeople));
}

function calcRecommendationScore(activity, currentUser, queryLocation) {
  const currentProfile = currentUser ? repo.profiles.findByUserId(currentUser.id) : null;
  const host = repo.users.findById(activity.hostUserId);
  const timeScore = scoreTime(activity.startAt);
  const locationScore = scoreLocation(activity.locationName, currentProfile?.department ?? "", queryLocation);
  const tagScore = scoreTags(activity.tags, currentProfile?.interests ?? []);
  const trustScore = scoreTrust(host?.trustScore ?? 100);
  const popularity = scorePopularity(activity.currentPeople, activity.maxPeople);

  return (
    timeScore * 0.35 +
    locationScore * 0.25 +
    tagScore * 0.25 +
    trustScore * 0.1 +
    popularity * 0.05
  );
}

function getActivityOrThrow(activityId) {
  const activity = repo.activities.findById(activityId);
  if (!activity) {
    throw new DomainError(404, "Activity not found", ErrorCodes.ACTIVITY_NOT_FOUND);
  }
  return activity;
}

function ensureCanManageActivity(activity, user) {
  if (activity.hostUserId !== user.id && user.role !== "ADMIN") {
    throw new DomainError(403, "No permission to modify this activity", ErrorCodes.ACTIVITY_FORBIDDEN);
  }
}

export function toPublicActivity(activity) {
  const host = repo.users.findById(activity.hostUserId);
  const profile = host ? repo.profiles.findByUserId(host.id) : null;
  const avatar = host ? repo.avatars.findByUserId(host.id) : null;
  return {
    ...activity,
    host: host
      ? {
          userId: host.id,
          nickname: profile?.nickname ?? "Unknown",
          trustScore: host.trustScore,
          trustLevel: mapUserTrustLevel(host.trustScore),
          avatar
        }
      : null
  };
}

export function listActivitiesForUser({
  user,
  category,
  tags,
  startAfter,
  location,
  sort,
  page,
  limit
}) {
  const tagSet = new Set(tags.map((item) => item.toLowerCase()));

  const filtered = repo.activities.all().filter((activity) => {
    if (!["OPEN", "FULL", "ONGOING"].includes(activity.status)) return false;
    if (category && activity.category !== category) return false;
    if (startAfter && new Date(activity.startAt).getTime() < startAfter) return false;
    if (location && !textContains(activity.locationName, location)) return false;
    if (tagSet.size > 0) {
      const activityTagSet = new Set((activity.tags ?? []).map((tag) => String(tag).toLowerCase()));
      let hit = false;
      for (const tag of tagSet) {
        if (activityTagSet.has(tag)) {
          hit = true;
          break;
        }
      }
      if (!hit) return false;
    }
    return true;
  });

  const scored = filtered.map((activity) => ({
    activity,
    score: calcRecommendationScore(activity, user, location)
  }));

  if (sort === "recommended") {
    scored.sort((a, b) => b.score - a.score);
  } else if (sort === "latest") {
    scored.sort((a, b) => new Date(b.activity.createdAt).getTime() - new Date(a.activity.createdAt).getTime());
  } else if (sort === "soonest") {
    scored.sort((a, b) => new Date(a.activity.startAt).getTime() - new Date(b.activity.startAt).getTime());
  }

  const startIndex = (page - 1) * limit;
  const pageItems = scored.slice(startIndex, startIndex + limit);
  const items = pageItems.map((entry) => ({
    ...toPublicActivity(entry.activity),
    recommendationScore: Number(entry.score.toFixed(4))
  }));

  return {
    items,
    pagination: {
      page,
      limit,
      hasMore: startIndex + limit < scored.length
    }
  };
}

export function createActivityWithHost({ hostUserId, payload }) {
  const now = nowIso();
  const activity = {
    id: makeId("activity"),
    hostUserId,
    title: payload.title,
    description: payload.description,
    category: payload.category,
    tags: payload.tags,
    locationName: payload.locationName,
    locationLat: payload.locationLat,
    locationLng: payload.locationLng,
    startAt: payload.startAt,
    endAt: payload.endAt,
    minPeople: payload.minPeople,
    maxPeople: payload.maxPeople,
    currentPeople: 1,
    status: "OPEN",
    requireApproval: payload.requireApproval,
    visibility: payload.visibility,
    createdAt: now,
    updatedAt: now
  };

  repo.activities.add(activity);
  repo.participants.add({
    id: makeId("participant"),
    activityId: activity.id,
    userId: hostUserId,
    role: "HOST",
    status: "JOINED",
    joinedAt: now,
    completedAt: null
  });
  return activity;
}

export function getActivityDetail(activityId) {
  const activity = repo.activities.findById(activityId);
  if (!activity) return null;

  return {
    ...toPublicActivity(activity),
    participants: repo.participants.listByActivityId(activity.id)
  };
}

export function getActivityDetailOrThrow(activityId) {
  const activity = getActivityOrThrow(activityId);
  return {
    ...toPublicActivity(activity),
    participants: repo.participants.listByActivityId(activity.id)
  };
}

export function applyActivityPatch(activity, patch) {
  Object.assign(activity, patch, { updatedAt: nowIso() });
  const statusResult = syncOpenOrFullStatus(activity);
  if (!statusResult.ok) {
    throw new DomainError(409, statusResult.error, ErrorCodes.ACTIVITY_STATE_INVALID);
  }
  repo.activities.save(activity);
  return activity;
}

export function cancelActivityRecord(activity) {
  const result = markActivityCancelled(activity);
  if (!result.ok) {
    throw new DomainError(409, result.error, ErrorCodes.ACTIVITY_STATE_INVALID);
  }
  repo.activities.save(activity);
  return activity;
}

export function updateActivityForUser({ activityId, user, patch }) {
  const activity = getActivityOrThrow(activityId);
  ensureCanManageActivity(activity, user);

  if (patch.maxPeople !== undefined && patch.maxPeople < activity.currentPeople) {
    throw new DomainError(
      400,
      "maxPeople must be >= currentPeople",
      ErrorCodes.ACTIVITY_CAPACITY_INVALID
    );
  }
  if (patch.maxPeople !== undefined && patch.maxPeople < activity.minPeople) {
    throw new DomainError(400, "maxPeople must be >= minPeople", ErrorCodes.ACTIVITY_CAPACITY_INVALID);
  }
  const finalStartAt = patch.startAt ?? activity.startAt;
  const finalEndAt = patch.endAt ?? activity.endAt;
  if (new Date(finalEndAt).getTime() <= new Date(finalStartAt).getTime()) {
    throw new DomainError(400, "endAt must be later than startAt", ErrorCodes.ACTIVITY_TIME_RANGE_INVALID);
  }

  return applyActivityPatch(activity, patch);
}

export function cancelActivityForUser({ activityId, user }) {
  const activity = getActivityOrThrow(activityId);
  ensureCanManageActivity(activity, user);
  return cancelActivityRecord(activity);
}
