"use client";

import { Phone, PhoneOff, ShieldCheck } from "lucide-react";
import { cx } from "@/components/ui";

/** Phone-shaped frame on desktop; full-bleed on small screens when `bleed`. */
export function PhoneFrame({ children, bleed = false, className }: { children: React.ReactNode; bleed?: boolean; className?: string }) {
  return (
    <div
      className={cx(
        "relative mx-auto flex w-full flex-col overflow-hidden bg-phone text-white",
        bleed
          ? "min-h-[100dvh] sm:min-h-[760px] sm:max-w-[420px] sm:rounded-[44px] sm:border-[10px] sm:border-[#1c2433] sm:shadow-[0_40px_80px_-30px_rgb(15_23_42/0.55)]"
          : "max-w-[360px] rounded-[44px] border-[10px] border-[#1c2433] shadow-[0_40px_80px_-30px_rgb(15_23_42/0.55)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PracticeBadge({ text }: { text: string }) {
  return (
    <div className="flex items-center justify-center gap-1.5 bg-warn px-3 py-1.5 text-center text-[13px] font-semibold text-ink">
      <ShieldCheck className="size-4 shrink-0" aria-hidden />
      <span>{text}</span>
    </div>
  );
}

export function IncomingCall({
  callerId,
  sub,
  incomingLabel,
  acceptLabel,
  declineLabel,
  onAccept,
  onDecline,
  initials,
  footer,
}: {
  callerId: string;
  sub: string;
  incomingLabel: string;
  acceptLabel: string;
  declineLabel: string;
  onAccept: () => void;
  onDecline: () => void;
  initials: string;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col items-center px-6 pb-10 pt-14 text-center">
      <p className="text-[15px] text-white/60">{incomingLabel}</p>
      <div className="relative mt-8">
        <div className="grid size-28 animate-ring place-items-center rounded-full bg-gradient-to-b from-[#334155] to-[#1e293b] text-3xl font-bold text-white/90">
          {initials}
        </div>
      </div>
      <h2 className="mt-7 text-[26px] font-bold leading-tight tracking-tight">{callerId}</h2>
      <p className="mt-1.5 text-white/60">{sub}</p>
      <div className="flex-1" />
      {footer}
      <div className="mt-8 grid w-full grid-cols-2 gap-6">
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onDecline}
            aria-label={declineLabel}
            className="grid size-[72px] place-items-center rounded-full bg-danger transition-transform hover:bg-danger-ink active:scale-95"
          >
            <PhoneOff className="size-8" aria-hidden />
          </button>
          <span className="text-[15px] text-white/80">{declineLabel}</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onAccept}
            aria-label={acceptLabel}
            className="grid size-[72px] place-items-center rounded-full bg-safe transition-transform hover:bg-safe-ink active:scale-95"
          >
            <Phone className="size-8 animate-shake" aria-hidden />
          </button>
          <span className="text-[15px] text-white/80">{acceptLabel}</span>
        </div>
      </div>
    </div>
  );
}
