import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { ZONES } from './src/data/maps';
import type { HeroDir8 } from './src/components/hero16BitSprite';
import { DEFAULT_PLAYER_APPEARANCE } from './src/types/game';
import type { PlayerAppearance, ZoneId } from './src/types/game';
import type {
  ClientWsMessage,
  OnlinePlayerSummary,
  OnlineUser,
  PvpBattleEndResult,
  ServerWsMessage,
  ZonePlayerPresence
} from './src/types/multiplayer';
import {
  getLeaderboard,
  getRecentZoneMessages,
  getUserById,
  getUserBySessionToken,
  insertChatMessage,
  loadCloudData,
  loginUser,
  pruneExpiredSessions,
  recordPvpMatchResult,
  registerUser,
  revokeSessionToken,
  saveCloudData
} from './server/db';
import {
  buildPvpViewForUser,
  createServerPvpBattle,
  extractValidTeamFromSave,
  ServerPvpBattle,
  submitPvpAction
} from './server/pvpEngine';

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_ZONE_IDS = new Set<string>(Object.keys(ZONES));
const VALID_DIRS = new Set<HeroDir8>([
  'north',
  'north-east',
  'east',
  'south-east',
  'south',
  'south-west',
  'west',
  'north-west'
]);

const MAX_APPEARANCE_STR = 64;

function sanitizeAppearance(raw: unknown): PlayerAppearance {
  if (!raw || typeof raw !== 'object') return DEFAULT_PLAYER_APPEARANCE;
  const src = raw as Partial<PlayerAppearance>;
  const safeStr = (val: unknown, fallback: string) =>
    typeof val === 'string' && val.length > 0 && val.length <= MAX_APPEARANCE_STR ? val : fallback;
  return {
    ...DEFAULT_PLAYER_APPEARANCE,
    name: safeStr(src.name, DEFAULT_PLAYER_APPEARANCE.name),
    gender: src.gender === 'lány' ? 'lány' : 'fiú',
    skinTone: safeStr(src.skinTone, DEFAULT_PLAYER_APPEARANCE.skinTone),
    hairStyle: safeStr(src.hairStyle, DEFAULT_PLAYER_APPEARANCE.hairStyle) as PlayerAppearance['hairStyle'],
    hairColor: safeStr(src.hairColor, DEFAULT_PLAYER_APPEARANCE.hairColor),
    hatStyle: safeStr(src.hatStyle, DEFAULT_PLAYER_APPEARANCE.hatStyle) as PlayerAppearance['hatStyle'],
    jacketColor: safeStr(src.jacketColor, DEFAULT_PLAYER_APPEARANCE.jacketColor),
    pantsColor: safeStr(src.pantsColor, DEFAULT_PLAYER_APPEARANCE.pantsColor),
    hasGlasses: Boolean(src.hasGlasses),
    hasBeard: src.gender === 'lány' ? false : Boolean(src.hasBeard),
    hasEarrings: typeof src.hasEarrings === 'boolean' ? src.hasEarrings : DEFAULT_PLAYER_APPEARANCE.hasEarrings,
    hasMakeup: typeof src.hasMakeup === 'boolean' ? src.hasMakeup : DEFAULT_PLAYER_APPEARANCE.hasMakeup
  };
}

function extractBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '600kb' }));

// Reject cross-origin unexpected credentials while allowing same-origin preview
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

const requireAuth: express.RequestHandler = (req, res, next) => {
  const token = extractBearerToken(req);
  const user = getUserBySessionToken(token);
  if (!user) {
    res.status(401).json({ error: 'Bejelentkezés szükséges.' });
    return;
  }
  (req as express.Request & { authUser?: OnlineUser; authToken?: string }).authUser = user;
  (req as express.Request & { authUser?: OnlineUser; authToken?: string }).authToken = token!;
  next();
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: Date.now() });
});

app.get('/api/intro-video', (req, res) => {
  const filePath = path.resolve(process.cwd(), 'public/assets/aistudio/csovimon_intro.mp4');
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Az intro videó nem található.' });
    return;
  }
  const isInline = req.query.inline === '1';
  res.setHeader('Content-Type', 'video/mp4');
  if (!isInline) {
    res.setHeader('Content-Disposition', 'attachment; filename="csovimon_intro.mp4"');
  }
  res.sendFile(filePath);
});

