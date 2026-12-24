import type { HistoryEntry } from '../types';

const STORAGE_KEY = 'sellertext_history_v1';
const MAX_ITEMS = 60;

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.card === 'object' &&
        item.card !== null,
    );
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): { ok: boolean; error?: string } {
  const trimmed = entries.slice(0, MAX_ITEMS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    return { ok: true };
  } catch {
    try {
      // Fallback: keep newest entries without overflowing quota
      const reduced = trimmed.slice(0, 20);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reduced));
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Недостаточно памяти в браузере. Удалите старые карточки из истории.',
      };
    }
  }
}
