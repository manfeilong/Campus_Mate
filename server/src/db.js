import { randomUUID } from "node:crypto";

const nowIso = () => new Date().toISOString();

export const makeId = (prefix = "id") => `${prefix}_${randomUUID()}`;

export const avatarAssets = {
  faces: ["face_round_01", "face_soft_02", "face_sharp_03"],
  hairs: ["hair_short_01", "hair_short_03", "hair_long_02"],
  eyes: ["eyes_smile_01", "eyes_focus_02", "eyes_calm_03"],
  outfits: ["outfit_hoodie_green", "outfit_sport_black", "outfit_casual_blue"],
  accessories: ["acc_none", "acc_laptop_code", "acc_headphone"],
  backgrounds: ["bg_library", "bg_gym", "bg_dorm"]
};

const seedNow = nowIso();

const adminId = "user_admin";
const hostId = "user_host_demo";
const studentId = "user_student_demo";

const activitySeedId = "activity_seed_001";

const initialUsers = [
  {
    id: adminId,
    email: "admin@g.ncu.edu.tw",
    authProvider: "email",
    emailVerifiedAt: seedNow,
    status: "ACTIVE",
    role: "ADMIN",
    trustScore: 180,
    blockedUserIds: [],
    createdAt: seedNow,
    updatedAt: seedNow
  },
  {
    id: hostId,
    email: "host.demo@g.ncu.edu.tw",
    authProvider: "email",
    emailVerifiedAt: seedNow,
    status: "ACTIVE",
    role: "STUDENT",
    trustScore: 125,
    blockedUserIds: [],
    createdAt: seedNow,
    updatedAt: seedNow
  },
  {
    id: studentId,
    email: "student.demo@g.ncu.edu.tw",
    authProvider: "email",
    emailVerifiedAt: seedNow,
    status: "ACTIVE",
    role: "STUDENT",
    trustScore: 100,
    blockedUserIds: [],
    createdAt: seedNow,
    updatedAt: seedNow
  }
];

const initialProfiles = [
  {
    userId: adminId,
    nickname: "Campus Mate Admin",
    department: "資訊工程學系",
    grade: "Staff",
    bio: "平台維運與審核",
    language: "zh-TW",
    interests: ["營運", "平台治理"],
    visibility: { profile: "private" },
    createdAt: seedNow,
    updatedAt: seedNow
  },
  {
    userId: hostId,
    nickname: "重訓學長",
    department: "機械工程學系",
    grade: "大三",
    bio: "平日晚間在重訓室，假日揪團吃鍋。",
    language: "zh-TW",
    interests: ["重訓", "宵夜", "羽球"],
    visibility: { profile: "public" },
    createdAt: seedNow,
    updatedAt: seedNow
  },
  {
    userId: studentId,
    nickname: "奶茶控",
    department: "資訊工程學系",
    grade: "大二",
    bio: "常在宿舍揪飲料與讀書小組。",
    language: "zh-TW",
    interests: ["飲料", "讀書會", "CTF"],
    visibility: { profile: "public" },
    createdAt: seedNow,
    updatedAt: seedNow
  }
];

const initialAvatars = [
  {
    userId: adminId,
    faceId: "face_soft_02",
    hairId: "hair_short_01",
    eyesId: "eyes_focus_02",
    outfitId: "outfit_casual_blue",
    accessoryId: "acc_none",
    backgroundId: "bg_library",
    updatedAt: seedNow
  },
  {
    userId: hostId,
    faceId: "face_round_01",
    hairId: "hair_short_03",
    eyesId: "eyes_smile_01",
    outfitId: "outfit_sport_black",
    accessoryId: "acc_headphone",
    backgroundId: "bg_gym",
    updatedAt: seedNow
  },
  {
    userId: studentId,
    faceId: "face_soft_02",
    hairId: "hair_long_02",
    eyesId: "eyes_calm_03",
    outfitId: "outfit_hoodie_green",
    accessoryId: "acc_laptop_code",
    backgroundId: "bg_dorm",
    updatedAt: seedNow
  }
];

const initialActivities = [
  {
    id: activitySeedId,
    hostUserId: hostId,
    title: "今晚 19:30 重訓室胸推互助",
    description: "徵 1 位同學互相護槓，練完可一起吃晚餐。",
    category: "fitness",
    tags: ["重訓", "護槓", "晚餐"],
    locationName: "校內重訓室",
    locationLat: null,
    locationLng: null,
    startAt: new Date(Date.now() + 1000 * 60 * 90).toISOString(),
    endAt: new Date(Date.now() + 1000 * 60 * 180).toISOString(),
    minPeople: 2,
    maxPeople: 2,
    currentPeople: 1,
    status: "OPEN",
    requireApproval: true,
    visibility: "PUBLIC",
    createdAt: seedNow,
    updatedAt: seedNow
  }
];

const initialParticipants = [
  {
    id: "participant_seed_host_001",
    activityId: activitySeedId,
    userId: hostId,
    role: "HOST",
    status: "JOINED",
    joinedAt: seedNow,
    completedAt: null
  }
];

export const db = {
  otpByEmail: new Map(),
  tokens: new Map(),
  users: [...initialUsers],
  profiles: [...initialProfiles],
  avatars: [...initialAvatars],
  activities: [...initialActivities],
  applications: [],
  participants: [...initialParticipants],
  chatRooms: [],
  chatMessages: [],
  trustEvents: [],
  reports: [],
  partners: [],
  partnerOffers: [],
  offerRedemptions: []
};

export const constants = {
  OTP_TTL_MINUTES: 5,
  OTP_DEMO_CODE: "123456",
  TRUST_MIN: 0,
  TRUST_MAX: 200
};

export const refs = {
  ids: {
    adminId,
    hostId,
    studentId,
    activitySeedId
  }
};

export function getUserById(userId) {
  return db.users.find((user) => user.id === userId) ?? null;
}

export function getProfileByUserId(userId) {
  return db.profiles.find((profile) => profile.userId === userId) ?? null;
}

export function getAvatarByUserId(userId) {
  return db.avatars.find((avatar) => avatar.userId === userId) ?? null;
}

export function upsertProfile(userId, partial) {
  const now = nowIso();
  let profile = getProfileByUserId(userId);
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
      createdAt: now,
      updatedAt: now
    };
    db.profiles.push(profile);
  }
  const cleaned = Object.fromEntries(Object.entries(partial).filter(([, value]) => value !== undefined));
  Object.assign(profile, cleaned, { updatedAt: now });
  return profile;
}

export function upsertAvatar(userId, partial) {
  const now = nowIso();
  let avatar = getAvatarByUserId(userId);
  if (!avatar) {
    avatar = {
      userId,
      faceId: avatarAssets.faces[0],
      hairId: avatarAssets.hairs[0],
      eyesId: avatarAssets.eyes[0],
      outfitId: avatarAssets.outfits[0],
      accessoryId: avatarAssets.accessories[0],
      backgroundId: avatarAssets.backgrounds[0],
      updatedAt: now
    };
    db.avatars.push(avatar);
  }
  const cleaned = Object.fromEntries(Object.entries(partial).filter(([, value]) => value !== undefined));
  Object.assign(avatar, cleaned, { updatedAt: now });
  return avatar;
}

export function clampTrustScore(score) {
  if (score < constants.TRUST_MIN) return constants.TRUST_MIN;
  if (score > constants.TRUST_MAX) return constants.TRUST_MAX;
  return score;
}
