import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { ChatMessage, LeaderboardEntry, OnlineUser } from '../src/types/multiplayer';
import type { ZoneId } from '../src/types/game';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'csovimon.sqlite');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const MAX_SAVE_BYTES = 512 * 1024; // 512 KB

fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    username_lower TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'player',
    rating INTEGER NOT NULL DEFAULT 1000,
    wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    last_login_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

  CREATE TABLE IF NOT EXISTS cloud_saves (
    user_id TEXT PRIMARY KEY,
    save_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    zone_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_chat_zone_time ON chat_messages(zone_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS pvp_matches (
    id TEXT PRIMARY KEY,
    p1_id TEXT NOT NULL,
    p1_name TEXT NOT NULL,
    p2_id TEXT NOT NULL,
    p2_name TEXT NOT NULL,
    winner_id TEXT,
    turns INTEGER NOT NULL DEFAULT 0,
    reason TEXT NOT NULL DEFAULT 'ko',
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_pvp_matches_time ON pvp_matches(created_at DESC);
`);

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const expected = Buffer.from(keyHex, 'hex');
    const actual = crypto.scryptSync(password, salt, expected.length);
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function normalizeUsername(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'A felhasználónév szöveg kell legyen.' };
  }
  const trimmed = raw.trim();
  if (trimmed.length < 3 || trimmed.length > 20) {
    return { ok: false, error: 'A felhasználónév 3–20 karakter hosszú legyen.' };
  }
  if (!/^[a-zA-Z0-9_\-áéíóöőúüűÁÉÍÓÖŐÚÜŰ]+$/.test(trimmed)) {
    return { ok: false, error: 'Csak betű, szám, kötőjel és aláhúzás használható.' };
  }
  return { ok: true, value: trimmed };
}

export function validatePassword(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'A jelszó szöveg kell legyen.' };
  }
  if (raw.length < 6 || raw.length > 100) {
    return { ok: false, error: 'A jelszó 6–100 karakter hosszú legyen.' };
  }
  return { ok: true, value: raw };
}

interface UserRow {
  id: string;
  username: string;
  username_lower: string;
  password_hash: string;
  rating: number;
  wins: number;
  losses: number;
  created_at: number;
  last_login_at: number;
}

function rowToOnlineUser(row: UserRow): OnlineUser {
  return {
    id: row.id,
    username: row.username,
    rating: row.rating,
    wins: row.wins,
    losses: row.losses,
    createdAt: row.created_at
  };
}

export function pruneExpiredSessions(): void {
  const stmt = db.prepare('DELETE FROM sessions WHERE expires_at < ?');
  stmt.run(Date.now());
}

export function registerUser(
  rawUsername: unknown,
  rawPassword: unknown
): { ok: true; token: string; user: OnlineUser } | { ok: false; error: string; status: number } {
  const nameRes = normalizeUsername(rawUsername);
  if (!nameRes.ok) return { ok: false, error: nameRes.error, status: 400 };
  const pwRes = validatePassword(rawPassword);
  if (!pwRes.ok) return { ok: false, error: pwRes.error, status: 400 };

  const username = nameRes.value;
  const lower = username.toLowerCase();

  const existing = db.prepare('SELECT id FROM users WHERE username_lower = ?').get(lower) as
    | { id: string }
    | undefined;
  if (existing) {
    return { ok: false, error: 'Ez a felhasználónév már foglalt.', status: 409 };
  }

  const now = Date.now();
  const id = crypto.randomUUID();
  const passwordHash = hashPassword(pwRes.value);
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(token);

  db.exec('BEGIN');
  try {
    db.prepare(
      `INSERT INTO users (id, username, username_lower, password_hash, role, rating, wins, losses, created_at, last_login_at)
       VALUES (?, ?, ?, ?, 'player', 1000, 0, 0, ?, ?)`
    ).run(id, username, lower, passwordHash, now, now);

    db.prepare(
      `INSERT INTO sessions (token_hash, user_id, created_at, expires_at)
       VALUES (?, ?, ?, ?)`
    ).run(tokenHash, id, now, now + SESSION_TTL_MS);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    ok: true,
    token,
    user: {
      id,
      username,
      rating: 1000,
      wins: 0,
      losses: 0,
      createdAt: now
    }
  };
}

export function loginUser(
  rawUsername: unknown,
  rawPassword: unknown
): { ok: true; token: string; user: OnlineUser } | { ok: false; error: string; status: number } {
  const nameRes = normalizeUsername(rawUsername);
  if (!nameRes.ok) return { ok: false, error: 'Hibás felhasználónév vagy jelszó.', status: 401 };
  const pwRes = validatePassword(rawPassword);
  if (!pwRes.ok) return { ok: false, error: 'Hibás felhasználónév vagy jelszó.', status: 401 };

  const row = db
    .prepare('SELECT * FROM users WHERE username_lower = ?')
    .get(nameRes.value.toLowerCase()) as UserRow | undefined;

  if (!row || !verifyPassword(pwRes.value, row.password_hash)) {
    return { ok: false, error: 'Hibás felhasználónév vagy jelszó.', status: 401 };
  }

  const now = Date.now();
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(token);

  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now, row.id);
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, row.id, now, now + SESSION_TTL_MS);

  return {
    ok: true,
    token,
    user: rowToOnlineUser(row)
  };
}

export function getUserBySessionToken(token: string | null | undefined): OnlineUser | null {
  if (!token || typeof token !== 'string' || token.length < 16 || token.length > 256) {
    return null;
  }
  const tokenHash = hashToken(token);
  const now = Date.now();
  const row = db
    .prepare(
      `SELECT u.*
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, now) as UserRow | undefined;
  return row ? rowToOnlineUser(row) : null;
}

export function getUserById(userId: string): OnlineUser | null {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as UserRow | undefined;
  return row ? rowToOnlineUser(row) : null;
}

export function revokeSessionToken(token: string | null | undefined): void {
  if (!token || typeof token !== 'string') return;
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}

export function saveCloudData(
  userId: string,
  payload: unknown
): { ok: true; updatedAt: number } | { ok: false; error: string; status: number } {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'Érvénytelen mentési adat.', status: 400 };
  }
  let serialized: string;
  try {
    serialized = JSON.stringify(payload);
  } catch {
    return { ok: false, error: 'A mentési adat nem szerializálható.', status: 400 };
  }
  if (Buffer.byteLength(serialized, 'utf8') > MAX_SAVE_BYTES) {
    return { ok: false, error: 'A mentési adat túl nagy (max. 512 KB).', status: 413 };
  }
  const now = Date.now();
  db.prepare(
    `INSERT INTO cloud_saves (user_id, save_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET save_json = excluded.save_json, updated_at = excluded.updated_at`
  ).run(userId, serialized, now);
  return { ok: true, updatedAt: now };
}

