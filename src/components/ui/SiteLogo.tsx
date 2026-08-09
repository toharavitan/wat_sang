import Image from "next/image";

import { media, site } from "@/content/site";

interface SiteLogoProps {
  className?: string;
}

/** The real Wat Sang mark, recolored for the dark theme — see /client-content. */
export function SiteLogo({ className = "h-8 w-20" }: SiteLogoProps) {
  return (
    <span className={`relative inline-block ${className}`}>
      <Image src={media.logo} alt={site.fullName} fill className="object-contain object-left" priority />
    </span>
  );
}
