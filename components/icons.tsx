import {
  BadgeAlert,
  Clock,
  EyeOff,
  HeartCrack,
  IndianRupee,
  KeyRound,
  MonitorSmartphone,
  ShieldAlert,
  Gift,
  type LucideIcon,
} from "lucide-react";
import type { Tactic } from "@/lib/types";

export const TACTIC_ICON: Record<Tactic, LucideIcon> = {
  AUTHORITY: BadgeAlert,
  FEAR: ShieldAlert,
  URGENCY: Clock,
  SECRECY: EyeOff,
  EMOTION: HeartCrack,
  MONEY_REQUEST: IndianRupee,
  CREDENTIAL_REQUEST: KeyRound,
  REMOTE_ACCESS: MonitorSmartphone,
  TOO_GOOD: Gift,
};

/** Logo: a handset being put down onto a cradle, with a check. */
export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#0f172a" />
      <path
        d="M7.5 13.2c4.9-3 12.1-3 17 0 .6.4.8 1.2.4 1.8l-1.3 2c-.3.5-1 .7-1.5.4l-2.6-1.3c-.5-.2-.7-.8-.6-1.3l.3-1.3c-1.9-.6-4-.6-5.9 0l.3 1.3c.1.5-.1 1.1-.6 1.3l-2.6 1.3c-.5.3-1.2.1-1.5-.4l-1.3-2c-.4-.6-.2-1.4.4-1.8Z"
        fill="#e02424"
      />
      <path d="m11.5 22 3 3 6-6.5" fill="none" stroke="#3ddc97" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
