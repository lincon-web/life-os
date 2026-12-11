
const STORAGE_PREFIX = "life-os-";

export function getStorageKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`;
}

export function readStorage<T>(
  key: string,
  fallback: T
): T {
  try {
    const stored = localStorage.getItem(getStorageKey(key));

    if (stored === null) {
      return fallback;
    }

    return JSON.parse(stored) as T;
  } catch (error) {
    console.error(`Failed to read ${key}:`, error);
    return fallback;
  }
}

export function writeStorage<T>(
  key: string,
  value: T
): void {
  try {
    localStorage.setItem(
      getStorageKey(key),
      JSON.stringify(value)
    );
  } catch (error) {
    console.error(`Failed to save ${key}:`, error);
  }
}

export function removeStorage(key: string): void {
  localStorage.removeItem(getStorageKey(key));
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}