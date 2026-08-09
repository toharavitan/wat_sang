import type { Metadata } from "next";

import { GalleryGrid } from "@/components/sections/GalleryGrid";
import { GalleryIntro } from "@/components/sections/GalleryIntro";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteNav } from "@/components/ui/SiteNav";

export const metadata: Metadata = {
  title: "Gallery",
};

export default function GalleryPage() {
  return (
    <>
      <SiteNav />
      <main>
        <GalleryIntro />
        <GalleryGrid />
      </main>
      <SiteFooter />
    </>
  );
}
