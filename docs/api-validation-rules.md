# API Validation Rules (Prototype MVP)

This document lists the request validation rules currently enforced at route level before service logic runs.

## Auth

- `POST /auth/request-otp`
  - `email` must be an `@g.ncu.edu.tw` address.
- `POST /auth/verify-otp`
  - `email` must be an `@g.ncu.edu.tw` address.
  - `otp` must be exactly 6 digits.

## Activities

- `POST /activities`
  - `title`: 3-120 chars
  - `description`: max 2000 chars
  - `category`: 2-40 chars
  - `locationName`: 2-120 chars
  - `startAt`, `endAt`: valid ISO date strings, and `endAt > startAt`
  - `minPeople`: 2-100
  - `maxPeople`: `minPeople`-200
  - `visibility`: `PUBLIC` or `LINK_ONLY`
- `PATCH /activities/:activityId`
  - Partial patch validation for the same fields as above.
  - `maxPeople` must be 2-200.

## Applications

- `POST /activities/:activityId/applications`
  - `message`: max 300 chars.

## Profile

- `PATCH /me/profile`
  - `nickname`: 2-40 chars (optional)
  - `department`: max 80 chars (optional)
  - `grade`: max 20 chars (optional)
  - `bio`: max 500 chars (optional)
  - `language`: format like `zh-TW` or `en-US` (optional)
  - `interests`: array of strings, max 20 items, each 1-40 chars (optional)

## Avatar

- `PUT /me/avatar`
  - Every provided avatar field must be in the allowed asset list.

## Chat

- `POST /chat/rooms/:roomId/messages`
  - `content`: 1-500 chars.

## Reports

- `POST /reports`
  - `type`: one of `NO_SHOW`, `HARASSMENT`, `SPAM`, `THREAT`, `ILLEGAL`
  - `description`: 5-2000 chars
  - `evidenceUrls`: array, max 8 items

## Trust

- `POST /activities/:activityId/complete`
  - `ratings`: max 20 entries
  - each rating note is trimmed to max 300 chars
  - self-rating is ignored in service logic

## Admin

- `PATCH /admin/users/:id/status`
  - `status`: `ACTIVE`, `SUSPENDED`, or `DELETED`
- `POST /admin/reports/:id/resolve`
  - `status`: `ACCEPTED` or `REJECTED`
  - `adminNote`: max 1000 chars
