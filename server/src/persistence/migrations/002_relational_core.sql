CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  auth_provider TEXT NOT NULL,
  email_verified_at TEXT,
  status TEXT NOT NULL,
  role TEXT NOT NULL,
  trust_score INTEGER NOT NULL,
  blocked_user_ids_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL,
  department TEXT NOT NULL,
  grade TEXT NOT NULL,
  bio TEXT NOT NULL,
  language TEXT NOT NULL,
  interests_json TEXT NOT NULL,
  visibility_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_avatars (
  user_id TEXT PRIMARY KEY,
  face_id TEXT NOT NULL,
  hair_id TEXT NOT NULL,
  eyes_id TEXT NOT NULL,
  outfit_id TEXT NOT NULL,
  accessory_id TEXT NOT NULL,
  background_id TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  host_user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  tags_json TEXT NOT NULL,
  location_name TEXT NOT NULL,
  location_lat REAL,
  location_lng REAL,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  min_people INTEGER NOT NULL,
  max_people INTEGER NOT NULL,
  current_people INTEGER NOT NULL,
  status TEXT NOT NULL,
  require_approval INTEGER NOT NULL,
  visibility TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_applications (
  id TEXT PRIMARY KEY,
  activity_id TEXT NOT NULL,
  applicant_user_id TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL,
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_participants (
  id TEXT PRIMARY KEY,
  activity_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL,
  joined_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS chat_rooms (
  id TEXT PRIMARY KEY,
  activity_id TEXT NOT NULL,
  status TEXT NOT NULL,
  archived_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL,
  sender_user_id TEXT,
  type TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trust_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  activity_id TEXT,
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  reporter_user_id TEXT NOT NULL,
  reported_user_id TEXT,
  activity_id TEXT,
  message_id TEXT,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence_urls_json TEXT NOT NULL,
  status TEXT NOT NULL,
  admin_note TEXT,
  resolved_by TEXT,
  resolved_at TEXT,
  high_risk INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
