import type { TrackerState } from '../types/habit';
import { createInitialState, parseImportedState } from './habitLogic';

export const STATE_STORAGE_KEY = 'ritme_harian_state_v1';
export const AUTH_STORAGE_KEY = 'ritme_harian_auth_v1';

export function loadTrackerState(): TrackerState {
  if (typeof window === 'undefined') {
    return createInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = parseImportedState(raw);
    if (!parsed) {
      const initial = createInitialState();
      window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function saveTrackerState(state: TrackerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or restricted environment
  }
}

export function loadAuthSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return true;
    }
    return window.localStorage.getItem(AUTH_STORAGE_KEY) === 'authenticated';
  } catch {
    return false;
  }
}

export function saveAuthSession(isAuthenticated: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (isAuthenticated) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, 'authenticated');
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage error
  }
}
