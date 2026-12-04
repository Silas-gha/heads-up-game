import type { Deck, GameSettings, ReplayClip } from '../types/game';

const CUSTOM_DECKS_KEY = 'charades.customDecks.v1';
const RECENT_DECKS_KEY = 'charades.recentDecks.v1';
const SETTINGS_KEY = 'charades.settings.v1';

const REPLAY_DB_NAME = 'charades-replays-db';
const REPLAY_STORE = 'replays';
const MAX_REPLAYS = 10;

export const MIN_ROUND_DURATION = 10;
export const MAX_ROUND_DURATION = 300;

export function clampRoundDuration(seconds: number): number {
  if (!Number.isFinite(seconds)) return 60;
  return Math.min(MAX_ROUND_DURATION, Math.max(MIN_ROUND_DURATION, Math.round(seconds)));
}

export const DEFAULT_SETTINGS: GameSettings = {
  roundDuration: 60,
  timerMode: 'countdown',
  bonusSecondsPerCorrect: 0,
  soundEnabled: true,
  tiltEnabled: true,
  cameraEnabled: false,
  layoutMode: 'sections',
};

export function loadCustomDecks(): Deck[] {
  try {
    const raw = localStorage.getItem(CUSTOM_DECKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomDecks(decks: Deck[]): void {
  localStorage.setItem(CUSTOM_DECKS_KEY, JSON.stringify(decks));
}

export function loadRecentDeckIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_DECKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushRecentDeckId(deckId: string): string[] {
  const existing = loadRecentDeckIds().filter((id) => id !== deckId);
  const next = [deckId, ...existing].slice(0, 8);
  localStorage.setItem(RECENT_DECKS_KEY, JSON.stringify(next));
  return next;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const merged = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as GameSettings;
    return {
      ...merged,
      roundDuration: clampRoundDuration(merged.roundDuration),
      timerMode: merged.timerMode === 'untimed' ? 'untimed' : 'countdown',
      bonusSecondsPerCorrect:
        merged.bonusSecondsPerCorrect === 3 || merged.bonusSecondsPerCorrect === 5
          ? merged.bonusSecondsPerCorrect
          : 0,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify({
      ...settings,
      roundDuration: clampRoundDuration(settings.roundDuration),
    })
  );
}

function openReplayDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const req = indexedDB.open(REPLAY_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(REPLAY_STORE)) {
        db.createObjectStore(REPLAY_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveReplayClip(clip: ReplayClip): Promise<void> {
  try {
    const db = await openReplayDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(REPLAY_STORE, 'readwrite');
      tx.objectStore(REPLAY_STORE).put(clip);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    const all = await loadReplayClips();
    if (all.length > MAX_REPLAYS) {
      const toDelete = all.slice(MAX_REPLAYS);
      const tx = db.transaction(REPLAY_STORE, 'readwrite');
      const store = tx.objectStore(REPLAY_STORE);
      for (const old of toDelete) {
        store.delete(old.id);
      }
    }
    db.close();
  } catch {
    // Ignore storage errors if IndexedDB is blocked in private mode
  }
}

export async function loadReplayClips(): Promise<ReplayClip[]> {
  try {
    const db = await openReplayDb();
    const clips = await new Promise<ReplayClip[]>((resolve, reject) => {
      const tx = db.transaction(REPLAY_STORE, 'readonly');
      const req = tx.objectStore(REPLAY_STORE).getAll();
      req.onsuccess = () => resolve((req.result as ReplayClip[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return clips.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function deleteReplayClip(id: string): Promise<void> {
  try {
    const db = await openReplayDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(REPLAY_STORE, 'readwrite');
      tx.objectStore(REPLAY_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}
