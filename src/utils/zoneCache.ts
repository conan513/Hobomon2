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

/** Strong in-memory cache of loaded & decoded HTMLImageElement instances. */
const decodedImageCache = new Map<string, HTMLImageElement>();
const inflightImageLoads = new Map<string, Promise<HTMLImageElement | null>>();
const cachedZones = new Set<ZoneId>();
const inflightZoneLoads = new Map<ZoneId, Promise<void>>();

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
        decodedImageCache.set(url, img);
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
  if (cachedZones.has(zoneId)) return true;
  const urls = getZoneAssetUrls(zoneId);
  const allReady = urls.every((u) => decodedImageCache.has(u));
  if (allReady) {
    cachedZones.add(zoneId);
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
  // From any panel floor, the elevator can reach every other panel floor directly.
  if (isPanelFloorId(zoneId)) {
    PANEL_FLOOR_IDS.forEach((fid) => {
      if (fid !== zoneId) adj.add(fid);
    });
  }
  return Array.from(adj);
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

/** Preloads the current zone's neighbors (portals + elevator floors) in memory during idle frames. */
export function preloadAdjacentZones(zoneId: ZoneId): () => void {
  const neighbors = getAdjacentZones(zoneId).filter((z) => !isZoneCached(z));
  if (neighbors.length === 0) return () => {};
  return scheduleIdle(() => {
    neighbors.forEach((z) => {
      void preloadZone(z);
    });
  }, 600);
}

/** Gently warms any remaining map backdrops into memory once nearby rooms are ready. */
export function preloadRemainingZones(priorityZoneId: ZoneId): () => void {
  const allZones = Object.keys(OVERWORLD_BACKDROPS) as ZoneId[];
  const cancelPriority = preloadAdjacentZones(priorityZoneId);

  let cancelled = false;
  const cancelRest = scheduleIdle(() => {
    if (cancelled) return;
    const rest = allZones.filter((z) => z !== priorityZoneId && !isZoneCached(z));
    // Sequential warm-up so we don't spike bandwidth/CPU during gameplay
    const step = (idx: number) => {
      if (cancelled || idx >= rest.length) return;
      void preloadZone(rest[idx]).then(() => {
        if (!cancelled) {
          window.setTimeout(() => step(idx + 1), 180);
        }
      });
    };
    step(0);
  }, 2200);

  return () => {
    cancelled = true;
    cancelPriority();
    cancelRest();
  };
}
