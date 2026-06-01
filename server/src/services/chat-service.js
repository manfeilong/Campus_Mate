import { makeId } from "../db.js";
import { DomainError } from "../domain-error.js";
import { ErrorCodes } from "../error-codes.js";
import { repo } from "../repositories/campus-mate-repository.js";
import { nowIso } from "../utils.js";

function canAccessRoom(user, room) {
  if (user.role === "ADMIN") return true;
  const activity = repo.activities.findById(room.activityId);
  if (!activity) return false;
  if (activity.hostUserId === user.id) return true;
  const participant = repo.participants.findByActivityAndUser(activity.id, user.id);
  return Boolean(participant && ["JOINED", "COMPLETED"].includes(participant.status));
}

function getRoomOrThrow(roomId) {
  const room = repo.chatRooms.findById(roomId);
  if (!room) {
    throw new DomainError(404, "找不到聊天室", ErrorCodes.CHAT_ROOM_NOT_FOUND);
  }
  return room;
}

function ensureRoomAccessOrThrow(user, room) {
  if (!canAccessRoom(user, room)) {
    throw new DomainError(403, "你沒有權限存取聊天室", ErrorCodes.CHAT_ROOM_FORBIDDEN);
  }
}

export function listAccessibleRooms(user) {
  return repo.chatRooms
    .all()
    .filter((room) => canAccessRoom(user, room))
    .map((room) => {
      const activity = repo.activities.findById(room.activityId);
      return {
        ...room,
        activity: activity
          ? {
              id: activity.id,
              title: activity.title,
              locationName: activity.locationName,
              startAt: activity.startAt
            }
          : null
      };
    });
}

export function listRoomMessages({ user, roomId }) {
  const room = getRoomOrThrow(roomId);
  ensureRoomAccessOrThrow(user, room);
  return repo.chatMessages
    .listByRoomId(room.id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function createTextMessage({ user, roomId, content }) {
  const room = getRoomOrThrow(roomId);
  ensureRoomAccessOrThrow(user, room);
  const message = {
    id: makeId("msg"),
    roomId: room.id,
    senderUserId: user.id,
    type: "TEXT",
    content,
    status: "SENT",
    createdAt: nowIso()
  };
  repo.chatMessages.add(message);
  return message;
}
