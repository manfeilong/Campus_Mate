import { avatarAssets } from "../db.js";
import { DomainError } from "../domain-error.js";
import { ErrorCodes } from "../error-codes.js";
import { repo } from "../repositories/campus-mate-repository.js";
import { nowIso } from "../utils.js";

function assertAsset(field, value, choices) {
  if (value === undefined) return;
  if (!choices.includes(value)) {
    throw new DomainError(400, `${field} is invalid`, ErrorCodes.AVATAR_ASSET_INVALID, {
      field
    });
  }
}

export function getAvatarAssets() {
  return avatarAssets;
}

export function updateMyAvatar(userId, body) {
  assertAsset("faceId", body.faceId, avatarAssets.faces);
  assertAsset("hairId", body.hairId, avatarAssets.hairs);
  assertAsset("eyesId", body.eyesId, avatarAssets.eyes);
  assertAsset("outfitId", body.outfitId, avatarAssets.outfits);
  assertAsset("accessoryId", body.accessoryId, avatarAssets.accessories);
  assertAsset("backgroundId", body.backgroundId, avatarAssets.backgrounds);

  return repo.avatars.upsert(
    userId,
    {
      faceId: body.faceId ?? undefined,
      hairId: body.hairId ?? undefined,
      eyesId: body.eyesId ?? undefined,
      outfitId: body.outfitId ?? undefined,
      accessoryId: body.accessoryId ?? undefined,
      backgroundId: body.backgroundId ?? undefined
    },
    {
      faceId: avatarAssets.faces[0],
      hairId: avatarAssets.hairs[0],
      eyesId: avatarAssets.eyes[0],
      outfitId: avatarAssets.outfits[0],
      accessoryId: avatarAssets.accessories[0],
      backgroundId: avatarAssets.backgrounds[0]
    },
    nowIso()
  );
}
