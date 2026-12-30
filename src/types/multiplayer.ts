import type {
  CreatureType,
  PlayerAppearance,
  TcgRarityId,
  ZoneId
} from './game';
import type { HeroDir8 } from '../components/hero16BitSprite';

export interface OnlineUser {
  id: string;
  username: string;
  rating: number;
  wins: number;
  losses: number;
  createdAt: number;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  username: string;
  rating: number;
  wins: number;
  losses: number;
}

export interface ZonePlayerPresence {
  userId: string;
  username: string;
  rating: number;
  zoneId: ZoneId;
  x: number;
  y: number;
  facing: 'left' | 'right';
  dir8: HeroDir8;
  isMoving: boolean;
  appearance: PlayerAppearance;
  inBattle: boolean;
  updatedAt: number;
}

export interface OnlinePlayerSummary {
  userId: string;
  username: string;
  rating: number;
  zoneId: ZoneId;
  inBattle: boolean;
}

export interface ChatMessage {
  id: string;
  zoneId: ZoneId;
  userId: string;
  username: string;
  message: string;
  createdAt: number;
}

export interface PvpInvite {
  inviteId: string;
  fromUserId: string;
  fromUsername: string;
  fromRating: number;
  expiresAt: number;
}

export interface PvpMoveView {
  choiceIndex: number;
  moveId: string;
  name: string;
  type: CreatureType;
  category: 'physical' | 'special' | 'status';
  power: number;
  accuracy: number | true;
  pp: number;
  maxPp: number;
  disabled: boolean;
}

export interface PvpTeamMemberView {
  partyIndex: number;
  speciesId: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  fainted: boolean;
  status: string;
  shiny: boolean;
  rarity?: TcgRarityId;
  isReverseHolo?: boolean;
  active: boolean;
}

export interface PvpOpponentCreatureView {
  speciesId: string;
  name: string;
  level: number;
  hpPct: number;
  fainted: boolean;
  status: string;
  shiny: boolean;
  rarity?: TcgRarityId;
  isReverseHolo?: boolean;
  types: CreatureType[];
  boosts: Record<string, number>;
}

export interface PvpBattleView {
  battleId: string;
  turn: number;
  weatherLabel: string | null;
  opponentUserId: string;
  opponentUsername: string;
  opponentRating: number;
  myActive: PvpTeamMemberView & {
    types: CreatureType[];
    boosts: Record<string, number>;
  };
  opponentActive: PvpOpponentCreatureView;
  myTeam: PvpTeamMemberView[];
  opponentRemainingCount: number;
  opponentTotalCount: number;
  moves: PvpMoveView[];
  mustSwitch: boolean;
  trapped: boolean;
  waitingForOpponent: boolean;
  myChoiceSubmitted: boolean;
  opponentDisconnected: boolean;
  logs: string[];
  ended: boolean;
  winnerUserId: string | null;
}

export interface PvpBattleEndResult {
  battleId: string;
  winnerUserId: string | null;
  winnerUsername: string | null;
  loserUserId: string | null;
  ratingDelta: number;
  newRating: number;
  wins: number;
  losses: number;
  reason: 'ko' | 'forfeit' | 'disconnect';
  turns: number;
}

export interface ClientAuthResponse {
  token: string;
  user: OnlineUser;
}

export interface CloudSavePayload {
  save: Record<string, unknown> | null;
  updatedAt: number | null;
}

// Client -> Server WebSocket messages
export type ClientWsMessage =
  | { type: 'auth'; token: string }
  | {
      type: 'world:join';
      zoneId: ZoneId;
      x: number;
      y: number;
      facing: 'left' | 'right';
      dir8: HeroDir8;
      appearance: PlayerAppearance;
    }
  | {
      type: 'player:move';
      x: number;
      y: number;
      facing: 'left' | 'right';
      dir8: HeroDir8;
      isMoving: boolean;
    }
  | { type: 'player:appearance'; appearance: PlayerAppearance }
  | { type: 'chat:send'; message: string }
  | { type: 'pvp:challenge'; targetUserId: string }
  | { type: 'pvp:respond'; inviteId: string; accept: boolean }
  | { type: 'pvp:action'; battleId: string; actionType: 'move' | 'switch'; index: number }
  | { type: 'pvp:forfeit'; battleId: string }
  | { type: 'ping' };

// Server -> Client WebSocket messages
export type ServerWsMessage =
  | { type: 'auth:ok'; user: OnlineUser }
  | { type: 'auth:error'; error: string }
  | {
      type: 'world:snapshot';
      zoneId: ZoneId;
      players: ZonePlayerPresence[];
      onlinePlayers: OnlinePlayerSummary[];
      messages: ChatMessage[];
    }
  | { type: 'world:player_joined'; player: ZonePlayerPresence }
  | { type: 'world:player_left'; userId: string; zoneId: ZoneId }
  | {
      type: 'world:player_moved';
      userId: string;
      x: number;
      y: number;
      facing: 'left' | 'right';
      dir8: HeroDir8;
      isMoving: boolean;
    }
  | {
      type: 'world:player_appearance';
      userId: string;
      appearance: PlayerAppearance;
    }
  | { type: 'world:player_battle_state'; userId: string; inBattle: boolean }
  | { type: 'world:online_list'; onlinePlayers: OnlinePlayerSummary[] }
  | { type: 'chat:message'; message: ChatMessage }
  | { type: 'pvp:invite'; invite: PvpInvite }
  | { type: 'pvp:invite_sent'; targetUsername: string; inviteId: string; expiresAt: number }
  | { type: 'pvp:invite_declined'; byUsername: string; reason?: string }
  | { type: 'pvp:start'; view: PvpBattleView }
  | { type: 'pvp:update'; view: PvpBattleView }
  | { type: 'pvp:end'; result: PvpBattleEndResult; view: PvpBattleView }
  | { type: 'error'; message: string }
  | { type: 'pong'; serverTime: number };
