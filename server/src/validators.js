const NCU_EMAIL_REGEX = /^[a-z0-9._%+-]+@g\.ncu\.edu\.tw$/i;
const OTP_REGEX = /^\d{6}$/;

const ACTIVITY_STATUSES = new Set(["OPEN", "FULL", "ONGOING", "COMPLETED", "CANCELLED"]);
const REPORT_TYPES = new Set(["NO_SHOW", "HARASSMENT", "SPAM", "THREAT", "ILLEGAL"]);
const ADMIN_USER_STATUSES = new Set(["ACTIVE", "SUSPENDED", "DELETED"]);
const ADMIN_REPORT_STATUSES = new Set(["ACCEPTED", "REJECTED"]);

function fail(message) {
  return { ok: false, error: message };
}

function ok(data) {
  return { ok: true, data };
}

function isString(value) {
  return typeof value === "string";
}

function normalizeString(value) {
  return String(value ?? "").trim();
}

function validateStringRange(value, min, max) {
  if (!isString(value)) return false;
  const trimmed = value.trim();
  return trimmed.length >= min && trimmed.length <= max;
}

function validateOptionalStringRange(value, min, max) {
  if (value === undefined) return { ok: true, value: undefined };
  if (!isString(value)) return { ok: false };
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) return { ok: false };
  return { ok: true, value: trimmed };
}

function parseIsoDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function parseIntSafe(value) {
  const parsed = Number.parseInt(String(value), 10);
  if (Number.isNaN(parsed)) return null;
  return parsed;
}

function toUpper(value) {
  return normalizeString(value).toUpperCase();
}

export function parseTagsInput(value) {
  if (!value) return [];
  const list = Array.isArray(value) ? value : String(value).split(",");
  return list
    .map((item) => normalizeString(item))
    .filter(Boolean)
    .slice(0, 10);
}

export function validateNcuEmail(email) {
  return isString(email) && NCU_EMAIL_REGEX.test(email.trim());
}

export function validateOtpCode(code) {
  return isString(code) && OTP_REGEX.test(code.trim());
}

export function validateActivityCreate(body) {
  if (!validateStringRange(body?.title, 3, 120)) return fail("title must be 3-120 chars");
  if (!validateStringRange(String(body?.description ?? ""), 0, 2000)) {
    return fail("description must be <= 2000 chars");
  }
  if (!validateStringRange(body?.category, 2, 40)) return fail("category must be 2-40 chars");
  if (!validateStringRange(body?.locationName, 2, 120)) {
    return fail("locationName must be 2-120 chars");
  }

  const startAt = parseIsoDate(body?.startAt);
  const endAt = parseIsoDate(body?.endAt);
  if (!startAt || !endAt) return fail("startAt/endAt must be valid ISO dates");
  if (new Date(endAt).getTime() <= new Date(startAt).getTime()) {
    return fail("endAt must be later than startAt");
  }

  const minPeople = parseIntSafe(body?.minPeople ?? "2");
  const maxPeople = parseIntSafe(body?.maxPeople ?? String(minPeople ?? 2));
  if (minPeople === null || maxPeople === null) return fail("minPeople/maxPeople must be integers");
  if (minPeople < 2 || minPeople > 100) return fail("minPeople must be 2-100");
  if (maxPeople < minPeople || maxPeople > 200) return fail("maxPeople must be minPeople-200");

  const tags = parseTagsInput(body?.tags);
  const requireApproval = body?.requireApproval !== false;
  const visibility = body?.visibility ?? "PUBLIC";
  if (!["PUBLIC", "LINK_ONLY"].includes(visibility)) return fail("visibility must be PUBLIC/LINK_ONLY");

  return ok({
    title: normalizeString(body.title),
    description: normalizeString(body.description ?? ""),
    category: normalizeString(body.category),
    tags,
    locationName: normalizeString(body.locationName),
    locationLat: body.locationLat ?? null,
    locationLng: body.locationLng ?? null,
    startAt,
    endAt,
    minPeople,
    maxPeople,
    requireApproval,
    visibility
  });
}

export function validateActivityPatch(body) {
  const patch = {};

  if (body.title !== undefined) {
    if (!validateStringRange(body.title, 3, 120)) return fail("title must be 3-120 chars");
    patch.title = normalizeString(body.title);
  }
  if (body.description !== undefined) {
    if (!validateStringRange(String(body.description), 0, 2000)) {
      return fail("description must be <= 2000 chars");
    }
    patch.description = normalizeString(body.description);
  }
  if (body.category !== undefined) {
    if (!validateStringRange(body.category, 2, 40)) return fail("category must be 2-40 chars");
    patch.category = normalizeString(body.category);
  }
  if (body.tags !== undefined) {
    patch.tags = parseTagsInput(body.tags);
  }
  if (body.locationName !== undefined) {
    if (!validateStringRange(body.locationName, 2, 120)) {
      return fail("locationName must be 2-120 chars");
    }
    patch.locationName = normalizeString(body.locationName);
  }
  if (body.startAt !== undefined) {
    const parsed = parseIsoDate(body.startAt);
    if (!parsed) return fail("startAt must be a valid ISO date");
    patch.startAt = parsed;
  }
  if (body.endAt !== undefined) {
    const parsed = parseIsoDate(body.endAt);
    if (!parsed) return fail("endAt must be a valid ISO date");
    patch.endAt = parsed;
  }
  if (body.maxPeople !== undefined) {
    const parsed = parseIntSafe(body.maxPeople);
    if (parsed === null || parsed < 2 || parsed > 200) return fail("maxPeople must be 2-200");
    patch.maxPeople = parsed;
  }
  if (body.requireApproval !== undefined) {
    patch.requireApproval = Boolean(body.requireApproval);
  }

  if (patch.startAt && patch.endAt) {
    if (new Date(patch.endAt).getTime() <= new Date(patch.startAt).getTime()) {
      return fail("endAt must be later than startAt");
    }
  }

  return ok(patch);
}

