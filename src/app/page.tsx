import { Atmosphere } from "@/components/sections/Atmosphere";
import { ChefStory } from "@/components/sections/ChefStory";
import { Craft } from "@/components/sections/Craft";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { MenuPreview } from "@/components/sections/MenuPreview";
import { NigiriShowcase } from "@/components/sections/NigiriShowcase";
import { ReservationCTA } from "@/components/sections/ReservationCTA";
import { Signature } from "@/components/sections/Signature";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { Testimonials } from "@/components/sections/Testimonials";
import { HashScrollHandler } from "@/components/ui/HashScrollHandler";
import { Loader } from "@/components/ui/Loader";
import { SiteNav } from "@/components/ui/SiteNav";

export default function Home() {
  return (
    <>
      <Loader />
      <HashScrollHandler />
      <SiteNav />
      <main>
        <Hero />
        <Craft />
        <Signature />
        <NigiriShowcase />
        <Experience />
        <ChefStory />
        <Atmosphere />
        <MenuPreview />
        <Testimonials />
        <ReservationCTA />
      </main>
      <SiteFooter />
    </>
  );
}
