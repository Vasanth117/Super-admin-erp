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

import { useIsMobileNav } from "@/features/super-admin/hooks/use-media-query";

const STORAGE_KEY = "sa.sidebar.collapsed";

type SuperAdminSidebarContextValue = {
  collapsed: boolean;
  toggleCollapsed: () => void;
  mobileNavOpen: boolean;
  openMobileNav: () => void;
  closeMobileNav: () => void;
};

const SuperAdminSidebarContext = createContext<SuperAdminSidebarContextValue | null>(
  null,
);

export function SuperAdminSidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isMobileNav = useIsMobileNav();

  useEffect(() => {
    try {
      setCollapsed(sessionStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!isMobileNav) {
      setMobileNavOpen(false);
    }
  }, [isMobileNav]);

  useEffect(() => {
    if (!mobileNavOpen || !isMobileNav) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileNavOpen, isMobileNav]);

  const openMobileNav = useCallback(() => setMobileNavOpen(true), []);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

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
    () => ({
      collapsed,
      toggleCollapsed,
      mobileNavOpen,
      openMobileNav,
      closeMobileNav,
    }),
    [collapsed, toggleCollapsed, mobileNavOpen, openMobileNav, closeMobileNav],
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