export function loadCloudData(userId: string): { save: Record<string, unknown> | null; updatedAt: number | null } {
  const row = db
    .prepare('SELECT save_json, updated_at FROM cloud_saves WHERE user_id = ?')
    .get(userId) as { save_json: string; updated_at: number } | undefined;
  if (!row) return { save: null, updatedAt: null };
  try {
    const parsed = JSON.parse(row.save_json) as Record<string, unknown>;
    return { save: parsed, updatedAt: row.updated_at };
  } catch {
    return { save: null, updatedAt: null };
  }
}

export function insertChatMessage(
  zoneId: ZoneId,
  userId: string,
  username: string,
  rawMessage: string
): ChatMessage {
  const id = crypto.randomUUID();
  const createdAt = Date.now();
  const message = rawMessage.trim().slice(0, 240);
  db.prepare(
    `INSERT INTO chat_messages (id, zone_id, user_id, username, message, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, zoneId, userId, username, message, createdAt);
  return {
    id,
    zoneId,
    userId,
    username,
    message,
    createdAt
  };
}

export function getRecentZoneMessages(zoneId: ZoneId, limit = 30): ChatMessage[] {
  const rows = db
    .prepare(
      `SELECT id, zone_id, user_id, username, message, created_at
       FROM chat_messages
       WHERE zone_id = ?
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(zoneId, Math.max(1, Math.min(50, limit))) as Array<{
    id: string;
    zone_id: string;
    user_id: string;
    username: string;
    message: string;
    created_at: number;
  }>;

  return rows.reverse().map((r) => ({
    id: r.id,
    zoneId: r.zone_id as ZoneId,
    userId: r.user_id,
    username: r.username,
    message: r.message,
    createdAt: r.created_at
  }));
}

export function getLeaderboard(limit = 20): LeaderboardEntry[] {
  const rows = db
    .prepare(
      `SELECT id, username, rating, wins, losses
       FROM users
       ORDER BY rating DESC, wins DESC, created_at ASC
       LIMIT ?`
    )
    .all(Math.max(1, Math.min(100, limit))) as Array<{
    id: string;
    username: string;
    rating: number;
    wins: number;
    losses: number;
  }>;

  return rows.map((r, i) => ({
    rank: i + 1,
    id: r.id,
    username: r.username,
    rating: r.rating,
    wins: r.wins,
    losses: r.losses
  }));
}

export interface RecordedMatchOutcome {
  p1Rating: number;
  p1Wins: number;
  p1Losses: number;
  p1Delta: number;
  p2Rating: number;
  p2Wins: number;
  p2Losses: number;
  p2Delta: number;
}

export function recordPvpMatchResult(
  matchId: string,
  p1Id: string,
  p1Name: string,
  p2Id: string,
  p2Name: string,
  winnerId: string | null,
  turns: number,
  reason: 'ko' | 'forfeit' | 'disconnect'
): RecordedMatchOutcome {
  const now = Date.now();
  const K = 24;

  db.exec('BEGIN');
  try {
    const p1 = db.prepare('SELECT rating, wins, losses FROM users WHERE id = ?').get(p1Id) as
      | { rating: number; wins: number; losses: number }
      | undefined;
    const p2 = db.prepare('SELECT rating, wins, losses FROM users WHERE id = ?').get(p2Id) as
      | { rating: number; wins: number; losses: number }
      | undefined;

    const r1 = p1?.rating ?? 1000;
    const r2 = p2?.rating ?? 1000;
    const e1 = 1 / (1 + Math.pow(10, (r2 - r1) / 400));
    const e2 = 1 - e1;

    const s1 = winnerId === null ? 0.5 : winnerId === p1Id ? 1 : 0;
    const s2 = winnerId === null ? 0.5 : winnerId === p2Id ? 1 : 0;

    const p1Delta = Math.round(K * (s1 - e1));
    const p2Delta = Math.round(K * (s2 - e2));

    const p1Rating = Math.max(100, r1 + p1Delta);
    const p2Rating = Math.max(100, r2 + p2Delta);

    const p1Wins = (p1?.wins ?? 0) + (winnerId === p1Id ? 1 : 0);
    const p1Losses = (p1?.losses ?? 0) + (winnerId === p2Id ? 1 : 0);
    const p2Wins = (p2?.wins ?? 0) + (winnerId === p2Id ? 1 : 0);
    const p2Losses = (p2?.losses ?? 0) + (winnerId === p1Id ? 1 : 0);

    db.prepare('UPDATE users SET rating = ?, wins = ?, losses = ? WHERE id = ?').run(
      p1Rating,
      p1Wins,
      p1Losses,
      p1Id
    );
    db.prepare('UPDATE users SET rating = ?, wins = ?, losses = ? WHERE id = ?').run(
      p2Rating,
      p2Wins,
      p2Losses,
      p2Id
    );
    db.prepare(
      `INSERT INTO pvp_matches (id, p1_id, p1_name, p2_id, p2_name, winner_id, turns, reason, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(matchId, p1Id, p1Name, p2Id, p2Name, winnerId, turns, reason, now);

    db.exec('COMMIT');
    return {
      p1Rating,
      p1Wins,
      p1Losses,
      p1Delta: p1Rating - r1,
      p2Rating,
      p2Wins,
      p2Losses,
      p2Delta: p2Rating - r2
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

pruneExpiredSessions();
