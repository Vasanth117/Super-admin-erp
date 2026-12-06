"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { fetchDemoCollegeStatus } from "@/features/super-admin/api/demo-college";
import {
  readSuperAdminDemoMode,
  SUPER_ADMIN_DEMO_MODE_EVENT,
  writeSuperAdminDemoMode,
} from "@/features/super-admin/lib/super-admin-demo-mode";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";

function subscribe(onStoreChange: () => void) {
  const handler = () => onStoreChange();
  window.addEventListener(SUPER_ADMIN_DEMO_MODE_EVENT, handler);
  return () => window.removeEventListener(SUPER_ADMIN_DEMO_MODE_EVENT, handler);
}

export function useSuperAdminDemoMode() {
  const queryClient = useQueryClient();
  const enabled = useSyncExternalStore(
    subscribe,
    readSuperAdminDemoMode,
    () => false,
  );

  const setEnabled = useCallback(
    async (next: boolean) => {
      if (next) {
        try {
          const status = await fetchDemoCollegeStatus();
          if (!status.seeded) {
            toast.warning(
              "Demo college is not seeded yet. Open Demo mode management to generate data.",
            );
          }
        } catch {
          toast.error("Could not verify demo college status. Demo view may be limited.");
        }
      }

      writeSuperAdminDemoMode(next);
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.all });
      toast.message(next ? "Demo view enabled" : "Demo view disabled");
    },
    [queryClient],
  );

  const toggle = useCallback(async () => {
    await setEnabled(!enabled);
  }, [enabled, setEnabled]);

  return { enabled, setEnabled, toggle };
}