"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { fetchBrandingAssetBlob } from "@/features/super-admin/api/branding-page";

export function brandingAssetQueryKey(tenantId: string, storageKey: string) {
  return ["super-admin", "branding-asset", tenantId, storageKey] as const;
}

/** One cached fetch per storage key; returns an object URL safe for <img src>. */
export function useBrandingAssetObjectUrl(
  tenantId: string,
  storageKey: string | null | undefined,
): string | null {
  const { data: blob } = useQuery({
    queryKey: brandingAssetQueryKey(tenantId, storageKey ?? ""),
    queryFn: () => fetchBrandingAssetBlob(tenantId, storageKey!),
    enabled: Boolean(tenantId && storageKey),
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
    retry: 1,
    throwOnError: false,
  });

  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setObjectUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(blob);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  return objectUrl;
}