"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { fetchPlatformProfilePhotoBlob } from "@/features/super-admin/api/global-settings-page";

export const platformProfilePhotoQueryKey = ["super-admin", "platform-profile-photo"] as const;

/** Authenticated fetch of the signed-in operator's profile photo as an object URL. */
export function usePlatformProfilePhotoUrl(profilePhotoRef: string | null | undefined): string | null {
  const { data: blob } = useQuery({
    queryKey: platformProfilePhotoQueryKey,
    queryFn: fetchPlatformProfilePhotoBlob,
    enabled: Boolean(profilePhotoRef),
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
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