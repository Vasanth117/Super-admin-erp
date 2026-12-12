"use client";

import { cn } from "@/lib/utils";

import { useBrandingAssetObjectUrl } from "@/features/super-admin/components/branding/use-branding-asset-url";

type Props = {
  tenantId: string;
  fileId: string | null | undefined;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
  /** Skip fetch and render this URL (optimistic local blob). */
  srcOverride?: string | null;
};

export function BrandingAssetImage({
  tenantId,
  fileId,
  alt,
  className,
  fallback = null,
  srcOverride,
}: Props) {
  const fetchedUrl = useBrandingAssetObjectUrl(tenantId, srcOverride ? null : fileId);
  const url = srcOverride ?? fetchedUrl;

  if (!url) {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- auth-backed blob preview
    <img src={url} alt={alt} className={cn("block object-contain", className)} />
  );
}