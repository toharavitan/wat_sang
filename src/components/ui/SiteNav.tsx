"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { TransitionLink, useLenis, useScrollTo } from "@leadstrikes/motion-engine";

import { links, nav } from "@/content/site";

import { Container } from "./Container";
import { SiteLogo } from "./SiteLogo";

const underline = (
  <span
    aria-hidden
    className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-paper transition-transform duration-300 ease-out group-hover:scale-x-100"
  />
);

/**
 * Minimal floating nav. Transparent over the hero, gains a hairline and a
 * softened backdrop once the page has scrolled past it — never a heavy
 * sticky bar.
 *
 * On the home page, in-page links scroll via Lenis. On any other route
 * (e.g. `/gallery`) the same links become a `TransitionLink` back to
 * `/#section` — the home page's `HashScrollHandler` finishes the scroll once
 * it lands. Below `md` the link row collapses into a fullscreen menu opened
 * from a two-line mark — no drawer, no glass panel, just the same charcoal
 * surface as the rest of the site.
 */
export function SiteNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const scrollTo = useScrollTo();
  const lenis = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ticking = useRef(false);

  useEffect(() => {
    function onScroll() {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        ticking.current = false;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    // Lenis hijacks wheel/touch scrolling directly and ignores the
    // `overflow` CSS property, so the background would otherwise keep
    // scrolling behind the open fullscreen menu on touch devices.
    if (menuOpen) lenis?.stop();
    else lenis?.start();
    return () => {
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [menuOpen, lenis]);

  const navLinkClass =
    "group relative cursor-pointer font-sans text-[0.72rem] font-medium uppercase tracking-[0.22em] text-paper/70 transition-colors duration-300 hover:text-paper";

  function goHome() {
    setMenuOpen(false);
    scrollTo(0);
  }

  function goToSection(href: string) {
    setMenuOpen(false);
    scrollTo(href);
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        menuOpen ? "bg-charcoal" : scrolled ? "bg-charcoal/85 backdrop-blur-sm" : "bg-transparent"
      }`}
    >
      <Container width="wide">
        <div
          className={`flex items-center justify-between border-b py-5 transition-colors duration-500 ${
            scrolled || menuOpen ? "border-paper/10" : "border-transparent"
          }`}
        >
          {isHome ? (
            <button type="button" onClick={goHome} className="relative z-10 cursor-pointer">
              <SiteLogo />
            </button>
          ) : (
            <TransitionLink href="/" onClick={() => setMenuOpen(false)} className="relative z-10 cursor-pointer">
              <SiteLogo />
            </TransitionLink>
          )}

          <nav className="hidden items-center gap-10 md:flex">
            {nav.links.map((link) => {
              const isPageLink = link.href.startsWith("/");

              if (isPageLink) {
                return (
                  <TransitionLink key={link.href} href={link.href} className={navLinkClass}>
                    {link.label}
                    {underline}
                  </TransitionLink>
                );
              }

              if (isHome) {
                return (
                  <button
                    key={link.href}
                    type="button"
                    onClick={() => scrollTo(link.href)}
                    className={navLinkClass}
                  >
                    {link.label}
                    {underline}
                  </button>
                );
              }

              return (
                <TransitionLink key={link.href} href={`/${link.href}`} className={navLinkClass}>
                  {link.label}
                  {underline}
                </TransitionLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-6">
            <a
              href={links.reservation}
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer border border-paper/25 px-4 py-2.5 font-sans text-[0.64rem] font-medium uppercase tracking-[0.22em] text-paper transition-colors duration-300 hover:border-paper sm:px-5 sm:text-[0.68rem]"
            >
              {nav.cta}
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="relative z-10 -m-2.5 flex h-11 w-11 shrink-0 cursor-pointer flex-col justify-center gap-[7px] md:hidden"
            >
              <span
                aria-hidden
                className={`block h-px w-full bg-paper transition-transform duration-300 ${
                  menuOpen ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                aria-hidden
                className={`block h-px w-full bg-paper transition-opacity duration-300 ${
                  menuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                aria-hidden
                className={`block h-px w-full bg-paper transition-transform duration-300 ${
                  menuOpen ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </Container>

      {/* Fullscreen mobile menu — same charcoal surface as the page, not an overlay panel. */}
      <div
        className={`fixed inset-0 top-0 flex flex-col justify-center bg-charcoal transition-opacity duration-500 md:hidden ${
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <Container width="wide">
          <nav className="flex flex-col items-start gap-6">
            {nav.links.map((link) => {
              const isPageLink = link.href.startsWith("/");
              const className = "font-display text-4xl font-medium text-paper";

              if (isPageLink) {
                return (
                  <TransitionLink key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className={className}>
                    {link.label}
                  </TransitionLink>
                );
              }

              if (isHome) {
                return (
                  <button key={link.href} type="button" onClick={() => goToSection(link.href)} className={className}>
                    {link.label}
                  </button>
                );
              }

              return (
                <TransitionLink
                  key={link.href}
                  href={`/${link.href}`}
                  onClick={() => setMenuOpen(false)}
                  className={className}
                >
                  {link.label}
                </TransitionLink>
              );
            })}
          </nav>
        </Container>
      </div>
    </header>
  );
}
