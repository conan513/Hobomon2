import { ZONES } from '../data/maps';
import { ZoneId } from '../types/game';
import {
  BEDROOM_WINDOW_DAY_IMG,
  OVERWORLD_BACKDROPS,
  PANEL_GARAGES_CLOSED_IMG,
  PANEL_STORAGE_OPEN_IMG
} from './hdAssets';
import { PANEL_FLOOR_IDS, isPanelFloorId } from '../components/ElevatorSystem';

export interface ZoneTransitionMeta {
  code: string;
  title: string;
  subtitle: string;
}

/** Short, authentic Hungarian headers shown on the loading cover when switching rooms. */
const ZONE_TRANSITION_META: Record<ZoneId, ZoneTransitionMeta> = {
  room: {
    code: 'LAKÁS 17',
    title: 'SAJÁT SZOBA',
    subtitle: '4. emelet · Otthoni menedék'
  },
  bathroom: {
    code: 'LAKÁS 17',
    title: 'FÜRDŐSZOBA',
    subtitle: 'Csap, tükör és neoncső'
  },
  panel: {
    code: 'IV. EM.',
    title: '4. EMELETI FOLYOSÓ',
    subtitle: 'Panelház · 17–18-as ajtók'
  },
  panel_f3: {
    code: 'III. EM.',
    title: '3. EMELETI FOLYOSÓ',
    subtitle: 'Lépcsőházi pihenő'
  },
  panel_lift: {
    code: 'II. EM.',
    title: '2. EMELETI LIFTTÉR',
    subtitle: 'Eltorlaszolt lépcsőház'
  },
  panel_lobby: {
    code: 'FSZT.',
    title: 'PANEL ELŐTÉR',
    subtitle: 'Kapualj és kijárat az udvarra'
  },
  panel_courtyard: {
    code: 'UDVAR',
    title: 'PANELHÁZ ELŐTTI TÉR',
    subtitle: 'Kapualj, járdák és út a játszótérre'
  },
  panel_storage: {
    code: 'TÁROLÓ',
    title: 'SZEMETES & ÉRTÉKTÁROLÓ',
    subtitle: 'Tároló és a jelöletlen pincei zugkocsma bejárata'
  },
  panel_zugkocsma: {
    code: 'PINCE',
    title: 'ZUGKOCSMA',
    subtitle: 'Cigifüst, zenegép és csapolt fröccs (05:00–10:00, 14:00–24:00)'
  },
  panel_parking: {
    code: 'PARKOLÓ',
    title: 'LAKÓTELEPI PARKOLÓ',
    subtitle: 'Udvari kerítés, út fel a garázsokhoz és trafik'
  },
  panel_garages: {
    code: 'GARÁZSOK',
    title: 'GARÁZSSOR',
    subtitle: 'Kétoldali garázs köz, olajtócsa és 4-es garázs'
  },
  panel_garage4: {
    code: 'ZACIS',
    title: '4-ES GARÁZS · ZACIS',
    subtitle: 'Csak éjjel nyitva (22:00–05:00) · Mindent megvesz áron alul'
  },
  panel_trafik: {
    code: '18+ TRAFIK',
    title: 'NEMZETI DOHÁNYBOLT',
    subtitle: 'Pult, sorsjegyek és hűtött italok'
  },
  panel_playground: {
    code: 'JÁTSZÓ',
    title: 'PANEL ELŐTTI JÁTSZÓTÉR',
    subtitle: 'Mászóka, hinta és kijárat a Blahára'
  },
  blaha: {
    code: 'VIII. KER.',
    title: 'BLAHA LUJZA TÉR',
    subtitle: 'Aluljáró, villamos és éjszakai fény'
  },
  kobanya: {
    code: 'X. KER.',
    title: 'KŐBÁNYA-ALSÓ',
    subtitle: 'Ipari övezet és raktárudvar'
  },
  hortobagy: {
    code: 'PUSZTA',
    title: 'HORTOBÁGY',
    subtitle: 'Végtelen róna és naplemente'
  },
  matra_balaton: {
    code: 'MISZTIK',
    title: 'MÁTRA & BALATON',
    subtitle: 'Ködös bércek és víztükör'
  }
};

export function getZoneTransitionMeta(zoneId: ZoneId): ZoneTransitionMeta {
  const meta = ZONE_TRANSITION_META[zoneId];
  if (meta) return meta;
  return {
    code: 'TÉRKÉP',
    title: ZONES[zoneId].name.toUpperCase(),
    subtitle: ZONES[zoneId].subtitle
  };
}

/** Bounded LRU cache of loaded & decoded HTMLImageElement instances to keep RAM usage reasonable. */
const MAX_CACHED_IMAGES = 10;
const decodedImageCache = new Map<string, HTMLImageElement>();
const inflightImageLoads = new Map<string, Promise<HTMLImageElement | null>>();
const cachedZones = new Set<ZoneId>();
const inflightZoneLoads = new Map<ZoneId, Promise<void>>();

function touchDecodedImage(url: string, img: HTMLImageElement): void {
  decodedImageCache.delete(url);
  decodedImageCache.set(url, img);
  while (decodedImageCache.size > MAX_CACHED_IMAGES) {
    const oldestKey = decodedImageCache.keys().next().value;
    if (oldestKey === undefined) break;
    decodedImageCache.delete(oldestKey);
    // Invalidate any zone whose backdrop was evicted
    cachedZones.forEach((zid) => {
      if (!getZoneAssetUrls(zid).every((u) => decodedImageCache.has(u))) {
        cachedZones.delete(zid);
      }
    });
  }
}

