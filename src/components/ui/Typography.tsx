import type { ReactNode } from "react";

interface EyebrowProps {
  children: ReactNode;
  className?: string;
  dataReveal?: boolean;
  jp?: string;
}

/** Small uppercase label, optionally paired with a single Japanese glyph. */
export function Eyebrow({ children, className = "", dataReveal = true, jp }: EyebrowProps) {
  return (
    <p
      data-reveal={dataReveal ? "" : undefined}
      className={`flex items-center gap-3 font-sans text-[0.7rem] font-medium uppercase tracking-[0.32em] text-gold ${className}`}
    >
      <span aria-hidden className="h-px w-8 bg-gold" />
      {children}
      {jp ? (
        <span aria-hidden className="font-jp text-base normal-case tracking-normal text-gold-dim">
          {jp}
        </span>
      ) : null}
    </p>
  );
}

interface GhostNumeralProps {
  children: ReactNode;
  className?: string;
}

export function GhostNumeral({ children, className = "" }: GhostNumeralProps) {
  return (
    <span aria-hidden className={`ghost-numeral ${className}`}>
      {children}
    </span>
  );
}
