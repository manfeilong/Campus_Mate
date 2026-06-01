import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

import { config } from "../config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
let activeSqlite = null;

const STORAGE_KEYS = [
  "users",
  "profiles",
  "avatars",
  "activities",
  "applications",
  "participants",
  "chatRooms",
  "chatMessages",
  "trustEvents",
  "reports",
  "partners",
  "partnerOffers",
  "offerRedemptions",
  "tokens",
  "otpByEmail"
];
const RELATIONAL_TABLES = [
  "users",
  "user_profiles",
  "user_avatars",
  "activities",
  "activity_applications",
  "activity_participants",
  "chat_rooms",
  "chat_messages",
  "trust_events",
  "reports",
  "auth_tokens",
  "auth_otps"
];

function deepCloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function ensureDirForFile(filePath) {
  const dirPath = path.dirname(filePath);
  mkdirSync(dirPath, { recursive: true });
}

function normalizeDbPath(dbFilePath) {
  if (path.isAbsolute(dbFilePath)) return dbFilePath;
  return path.resolve(process.cwd(), dbFilePath);
}

function readMigrationFiles() {
  const migrationsDir = path.resolve(__dirname, "migrations");
  return readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => {
      const version = Number.parseInt(name.split("_")[0], 10);
      return {
        version,
        name,
        sql: readFileSync(path.resolve(migrationsDir, name), "utf8")
      };
    });
}

function serializeKey(dbState, key) {
  if (key === "tokens") {
    return JSON.stringify(Array.from(dbState.tokens.entries()));
  }
  if (key === "otpByEmail") {
    return JSON.stringify(Array.from(dbState.otpByEmail.entries()));
  }
  return JSON.stringify(dbState[key] ?? []);
}

function deserializeKey(key, jsonText) {
  const parsed = JSON.parse(jsonText);
  if (key === "tokens") {
    return new Map(Array.isArray(parsed) ? parsed : []);
  }
  if (key === "otpByEmail") {
    return new Map(Array.isArray(parsed) ? parsed : []);
  }
  return Array.isArray(parsed) ? parsed : [];
}

function applyLoadedState(dbState, loadedByKey) {
  for (const key of STORAGE_KEYS) {
    if (!(key in loadedByKey)) continue;
    if (key === "tokens" || key === "otpByEmail") {
      dbState[key] = loadedByKey[key];
      continue;
    }
    dbState[key] = deepCloneJson(loadedByKey[key]);
  }
}

function hasRelationalRows(sqlite) {
  const row = sqlite.prepare("SELECT COUNT(1) AS count FROM users").get();
  return Number(row?.count ?? 0) > 0;
}

