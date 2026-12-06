"use client";

import { ChevronDown, LogOut, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";

import { logoutWithBff } from "@/features/auth/api";
import { useSidebarProfile } from "@/features/super-admin/hooks/use-sidebar-profile";
import { useSuperAdminDemoMode } from "@/features/super-admin/hooks/use-super-admin-demo-mode";
import { sidebarChrome } from "@/features/super-admin/styles/sidebar";
import { getAccessToken, clearAccessToken } from "@/lib/auth/token-store";
import { cn } from "@/lib/utils";

function SidebarDemoToggle({ collapsed }: { collapsed: boolean }) {
  const { enabled, toggle } = useSuperAdminDemoMode();
  const [pending, setPending] = useState(false);

  const onToggle = () => {
    if (pending) return;
    setPending(true);
    void (async () => {
      try {
        await toggle();
      } finally {
        setPending(false);
      }
    })();
  };

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onToggle}
        disabled={pending}
        className={cn(
          "mx-auto flex size-9 items-center justify-center rounded-lg border bg-white text-[10px] font-semibold disabled:opacity-60",
          enabled ? "border-[#bfdbfe] text-[#2563eb]" : "border-[#e8ecf2] text-[#94a3b8]",
        )}
        aria-label={enabled ? "Demo view on" : "Demo view off"}
        title="Demo mode"
      >
        D
      </button>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 px-0.5 py-1">
      <span className="text-[14px] font-normal" style={{ color: sidebarChrome.profileSubtitle }}>
        Demo mode
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-busy={pending}
        disabled={pending}
        onClick={onToggle}
        className={cn(
          "relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors duration-200 disabled:opacity-60",
          enabled ? "bg-[#2563eb]" : "bg-[#d9e2ef]",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.14)] transition-transform duration-200",
            enabled ? "translate-x-[23px]" : "translate-x-[3px]",
            pending && "opacity-80",
          )}
        />
      </button>
    </div>
  );
}

function ProfileAvatar({
  initials,
  avatarUrl,
  className,
}: {
  initials: string;
  avatarUrl: string | null;
  className?: string;
}) {
  if (avatarUrl) {
    return (
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1b2430]",
          className,
        )}
      >
        <Image
          src={avatarUrl}
          alt=""
          width={40}
          height={40}
          className="size-full object-cover"
          unoptimized
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full text-[15px] font-semibold leading-none text-white",
        className,
      )}
      style={{ backgroundColor: sidebarChrome.avatarInk }}
    >
      {initials}
    </span>
  );
}

function SidebarProfileCard({ collapsed }: { collapsed: boolean }) {
  const router = useRouter();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { displayName, subtitle, email, initials, avatarUrl, isError, refetch } =
    useSidebarProfile();

  useEffect(() => {
    if (!open) return;
    if (isError) {
      void refetch();
    }
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, isError, refetch]);

  async function signOut() {
    setSigningOut(true);
    try {
      await logoutWithBff(getAccessToken());
      clearAccessToken();
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Try again.");
    } finally {
      setSigningOut(false);
      setOpen(false);
    }
  }

  const avatarInner = (
    <span className="relative shrink-0">
      <span
        className="absolute -inset-1 rounded-full"
        style={{ backgroundColor: sidebarChrome.avatarHalo }}
        aria-hidden
      />
      <ProfileAvatar
        initials={initials}
        avatarUrl={avatarUrl}
        className="relative size-10"
      />
    </span>
  );

  if (collapsed) {
    return (
      <div ref={rootRef} className="relative flex justify-center">
        <button
          type="button"
          className="relative flex size-10 items-center justify-center rounded-full"
          aria-label={displayName}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-controls={menuId}
          title={displayName}
          onClick={() => setOpen((value) => !value)}
        >
          <span
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: sidebarChrome.avatarHalo }}
            aria-hidden
          />
          <ProfileAvatar initials={initials} avatarUrl={avatarUrl} className="relative size-9" />
        </button>
        {open ? (
          <AccountMenu
            id={menuId}
            email={email}
            signingOut={signingOut}
            onSignOut={() => void signOut()}
            onClose={() => setOpen(false)}
            className="left-1/2 w-[220px] -translate-x-1/2"
          />
        ) : null}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 rounded-xl border bg-white px-3 py-2.5 text-left transition-colors hover:bg-[#fafbfd]"
        style={{ borderColor: sidebarChrome.border }}
      >
        {avatarInner}
        <span className="min-w-0 flex-1">
          <span
            className="block truncate text-[14px] font-semibold leading-5"
            style={{ color: sidebarChrome.avatarInk }}
          >
            {displayName}
          </span>
          <span
            className="block truncate text-[12px] leading-4"
            style={{ color: sidebarChrome.profileSubtitle }}
          >
            {subtitle}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "size-[18px] shrink-0 text-[#cbd5e1] transition-transform duration-200",
            open && "rotate-180",
          )}
          strokeWidth={2}
          aria-hidden
        />
      </button>

      {open ? (
        <AccountMenu
          id={menuId}
          email={email}
          signingOut={signingOut}
          onSignOut={() => void signOut()}
          onClose={() => setOpen(false)}
          className="left-0 right-0"
        />
      ) : null}
    </div>
  );
}

function AccountMenu({
  id,
  email,
  signingOut,
  onSignOut,
  onClose,
  className,
}: {
  id: string;
  email: string;
  signingOut: boolean;
  onSignOut: () => void;
  onClose: () => void;
  className?: string;
}) {
  return (
    <div
      id={id}
      role="menu"
      className={cn(
        "absolute bottom-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border bg-white py-1 shadow-[0_8px_24px_rgba(15,23,42,0.12)]",
        className,
      )}
      style={{ borderColor: sidebarChrome.border }}
    >
      {email ? (
        <p className="border-b px-3 py-2 text-[11px] leading-4 text-[#64748b]" style={{ borderColor: sidebarChrome.border }}>
          {email}
        </p>
      ) : null}
      <Link
        href="/users"
        role="menuitem"
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-[#334155] hover:bg-[#f8fafc]"
        onClick={onClose}
      >
        <User className="size-4 text-[#64748b]" aria-hidden />
        Platform users
      </Link>
      <button
        type="button"
        role="menuitem"
        disabled={signingOut}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-[#334155] hover:bg-[#f8fafc] disabled:opacity-60"
        onClick={onSignOut}
      >
        <LogOut className="size-4 text-[#64748b]" aria-hidden />
        {signingOut ? "Signing out…" : "Sign out"}
      </button>
    </div>
  );
}

type SuperAdminSidebarFooterProps = {
  collapsed: boolean;
};

export function SuperAdminSidebarFooter({ collapsed }: SuperAdminSidebarFooterProps) {
  return (
    <div
      className={cn(
        "shrink-0 border-t bg-white",
        collapsed ? "space-y-3 px-2 py-3" : "space-y-3 px-4 pb-4 pt-3",
      )}
      style={{ borderColor: sidebarChrome.border }}
    >
      <SidebarDemoToggle collapsed={collapsed} />
      <SidebarProfileCard collapsed={collapsed} />
    </div>
  );
}