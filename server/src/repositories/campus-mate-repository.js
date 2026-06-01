import { db } from "../db.js";
import { getActiveSqlite } from "../persistence/sqlite-store.js";

function writeUserToSql(user) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO users (
        id, email, auth_provider, email_verified_at, status, role, trust_score,
        blocked_user_ids_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        email = excluded.email,
        auth_provider = excluded.auth_provider,
        email_verified_at = excluded.email_verified_at,
        status = excluded.status,
        role = excluded.role,
        trust_score = excluded.trust_score,
        blocked_user_ids_json = excluded.blocked_user_ids_json,
        updated_at = excluded.updated_at
    `)
    .run(
      user.id,
      user.email,
      user.authProvider ?? "email",
      user.emailVerifiedAt ?? null,
      user.status,
      user.role,
      user.trustScore,
      JSON.stringify(user.blockedUserIds ?? []),
      user.createdAt,
      user.updatedAt
    );
}

function writeProfileToSql(profile) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO user_profiles (
        user_id, nickname, department, grade, bio, language, interests_json,
        visibility_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        nickname = excluded.nickname,
        department = excluded.department,
        grade = excluded.grade,
        bio = excluded.bio,
        language = excluded.language,
        interests_json = excluded.interests_json,
        visibility_json = excluded.visibility_json,
        updated_at = excluded.updated_at
    `)
    .run(
      profile.userId,
      profile.nickname ?? "",
      profile.department ?? "",
      profile.grade ?? "",
      profile.bio ?? "",
      profile.language ?? "zh-TW",
      JSON.stringify(profile.interests ?? []),
      JSON.stringify(profile.visibility ?? {}),
      profile.createdAt,
      profile.updatedAt
    );
}

function writeAvatarToSql(avatar) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO user_avatars (
        user_id, face_id, hair_id, eyes_id, outfit_id, accessory_id, background_id, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        face_id = excluded.face_id,
        hair_id = excluded.hair_id,
        eyes_id = excluded.eyes_id,
        outfit_id = excluded.outfit_id,
        accessory_id = excluded.accessory_id,
        background_id = excluded.background_id,
        updated_at = excluded.updated_at
    `)
    .run(
      avatar.userId,
      avatar.faceId,
      avatar.hairId,
      avatar.eyesId,
      avatar.outfitId,
      avatar.accessoryId,
      avatar.backgroundId,
      avatar.updatedAt
    );
}

function writeActivityToSql(activity) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO activities (
        id, host_user_id, title, description, category, tags_json, location_name,
        location_lat, location_lng, start_at, end_at, min_people, max_people,
        current_people, status, require_approval, visibility, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        description = excluded.description,
        category = excluded.category,
        tags_json = excluded.tags_json,
        location_name = excluded.location_name,
        location_lat = excluded.location_lat,
        location_lng = excluded.location_lng,
        start_at = excluded.start_at,
        end_at = excluded.end_at,
        min_people = excluded.min_people,
        max_people = excluded.max_people,
        current_people = excluded.current_people,
        status = excluded.status,
        require_approval = excluded.require_approval,
        visibility = excluded.visibility,
        updated_at = excluded.updated_at
    `)
    .run(
      activity.id,
      activity.hostUserId,
      activity.title,
      activity.description ?? "",
      activity.category,
      JSON.stringify(activity.tags ?? []),
      activity.locationName,
      activity.locationLat ?? null,
      activity.locationLng ?? null,
      activity.startAt,
      activity.endAt,
      activity.minPeople,
      activity.maxPeople,
      activity.currentPeople,
      activity.status,
      activity.requireApproval ? 1 : 0,
      activity.visibility ?? "PUBLIC",
      activity.createdAt,
      activity.updatedAt
    );
}

function writeApplicationToSql(application) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO activity_applications (
        id, activity_id, applicant_user_id, message, status, reviewed_by, reviewed_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        message = excluded.message,
        status = excluded.status,
        reviewed_by = excluded.reviewed_by,
        reviewed_at = excluded.reviewed_at
    `)
    .run(
      application.id,
      application.activityId,
      application.applicantUserId,
      application.message ?? "",
      application.status,
      application.reviewedBy ?? null,
      application.reviewedAt ?? null,
      application.createdAt
    );
}

function writeParticipantToSql(participant) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO activity_participants (
        id, activity_id, user_id, role, status, joined_at, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        role = excluded.role,
        status = excluded.status,
        completed_at = excluded.completed_at
    `)
    .run(
      participant.id,
      participant.activityId,
      participant.userId,
      participant.role,
      participant.status,
      participant.joinedAt,
      participant.completedAt ?? null
    );
}

