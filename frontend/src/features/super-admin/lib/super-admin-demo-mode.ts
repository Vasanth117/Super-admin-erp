"use client";

import { COLLEGE_ADMIN_DEMO_VIEW_SESSION_KEY } from "@/lib/demo-mode/college-admin-demo-mode";

/** Persisted preference (Super Admin shell). */
export const SUPER_ADMIN_DEMO_MODE_STORAGE_KEY = "sa.demo-mode";
export const SUPER_ADMIN_DEMO_MODE_EVENT = "super-admin-demo-mode";

/** Legacy session-only key (migrated to storage + demo view session). */
const LEGACY_SESSION_KEY = "sa.demo-mode";

function syncDemoCollegeViewSession(enabled: boolean): void {
  if (typeof window === "undefined" || typeof sessionStorage === "undefined") {
    return;
  }
  try {
    if (enabled) {
      sessionStorage.setItem(COLLEGE_ADMIN_DEMO_VIEW_SESSION_KEY, "1");
    } else {
      sessionStorage.removeItem(COLLEGE_ADMIN_DEMO_VIEW_SESSION_KEY);
    }
  } catch {
    /* ignore */
  }
}

export function readSuperAdminDemoMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stored = localStorage.getItem(SUPER_ADMIN_DEMO_MODE_STORAGE_KEY);
    if (stored !== null) {
      return stored === "1";
    }
    const legacy = sessionStorage.getItem(LEGACY_SESSION_KEY);
    if (legacy === "1") {
      writeSuperAdminDemoMode(true);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function writeSuperAdminDemoMode(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SUPER_ADMIN_DEMO_MODE_STORAGE_KEY, enabled ? "1" : "0");
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    return;
  }
  syncDemoCollegeViewSession(enabled);
  window.dispatchEvent(
    new CustomEvent(SUPER_ADMIN_DEMO_MODE_EVENT, { detail: enabled }),
  );
}

/** Restore demo view header state after full page reload. */
export function hydrateSuperAdminDemoViewSession(): void {
  syncDemoCollegeViewSession(readSuperAdminDemoMode());
}