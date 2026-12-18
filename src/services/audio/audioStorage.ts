import type { AudioAssetRecord, VideoAudioProject } from '../../types/audio';

const DB_NAME = 'motion-studio-audio-v1';
const DB_VERSION = 1;
const ASSETS_STORE = 'assets';
const PROJECTS_STORE = 'projects';

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this environment.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ASSETS_STORE)) {
        const assetStore = db.createObjectStore(ASSETS_STORE, { keyPath: 'id' });
        assetStore.createIndex('videoId', 'videoId', { unique: false });
      }
      if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
        db.createObjectStore(PROJECTS_STORE, { keyPath: 'videoId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open audio database.'));
  });
}

export async function saveAudioAsset(record: AudioAssetRecord): Promise<void> {
  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(ASSETS_STORE, 'readwrite');
    tx.objectStore(ASSETS_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error('Failed to save audio asset.'));
  });
}

export async function getAudioAsset(
  assetId: string,
): Promise<AudioAssetRecord | undefined> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ASSETS_STORE, 'readonly');
    const req = tx.objectStore(ASSETS_STORE).get(assetId);
    req.onsuccess = () =>
      resolve(req.result as AudioAssetRecord | undefined);
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to load audio asset.'));
  });
}

export async function getAudioAssetsForVideo(
  videoId: string,
): Promise<AudioAssetRecord[]> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ASSETS_STORE, 'readonly');
    const idx = tx.objectStore(ASSETS_STORE).index('videoId');
    const req = idx.getAll(videoId);
    req.onsuccess = () =>
      resolve((req.result as AudioAssetRecord[]) ?? []);
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to load video audio assets.'));
  });
}

export async function deleteAudioAsset(assetId: string): Promise<void> {
  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(ASSETS_STORE, 'readwrite');
    tx.objectStore(ASSETS_STORE).delete(assetId);
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error('Failed to delete audio asset.'));
  });
}

export async function saveVideoAudioProject(
  project: VideoAudioProject,
): Promise<void> {
  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(PROJECTS_STORE, 'readwrite');
    tx.objectStore(PROJECTS_STORE).put(project);
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error('Failed to save audio project.'));
  });
}

export async function loadVideoAudioProject(
  videoId: string,
): Promise<VideoAudioProject | null> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROJECTS_STORE, 'readonly');
    const req = tx.objectStore(PROJECTS_STORE).get(videoId);
    req.onsuccess = () =>
      resolve((req.result as VideoAudioProject | undefined) ?? null);
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to load audio project.'));
  });
}
