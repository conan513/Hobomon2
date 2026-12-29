import type {
  ClientAuthResponse,
  ClientWsMessage,
  CloudSavePayload,
  LeaderboardEntry,
  OnlineUser,
  ServerWsMessage
} from '../types/multiplayer';

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, {
    ...options,
    headers
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `HTTP ${res.status}`);
  }
  return data as T;
}

export const multiplayerApi = {
  register(username: string, password: string): Promise<ClientAuthResponse> {
    return apiRequest<ClientAuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },
  login(username: string, password: string): Promise<ClientAuthResponse> {
    return apiRequest<ClientAuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },
  logout(token: string): Promise<{ ok: boolean }> {
    return apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, token);
  },
  me(token: string): Promise<{ user: OnlineUser }> {
    return apiRequest<{ user: OnlineUser }>('/api/auth/me', {}, token);
  },
  loadSave(token: string): Promise<CloudSavePayload> {
    return apiRequest<CloudSavePayload>('/api/save', {}, token);
  },
  uploadSave(token: string, save: Record<string, unknown>): Promise<{ ok: boolean; updatedAt: number }> {
    return apiRequest<{ ok: boolean; updatedAt: number }>(
      '/api/save',
      {
        method: 'PUT',
        body: JSON.stringify({ save })
      },
      token
    );
  },
  leaderboard(): Promise<{ entries: LeaderboardEntry[] }> {
    return apiRequest<{ entries: LeaderboardEntry[] }>('/api/leaderboard');
  }
};

export type SocketStatus = 'disconnected' | 'connecting' | 'connected';

export class MultiplayerSocket {
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private shouldReconnect = false;
  private reconnectAttempt = 0;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private onMessageCb: (msg: ServerWsMessage) => void;
  private onStatusCb: (status: SocketStatus) => void;

  constructor(
    onMessage: (msg: ServerWsMessage) => void,
    onStatus: (status: SocketStatus) => void
  ) {
    this.onMessageCb = onMessage;
    this.onStatusCb = onStatus;
  }

  connect(token: string): void {
    this.token = token;
    this.shouldReconnect = true;
    this.clearTimers();
    this.openSocket();
  }

  disconnect(): void {
    this.shouldReconnect = false;
    this.token = null;
    this.clearTimers();
    if (this.ws) {
      try {
        this.ws.close(1000, 'Kilépés');
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.onStatusCb('disconnected');
  }

  send(msg: ClientWsMessage): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(JSON.stringify(msg));
      return true;
    } catch {
      return false;
    }
  }

  private clearTimers(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private openSocket(): void {
    if (!this.token) return;
    this.onStatusCb('connecting');

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    this.ws = ws;

    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.reconnectAttempt = 0;
      this.onStatusCb('connected');
      if (this.token) {
        this.send({ type: 'auth', token: this.token });
      }
      this.pingTimer = window.setInterval(() => {
        this.send({ type: 'ping' });
      }, 25_000);
    };

    ws.onmessage = (event) => {
      if (this.ws !== ws) return;
      try {
        const parsed = JSON.parse(String(event.data)) as ServerWsMessage;
        this.onMessageCb(parsed);
      } catch {
        // ignore malformed server frame
      }
    };

    ws.onerror = () => {
      // close event handles reconnect
    };

    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ws = null;
      if (this.pingTimer !== null) {
        window.clearInterval(this.pingTimer);
        this.pingTimer = null;
      }
      if (!this.shouldReconnect || !this.token) {
        this.onStatusCb('disconnected');
        return;
      }
      this.onStatusCb('connecting');
      const delay = Math.min(10_000, 1000 * Math.pow(1.6, this.reconnectAttempt));
      this.reconnectAttempt += 1;
      this.reconnectTimer = window.setTimeout(() => this.openSocket(), delay);
    };
  }
}
