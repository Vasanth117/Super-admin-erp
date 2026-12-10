"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { PlatformFeedbackModal } from "@/features/super-admin/components/shared/platform-feedback-modal";
import { formatPlatformError } from "@/features/super-admin/lib/platform-error-messages";

type ErrorModalState = {
  title: string;
  message: string;
  primaryLabel: string;
  onPrimary?: () => void;
};

type PlatformErrorContextValue = {
  showError: (error: unknown, options?: { onRetry?: () => void }) => void;
};

const PlatformErrorContext = createContext<PlatformErrorContextValue | null>(null);

export function usePlatformError(): PlatformErrorContextValue {
  const ctx = useContext(PlatformErrorContext);
  if (!ctx) {
    throw new Error("usePlatformError must be used within PlatformErrorProvider");
  }
  return ctx;
}

function primaryLabelFor(action: ReturnType<typeof formatPlatformError>["primaryAction"]): string {
  if (action === "sign_in") return "Sign in";
  if (action === "retry") return "Try again";
  return "OK";
}

export function PlatformErrorProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<ErrorModalState | null>(null);
  const lastKeyRef = useRef<string>("");
  const lastAtRef = useRef(0);

  const isPlatformRoute = pathname !== "/login" && !pathname?.startsWith("/login/");

  const showError = useCallback((error: unknown, options?: { onRetry?: () => void }) => {
    const formatted = formatPlatformError(error);
    const key = `${formatted.status ?? ""}:${formatted.title}:${formatted.message}`;
    const now = Date.now();
    if (key === lastKeyRef.current && now - lastAtRef.current < 2500) {
      return;
    }
    lastKeyRef.current = key;
    lastAtRef.current = now;

    const primaryLabel = primaryLabelFor(formatted.primaryAction);
    let onPrimary: (() => void) | undefined;
    if (formatted.primaryAction === "retry" && options?.onRetry) {
      onPrimary = options.onRetry;
    } else if (formatted.primaryAction === "dismiss") {
      onPrimary = () => setModal(null);
    }

    setModal({
      title: formatted.title,
      message: formatted.message,
      primaryLabel,
      onPrimary,
    });
  }, []);

  useEffect(() => {
    if (!isPlatformRoute) return;

    const queryCache = queryClient.getQueryCache();
    const mutationCache = queryClient.getMutationCache();

    const onQueryEvent = (event: { type: string; query?: { state: { status: string; error: unknown }; meta?: Record<string, unknown>; fetch: () => Promise<unknown>; getObserversCount: () => number } }) => {
      if (event.type !== "updated" || !event.query) return;
      const q = event.query;
      if (q.state.status !== "error" || !q.state.error) return;
      if (q.meta?.suppressErrorModal) return;
      if (q.getObserversCount() === 0) return;
      showError(q.state.error, { onRetry: () => void q.fetch() });
    };

    const onMutationEvent = (event: {
      type: string;
      mutation?: { state: { status: string; error: unknown }; meta?: Record<string, unknown> };
    }) => {
      if (event.type !== "updated" || !event.mutation) return;
      const m = event.mutation;
      if (m.state.status !== "error" || !m.state.error) return;
      if (m.meta?.suppressErrorModal) return;
      showError(m.state.error);
    };

    const unsubQ = queryCache.subscribe(onQueryEvent as never);
    const unsubM = mutationCache.subscribe(onMutationEvent as never);
    return () => {
      unsubQ();
      unsubM();
    };
  }, [isPlatformRoute, queryClient, showError]);

  const value = useMemo(() => ({ showError }), [showError]);

  return (
    <PlatformErrorContext.Provider value={value}>
      {children}
      <PlatformFeedbackModal
        open={Boolean(modal)}
        title={modal?.title ?? ""}
        message={modal?.message ?? ""}
        tone="error"
        primaryLabel={modal?.primaryLabel}
        onPrimary={modal?.onPrimary}
        onClose={() => setModal(null)}
      />
    </PlatformErrorContext.Provider>
  );
}