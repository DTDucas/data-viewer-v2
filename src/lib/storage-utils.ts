import { MAX_STORAGE_SIZE, STORAGE_KEY } from './constants';
/**
 * Save JSON data to localStorage with size validation
 */
export function saveToLocalStorage(data: unknown): {
  success: boolean;
  error?: string;
} {
  try {
    const jsonString = JSON.stringify(data);
    const size = new Blob([jsonString]).size;
    if (size > MAX_STORAGE_SIZE) {
      return {
        success: false,
        error: `Data size (${formatBytes(
          size
        )}) exceeds maximum allowed (${formatBytes(MAX_STORAGE_SIZE)})`,
      };
    }
    localStorage.setItem(STORAGE_KEY, jsonString);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to save to localStorage',
    };
  }
}
/**
 * Load JSON data from localStorage
 */
export function loadFromLocalStorage(): unknown | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return null;
  }
}
/**
 * Clear cached JSON data from localStorage
 */
export function clearLocalStorage(): void {
  localStorage.removeItem(STORAGE_KEY);
}
/**
 * Check available storage space
 */
export function checkStorageSize(): { used: number; available: number } {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    const used = data ? new Blob([data]).size : 0;
    return {
      used,
      available: MAX_STORAGE_SIZE - used,
    };
  } catch {
    return { used: 0, available: MAX_STORAGE_SIZE };
  }
}
/**
 * Format bytes to human-readable string
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
