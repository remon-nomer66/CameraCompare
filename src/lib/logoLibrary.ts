import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'cameracompare';
const DB_VERSION = 1;
const STORE = 'logos';

export type StoredLogo = {
  id: string;
  name: string;
  blob: Blob;
  createdAt: number;
};

type LogoRecord = StoredLogo;

interface CameraCompareDBSchema {
  [STORE]: {
    key: string;
    value: LogoRecord;
    indexes: { 'by-createdAt': number };
  };
}

let dbPromise: Promise<IDBPDatabase<CameraCompareDBSchema>> | null = null;

function getDB(): Promise<IDBPDatabase<CameraCompareDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<CameraCompareDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'id' });
          store.createIndex('by-createdAt', 'createdAt');
        }
      },
    });
  }
  return dbPromise;
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `logo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const MAX_LOGO_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export class LogoTooLargeError extends Error {
  constructor(public readonly size: number) {
    super(
      `ロゴファイルが大きすぎます (${(size / 1024 / 1024).toFixed(1)} MB / 上限 ${
        MAX_LOGO_SIZE_BYTES / 1024 / 1024
      } MB)`,
    );
    this.name = 'LogoTooLargeError';
  }
}

export async function saveLogo(blob: Blob, name: string): Promise<StoredLogo> {
  if (blob.size > MAX_LOGO_SIZE_BYTES) {
    throw new LogoTooLargeError(blob.size);
  }
  const db = await getDB();
  const record: StoredLogo = {
    id: makeId(),
    name: name || 'logo',
    blob,
    createdAt: Date.now(),
  };
  await db.put(STORE, record);
  return record;
}

export async function listLogos(): Promise<StoredLogo[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex(STORE, 'by-createdAt');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteLogo(id: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORE, id);
}

export async function clearLogos(): Promise<void> {
  const db = await getDB();
  await db.clear(STORE);
}

export async function getLogo(id: string): Promise<StoredLogo | undefined> {
  const db = await getDB();
  return db.get(STORE, id);
}

const NOTICE_KEY = 'cameracompare:privacyNoticeSeen';

export function hasSeenPrivacyNotice(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage?.getItem(NOTICE_KEY) === '1';
  } catch {
    return true;
  }
}

export function markPrivacyNoticeSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.setItem(NOTICE_KEY, '1');
  } catch {
    // ignore
  }
}
