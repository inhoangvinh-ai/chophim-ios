/** Web fallback for the native SQLite store (used by Expo web / static export). */
export function readStoredValue(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeStoredValue(key: string, value: string) {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Private browsing or a disabled storage API: keep the in-memory store only.
  }
}
