const KEY_HISTORY = 'halallens.history.v1';
const KEY_SETTINGS = 'halallens.settings.v1';

const DEFAULT_SETTINGS = { strict: false, showUnknown: true };

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}

export const getSettings = () => ({ ...DEFAULT_SETTINGS, ...read(KEY_SETTINGS, {}) });
export const saveSettings = (patch) => write(KEY_SETTINGS, { ...getSettings(), ...patch });

export const getHistory = () => read(KEY_HISTORY, []);
export function addToHistory(entry) {
  const list = getHistory();
  list.unshift({ ...entry, id: crypto.randomUUID(), at: Date.now() });
  write(KEY_HISTORY, list.slice(0, 200));
  return list;
}
export function clearHistory() { write(KEY_HISTORY, []); }
export function getHistoryItem(id) { return getHistory().find(h => h.id === id); }
