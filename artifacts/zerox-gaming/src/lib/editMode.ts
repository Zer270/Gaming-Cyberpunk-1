const KEY = 'zg_edit_mode';
const EVENT = 'zg-edit-mode-change';

export function isEditMode(): boolean {
  return sessionStorage.getItem(KEY) === '1';
}

export function setEditMode(val: boolean) {
  if (val) sessionStorage.setItem(KEY, '1');
  else sessionStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: val }));
}

export function toggleEditMode() {
  setEditMode(!isEditMode());
}

export function onEditModeChange(cb: (val: boolean) => void): () => void {
  const handler = (e: Event) => cb((e as CustomEvent).detail as boolean);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
