"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { authQueryKeys } from "@/features/auth/query-keys";
import {
  removePlatformProfilePhoto,
  uploadPlatformProfilePhoto,
} from "@/features/super-admin/api/global-settings-page";
import { PlatformProfileAvatar } from "@/features/super-admin/components/settings/platform-profile-avatar";
import {
  platformProfilePhotoQueryKey,
  usePlatformProfilePhotoUrl,
} from "@/features/super-admin/hooks/use-platform-profile-photo-url";
import { globalSettingsProfilePageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACCEPT = "image/png,image/jpeg,image/webp";

type Props = {
  initials: string;
  profilePhotoRef: string | null | undefined;
  canEdit: boolean;
  displayName: string;
};

export function ProfilePhotoUpload({ initials, profilePhotoRef, canEdit, displayName }: Props) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [optimisticUrl, setOptimisticUrl] = useState<string | null>(null);
  const storedUrl = usePlatformProfilePhotoUrl(profilePhotoRef ?? null);
  const photoUrl = optimisticUrl ?? storedUrl;

  useEffect(() => {
    return () => {
      if (optimisticUrl) URL.revokeObjectURL(optimisticUrl);
    };
  }, [optimisticUrl]);

  const onPhotoUpdated = async () => {
    await queryClient.invalidateQueries({ queryKey: authQueryKeys.me() });
    await queryClient.invalidateQueries({ queryKey: platformProfilePhotoQueryKey });
  };

  const uploadMutation = useMutation({
    mutationFn: uploadPlatformProfilePhoto,
    onSuccess: async (page) => {
      setOptimisticUrl(null);
      queryClient.setQueryData(globalSettingsProfilePageKey(), page);
      await onPhotoUpdated();
      toast.success("Profile photo updated");
    },
    onError: (err: Error) => {
      setOptimisticUrl(null);
      toast.error(err.message || "Could not upload photo");
    },
  });

  const removeMutation = useMutation({
    mutationFn: removePlatformProfilePhoto,
    onSuccess: async (page) => {
      queryClient.setQueryData(globalSettingsProfilePageKey(), page);
      await onPhotoUpdated();
      toast.success("Profile photo removed");
    },
    onError: (err: Error) => toast.error(err.message || "Could not remove photo"),
  });

  const busy = uploadMutation.isPending || removeMutation.isPending;

  function onPickFile() {
    if (!canEdit || busy) return;
    inputRef.current?.click();
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["png", "jpg", "jpeg", "webp"].includes(ext)) {
      toast.error("Use PNG, JPG, or WebP");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo must be 5 MB or smaller");
      return;
    }
    const preview = URL.createObjectURL(file);
    setOptimisticUrl(preview);
    uploadMutation.mutate(file);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-fit shrink-0">
        <PlatformProfileAvatar initials={initials} photoUrl={photoUrl} sizeClass="size-[72px] text-xl" />
        {canEdit ? (
          <button
            type="button"
            onClick={onPickFile}
            disabled={busy}
            className={cn(
              "absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-full border border-[#e2e8f0] bg-white text-[#475569] shadow-sm",
              "hover:bg-[#f8fafc] disabled:opacity-60",
            )}
            aria-label={`Change photo for ${displayName}`}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
          </button>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={onFileChange}
          disabled={!canEdit || busy}
        />
      </div>
      {canEdit ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="text-xs font-medium text-[#2563eb] hover:underline disabled:opacity-60"
            disabled={busy}
            onClick={onPickFile}
          >
            Upload photo
          </button>
          {profilePhotoRef ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs text-[#64748b] hover:text-[#dc2626]"
              disabled={busy}
              onClick={() => removeMutation.mutate()}
            >
              <Trash2 className="size-3.5" />
              Remove
            </Button>
          ) : null}
        </div>
      ) : null}
      <p className="max-w-xs text-xs leading-relaxed text-[#94a3b8]">
        PNG, JPG, or WebP · 5 MB max. Appears here and in the sidebar.
      </p>
    </div>
  );
}