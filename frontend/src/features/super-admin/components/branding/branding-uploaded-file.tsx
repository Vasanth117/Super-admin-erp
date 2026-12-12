"use client";

import { FileText, Loader2 } from "lucide-react";

import { BrandingAssetImage } from "@/features/super-admin/components/branding/branding-asset-image";
import type { BrandingLogoField } from "@/features/super-admin/types/platform-branding-page";

function isPreviewableImage(field: BrandingLogoField): boolean {
  const mime = field.mime_type ?? "";
  return mime.startsWith("image/") || /\.(png|jpe?g|svg|webp|ico)$/i.test(field.file_name ?? "");
}

type Props = {
  tenantId: string;
  field: BrandingLogoField;
  pending?: boolean;
  optimisticPreviewUrl?: string | null;
};

export function BrandingUploadedFile({ tenantId, field, pending, optimisticPreviewUrl }: Props) {
  if (!field.file_name && !optimisticPreviewUrl && !pending) return null;

  const showImage = isPreviewableImage(field) || Boolean(optimisticPreviewUrl);

  return (
    <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-[#e2e8f0] bg-[#fafafa] px-3 py-3">
      <UploadedThumb
        tenantId={tenantId}
        field={field}
        showImage={showImage}
        optimisticPreviewUrl={optimisticPreviewUrl}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#0f172a]">
          {field.file_name ?? (pending ? "Uploading…" : "Uploaded file")}
        </p>
        <p className="text-xs text-[#64748b]">{field.file_size_display ?? (pending ? "Please wait" : "")}</p>
      </div>
      {pending ? <Loader2 className="size-4 shrink-0 animate-spin text-[#64748b]" aria-hidden /> : null}
    </div>
  );
}

function UploadedThumb({
  tenantId,
  field,
  showImage,
  optimisticPreviewUrl,
}: {
  tenantId: string;
  field: BrandingLogoField;
  showImage: boolean;
  optimisticPreviewUrl?: string | null;
}) {
  if (optimisticPreviewUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={optimisticPreviewUrl} alt="" className="size-10 shrink-0 rounded object-contain" />
    );
  }
  if (showImage && field.file_id) {
    return (
      <BrandingAssetImage
        tenantId={tenantId}
        fileId={field.file_id}
        alt=""
        className="size-10 shrink-0 rounded"
        fallback={<FileText className="size-5 text-[#64748b]" />}
      />
    );
  }
  return <FileText className="size-5 shrink-0 text-[#64748b]" aria-hidden />;
}