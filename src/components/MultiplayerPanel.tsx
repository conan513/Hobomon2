import React, { useEffect, useRef, useState } from 'react';
import {
  CloudDownload,
  CloudUpload,
  LogOut,
  MessageSquare,
  Send,
  Swords,
  Trophy,
  User,
  Users,
  Wifi,
  WifiOff,
  X
} from 'lucide-react';
import { ZONES } from '../data/maps';
import type { ZoneId } from '../types/game';
import type {
  ChatMessage,
  LeaderboardEntry,
  OnlinePlayerSummary,
  OnlineUser,
  PvpInvite
} from '../types/multiplayer';
import type { SocketStatus } from '../utils/multiplayerClient';

type PanelTab = 'account' | 'room' | 'leaderboard';

interface MultiplayerPanelProps {
  open: boolean;
  onClose: () => void;
  user: OnlineUser | null;
  socketStatus: SocketStatus;
  currentZoneId: ZoneId;
  onlinePlayers: OnlinePlayerSummary[];
  chatMessages: ChatMessage[];
  incomingInvite: PvpInvite | null;
  cloudStatus: string | null;
  cloudUpdatedAt: number | null;
  hasLocalSave: boolean;
  leaderboard: LeaderboardEntry[];
  authBusy: boolean;
  authError: string | null;
  onLogin: (username: string, password: string) => void;
  onRegister: (username: string, password: string) => void;
  onLogout: () => void;
  onUploadSave: () => void;
  onDownloadSave: () => void;
  onSendChat: (text: string) => void;
  onChallenge: (targetUserId: string) => void;
  onRespondInvite: (inviteId: string, accept: boolean) => void;
  onRefreshLeaderboard: () => void;
}

