"use client";

import type { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  variant?: "solid" | "outline";
  className?: string;
  /** Renders as an `<a>` when set, otherwise a `<button>` — same look either way. */
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
}

const base =
  "group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden px-9 py-4 font-sans text-[0.72rem] font-medium uppercase tracking-[0.26em] transition-colors duration-300";

const variants = {
  solid: "bg-paper text-charcoal hover:bg-paper/85",
  outline: "border border-paper/30 text-paper hover:border-paper",
} as const;

export function Button({
  children,
  variant = "solid",
  className = "",
  href,
  target,
  rel,
  onClick,
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`;
  const content = (
    <>
      <span className="relative">{children}</span>
      <span aria-hidden className="relative inline-block transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} onClick={onClick} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  );
}
