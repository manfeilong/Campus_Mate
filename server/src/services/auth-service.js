import { avatarAssets, constants, makeId } from "../db.js";
import { DomainError } from "../domain-error.js";
import { ErrorCodes } from "../error-codes.js";
import { repo } from "../repositories/campus-mate-repository.js";
import { nowIso } from "../utils.js";

function getOrCreateUserByEmail(email) {
  let user = repo.users.findByEmail(email);
  if (user) return user;

  const now = nowIso();
  user = {
    id: makeId("user"),
    email,
    authProvider: "email",
    emailVerifiedAt: now,
    status: "ACTIVE",
    role: "STUDENT",
    trustScore: 100,
    blockedUserIds: [],
    createdAt: now,
    updatedAt: now
  };
  repo.users.add(user);

  repo.profiles.upsert(
    user.id,
    {
      nickname: `NewUser_${email.split("@")[0]}`,
      department: "",
      grade: "",
      bio: "",
      language: "zh-TW",
      interests: [],
      visibility: { profile: "public" }
    },
    now
  );
  repo.avatars.upsert(
    user.id,
    {},
    {
      faceId: avatarAssets.faces[0],
      hairId: avatarAssets.hairs[0],
      eyesId: avatarAssets.eyes[0],
      outfitId: avatarAssets.outfits[0],
      accessoryId: avatarAssets.accessories[0],
      backgroundId: avatarAssets.backgrounds[0]
    },
    now
  );
  return user;
}

export function requestOtpForEmail(email, includeDebugOtp) {
  const otp = constants.OTP_DEMO_CODE;
  repo.auth.setOtp(email, {
    otp,
    expiresAt: Date.now() + constants.OTP_TTL_MINUTES * 60 * 1000
  });

  const payload = {
    success: true,
    message: "OTP sent"
  };
  if (includeDebugOtp) {
    payload.debugOtp = otp;
  }
  return payload;
}

export function verifyOtpAndLogin({ email, otp }) {
  const otpRecord = repo.auth.getOtp(email);
  if (!otpRecord) {
    throw new DomainError(400, "OTP not requested", ErrorCodes.OTP_NOT_REQUESTED);
  }
  if (Date.now() > otpRecord.expiresAt) {
    throw new DomainError(400, "OTP expired", ErrorCodes.OTP_EXPIRED);
  }
  if (otp !== otpRecord.otp) {
    throw new DomainError(400, "OTP invalid", ErrorCodes.OTP_INVALID);
  }

  const user = getOrCreateUserByEmail(email);
  user.emailVerifiedAt = nowIso();
  user.updatedAt = nowIso();
  repo.users.save(user);

  const accessToken = makeId("token");
  const refreshToken = makeId("refresh");
  repo.auth.setToken(accessToken, user.id);
  repo.auth.setToken(refreshToken, user.id);

  const profile = repo.profiles.findByUserId(user.id);
  const profileCompleted = Boolean(profile?.nickname && profile?.department && profile?.grade);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      profileCompleted
    }
  };
}

export function mockLoginAdmin() {
  const admin = repo.users.all().find((user) => user.role === "ADMIN");
  if (!admin) {
    throw new DomainError(500, "Admin user not found", ErrorCodes.ADMIN_NOT_FOUND);
  }

  const token = makeId("token");
  repo.auth.setToken(token, admin.id);
  return {
    token,
    user: {
      id: admin.id,
      email: admin.email,
      role: admin.role
    }
  };
}

export function debugGetUserById(id) {
  if (!id) {
    throw new DomainError(400, "Missing id", ErrorCodes.MISSING_ID);
  }
  const user = repo.users.findById(id);
  if (!user) {
    throw new DomainError(404, "User not found", ErrorCodes.USER_NOT_FOUND);
  }
  return user;
}
