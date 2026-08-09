interface IconProps {
  className?: string;
}

const shared = "h-6 w-6";

/** Minimal line icons — no illustration, just the essential stroke. */

export function IconWave({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${shared} ${className}`} aria-hidden>
      <path
        d="M2 15c1.6-2 3.4-2 5 0s3.4 2 5 0 3.4-2 5 0 3.4 2 5 0"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M2 10c1.6-2 3.4-2 5 0s3.4 2 5 0 3.4-2 5 0 3.4 2 5 0"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

export function IconKnife({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${shared} ${className}`} aria-hidden>
      <path
        d="M4 20 17 7a2.5 2.5 0 0 0-3.5-3.5L2 15"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M17 7 20 10" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M2 15 4 20" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export function IconGrain({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${shared} ${className}`} aria-hidden>
      <ellipse cx="8" cy="9" rx="2" ry="3.4" stroke="currentColor" strokeWidth="1" transform="rotate(-20 8 9)" />
      <ellipse cx="14" cy="8" rx="2" ry="3.4" stroke="currentColor" strokeWidth="1" transform="rotate(10 14 8)" />
      <ellipse cx="11" cy="15" rx="2" ry="3.4" stroke="currentColor" strokeWidth="1" transform="rotate(-5 11 15)" />
      <ellipse cx="17" cy="16" rx="2" ry="3.4" stroke="currentColor" strokeWidth="1" transform="rotate(25 17 16)" opacity="0.5" />
    </svg>
  );
}

export function IconLeaf({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${shared} ${className}`} aria-hidden>
      <path
        d="M5 19C5 9 12 4 20 4c0 8-5 15-15 15Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M6 18C10 13 13 10 18 6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export const ICONS = {
  wave: IconWave,
  knife: IconKnife,
  grain: IconGrain,
  leaf: IconLeaf,
} as const;

export type IconName = keyof typeof ICONS;
