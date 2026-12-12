import type { ReactNode } from "react";
import {
  CreditCard,
  FileText,
  HardDrive,
  KeyRound,
  Mail,
  MessageSquare,
} from "lucide-react";

export function IntegrationCardIcon({ iconKey }: { iconKey: string }) {
  const className = "size-[18px] text-[#2563eb]";
  const icons: Record<string, ReactNode> = {
    "credit-card": <CreditCard className={className} aria-hidden />,
    "message-square": <MessageSquare className={className} aria-hidden />,
    mail: <Mail className={className} aria-hidden />,
    key: <KeyRound className={className} aria-hidden />,
    "file-text": <FileText className={className} aria-hidden />,
    "hard-drive": <HardDrive className={className} aria-hidden />,
  };
  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-[#eff6ff]">
      {icons[iconKey] ?? <KeyRound className={className} aria-hidden />}
    </div>
  );
}