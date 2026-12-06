"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "sa.sidebar.collapsed";

type SuperAdminSidebarContextValue = {
  collapsed: boolean;
  toggleCollapsed: () => void;
};

const SuperAdminSidebarContext = createContext<SuperAdminSidebarContextValue | null>(
  null,
);

export function SuperAdminSidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(sessionStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => {
      const next = !value;
      try {
        sessionStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ collapsed, toggleCollapsed }),
    [collapsed, toggleCollapsed],
  );

  return (
    <SuperAdminSidebarContext.Provider value={value}>
      {children}
    </SuperAdminSidebarContext.Provider>
  );
}

export function useSuperAdminSidebar() {
  const ctx = useContext(SuperAdminSidebarContext);
  if (!ctx) {
    throw new Error("useSuperAdminSidebar must be used within SuperAdminSidebarProvider");
  }
  return ctx;
}