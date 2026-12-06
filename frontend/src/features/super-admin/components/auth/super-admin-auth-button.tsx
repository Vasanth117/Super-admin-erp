import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";
import {
  authOutlineButtonClassName,
  authPrimaryButtonClassName,
} from "@/features/super-admin/components/auth/auth-form-styles";

type AuthButtonProps = ComponentProps<"button">;

export function SuperAdminAuthPrimaryButton({
  className,
  type = "button",
  ...props
}: AuthButtonProps) {
  return (
    <button
      type={type}
      suppressHydrationWarning
      className={cn(authPrimaryButtonClassName, className)}
      {...props}
    />
  );
}

export function SuperAdminAuthOutlineButton({
  className,
  type = "button",
  ...props
}: AuthButtonProps) {
  return (
    <button
      type={type}
      suppressHydrationWarning
      className={cn(authOutlineButtonClassName, className)}
      {...props}
    />
  );
}