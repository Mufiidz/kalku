import { createEffect, createStore } from 'solid-js';
import type { HistoryEntry } from './calculators';

const STORAGE_KEY = 'kalku.history.v1';
const MAX_ENTRIES = 60;

function readHistory(): HistoryEntry[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isHistoryEntry).slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) return false;
  const entry = value as Partial<HistoryEntry>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.calculatorId === 'string' &&
    typeof entry.calculatorName === 'string' &&
    typeof entry.createdAt === 'string' &&
    typeof entry.headlineValue === 'string' &&
    Array.isArray(entry.rows) &&
    Array.isArray(entry.inputs)
  );
}

const [history, setHistory] = createStore<{ items: HistoryEntry[] }>({
  items: readHistory(),
});

export { history };

export const historyActions = {
  add(entry: HistoryEntry) {
    setHistory((draft) => {
      draft.items.unshift(entry);
      if (draft.items.length > MAX_ENTRIES) {
        draft.items.splice(MAX_ENTRIES);
      }
    });
  },
  /** Perbarui catatan yang sudah ada tanpa membuat entri baru. */
  update(id: string, entry: HistoryEntry) {
    setHistory((draft) => {
      const index = draft.items.findIndex((item) => item.id === id);
      if (index < 0) return;
      const current = draft.items[index];
      draft.items[index] = {
        ...entry,
        id: current.id,
        createdAt: current.createdAt,
      };
    });
  },
  remove(id: string) {
    setHistory((draft) => {
      const index = draft.items.findIndex((item) => item.id === id);
      if (index >= 0) draft.items.splice(index, 1);
    });
  },
  clear() {
    setHistory((draft) => {
      draft.items = [];
    });
  },
};

let persistenceStarted = false;

/**
 * Menyinkronkan store ke localStorage. Dipanggil sekali dari root App,
 * sehingga efeknya punya owner dan tidak jalan di luar reactive scope.
 */
export function initHistoryPersistence() {
  if (persistenceStarted) return;
  persistenceStarted = true;

  createEffect(
    () => JSON.stringify(history.items),
    (json) => {
      if (typeof localStorage === 'undefined') return;
      try {
        localStorage.setItem(STORAGE_KEY, json);
      } catch {
        // Penyimpanan penuh atau diblokir: biarkan aplikasi tetap berjalan.
      }
    },
  );
}