function writeChatRoomToSql(room) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO chat_rooms (
        id, activity_id, status, archived_at, created_at
      ) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        status = excluded.status,
        archived_at = excluded.archived_at
    `)
    .run(room.id, room.activityId, room.status, room.archivedAt ?? null, room.createdAt);
}

function writeChatMessageToSql(message) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO chat_messages (
        id, room_id, sender_user_id, type, content, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        sender_user_id = excluded.sender_user_id,
        type = excluded.type,
        content = excluded.content,
        status = excluded.status
    `)
    .run(
      message.id,
      message.roomId,
      message.senderUserId ?? null,
      message.type,
      message.content ?? "",
      message.status,
      message.createdAt
    );
}

function writeTrustEventToSql(event) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO trust_events (
        id, user_id, activity_id, delta, reason, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        user_id = excluded.user_id,
        activity_id = excluded.activity_id,
        delta = excluded.delta,
        reason = excluded.reason,
        created_by = excluded.created_by
    `)
    .run(
      event.id,
      event.userId,
      event.activityId ?? null,
      event.delta,
      event.reason,
      event.createdBy ?? null,
      event.createdAt
    );
}

function writeReportToSql(report) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO reports (
        id, reporter_user_id, reported_user_id, activity_id, message_id, type, description,
        evidence_urls_json, status, admin_note, resolved_by, resolved_at, high_risk, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        reported_user_id = excluded.reported_user_id,
        activity_id = excluded.activity_id,
        message_id = excluded.message_id,
        type = excluded.type,
        description = excluded.description,
        evidence_urls_json = excluded.evidence_urls_json,
        status = excluded.status,
        admin_note = excluded.admin_note,
        resolved_by = excluded.resolved_by,
        resolved_at = excluded.resolved_at,
        high_risk = excluded.high_risk
    `)
    .run(
      report.id,
      report.reporterUserId,
      report.reportedUserId ?? null,
      report.activityId ?? null,
      report.messageId ?? null,
      report.type,
      report.description ?? "",
      JSON.stringify(report.evidenceUrls ?? []),
      report.status,
      report.adminNote ?? null,
      report.resolvedBy ?? null,
      report.resolvedAt ?? null,
      report.highRisk ? 1 : 0,
      report.createdAt
    );
}