export function validateApplicationCreate(body) {
  const messageCheck = validateOptionalStringRange(body?.message ?? "", 0, 300);
  if (!messageCheck.ok) return fail("message must be <= 300 chars");
  return ok({
    message: messageCheck.value ?? ""
  });
}

export function validateChatMessage(body) {
  if (!validateStringRange(body?.content, 1, 500)) return fail("content must be 1-500 chars");
  return ok({ content: normalizeString(body.content) });
}

function parseEvidenceUrls(input) {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 8)
    .filter((value) => isString(value))
    .map((value) => normalizeString(value))
    .filter(Boolean);
}

export function validateReportCreate(body) {
  const type = toUpper(body?.type);
  const description = normalizeString(body?.description);

  if (!REPORT_TYPES.has(type)) return fail("type is invalid");
  if (!validateStringRange(description, 5, 2000)) return fail("description must be 5-2000 chars");

  return ok({
    type,
    description,
    reportedUserId: body?.reportedUserId ?? null,
    activityId: body?.activityId ?? null,
    messageId: body?.messageId ?? null,
    blockedUserId: body?.blockedUserId ?? null,
    evidenceUrls: parseEvidenceUrls(body?.evidenceUrls)
  });
}

export function validateActivityComplete(body) {
  const attended = body?.attended !== false;
  const ratingsRaw = Array.isArray(body?.ratings) ? body.ratings : [];
  const ratings = [];

  for (const rating of ratingsRaw.slice(0, 20)) {
    if (!rating?.userId) continue;
    ratings.push({
      userId: normalizeString(rating.userId),
      positive: rating.positive !== false,
      note: String(rating.note ?? "").slice(0, 300)
    });
  }

  return ok({ attended, ratings });
}

export function validateAdminUserStatusPatch(body) {
  const status = toUpper(body?.status);
  if (!ADMIN_USER_STATUSES.has(status)) {
    return fail("status must be ACTIVE/SUSPENDED/DELETED");
  }
  return ok({ status });
}

export function validateAdminReportResolve(body) {
  const status = toUpper(body?.status);
  if (!ADMIN_REPORT_STATUSES.has(status)) {
    return fail("status must be ACCEPTED/REJECTED");
  }
  const noteCheck = validateOptionalStringRange(body?.adminNote, 0, 1000);
  if (!noteCheck.ok) return fail("adminNote must be <= 1000 chars");

  return ok({
    status,
    adminNote: noteCheck.value ?? null
  });
}

function parseInterests(input) {
  const list = Array.isArray(input) ? input : [];
  return list
    .slice(0, 20)
    .map((item) => normalizeString(item))
    .filter((item) => item.length >= 1 && item.length <= 40);
}

function validateLanguage(value) {
  if (value === undefined) return { ok: true, value: undefined };
  if (!isString(value)) return { ok: false };
  const trimmed = value.trim();
  if (!/^[a-z]{2,3}(-[A-Z]{2})?$/.test(trimmed)) return { ok: false };
  return { ok: true, value: trimmed };
}

export function validateProfilePatch(body) {
  const patch = {};

  const nickname = validateOptionalStringRange(body?.nickname, 2, 40);
  if (!nickname.ok) return fail("nickname must be 2-40 chars");
  if (nickname.value !== undefined) patch.nickname = nickname.value;

  const department = validateOptionalStringRange(body?.department, 0, 80);
  if (!department.ok) return fail("department must be <= 80 chars");
  if (department.value !== undefined) patch.department = department.value;

  const grade = validateOptionalStringRange(body?.grade, 0, 20);
  if (!grade.ok) return fail("grade must be <= 20 chars");
  if (grade.value !== undefined) patch.grade = grade.value;

  const bio = validateOptionalStringRange(body?.bio, 0, 500);
  if (!bio.ok) return fail("bio must be <= 500 chars");
  if (bio.value !== undefined) patch.bio = bio.value;

  const language = validateLanguage(body?.language);
  if (!language.ok) return fail("language must be like zh-TW or en-US");
  if (language.value !== undefined) patch.language = language.value;

  if (body?.interests !== undefined) {
    if (!Array.isArray(body.interests)) return fail("interests must be an array");
    patch.interests = parseInterests(body.interests);
  }

  return ok(patch);
}

export function isKnownActivityStatus(status) {
  return ACTIVITY_STATUSES.has(status);
}