function loadRelationalState(sqlite) {
  const hasData = hasRelationalRows(sqlite);
  if (!hasData) {
    return {
      hasData: false,
      data: {}
    };
  }

  const users = sqlite.prepare("SELECT * FROM users").all().map((row) => ({
    id: row.id,
    email: row.email,
    authProvider: row.auth_provider,
    emailVerifiedAt: row.email_verified_at,
    status: row.status,
    role: row.role,
    trustScore: row.trust_score,
    blockedUserIds: JSON.parse(row.blocked_user_ids_json || "[]"),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));

  const profiles = sqlite.prepare("SELECT * FROM user_profiles").all().map((row) => ({
    userId: row.user_id,
    nickname: row.nickname,
    department: row.department,
    grade: row.grade,
    bio: row.bio,
    language: row.language,
    interests: JSON.parse(row.interests_json || "[]"),
    visibility: JSON.parse(row.visibility_json || "{}"),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));

  const avatars = sqlite.prepare("SELECT * FROM user_avatars").all().map((row) => ({
    userId: row.user_id,
    faceId: row.face_id,
    hairId: row.hair_id,
    eyesId: row.eyes_id,
    outfitId: row.outfit_id,
    accessoryId: row.accessory_id,
    backgroundId: row.background_id,
    updatedAt: row.updated_at
  }));

  const activities = sqlite.prepare("SELECT * FROM activities").all().map((row) => ({
    id: row.id,
    hostUserId: row.host_user_id,
    title: row.title,
    description: row.description,
    category: row.category,
    tags: JSON.parse(row.tags_json || "[]"),
    locationName: row.location_name,
    locationLat: row.location_lat,
    locationLng: row.location_lng,
    startAt: row.start_at,
    endAt: row.end_at,
    minPeople: row.min_people,
    maxPeople: row.max_people,
    currentPeople: row.current_people,
    status: row.status,
    requireApproval: row.require_approval === 1,
    visibility: row.visibility,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));

  const applications = sqlite.prepare("SELECT * FROM activity_applications").all().map((row) => ({
    id: row.id,
    activityId: row.activity_id,
    applicantUserId: row.applicant_user_id,
    message: row.message,
    status: row.status,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at
  }));

  const participants = sqlite.prepare("SELECT * FROM activity_participants").all().map((row) => ({
    id: row.id,
    activityId: row.activity_id,
    userId: row.user_id,
    role: row.role,
    status: row.status,
    joinedAt: row.joined_at,
    completedAt: row.completed_at
  }));

  const chatRooms = sqlite.prepare("SELECT * FROM chat_rooms").all().map((row) => ({
    id: row.id,
    activityId: row.activity_id,
    status: row.status,
    archivedAt: row.archived_at,
    createdAt: row.created_at
  }));

  const chatMessages = sqlite.prepare("SELECT * FROM chat_messages").all().map((row) => ({
    id: row.id,
    roomId: row.room_id,
    senderUserId: row.sender_user_id,
    type: row.type,
    content: row.content,
    status: row.status,
    createdAt: row.created_at
  }));

  const trustEvents = sqlite.prepare("SELECT * FROM trust_events").all().map((row) => ({
    id: row.id,
    userId: row.user_id,
    activityId: row.activity_id,
    delta: row.delta,
    reason: row.reason,
    createdBy: row.created_by,
    createdAt: row.created_at
  }));

  const reports = sqlite.prepare("SELECT * FROM reports").all().map((row) => ({
    id: row.id,
    reporterUserId: row.reporter_user_id,
    reportedUserId: row.reported_user_id,
    activityId: row.activity_id,
    messageId: row.message_id,
    type: row.type,
    description: row.description,
    evidenceUrls: JSON.parse(row.evidence_urls_json || "[]"),
    status: row.status,
    adminNote: row.admin_note,
    resolvedBy: row.resolved_by,
    resolvedAt: row.resolved_at,
    highRisk: row.high_risk === 1,
    createdAt: row.created_at
  }));
  const tokens = new Map(
    sqlite
      .prepare("SELECT token, user_id FROM auth_tokens")
      .all()
      .map((row) => [row.token, row.user_id])
  );
  const otpByEmail = new Map(
    sqlite
      .prepare("SELECT email, otp, expires_at FROM auth_otps")
      .all()
      .map((row) => [
        row.email,
        {
          otp: row.otp,
          expiresAt: Number(row.expires_at)
        }
      ])
  );

  return {
    hasData: true,
    data: {
      users,
      profiles,
      avatars,
      activities,
      applications,
      participants,
      chatRooms,
      chatMessages,
      trustEvents,
      reports,
      tokens,
      otpByEmail
    }
  };
}

function createRelationalSync(sqlite) {
  const clearStatements = RELATIONAL_TABLES.map((tableName) =>
    sqlite.prepare(`DELETE FROM ${tableName}`)
  );

  const insertUserStmt = sqlite.prepare(`
    INSERT INTO users (
      id, email, auth_provider, email_verified_at, status, role, trust_score,
      blocked_user_ids_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertProfileStmt = sqlite.prepare(`
    INSERT INTO user_profiles (
      user_id, nickname, department, grade, bio, language, interests_json,
      visibility_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAvatarStmt = sqlite.prepare(`
    INSERT INTO user_avatars (
      user_id, face_id, hair_id, eyes_id, outfit_id, accessory_id, background_id, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertActivityStmt = sqlite.prepare(`
    INSERT INTO activities (
      id, host_user_id, title, description, category, tags_json, location_name,
      location_lat, location_lng, start_at, end_at, min_people, max_people,
      current_people, status, require_approval, visibility, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertApplicationStmt = sqlite.prepare(`
    INSERT INTO activity_applications (
      id, activity_id, applicant_user_id, message, status, reviewed_by, reviewed_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertParticipantStmt = sqlite.prepare(`
    INSERT INTO activity_participants (
      id, activity_id, user_id, role, status, joined_at, completed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertChatRoomStmt = sqlite.prepare(`
    INSERT INTO chat_rooms (
      id, activity_id, status, archived_at, created_at
    ) VALUES (?, ?, ?, ?, ?)
  `);
  const insertChatMessageStmt = sqlite.prepare(`
    INSERT INTO chat_messages (
      id, room_id, sender_user_id, type, content, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertTrustStmt = sqlite.prepare(`
    INSERT INTO trust_events (
      id, user_id, activity_id, delta, reason, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertReportStmt = sqlite.prepare(`
    INSERT INTO reports (
      id, reporter_user_id, reported_user_id, activity_id, message_id, type, description,
      evidence_urls_json, status, admin_note, resolved_by, resolved_at, high_risk, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAuthTokenStmt = sqlite.prepare(`
    INSERT INTO auth_tokens (
      token, user_id, created_at
    ) VALUES (?, ?, ?)
  `);
  const insertAuthOtpStmt = sqlite.prepare(`
    INSERT INTO auth_otps (
      email, otp, expires_at, updated_at
    ) VALUES (?, ?, ?, ?)
  `);

  function write(dbState) {
    const now = new Date().toISOString();
    for (const clearStmt of clearStatements) {
      clearStmt.run();
    }

    for (const user of dbState.users) {
      insertUserStmt.run(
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

    for (const profile of dbState.profiles) {
      insertProfileStmt.run(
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

    for (const avatar of dbState.avatars) {
      insertAvatarStmt.run(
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

    for (const activity of dbState.activities) {
      insertActivityStmt.run(
        activity.id,
        activity.hostUserId,
        activity.title,
        activity.description,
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

    for (const application of dbState.applications) {
      insertApplicationStmt.run(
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

    for (const participant of dbState.participants) {
      insertParticipantStmt.run(
        participant.id,
        participant.activityId,
        participant.userId,
        participant.role,
        participant.status,
        participant.joinedAt,
        participant.completedAt ?? null
      );
    }

    for (const room of dbState.chatRooms) {
      insertChatRoomStmt.run(
        room.id,
        room.activityId,
        room.status,
        room.archivedAt ?? null,
        room.createdAt
      );
    }

    for (const message of dbState.chatMessages) {
      insertChatMessageStmt.run(
        message.id,
        message.roomId,
        message.senderUserId ?? null,
        message.type,
        message.content ?? "",
        message.status,
        message.createdAt
      );
    }

    for (const event of dbState.trustEvents) {
      insertTrustStmt.run(
        event.id,
        event.userId,
        event.activityId ?? null,
        event.delta,
        event.reason,
        event.createdBy ?? null,
        event.createdAt
      );
    }

    for (const report of dbState.reports) {
      insertReportStmt.run(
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

    for (const [token, userId] of dbState.tokens.entries()) {
      insertAuthTokenStmt.run(token, userId, now);
    }

    for (const [email, record] of dbState.otpByEmail.entries()) {
      insertAuthOtpStmt.run(email, record.otp, record.expiresAt, now);
    }
  }

  return {
    write
  };
}

function runMigrations(sqlite) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL
    );
  `);

  const hasMigrationStmt = sqlite.prepare("SELECT 1 AS ok FROM schema_migrations WHERE version = ?");
  const insertMigrationStmt = sqlite.prepare(
    "INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)"
  );

  const migrationFiles = readMigrationFiles();
  for (const migration of migrationFiles) {
    const exists = hasMigrationStmt.get(migration.version);
    if (exists) continue;

    sqlite.exec("BEGIN");
    try {
      sqlite.exec(migration.sql);
      insertMigrationStmt.run(migration.version, migration.name, new Date().toISOString());
      sqlite.exec("COMMIT");
    } catch (error) {
      sqlite.exec("ROLLBACK");
      throw error;
    }
  }
}

function createSqliteConnection(dbFilePath) {
  const resolved = normalizeDbPath(dbFilePath);
  ensureDirForFile(resolved);

  const sqlite = new DatabaseSync(resolved);
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA synchronous = NORMAL;");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  return {
    sqlite,
    resolvedPath: resolved
  };
}

export function getActiveSqlite() {
  return activeSqlite;
}

export function initSqliteStore(dbState) {
  const { sqlite, resolvedPath } = createSqliteConnection(config.dbFilePath);
  activeSqlite = sqlite;
  runMigrations(sqlite);
  const relationalSync = createRelationalSync(sqlite);

  const selectAllStmt = sqlite.prepare("SELECT key, value_json FROM kv_store");
  const upsertStmt = sqlite.prepare(`
    INSERT INTO kv_store (key, value_json, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      value_json = excluded.value_json,
      updated_at = excluded.updated_at
  `);

  const rows = selectAllStmt.all();
  const loadedByKey = {};
  for (const row of rows) {
    loadedByKey[row.key] = deserializeKey(row.key, row.value_json);
  }

  const hasKvState = rows.length > 0;
  const relationalState = loadRelationalState(sqlite);
  const hasRelationalState = relationalState.hasData;

  if (hasRelationalState) {
    applyLoadedState(dbState, relationalState.data);
    if (hasKvState) {
      const relationalKeys = new Set(Object.keys(relationalState.data));
      const kvOnly = Object.fromEntries(
        Object.entries(loadedByKey).filter(([key]) => !relationalKeys.has(key))
      );
      applyLoadedState(dbState, kvOnly);
    }
  } else if (hasKvState) {
    applyLoadedState(dbState, loadedByKey);
  }

  const lastSavedJson = new Map();
  function flush(force = false) {
    const now = new Date().toISOString();
    let hasStateChange = false;
    sqlite.exec("BEGIN");
    try {
      for (const key of STORAGE_KEYS) {
        const serialized = serializeKey(dbState, key);
        const prev = lastSavedJson.get(key);
        if (!force && prev === serialized) continue;
        upsertStmt.run(key, serialized, now);
        lastSavedJson.set(key, serialized);
        hasStateChange = true;
      }
      if (force || hasStateChange) {
        relationalSync.write(dbState);
      }
      sqlite.exec("COMMIT");
    } catch (error) {
      sqlite.exec("ROLLBACK");
      throw error;
    }
  }

  if (!hasKvState && !hasRelationalState) {
    flush(true);
  } else {
    for (const key of STORAGE_KEYS) {
      const serialized = serializeKey(dbState, key);
      lastSavedJson.set(key, serialized);
    }
    if (!hasRelationalState) {
      flush(true);
    }
  }

  function close() {
    sqlite.close();
    if (activeSqlite === sqlite) {
      activeSqlite = null;
    }
  }

  return {
    dbFilePath: resolvedPath,
    flush,
    close
  };
}
