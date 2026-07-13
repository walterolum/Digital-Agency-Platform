const STORAGE_PREFIX = 'dap_draft_';
const SAVE_DELAY = 1500;

const pendingSaves = new Map<string, number>();

export function saveDraft(generatorKey: string, data: Record<string, any>, designState: any) {
  const key = `${STORAGE_PREFIX}${generatorKey}`;
  const existing = window.setTimeout(() => {
    try {
      const payload = JSON.stringify({ data, designState, savedAt: new Date().toISOString() });
      localStorage.setItem(key, payload);
    } catch {
      // storage full - clear old drafts
      clearOldDrafts();
    }
    pendingSaves.delete(generatorKey);
  }, SAVE_DELAY);

  const prev = pendingSaves.get(generatorKey);
  if (prev) window.clearTimeout(prev);
  pendingSaves.set(generatorKey, existing);
}

export function loadDraft(generatorKey: string): { data: Record<string, any>; designState: any; savedAt: string } | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${generatorKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.data) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearDraft(generatorKey: string) {
  localStorage.removeItem(`${STORAGE_PREFIX}${generatorKey}`);
}

export function clearAllDrafts() {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
  }
  keys.forEach(k => localStorage.removeItem(k));
}

export function getDraftList(): { key: string; savedAt: string }[] {
  const list: { key: string; savedAt: string }[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(STORAGE_PREFIX)) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.savedAt) {
            list.push({ key: key.replace(STORAGE_PREFIX, ''), savedAt: parsed.savedAt });
          }
        }
      } catch {
        // skip
      }
    }
  }
  return list.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
}

function clearOldDrafts() {
  const drafts = getDraftList();
  if (drafts.length > 20) {
    drafts.slice(20).forEach(d => localStorage.removeItem(`${STORAGE_PREFIX}${d.key}`));
  }
}