function getZoneAssetUrls(zoneId: ZoneId): string[] {
  const urls: string[] = [OVERWORLD_BACKDROPS[zoneId]];
  if (zoneId === 'room') {
    urls.push(BEDROOM_WINDOW_DAY_IMG);
  }
  if (zoneId === 'panel_garages') {
    urls.push(PANEL_GARAGES_CLOSED_IMG);
  }
  if (zoneId === 'panel_storage') {
    urls.push(PANEL_STORAGE_OPEN_IMG);
  }
  return urls.filter(Boolean);
}

function loadAndDecodeImage(url: string): Promise<HTMLImageElement | null> {
  const existing = decodedImageCache.get(url);
  if (existing) {
    touchDecodedImage(url, existing);
    return Promise.resolve(existing);
  }
  const inflight = inflightImageLoads.get(url);
  if (inflight) {
    return inflight;
  }

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      inflightImageLoads.delete(url);
      if (ok) {
        touchDecodedImage(url, img);
        resolve(img);
      } else {
        resolve(null);
      }
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(true)).catch(() => finish(true));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(true)).catch(() => finish(true));
      } else {
        finish(true);
      }
    }
  });

  inflightImageLoads.set(url, promise);
  return promise;
}

/** True if all bitmap assets for the target zone are already decoded in memory. */
export function isZoneCached(zoneId: ZoneId): boolean {
  const urls = getZoneAssetUrls(zoneId);
  const allReady = urls.every((u) => decodedImageCache.has(u));
  if (allReady) {
    cachedZones.add(zoneId);
  } else {
    cachedZones.delete(zoneId);
  }
  return allReady;
}

/** Loads & decodes an arbitrary list of image URLs and reports real progress (0..1). */
export function preloadImageAssets(
  urls: string[],
  onProgress?: (ratio: number, loaded: number, total: number) => void
): Promise<void> {
  const unique = Array.from(new Set(urls.filter(Boolean)));
  if (unique.length === 0) {
    onProgress?.(1, 0, 0);
    return Promise.resolve();
  }
  let loaded = 0;
  onProgress?.(0, 0, unique.length);
  return Promise.all(
    unique.map((url) =>
      loadAndDecodeImage(url).then(() => {
        loaded += 1;
        onProgress?.(loaded / unique.length, loaded, unique.length);
      })
    )
  ).then(() => undefined);
}

/** Loads & decodes a zone's images into memory and retains references so room switches never flash blank. */
export function preloadZone(zoneId: ZoneId): Promise<void> {
  if (isZoneCached(zoneId)) {
    // Refresh LRU order for this zone's assets
    getZoneAssetUrls(zoneId).forEach((u) => {
      const hit = decodedImageCache.get(u);
      if (hit) touchDecodedImage(u, hit);
    });
    return Promise.resolve();
  }
  const inflight = inflightZoneLoads.get(zoneId);
  if (inflight) {
    return inflight;
  }

  const urls = getZoneAssetUrls(zoneId);
  const promise = Promise.all(urls.map(loadAndDecodeImage)).then((results) => {
    inflightZoneLoads.delete(zoneId);
    if (results.every((img) => img !== null)) {
      cachedZones.add(zoneId);
    }
  });

  inflightZoneLoads.set(zoneId, promise);
  return promise;
}

function getAdjacentZones(zoneId: ZoneId): ZoneId[] {
  const adj = new Set<ZoneId>();
  const zone = ZONES[zoneId];
  zone?.portals.forEach((p) => {
    if (p.targetZone !== zoneId) adj.add(p.targetZone);
  });
  // From any panel floor, prioritize elevator-accessible floors next
  if (isPanelFloorId(zoneId)) {
    PANEL_FLOOR_IDS.forEach((fid) => {
      if (fid !== zoneId) adj.add(fid);
    });
  }
  return Array.from(adj).slice(0, 4);
}

/** Runs low-priority background work without stalling active gameplay frames. */
function scheduleIdle(fn: () => void, timeoutMs: number): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof win.requestIdleCallback === 'function') {
    const id = win.requestIdleCallback(fn, { timeout: timeoutMs });
    return () => win.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(fn, Math.min(250, timeoutMs));
  return () => window.clearTimeout(id);
}

/** Preloads up to 4 nearest neighbors (portals + elevator floors) sequentially during idle frames. */
export function preloadAdjacentZones(zoneId: ZoneId): () => void {
  const neighbors = getAdjacentZones(zoneId).filter((z) => !isZoneCached(z));
  if (neighbors.length === 0) return () => {};
  let cancelled = false;
  let stepTimer: number | null = null;
  const cancelIdle = scheduleIdle(() => {
    const step = (idx: number) => {
      if (cancelled || idx >= neighbors.length) return;
      void preloadZone(neighbors[idx]).then(() => {
        if (!cancelled) {
          stepTimer = window.setTimeout(() => step(idx + 1), 160);
        }
      });
    };
    step(0);
  }, 800);
  return () => {
    cancelled = true;
    cancelIdle();
    if (stepTimer !== null) window.clearTimeout(stepTimer);
  };
}

/** Kept for API compatibility; warms only nearby rooms instead of decoding every map into RAM. */
export function preloadRemainingZones(priorityZoneId: ZoneId): () => void {
  return preloadAdjacentZones(priorityZoneId);
}
