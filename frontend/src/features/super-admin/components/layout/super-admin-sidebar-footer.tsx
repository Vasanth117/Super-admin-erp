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

function DemoModeSwitch({
  enabled,
  pending,
  onToggle,
}: {
  enabled: boolean;
  pending: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-busy={pending}
      disabled={pending}
      onClick={onToggle}
      className={cn(
        "relative h-6 w-[42px] shrink-0 overflow-hidden rounded-full transition-colors duration-200 disabled:opacity-60",
        enabled ? "bg-[#2563eb]" : "bg-[#d9e2ef]",
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 size-[18px] -translate-y-1/2 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.16)] transition-[left] duration-200",
          enabled ? "left-[22px]" : "left-[3px]",
          pending && "opacity-90",
        )}
      />
    </button>
  );
}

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
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <span
        className="truncate text-[14px] font-normal leading-none"
        style={{ color: sidebarChrome.profileSubtitle }}
      >
        Demo mode
      </span>
      <DemoModeSwitch enabled={enabled} pending={pending} onToggle={onToggle} />
    </div>
  );
}

function ProfileAvatar({
  initials,
  avatarUrl,
  sizeClass,
}: {
  initials: string;
  avatarUrl: string | null;
  sizeClass: string;
}) {
  const ringClass = "ring-2 ring-[#e8eeff] ring-offset-0";

  if (avatarUrl) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-full bg-[#1b2430]",
          sizeClass,
          ringClass,
        )}
      >
        <Image
          src={avatarUrl}
          alt=""
          width={36}
          height={36}
          className="size-full object-cover"
          unoptimized
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full text-[14px] font-semibold leading-none text-white",
        sizeClass,
        ringClass,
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

  const avatarSize = collapsed ? "size-9" : "size-9";

  if (collapsed) {
    return (
      <div ref={rootRef} className="relative z-10 flex justify-center">
        <button
          type="button"
          className="rounded-full"
          aria-label={displayName}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-controls={menuId}
          title={displayName}
          onClick={() => setOpen((value) => !value)}
        >
          <ProfileAvatar initials={initials} avatarUrl={avatarUrl} sizeClass={avatarSize} />
        </button>
        {open ? (
          <AccountMenu
            id={menuId}
            email={email}
            signingOut={signingOut}
            onSignOut={() => void signOut()}
            onClose={() => setOpen(false)}
            className="left-1/2 w-[min(220px,calc(100vw-1rem))] -translate-x-1/2"
          />
        ) : null}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative z-10 min-w-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full min-w-0 items-center gap-2.5 rounded-xl border bg-white py-2 pl-2.5 pr-2 text-left transition-colors hover:bg-[#fafbfd]"
        style={{ borderColor: sidebarChrome.border }}
      >
        <ProfileAvatar initials={initials} avatarUrl={avatarUrl} sizeClass="size-9" />
        <span className="min-w-0 flex-1">
          <span
            className="block truncate text-[13px] font-semibold leading-[1.25]"
            style={{ color: sidebarChrome.avatarInk }}
          >
            {displayName}
          </span>
          <span
            className="mt-0.5 block truncate text-[11px] leading-[1.2]"
            style={{ color: sidebarChrome.profileSubtitle }}
          >
            {subtitle}
          </span>
        </span>
        <ChevronDown
          className={cn(
             "size-4 shrink-0 text-[#94a3b8] transition-transform duration-200",
            open && "rotate-180",
          )}
          strokeWidth={2.25}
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
        "absolute bottom-[calc(100%+8px)] z-[60] overflow-hidden rounded-xl border bg-white py-1 shadow-[0_8px_24px_rgba(15,23,42,0.12)]",
        className,
      )}
      style={{ borderColor: sidebarChrome.border }}
    >
      {email ? (
        <p
          className="border-b px-3 py-2 text-[11px] leading-4 text-[#64748b]"
          style={{ borderColor: sidebarChrome.border }}
        >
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
        "relative z-10 shrink-0 border-t bg-white",
        collapsed ? "space-y-2.5 px-2 py-3" : "space-y-2.5 px-3 pb-3 pt-2.5",
      )}
      style={{ borderColor: sidebarChrome.border }}
    >
      <SidebarDemoToggle collapsed={collapsed} />
      <SidebarProfileCard collapsed={collapsed} />
    </div>
  );
}