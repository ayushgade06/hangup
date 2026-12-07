"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import type { Tactic } from "@/lib/types";
import { TACTIC_ICON } from "@/components/icons";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type Variant = "primary" | "secondary" | "danger" | "ghost" | "safe";
type Size = "sm" | "md" | "lg" | "xl";

const V: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-[#1e293b] active:bg-black shadow-[0_1px_0_rgb(255_255_255/0.12)_inset,0_1px_2px_rgb(15_23_42/0.3)]",
  secondary: "bg-card text-ink border border-line hover:border-ink-2/40 hover:bg-white active:bg-paper",
  danger: "bg-danger text-white hover:bg-danger-ink active:bg-[#991b1b] shadow-[0_6px_20px_-6px_rgb(224_36_36/0.6)]",
  safe: "bg-safe text-white hover:bg-safe-ink active:bg-[#03543f] shadow-[0_6px_20px_-6px_rgb(14_159_110/0.6)]",
  ghost: "text-ink-2 hover:bg-ink/5 active:bg-ink/10",
};
const S: Record<Size, string> = {
  sm: "h-11 px-3.5 text-[15px] rounded-lg gap-1.5",
  md: "h-12 px-5 text-base rounded-xl gap-2",
  lg: "h-14 px-6 text-lg rounded-xl gap-2.5",
  xl: "h-16 px-8 text-xl rounded-2xl gap-3",
};

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { variant = "primary", size = "md", loading, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cx(
        "inline-flex select-none items-center justify-center font-semibold transition-[background-color,border-color,transform,box-shadow] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
        V[variant],
        S[size],
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: { href: string; variant?: Variant; size?: Size; className?: string; children: React.ReactNode } & Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
>) {
  return (
    <Link
      href={href}
      className={cx(
        "inline-flex select-none items-center justify-center font-semibold transition-[background-color,border-color,transform] duration-150 active:scale-[0.98]",
        V[variant],
        S[size],
        className,
      )}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function TacticChip({
  tactic,
  label,
  state = "idle",
  as = "span",
  onClick,
  pressed,
  size = "md",
  dark = false,
}: {
  dark?: boolean;
  tactic: Tactic;
  label: string;
  state?: "idle" | "lit" | "hit" | "miss" | "muted";
  as?: "span" | "button";
  onClick?: () => void;
  pressed?: boolean;
  size?: "sm" | "md";
}) {
  const Icon = TACTIC_ICON[tactic];
  const cls = cx(
    "inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors",
    size === "sm" ? "px-2.5 py-1 text-[13px]" : "min-h-11 px-3.5 py-2 text-[15px]",
    state === "lit" && "border-warn bg-warn-wash text-warn-ink",
    state === "hit" && "border-safe bg-safe-wash text-safe-ink",
    state === "miss" && "border-line bg-card text-muted",
    state === "idle" && !dark && "border-line bg-card text-ink-2 hover:border-warn hover:bg-warn-wash/60",
    state === "idle" && dark && "border-white/15 bg-white/5 text-white/85 hover:bg-white/10",
    state === "muted" && "border-transparent bg-ink/5 text-muted",
  );
  if (as === "button")
    return (
      <button type="button" className={cls} onClick={onClick} aria-pressed={pressed}>
        <Icon className="size-4 shrink-0" aria-hidden />
        {label}
      </button>
    );
  return (
    <span className={cls}>
      <Icon className="size-4 shrink-0" aria-hidden />
      {label}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
  id: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-[15px] text-muted">{hint}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative mt-0.5 inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors",
          checked ? "bg-safe" : "bg-ink/20",
        )}
      >
        <span
          className={cx(
            "inline-block size-6 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-7" : "translate-x-1",
          )}
        />
      </button>
    </div>
  );
}

export function Notice({ tone = "info", children, icon }: { tone?: "info" | "warn" | "safe"; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div
      role="status"
      className={cx(
        "flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[15px] leading-snug",
        tone === "info" && "bg-ink/5 text-ink-2",
        tone === "warn" && "bg-warn-wash text-warn-ink",
        tone === "safe" && "bg-safe-wash text-safe-ink",
      )}
    >
      {icon}
      <div>{children}</div>
    </div>
  );
}

export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[68ch] px-5 py-12 sm:py-16 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_h1]:text-[2.2rem] [&_h1]:font-extrabold [&_h1]:leading-[1.1] [&_h1]:tracking-tight [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mt-2 [&_p]:mt-4 [&_p]:leading-relaxed [&_p]:text-ink-2 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-ink-2">
      {children}
    </div>
  );
}