function writeAuthTokenToSql(token, userId) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO auth_tokens (
        token, user_id, created_at
      ) VALUES (?, ?, ?)
      ON CONFLICT(token) DO UPDATE SET
        user_id = excluded.user_id
    `)
    .run(token, userId, new Date().toISOString());
}

function readAuthTokenUserIdFromSql(token) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return null;
  const row = sqlite.prepare("SELECT user_id FROM auth_tokens WHERE token = ?").get(token);
  return row?.user_id ?? null;
}

function writeAuthOtpToSql(email, record) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return;
  sqlite
    .prepare(`
      INSERT INTO auth_otps (
        email, otp, expires_at, updated_at
      ) VALUES (?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET
        otp = excluded.otp,
        expires_at = excluded.expires_at,
        updated_at = excluded.updated_at
    `)
    .run(email, record.otp, record.expiresAt, new Date().toISOString());
}

function readAuthOtpFromSql(email) {
  const sqlite = getActiveSqlite();
  if (!sqlite) return null;
  const row = sqlite.prepare("SELECT otp, expires_at FROM auth_otps WHERE email = ?").get(email);
  if (!row) return null;
  return {
    otp: row.otp,
    expiresAt: Number(row.expires_at)
  };
}

export const repo = {
  auth: {
    setOtp(email, record) {
      db.otpByEmail.set(email, record);
      writeAuthOtpToSql(email, record);
    },
    getOtp(email) {
      const inMemory = db.otpByEmail.get(email) ?? null;
      if (inMemory) return inMemory;
      const fromSql = readAuthOtpFromSql(email);
      if (fromSql) {
        db.otpByEmail.set(email, fromSql);
      }
      return fromSql;
    },
    setToken(token, userId) {
      db.tokens.set(token, userId);
      writeAuthTokenToSql(token, userId);
    },
    getTokenUserId(token) {
      const inMemory = db.tokens.get(token) ?? null;
      if (inMemory) return inMemory;
      const fromSql = readAuthTokenUserIdFromSql(token);
      if (fromSql) {
        db.tokens.set(token, fromSql);
      }
      return fromSql;
    }
  },
  users: {
    all() {
      return db.users;
    },
    findById(userId) {
      return db.users.find((item) => item.id === userId) ?? null;
    },
    findByEmail(email) {
      return db.users.find((item) => item.email === email) ?? null;
    },
    add(user) {
      db.users.push(user);
      writeUserToSql(user);
      return user;
    },
    update(userId, patch) {
      const user = db.users.find((item) => item.id === userId);
      if (!user) return null;
      Object.assign(user, patch);
      writeUserToSql(user);
      return user;
    },
    save(user) {
      if (!user) return null;
      writeUserToSql(user);
      return user;
    }
  },
  profiles: {
    all() {
      return db.profiles;
    },
    findByUserId(userId) {
      return db.profiles.find((item) => item.userId === userId) ?? null;
    },
    add(profile) {
      db.profiles.push(profile);
      writeProfileToSql(profile);
      return profile;
    },
    upsert(userId, patch, nowIso) {
      let profile = db.profiles.find((item) => item.userId === userId) ?? null;
      if (!profile) {
        profile = {
          userId,
          nickname: "新同學",
          department: "",
          grade: "",
          bio: "",
          language: "zh-TW",
          interests: [],
          visibility: { profile: "public" },
          createdAt: nowIso,
          updatedAt: nowIso
        };
        db.profiles.push(profile);
      }
      const cleaned = Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
      Object.assign(profile, cleaned, { updatedAt: nowIso });
      writeProfileToSql(profile);
      return profile;
    }
  },
  avatars: {
    all() {
      return db.avatars;
    },
    findByUserId(userId) {
      return db.avatars.find((item) => item.userId === userId) ?? null;
    },
    add(avatar) {
      db.avatars.push(avatar);
      writeAvatarToSql(avatar);
      return avatar;
    },
    upsert(userId, patch, defaults, nowIso) {
      let avatar = db.avatars.find((item) => item.userId === userId) ?? null;
      if (!avatar) {
        avatar = {
          userId,
          faceId: defaults.faceId,
          hairId: defaults.hairId,
          eyesId: defaults.eyesId,
          outfitId: defaults.outfitId,
          accessoryId: defaults.accessoryId,
          backgroundId: defaults.backgroundId,
          updatedAt: nowIso
        };
        db.avatars.push(avatar);
      }
      const cleaned = Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
      Object.assign(avatar, cleaned, { updatedAt: nowIso });
      writeAvatarToSql(avatar);
      return avatar;
    }
  },
  activities: {
    all() {
      return db.activities;
    },
    findById(activityId) {
      return db.activities.find((item) => item.id === activityId) ?? null;
    },
    add(activity) {
      db.activities.push(activity);
      writeActivityToSql(activity);
      return activity;
    },
    save(activity) {
      if (!activity) return null;
      writeActivityToSql(activity);
      return activity;
    }
  },
  applications: {
    all() {
      return db.applications;
    },
    findById(applicationId) {
      return db.applications.find((item) => item.id === applicationId) ?? null;
    },
    listByActivityId(activityId) {
      return db.applications.filter((item) => item.activityId === activityId);
    },
    add(application) {
      db.applications.push(application);
      writeApplicationToSql(application);
      return application;
    },
    save(application) {
      if (!application) return null;
      writeApplicationToSql(application);
      return application;
    }
  },
  participants: {
    all() {
      return db.participants;
    },
    findByActivityAndUser(activityId, userId) {
      return db.participants.find((item) => item.activityId === activityId && item.userId === userId) ?? null;
    },
    listByActivityId(activityId) {
      return db.participants.filter((item) => item.activityId === activityId);
    },
    add(participant) {
      db.participants.push(participant);
      writeParticipantToSql(participant);
      return participant;
    },
    save(participant) {
      if (!participant) return null;
      writeParticipantToSql(participant);
      return participant;
    }
  },
  chatRooms: {
    all() {
      return db.chatRooms;
    },
    findById(roomId) {
      return db.chatRooms.find((item) => item.id === roomId) ?? null;
    },
    findActiveByActivityId(activityId) {
      return db.chatRooms.find((item) => item.activityId === activityId && item.status === "ACTIVE") ?? null;
    },
    add(room) {
      db.chatRooms.push(room);
      writeChatRoomToSql(room);
      return room;
    },
    save(room) {
      if (!room) return null;
      writeChatRoomToSql(room);
      return room;
    }
  },
  chatMessages: {
    all() {
      return db.chatMessages;
    },
    listByRoomId(roomId) {
      return db.chatMessages.filter((item) => item.roomId === roomId);
    },
    add(message) {
      db.chatMessages.push(message);
      writeChatMessageToSql(message);
      return message;
    },
    save(message) {
      if (!message) return null;
      writeChatMessageToSql(message);
      return message;
    }
  },
  trustEvents: {
    all() {
      return db.trustEvents;
    },
    add(event) {
      db.trustEvents.push(event);
      writeTrustEventToSql(event);
      return event;
    },
    save(event) {
      if (!event) return null;
      writeTrustEventToSql(event);
      return event;
    }
  },
  reports: {
    all() {
      return db.reports;
    },
    findById(reportId) {
      return db.reports.find((item) => item.id === reportId) ?? null;
    },
    add(report) {
      db.reports.push(report);
      writeReportToSql(report);
      return report;
    },
    save(report) {
      if (!report) return null;
      writeReportToSql(report);
      return report;
    }
  }
};
