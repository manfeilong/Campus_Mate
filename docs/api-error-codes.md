# API Error Codes

This project returns a structured error payload:

```json
{
  "error": {
    "message": "Human-readable message",
    "details": {},
    "code": "ERROR_CODE"
  },
  "requestId": "req_xxx"
}
```

## Generic Codes

- `BAD_REQUEST`: request payload or query is invalid.
- `UNAUTHORIZED`: missing or invalid login token.
- `FORBIDDEN`: user authenticated but lacks permission.
- `NOT_FOUND`: target resource does not exist.
- `CONFLICT`: state transition conflict (business rule violation).
- `BODY_TOO_LARGE`: request body exceeds configured limit.
- `RATE_LIMITED`: request rejected by rate limiter.
- `INTERNAL_SERVER_ERROR`: unexpected server-side failure.

## Domain Codes

- `INVALID_JSON`: body is not valid JSON.
- `USER_INACTIVE`: account is not active.
- `FORBIDDEN_ROLE`: user role does not satisfy endpoint requirements.
- `ACTIVITY_STATE_INVALID`: invalid activity state transition.
- `ALREADY_COMPLETED`: activity completion already submitted by this participant.
- `OTP_NOT_REQUESTED`: OTP verify called before OTP request.
- `OTP_EXPIRED`: OTP verify called after expiry.
- `OTP_INVALID`: OTP value mismatch.
- `ADMIN_NOT_FOUND`: no admin account exists in current data set.
- `MISSING_ID`: required id parameter is missing.
- `USER_NOT_FOUND`: user lookup failed.
- `CHAT_ROOM_NOT_FOUND`: room id not found.
- `CHAT_ROOM_FORBIDDEN`: user cannot access that chat room.
- `AVATAR_ASSET_INVALID`: avatar asset id not in allowed asset list.
- `ACTIVITY_NOT_FOUND`: activity lookup failed.
- `ACTIVITY_PARTICIPANT_REQUIRED`: user is not allowed to submit completion for that activity.
- `ACTIVITY_APPLICATION_INVALID_STATUS`: activity is not in a state that accepts applications.
- `ACTIVITY_FULL`: cannot accept more participants.
- `APPLICATION_NOT_FOUND`: application lookup failed.
- `APPLICATION_FORBIDDEN`: user lacks permission to view/review activity applications.
- `APPLICATION_DUPLICATE`: duplicate pending/accepted application by same user.
- `APPLICATION_ALREADY_PROCESSED`: application status is not pending.
- `HOST_CANNOT_APPLY`: host cannot apply to their own activity.
