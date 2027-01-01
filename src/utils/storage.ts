import type { TrackerState } from '../types/habit';
import { AUTH_ACCOUNTS, createInitialState, parseImportedState } from './habitLogic';

export const STATE_STORAGE_KEY = 'ritme_harian_state_v1';
export const AUTH_STORAGE_KEY = 'ritme_harian_auth_v1';
export const AUTH_USER_STORAGE_KEY = 'ritme_harian_auth_user_v1';

export interface SessionUser {
  username: string;
  displayName: string;
  initial: string;
}

function getStateStorageKey(username?: string): string {
  if (!username || username === 'surya') {
    return STATE_STORAGE_KEY;
  }
  return `ritme_harian_state_${username}_v1`;
}

export function loadTrackerState(username?: string): TrackerState {
  if (typeof window === 'undefined') {
    return createInitialState();
  }
  const key = getStateStorageKey(username);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const initial = createInitialState();
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const parsed = parseImportedState(raw);
    if (!parsed) {
      const initial = createInitialState();
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function saveTrackerState(state: TrackerState, username?: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStateStorageKey(username), JSON.stringify(state));
  } catch {
    // Storage quota full or restricted environment
  }
}

export function loadAuthUser(): SessionUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const defaultAcc = AUTH_ACCOUNTS[0];
      return {
        username: defaultAcc.username,
        displayName: defaultAcc.displayName,
        initial: defaultAcc.initial,
      };
    }
    const isAuthed = window.localStorage.getItem(AUTH_STORAGE_KEY) === 'authenticated';
    if (!isAuthed) return null;

    const storedUsername = window.localStorage.getItem(AUTH_USER_STORAGE_KEY) || 'surya';
    const matched = AUTH_ACCOUNTS.find((acc) => acc.username === storedUsername) ?? AUTH_ACCOUNTS[0];
    return {
      username: matched.username,
      displayName: matched.displayName,
      initial: matched.initial,
    };
  } catch {
    return null;
  }
}

export function loadAuthSession(): boolean {
  return loadAuthUser() !== null;
}

export function saveAuthSession(user: SessionUser | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, 'authenticated');
      window.localStorage.setItem(AUTH_USER_STORAGE_KEY, user.username);
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage error
  }
}
