import type { AppState } from "./types";

/**
 * STORAGE LAYER — the single integration point for persistence.
 *
 * Everything the app saves flows through this adapter. The default
 * implementation uses localStorage for app state and IndexedDB for
 * portfolio photos, so the app works instantly with no accounts.
 *
 * TO ADD CROSS-DEVICE SYNC IN LOVABLE:
 * Replace `LocalAdapter` with a Supabase-backed adapter that implements
 * the same `StorageAdapter` interface (state in a `family_state` table or
 * normalized tables, photos in Supabase Storage). Nothing else in the app
 * needs to change. See LOVABLE_HANDOFF.md for a ready-made prompt.
 */
export interface StorageAdapter {
  loadState(): Promise<AppState | null>;
  saveState(state: AppState): Promise<void>;
  putImage(key: string, blob: Blob): Promise<void>;
  getImage(key: string): Promise<Blob | null>;
  deleteImage(key: string): Promise<void>;
}

const STATE_KEY = "morning-loop-state-v1";
const DB_NAME = "morning-loop-images";
const DB_STORE = "images";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(DB_STORE)) {
        req.result.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

class LocalAdapter implements StorageAdapter {
  async loadState(): Promise<AppState | null> {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      return raw ? (JSON.parse(raw) as AppState) : null;
    } catch {
      return null;
    }
  }

  async saveState(state: AppState): Promise<void> {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  }

  async putImage(key: string, blob: Blob): Promise<void> {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getImage(key: string): Promise<Blob | null> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readonly");
      const req = tx.objectStore(DB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => reject(req.error);
    });
  }

  async deleteImage(key: string): Promise<void> {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

export const storage: StorageAdapter = new LocalAdapter();

/** Downscale + compress a photo before storing (max 1400px, JPEG). */
export async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1400;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, w, h);
  return new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.82)
  );
}
