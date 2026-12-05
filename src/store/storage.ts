import Storage from 'expo-sqlite/kv-store';

/** Synchronous key/value storage backed by SQLite on native platforms. */
export function readStoredValue(key: string): string | null {
  return Storage.getItemSync(key);
}

export function writeStoredValue(key: string, value: string) {
  Storage.setItemSync(key, value);
}
