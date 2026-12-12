"use client";

import Image from "next/image";

import { cn } from "@/lib/utils";

type Props = {
  initials: string;
  photoUrl?: string | null;
  sizeClass?: string;
  className?: string;
  ring?: boolean;
};

export function PlatformProfileAvatar({
  initials,
  photoUrl,
  sizeClass = "size-14",
  className,
  ring = true,
}: Props) {
  const ringClass = ring ? "ring-2 ring-[#dbeafe] ring-offset-0" : "";

  if (photoUrl) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-full bg-[#dbeafe]",
          sizeClass,
          ringClass,
          className,
        )}
      >
        <Image
          src={photoUrl}
          alt=""
          width={56}
          height={56}
          className="size-full object-cover"
          unoptimized
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-lg font-semibold text-[#1d4ed8]",
        sizeClass,
        ringClass,
        className,
      )}
      aria-hidden
    >
      {initials}
    </span>
  );
}