export const MultiplayerPanel: React.FC<MultiplayerPanelProps> = ({
  open,
  onClose,
  user,
  socketStatus,
  currentZoneId,
  onlinePlayers,
  chatMessages,
  incomingInvite,
  cloudStatus,
  cloudUpdatedAt,
  hasLocalSave,
  leaderboard,
  authBusy,
  authError,
  onLogin,
  onRegister,
  onLogout,
  onUploadSave,
  onDownloadSave,
  onSendChat,
  onChallenge,
  onRespondInvite,
  onRefreshLeaderboard
}) => {
  const [tab, setTab] = useState<PanelTab>(user ? 'room' : 'account');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && user && tab === 'account') {
      // Keep user on account if they explicitly clicked it
    }
    if (open && tab === 'leaderboard') {
      onRefreshLeaderboard();
    }
  }, [open, tab, user, onRefreshLeaderboard]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatMessages.length, tab, open]);

  if (!open) return null;

  const zoneTitle = ZONES[currentZoneId]?.name || currentZoneId;
  const sameZonePlayers = onlinePlayers.filter(
    (p) => p.zoneId === currentZoneId && p.userId !== user?.id
  );
  const otherZonePlayers = onlinePlayers.filter(
    (p) => p.zoneId !== currentZoneId && p.userId !== user?.id
  );

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    if (authMode === 'login') {
      onLogin(username.trim(), password);
    } else {
      onRegister(username.trim(), password);
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    onSendChat(clean);
    setChatInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Online multiplayer menü"
      className="fixed inset-0 z-[2200] bg-[#0b1016]/75 flex items-center justify-end p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-[92vh] max-h-[860px] bg-[#17202b] border-[3px] border-[#11151b] text-[#f3ebd7] flex flex-col overflow-hidden"
        style={{ boxShadow: '8px 8px 0 #090d12' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#f2e8cf] text-[#141920] border-b-[3px] border-[#11151b] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Users className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <div className="font-comic-display font-extrabold text-2xl leading-none">
                Blaha Online
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs font-mono-num text-[#334155]">
                {socketStatus === 'connected' ? (
                  <Wifi className="w-4 h-4 text-emerald-700" />
                ) : (
                  <WifiOff className="w-4 h-4 text-rose-700" />
                )}
                <span>
                  {socketStatus === 'connected'
                    ? `Online (${onlinePlayers.length} fő)`
                    : socketStatus === 'connecting'
                    ? 'Csatlakozás…'
                    : user
                    ? 'Szétkapcsolva'
                    : 'Offline'}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bezárás"
            className="p-2.5 bg-[#1d2732] text-[#f2e8cf] hover:bg-[#f5b942] hover:text-[#11151b] border-2 border-[#11151b] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Incoming PvP invite */}
        {incomingInvite && (
          <div className="p-3 bg-[#f5b942] text-[#141920] border-b-[3px] border-[#11151b] flex items-center justify-between gap-2">
            <div className="min-w-0 text-xs">
              <div className="font-extrabold truncate">
                Párbaj-kihívás: {incomingInvite.fromUsername}
              </div>
              <div className="font-mono-num text-[11px]">Elo: {incomingInvite.fromRating}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onRespondInvite(incomingInvite.inviteId, true)}
                className="px-2.5 py-1 text-xs font-extrabold bg-emerald-700 text-white border-2 border-[#11151b] cursor-pointer"
              >
                Elfogad
              </button>
              <button
                type="button"
                onClick={() => onRespondInvite(incomingInvite.inviteId, false)}
                className="px-2 py-1 text-xs font-bold bg-[#1d2732] text-[#f2e8cf] border-2 border-[#11151b] cursor-pointer"
              >
                Elutasít
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="grid grid-cols-3 border-b-[3px] border-[#11151b] bg-[#121922]">
          <button
            type="button"
            onClick={() => setTab('room')}
            className={`py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 border-r-2 border-[#11151b] cursor-pointer ${
              tab === 'room' ? 'bg-[#f5b942] text-[#11151b]' : 'text-slate-300 hover:bg-[#1e2937]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Szoba
          </button>
          <button
            type="button"
            onClick={() => setTab('account')}
            className={`py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 border-r-2 border-[#11151b] cursor-pointer ${
              tab === 'account' ? 'bg-[#f5b942] text-[#11151b]' : 'text-slate-300 hover:bg-[#1e2937]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Fiók
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('leaderboard');
              onRefreshLeaderboard();
            }}
            className={`py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'leaderboard'
                ? 'bg-[#f5b942] text-[#11151b]'
                : 'text-slate-300 hover:bg-[#1e2937]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            Ranglista
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto flex flex-col">
          {tab === 'account' && (
            <div className="p-4 space-y-4">
              {user ? (
                <>
                  <div className="p-3 bg-[#1d2836] border-2 border-[#11151b]" style={{ boxShadow: '4px 4px 0 #0b0f14' }}>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-comic-display font-extrabold text-xl text-[#f5b942]">
                          {user.username}
                        </div>
                        <div className="font-mono-num text-xs text-slate-300 mt-0.5">
                          Elo: {user.rating} · {user.wins} győzelem / {user.losses} vereség
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onLogout}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-[#b53e32] hover:bg-[#cc4a3c] text-white border-2 border-[#11151b] cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Kilépés
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-[#1d2836] border-2 border-[#11151b] space-y-2.5">
                    <div className="font-comic-display font-bold text-sm">
                      SQLite Felhőmentés
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      A PvP párbajokhoz a szerver innen tölti be a csapatodat, így nem lehet csalni az értékekkel.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={!hasLocalSave}
                        onClick={onUploadSave}
                        className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-extrabold bg-[#f5b942] text-[#11151b] border-2 border-[#11151b] cursor-pointer disabled:opacity-45"
                      >
                        <CloudUpload className="w-4 h-4" />
                        Mentés felhőbe
                      </button>
                      <button
                        type="button"
                        onClick={onDownloadSave}
                        className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-extrabold bg-[#2c3b4d] hover:bg-[#384b61] text-[#f2e8cf] border-2 border-[#11151b] cursor-pointer"
                      >
                        <CloudDownload className="w-4 h-4" />
                        Betöltés felhőből
                      </button>
                    </div>
                    {cloudUpdatedAt && (
                      <div className="text-[11px] font-mono-num text-slate-400">
                        Utolsó felhőmentés: {new Date(cloudUpdatedAt).toLocaleString('hu-HU')}
                      </div>
                    )}
                    {cloudStatus && (
                      <div className="text-xs font-semibold text-amber-300">{cloudStatus}</div>
                    )}
                  </div>
                </>
              ) : (
                <form onSubmit={handleAuthSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className={`py-2 text-xs font-extrabold border-2 border-[#11151b] cursor-pointer ${
                        authMode === 'login'
                          ? 'bg-[#f5b942] text-[#11151b]'
                          : 'bg-[#202b38] text-slate-300'
                      }`}
                    >
                      Bejelentkezés
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('register')}
                      className={`py-2 text-xs font-extrabold border-2 border-[#11151b] cursor-pointer ${
                        authMode === 'register'
                          ? 'bg-[#f5b942] text-[#11151b]'
                          : 'bg-[#202b38] text-slate-300'
                      }`}
                    >
                      Regisztráció
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Felhasználónév (3–20 karakter)
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      maxLength={20}
                      autoComplete="username"
                      className="w-full px-3 py-2 bg-[#0f151d] border-2 border-[#11151b] text-sm text-[#f3ebd7] focus:outline-none focus:border-[#f5b942]"
                      placeholder="pl. BlahaKiraly"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Jelszó (min. 6 karakter)
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      maxLength={100}
                      autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                      className="w-full px-3 py-2 bg-[#0f151d] border-2 border-[#11151b] text-sm text-[#f3ebd7] focus:outline-none focus:border-[#f5b942]"
                      placeholder="••••••••"
                    />
                  </div>

                  {authError && (
                    <div className="px-3 py-2 bg-rose-500/20 border-2 border-rose-400/70 text-rose-200 text-xs">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-2.5 bg-[#f5b942] hover:bg-[#ffc658] text-[#11151b] font-comic-display font-extrabold text-sm border-[2.5px] border-[#11151b] cursor-pointer disabled:opacity-50"
                    style={{ boxShadow: '4px 4px 0 #11151b' }}
                  >
                    {authBusy
                      ? 'Folyamatban…'
                      : authMode === 'login'
                      ? 'Belépés az online módba'
                      : 'Fiók létrehozása'}
                  </button>
                </form>
              )}
            </div>
          )}

          {tab === 'room' && (
            <div className="flex-1 flex flex-col min-h-0">
              {!user ? (
                <div className="p-6 text-center space-y-3">
                  <p className="text-sm text-slate-300">
                    Jelentkezz be vagy regisztrálj a többi játékos látásához, a chathoz és az 1v1 PvP párbajokhoz!
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('account')}
                    className="px-5 py-2 bg-[#f5b942] text-[#11151b] font-comic-display font-extrabold border-2 border-[#11151b] cursor-pointer"
                  >
                    Fiók megnyitása
                  </button>
                </div>
              ) : (
                <>
                  {/* Players in room */}
                  <div className="p-3 border-b-2 border-[#11151b] space-y-2 max-h-48 overflow-y-auto">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      {zoneTitle} — ezen a térképen ({sameZonePlayers.length})
                    </div>
                    {sameZonePlayers.length === 0 ? (
                      <div className="text-xs text-slate-400">
                        Jelenleg nincs más játékos ezen a térképen.
                      </div>
                    ) : (
                      sameZonePlayers.map((p) => (
                        <div
                          key={p.userId}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#1e2937] border-2 border-[#11151b]"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold truncate">{p.username}</div>
                            <div className="text-[10px] font-mono-num text-slate-400">
                              Elo: {p.rating} {p.inBattle ? '· Harcban' : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={p.inBattle}
                            onClick={() => onChallenge(p.userId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-extrabold bg-[#b53e32] hover:bg-[#cc4a3c] text-white border-2 border-[#11151b] cursor-pointer disabled:opacity-40"
                          >
                            <Swords className="w-3 h-3" />
                            Párbaj
                          </button>
                        </div>
                      ))
                    )}

                    {otherZonePlayers.length > 0 && (
                      <>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pt-1">
                          Másik zónában ({otherZonePlayers.length})
                        </div>
                        {otherZonePlayers.map((p) => (
                          <div
                            key={p.userId}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#19232f] border border-[#11151b]"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{p.username}</div>
                              <div className="text-[10px] font-mono-num text-slate-400 truncate">
                                {ZONES[p.zoneId]?.name || p.zoneId} · Elo {p.rating}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={p.inBattle}
                              onClick={() => onChallenge(p.userId)}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold bg-[#2c3c4f] hover:bg-[#b53e32] text-[#f2e8cf] border border-[#11151b] cursor-pointer disabled:opacity-40"
                            >
                              <Swords className="w-3 h-3" />
                              Kihív
                            </button>
                          </div>
                        ))}
                      </>
                    )}
                  </div>

                  {/* Persistent Zone Chat */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-[#111821]">
                    {chatMessages.length === 0 ? (
                      <div className="text-xs text-slate-400 text-center py-6">
                        Még nincs üzenet ebben a zónában. Köszönj be!
                      </div>
                    ) : (
                      chatMessages.map((m) => {
                        const mine = m.userId === user.id;
                        return (
                          <div
                            key={m.id}
                            className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                          >
                            <div className="text-[10px] text-slate-400 px-1">
                              {m.username} ·{' '}
                              {new Date(m.createdAt).toLocaleTimeString('hu-HU', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                            <div
                              className={`max-w-[85%] px-2.5 py-1.5 text-xs border-2 border-[#11151b] break-words ${
                                mine
                                  ? 'bg-[#f5b942] text-[#11151b] font-semibold'
                                  : 'bg-[#1f2b38] text-[#f3ebd7]'
                              }`}
                            >
                              {m.message}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form
                    onSubmit={handleChatSubmit}
                    className="p-2.5 bg-[#17202b] border-t-2 border-[#11151b] flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      maxLength={240}
                      placeholder="Üzenet a zónába…"
                      className="flex-1 px-2.5 py-1.5 bg-[#0f151d] border-2 border-[#11151b] text-xs text-[#f3ebd7] focus:outline-none focus:border-[#f5b942]"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || socketStatus !== 'connected'}
                      className="px-3 py-1.5 bg-[#f5b942] text-[#11151b] font-bold border-2 border-[#11151b] cursor-pointer disabled:opacity-40"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </>
              )}
            </div>
          )}

          {tab === 'leaderboard' && (
            <div className="p-3 space-y-1.5">
              {leaderboard.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-6">
                  Még nincs ranglista adat.
                </div>
              ) : (
                leaderboard.map((entry) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 border-2 border-[#11151b] ${
                      entry.id === user?.id ? 'bg-[#f5b942]/20 border-[#f5b942]' : 'bg-[#1d2836]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-num text-xs font-extrabold w-6 text-[#f5b942]">
                        #{entry.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{entry.username}</div>
                        <div className="text-[10px] font-mono-num text-slate-400">
                          {entry.wins}W / {entry.losses}L
                        </div>
                      </div>
                    </div>
                    <div className="font-mono-num text-sm font-extrabold text-amber-300 shrink-0">
                      {entry.rating}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