app.post('/api/auth/register', (req, res) => {
  const result = registerUser(req.body?.username, req.body?.password);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.status(201).json({ token: result.token, user: result.user });
});

app.post('/api/auth/login', (req, res) => {
  const result = loginUser(req.body?.username, req.body?.password);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json({ token: result.token, user: result.user });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractBearerToken(req);
  revokeSessionToken(token);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = (req as express.Request & { authUser: OnlineUser }).authUser;
  res.json({ user });
});

app.get('/api/save', requireAuth, (req, res) => {
  const user = (req as express.Request & { authUser: OnlineUser }).authUser;
  const data = loadCloudData(user.id);
  res.json(data);
});

app.put('/api/save', requireAuth, (req, res) => {
  const user = (req as express.Request & { authUser: OnlineUser }).authUser;
  const result = saveCloudData(user.id, req.body?.save);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json({ ok: true, updatedAt: result.updatedAt });
});

app.get('/api/leaderboard', (_req, res) => {
  res.json({ entries: getLeaderboard(20) });
});

// ── Realtime WebSocket Multiplayer State ──

interface ClientConn {
  ws: WebSocket;
  user: OnlineUser | null;
  presence: ZonePlayerPresence | null;
  lastMoveAt: number;
  lastChatAt: number;
}

interface PendingInvite {
  inviteId: string;
  fromUserId: string;
  toUserId: string;
  expiresAt: number;
  timer: NodeJS.Timeout;
}

const clientsByUserId = new Map<string, ClientConn>();
const zoneMembers = new Map<ZoneId, Set<string>>();
const pendingInvites = new Map<string, PendingInvite>();
const activeBattles = new Map<string, ServerPvpBattle>();
const userToBattleId = new Map<string, string>();

