import { repo } from "../repositories/campus-mate-repository.js";
import { nowIso } from "../utils.js";

export function buildMeView(user) {
  const profile = repo.profiles.findByUserId(user.id);
  const avatar = repo.avatars.findByUserId(user.id);
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    trustScore: user.trustScore,
    status: user.status,
    profile,
    avatar
  };
}

export function updateMyProfile(userId, patch) {
  return repo.profiles.upsert(userId, patch, nowIso());
}
