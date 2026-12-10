"use client";

import { PlatformFeedbackModal } from "@/features/super-admin/components/shared/platform-feedback-modal";

type Props = {
  open: boolean;
  title: string;
  message: string;
  tone: "success" | "error";
  onClose: () => void;
};

export function BillingFeedbackModal({ open, title, message, tone, onClose }: Props) {
  return (
    <PlatformFeedbackModal
      open={open}
      title={title}
      message={message}
      tone={tone}
      onClose={onClose}
    />
  );
}