function sendJson(ws: WebSocket, msg: ServerWsMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function sendToUser(userId: string, msg: ServerWsMessage): void {
  const conn = clientsByUserId.get(userId);
  if (conn) sendJson(conn.ws, msg);
}

function broadcastToZone(zoneId: ZoneId, msg: ServerWsMessage, excludeUserId?: string): void {
  const set = zoneMembers.get(zoneId);
  if (!set) return;
  for (const uid of set) {
    if (uid === excludeUserId) continue;
    sendToUser(uid, msg);
  }
}

function getOnlinePlayersSummary(): OnlinePlayerSummary[] {
  const list: OnlinePlayerSummary[] = [];
  for (const [uid, conn] of clientsByUserId.entries()) {
    if (!conn.user) continue;
    list.push({
      userId: uid,
      username: conn.user.username,
      rating: conn.user.rating,
      zoneId: conn.presence?.zoneId || 'panel',
      inBattle: userToBattleId.has(uid)
    });
  }
  return list.sort((a, b) => b.rating - a.rating);
}

function broadcastOnlineList(): void {
  const onlinePlayers = getOnlinePlayersSummary();
  for (const conn of clientsByUserId.values()) {
    sendJson(conn.ws, { type: 'world:online_list', onlinePlayers });
  }
}

function removeFromCurrentZone(conn: ClientConn): void {
  if (!conn.user || !conn.presence) return;
  const zoneId = conn.presence.zoneId;
  const set = zoneMembers.get(zoneId);
  if (set) {
    set.delete(conn.user.id);
    if (set.size === 0) zoneMembers.delete(zoneId);
  }
  broadcastToZone(zoneId, { type: 'world:player_left', userId: conn.user.id, zoneId }, conn.user.id);
  conn.presence = null;
}

function finalizeBattle(
  battleState: ServerPvpBattle,
  winnerUserId: string | null,
  reason: 'ko' | 'forfeit' | 'disconnect'
): void {
  if (battleState.p1.disconnectTimer) {
    clearTimeout(battleState.p1.disconnectTimer);
    battleState.p1.disconnectTimer = null;
  }
  if (battleState.p2.disconnectTimer) {
    clearTimeout(battleState.p2.disconnectTimer);
    battleState.p2.disconnectTimer = null;
  }

  battleState.ended = true;
  battleState.winnerUserId = winnerUserId;
  battleState.endReason = reason;

  const outcome = recordPvpMatchResult(
    battleState.id,
    battleState.p1.userId,
    battleState.p1.username,
    battleState.p2.userId,
    battleState.p2.username,
    winnerUserId,
    battleState.battle.turn,
    reason
  );

  // Sync in-memory user ratings
  const c1 = clientsByUserId.get(battleState.p1.userId);
  if (c1?.user) {
    c1.user.rating = outcome.p1Rating;
    c1.user.wins = outcome.p1Wins;
    c1.user.losses = outcome.p1Losses;
    if (c1.presence) {
      c1.presence.rating = outcome.p1Rating;
      c1.presence.inBattle = false;
      broadcastToZone(c1.presence.zoneId, {
        type: 'world:player_battle_state',
        userId: c1.user.id,
        inBattle: false
      });
    }
  }
  const c2 = clientsByUserId.get(battleState.p2.userId);
  if (c2?.user) {
    c2.user.rating = outcome.p2Rating;
    c2.user.wins = outcome.p2Wins;
    c2.user.losses = outcome.p2Losses;
    if (c2.presence) {
      c2.presence.rating = outcome.p2Rating;
      c2.presence.inBattle = false;
      broadcastToZone(c2.presence.zoneId, {
        type: 'world:player_battle_state',
        userId: c2.user.id,
        inBattle: false
      });
    }
  }

  const loserUserId =
    winnerUserId === null
      ? null
      : winnerUserId === battleState.p1.userId
      ? battleState.p2.userId
      : battleState.p1.userId;
  const winnerUsername =
    winnerUserId === null
      ? null
      : winnerUserId === battleState.p1.userId
      ? battleState.p1.username
      : battleState.p2.username;

  const res1: PvpBattleEndResult = {
    battleId: battleState.id,
    winnerUserId,
    winnerUsername,
    loserUserId,
    ratingDelta: outcome.p1Delta,
    newRating: outcome.p1Rating,
    wins: outcome.p1Wins,
    losses: outcome.p1Losses,
    reason,
    turns: battleState.battle.turn
  };
  const res2: PvpBattleEndResult = {
    battleId: battleState.id,
    winnerUserId,
    winnerUsername,
    loserUserId,
    ratingDelta: outcome.p2Delta,
    newRating: outcome.p2Rating,
    wins: outcome.p2Wins,
    losses: outcome.p2Losses,
    reason,
    turns: battleState.battle.turn
  };

  sendToUser(battleState.p1.userId, {
    type: 'pvp:end',
    result: res1,
    view: buildPvpViewForUser(battleState, battleState.p1.userId)
  });
  sendToUser(battleState.p2.userId, {
    type: 'pvp:end',
    result: res2,
    view: buildPvpViewForUser(battleState, battleState.p2.userId)
  });

  activeBattles.delete(battleState.id);
  userToBattleId.delete(battleState.p1.userId);
  userToBattleId.delete(battleState.p2.userId);
  broadcastOnlineList();
}

function handleWsMessage(conn: ClientConn, raw: string): void {
  let msg: ClientWsMessage;
  try {
    msg = JSON.parse(raw) as ClientWsMessage;
  } catch {
    sendJson(conn.ws, { type: 'error', message: 'Érvénytelen üzenetformátum.' });
    return;
  }

  if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

  if (msg.type === 'ping') {
    sendJson(conn.ws, { type: 'pong', serverTime: Date.now() });
    return;
  }

  if (msg.type === 'auth') {
    const user = getUserBySessionToken(msg.token);
    if (!user) {
      sendJson(conn.ws, { type: 'auth:error', error: 'Érvénytelen vagy lejárt munkamenet.' });
      return;
    }

    // Replace existing socket for same user cleanly
    const existing = clientsByUserId.get(user.id);
    if (existing && existing.ws !== conn.ws) {
      removeFromCurrentZone(existing);
      try {
        existing.ws.close(1000, 'Új kapcsolat');
      } catch {
        // ignore
      }
    }

    conn.user = user;
    clientsByUserId.set(user.id, conn);
    sendJson(conn.ws, { type: 'auth:ok', user });
    broadcastOnlineList();

    // If reconnecting during an active PvP battle, restore state!
    const existingBattleId = userToBattleId.get(user.id);
    if (existingBattleId) {
      const battle = activeBattles.get(existingBattleId);
      if (battle && !battle.ended) {
        const participant = battle.p1.userId === user.id ? battle.p1 : battle.p2;
        const opp = battle.p1.userId === user.id ? battle.p2 : battle.p1;
        participant.disconnected = false;
        if (participant.disconnectTimer) {
          clearTimeout(participant.disconnectTimer);
          participant.disconnectTimer = null;
        }
        sendJson(conn.ws, { type: 'pvp:start', view: buildPvpViewForUser(battle, user.id) });
        sendToUser(opp.userId, { type: 'pvp:update', view: buildPvpViewForUser(battle, opp.userId) });
      }
    }
    return;
  }

  // Every other event requires auth
  if (!conn.user) {
    sendJson(conn.ws, { type: 'error', message: 'Előbb jelentkezz be!' });
    return;
  }

  const user = conn.user;

  if (msg.type === 'world:join') {
    if (!VALID_ZONE_IDS.has(msg.zoneId)) return;
    removeFromCurrentZone(conn);

    const safeX = Number.isFinite(msg.x) ? Math.max(0, Math.min(80, msg.x)) : 2;
    const safeY = Number.isFinite(msg.y) ? Math.max(0, Math.min(40, msg.y)) : 8;
    const safeDir = VALID_DIRS.has(msg.dir8) ? msg.dir8 : 'south-east';
    const presence: ZonePlayerPresence = {
      userId: user.id,
      username: user.username,
      rating: user.rating,
      zoneId: msg.zoneId,
      x: safeX,
      y: safeY,
      facing: msg.facing === 'left' ? 'left' : 'right',
      dir8: safeDir,
      isMoving: false,
      appearance: sanitizeAppearance(msg.appearance),
      inBattle: userToBattleId.has(user.id),
      updatedAt: Date.now()
    };

    conn.presence = presence;
    let set = zoneMembers.get(msg.zoneId);
    if (!set) {
      set = new Set();
      zoneMembers.set(msg.zoneId, set);
    }
    set.add(user.id);

    const players: ZonePlayerPresence[] = [];
    for (const uid of set) {
      if (uid === user.id) continue;
      const peer = clientsByUserId.get(uid);
      if (peer?.presence) players.push(peer.presence);
    }

    sendJson(conn.ws, {
      type: 'world:snapshot',
      zoneId: msg.zoneId,
      players,
      onlinePlayers: getOnlinePlayersSummary(),
      messages: getRecentZoneMessages(msg.zoneId, 30)
    });

    broadcastToZone(msg.zoneId, { type: 'world:player_joined', player: presence }, user.id);
    broadcastOnlineList();
    return;
  }

  if (msg.type === 'player:move') {
    if (!conn.presence) return;
    const now = Date.now();
    if (now - conn.lastMoveAt < 50) return; // cap at 20 Hz
    conn.lastMoveAt = now;

    const safeX = Number.isFinite(msg.x) ? Math.max(0, Math.min(80, msg.x)) : conn.presence.x;
    const safeY = Number.isFinite(msg.y) ? Math.max(0, Math.min(40, msg.y)) : conn.presence.y;
    const safeFacing = msg.facing === 'left' ? 'left' : 'right';
    const safeDir = VALID_DIRS.has(msg.dir8) ? msg.dir8 : conn.presence.dir8;
    const safeMoving = Boolean(msg.isMoving);

    conn.presence.x = safeX;
    conn.presence.y = safeY;
    conn.presence.facing = safeFacing;
    conn.presence.dir8 = safeDir;
    conn.presence.isMoving = safeMoving;
    conn.presence.updatedAt = now;

    broadcastToZone(
      conn.presence.zoneId,
      {
        type: 'world:player_moved',
        userId: user.id,
        x: safeX,
        y: safeY,
        facing: safeFacing,
        dir8: safeDir,
        isMoving: safeMoving
      },
      user.id
    );
    return;
  }

  if (msg.type === 'player:appearance') {
    if (!conn.presence) return;
    const appearance = sanitizeAppearance(msg.appearance);
    conn.presence.appearance = appearance;
    broadcastToZone(
      conn.presence.zoneId,
      { type: 'world:player_appearance', userId: user.id, appearance },
      user.id
    );
    return;
  }

  if (msg.type === 'chat:send') {
    if (!conn.presence) {
      sendJson(conn.ws, { type: 'error', message: 'Lépj be egy zónába a chaten való íráshoz.' });
      return;
    }
    const now = Date.now();
    if (now - conn.lastChatAt < 700) {
      sendJson(conn.ws, { type: 'error', message: 'Túl gyorsan írsz, várj egy pillanatot!' });
      return;
    }
    if (typeof msg.message !== 'string') return;
    const clean = msg.message.trim();
    if (!clean) return;
    conn.lastChatAt = now;

    const savedMsg = insertChatMessage(conn.presence.zoneId, user.id, user.username, clean);
    broadcastToZone(conn.presence.zoneId, { type: 'chat:message', message: savedMsg });
    return;
  }

  if (msg.type === 'pvp:challenge') {
    const targetId = typeof msg.targetUserId === 'string' ? msg.targetUserId : '';
    if (!targetId || targetId === user.id) return;

    const targetConn = clientsByUserId.get(targetId);
    if (!targetConn?.user) {
      sendJson(conn.ws, { type: 'error', message: 'A játékos jelenleg nem online.' });
      return;
    }
    if (userToBattleId.has(user.id) || userToBattleId.has(targetId)) {
      sendJson(conn.ws, { type: 'error', message: 'Valamelyik fél már csatában van.' });
      return;
    }

    const mySave = loadCloudData(user.id).save;
    if (extractValidTeamFromSave(mySave).length === 0) {
      sendJson(conn.ws, {
        type: 'error',
        message: 'Párbaj előtt mentsd el a csapatodat a felhőbe (Online menü → Mentés felhőbe)!'
      });
      return;
    }

    const inviteId = crypto.randomUUID();
    const expiresAt = Date.now() + 30_000;
    const timer = setTimeout(() => {
      pendingInvites.delete(inviteId);
    }, 30_000);

    pendingInvites.set(inviteId, {
      inviteId,
      fromUserId: user.id,
      toUserId: targetId,
      expiresAt,
      timer
    });

    sendJson(conn.ws, {
      type: 'pvp:invite_sent',
      targetUsername: targetConn.user.username,
      inviteId,
      expiresAt
    });
    sendJson(targetConn.ws, {
      type: 'pvp:invite',
      invite: {
        inviteId,
        fromUserId: user.id,
        fromUsername: user.username,
        fromRating: user.rating,
        expiresAt
      }
    });
    return;
  }

  if (msg.type === 'pvp:respond') {
    const invite = pendingInvites.get(msg.inviteId);
    if (!invite || invite.toUserId !== user.id) {
      sendJson(conn.ws, { type: 'error', message: 'A kihívás lejárt vagy érvénytelen.' });
      return;
    }
    clearTimeout(invite.timer);
    pendingInvites.delete(invite.inviteId);

    if (!msg.accept) {
      sendToUser(invite.fromUserId, { type: 'pvp:invite_declined', byUsername: user.username });
      return;
    }

    if (userToBattleId.has(invite.fromUserId) || userToBattleId.has(user.id)) {
      sendJson(conn.ws, { type: 'error', message: 'Valamelyik fél már csatában van.' });
      return;
    }

    const challenger = getUserById(invite.fromUserId);
    const defender = getUserById(user.id);
    if (!challenger || !defender || !clientsByUserId.has(challenger.id)) {
      sendJson(conn.ws, { type: 'error', message: 'A kihívó már kilépett.' });
      return;
    }

    const p1Team = extractValidTeamFromSave(loadCloudData(challenger.id).save);
    const p2Team = extractValidTeamFromSave(loadCloudData(defender.id).save);
    if (p1Team.length === 0) {
      sendToUser(challenger.id, { type: 'error', message: 'Nincs elmentett felhő-csapatod!' });
      sendJson(conn.ws, { type: 'error', message: 'A kihívónak nincs elmentett csapata.' });
      return;
    }
    if (p2Team.length === 0) {
      sendJson(conn.ws, {
        type: 'error',
        message: 'Elfogadás előtt mentsd el a csapatodat a felhőbe (Online menü → Mentés felhőbe)!'
      });
      return;
    }

    const battleState = createServerPvpBattle(challenger, p1Team, defender, p2Team);
    activeBattles.set(battleState.id, battleState);
    userToBattleId.set(challenger.id, battleState.id);
    userToBattleId.set(defender.id, battleState.id);

    const c1 = clientsByUserId.get(challenger.id);
    if (c1?.presence) {
      c1.presence.inBattle = true;
      broadcastToZone(c1.presence.zoneId, {
        type: 'world:player_battle_state',
        userId: challenger.id,
        inBattle: true
      });
    }
    const c2 = clientsByUserId.get(defender.id);
    if (c2?.presence) {
      c2.presence.inBattle = true;
      broadcastToZone(c2.presence.zoneId, {
        type: 'world:player_battle_state',
        userId: defender.id,
        inBattle: true
      });
    }

    sendToUser(challenger.id, {
      type: 'pvp:start',
      view: buildPvpViewForUser(battleState, challenger.id)
    });
    sendToUser(defender.id, {
      type: 'pvp:start',
      view: buildPvpViewForUser(battleState, defender.id)
    });
    broadcastOnlineList();
    return;
  }

  if (msg.type === 'pvp:action') {
    const battleState = activeBattles.get(msg.battleId);
    if (!battleState) {
      sendJson(conn.ws, { type: 'error', message: 'A csata nem található.' });
      return;
    }
    const res = submitPvpAction(battleState, user.id, msg.actionType, msg.index);
    if (!res.ok) {
      sendJson(conn.ws, { type: 'error', message: res.error });
      return;
    }
    if (res.ended) {
      finalizeBattle(battleState, battleState.winnerUserId, battleState.endReason || 'ko');
      return;
    }
    sendToUser(battleState.p1.userId, {
      type: 'pvp:update',
      view: buildPvpViewForUser(battleState, battleState.p1.userId)
    });
    sendToUser(battleState.p2.userId, {
      type: 'pvp:update',
      view: buildPvpViewForUser(battleState, battleState.p2.userId)
    });
    return;
  }

  if (msg.type === 'pvp:forfeit') {
    const battleState = activeBattles.get(msg.battleId);
    if (!battleState || battleState.ended) return;
    if (battleState.p1.userId !== user.id && battleState.p2.userId !== user.id) return;
    const winnerId =
      battleState.p1.userId === user.id ? battleState.p2.userId : battleState.p1.userId;
    finalizeBattle(battleState, winnerId, 'forfeit');
  }
}

async function startServer() {
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true, maxPayload: 32 * 1024 });

  server.on('upgrade', (req, socket, head) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      if (url.pathname === '/ws') {
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req);
        });
      }
    } catch {
      socket.on('error', () => {});
    }
  });

  wss.on('connection', (ws) => {
    const conn: ClientConn = {
      ws,
      user: null,
      presence: null,
      lastMoveAt: 0,
      lastChatAt: 0
    };

    ws.on('message', (data) => {
      handleWsMessage(conn, typeof data === 'string' ? data : data.toString('utf8'));
    });

    ws.on('close', () => {
      if (conn.user) {
        const uid = conn.user.id;
        // Only remove if this exact socket is still registered
        if (clientsByUserId.get(uid)?.ws === ws) {
          removeFromCurrentZone(conn);
          clientsByUserId.delete(uid);
          broadcastOnlineList();

          const battleId = userToBattleId.get(uid);
          if (battleId) {
            const battle = activeBattles.get(battleId);
            if (battle && !battle.ended) {
              const participant = battle.p1.userId === uid ? battle.p1 : battle.p2;
              const opp = battle.p1.userId === uid ? battle.p2 : battle.p1;
              participant.disconnected = true;
              sendToUser(opp.userId, {
                type: 'pvp:update',
                view: buildPvpViewForUser(battle, opp.userId)
              });
              participant.disconnectTimer = setTimeout(() => {
                if (!battle.ended && participant.disconnected) {
                  finalizeBattle(battle, opp.userId, 'disconnect');
                }
              }, 15_000);
            }
          }
        }
      }
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server, path: '/__vite_hmr' },
        watch: null
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/^(?!\/api|\/ws).*/, (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  // Periodic cleanup of expired sessions
  setInterval(() => {
    try {
      pruneExpiredSessions();
    } catch {
      // ignore
    }
  }, 1000 * 60 * 30);

  server.listen(PORT, HOST, () => {
    console.log(`[Csövimon Online] Szerver fut: http://${HOST}:${PORT} (WS: /ws, SQLite: data/csovimon.sqlite)`);
  });
}

void startServer();
