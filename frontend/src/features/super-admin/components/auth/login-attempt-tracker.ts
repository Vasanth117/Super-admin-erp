"use client";

const STORAGE_KEY = "sa.login.failed_attempts";

/** Set to `true` when you want the Figma-style client lockout screen again. */
export const SA_CLIENT_LOGIN_LOCKOUT_ENABLED = false;

export const SA_LOGIN_MAX_ATTEMPTS = 5;
export const SA_LOGIN_LOCKOUT_MINUTES = 15;

type AttemptState = {
  count: number;
  lockedUntil: string | null;
};

function readState(): AttemptState {
  if (typeof window === "undefined") {
    return { count: 0, lockedUntil: null };
  }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { count: 0, lockedUntil: null };
    const parsed = JSON.parse(raw) as AttemptState;
    if (parsed.lockedUntil && Date.parse(parsed.lockedUntil) <= Date.now()) {
      return { count: 0, lockedUntil: null };
    }
    return parsed;
  } catch {
    return { count: 0, lockedUntil: null };
  }
}

function writeState(state: AttemptState): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getLoginLockout(): { locked: boolean; lockedUntil: Date | null } {
  if (!SA_CLIENT_LOGIN_LOCKOUT_ENABLED) {
    return { locked: false, lockedUntil: null };
  }
  const state = readState();
  if (!state.lockedUntil) {
    return { locked: false, lockedUntil: null };
  }
  const until = new Date(state.lockedUntil);
  if (until.getTime() <= Date.now()) {
    writeState({ count: 0, lockedUntil: null });
    return { locked: false, lockedUntil: null };
  }
  return { locked: true, lockedUntil: until };
}

export function recordFailedLoginAttempt(): {
  remaining: number;
  lockedUntil: Date | null;
} {
  if (!SA_CLIENT_LOGIN_LOCKOUT_ENABLED) {
    return { remaining: SA_LOGIN_MAX_ATTEMPTS, lockedUntil: null };
  }
  const lockout = getLoginLockout();
  if (lockout.locked) {
    return { remaining: 0, lockedUntil: lockout.lockedUntil };
  }

  const state = readState();
  const nextCount = state.count + 1;

  if (nextCount >= SA_LOGIN_MAX_ATTEMPTS) {
    const lockedUntil = new Date(Date.now() + SA_LOGIN_LOCKOUT_MINUTES * 60 * 1000);
    writeState({ count: nextCount, lockedUntil: lockedUntil.toISOString() });
    return { remaining: 0, lockedUntil };
  }

  writeState({ count: nextCount, lockedUntil: null });
  return { remaining: SA_LOGIN_MAX_ATTEMPTS - nextCount, lockedUntil: null };
}

export function clearLoginAttempts(): void {
  writeState({ count: 0, lockedUntil: null });
}