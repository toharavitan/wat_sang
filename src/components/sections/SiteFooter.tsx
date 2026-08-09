"use client";

import { useRef } from "react";

import { STAGGER, TransitionLink, reveal, useGSAPAnimation, useScrollTo } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { ICONS } from "@/components/ui/Icons";
import { SiteLogo } from "@/components/ui/SiteLogo";
import { footer, site } from "@/content/site";

export function SiteFooter() {
  const scope = useRef<HTMLDivElement>(null);
  const scrollTo = useScrollTo();

  useGSAPAnimation(() => {
    reveal(".footer-col", { direction: "up", stagger: STAGGER.base, scroll: true });
  }, { scope });

  return (
    <footer ref={scope} className="relative border-t border-paper/10 bg-charcoal py-16">
      <Container width="wide">
        <div className="flex flex-col gap-12 sm:flex-row sm:items-start sm:justify-between">
          <div className="footer-col max-w-xs">
            <button type="button" onClick={() => scrollTo(0)} className="cursor-pointer">
              <SiteLogo className="h-9 w-24" />
            </button>
            <p className="mt-3 font-sans text-sm font-light text-paper-dim">{footer.tagline}</p>
          </div>

          <div className="flex flex-wrap gap-x-16 gap-y-10">
            <div className="footer-col">
              <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.24em] text-paper/40">
                {footer.location.title}
              </p>
              <ul className="mt-4 flex flex-col gap-2">
                {footer.location.lines.map((line) => (
                  <li key={line} className="font-sans text-sm text-paper-dim">
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.24em] text-paper/40">
                {footer.hours.title}
              </p>
              <ul className="mt-4 flex flex-col gap-2">
                {footer.hours.lines.map((line) => (
                  <li key={line} className="font-sans text-sm text-paper-dim">
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.24em] text-paper/40">
                {footer.connect.title}
              </p>
              <ul className="mt-4 flex flex-col gap-2">
                {footer.connect.links.map((link) => {
                  const linkClass =
                    "flex items-center gap-2 font-sans text-sm text-paper-dim transition-colors duration-300 hover:text-paper";
                  const isExternal = link.href.startsWith("http");
                  const isDirect = link.href.startsWith("mailto:") || link.href.startsWith("tel:");
                  const isHashLink = link.href.startsWith("#");
                  const Icon = "icon" in link ? ICONS[link.icon] : null;
                  const content = (
                    <>
                      {Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
                      {link.label}
                    </>
                  );

                  return (
                    <li key={link.label}>
                      {isExternal ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          {content}
                        </a>
                      ) : isDirect ? (
                        <a href={link.href} className={linkClass}>
                          {content}
                        </a>
                      ) : (
                        <TransitionLink href={isHashLink ? `/${link.href}` : link.href} className={linkClass}>
                          {content}
                        </TransitionLink>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="footer-col w-full max-w-xs sm:w-64">
            <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.24em] text-paper/40">
              {footer.map.title}
            </p>
            <a
              href={footer.map.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 block overflow-hidden rounded-md border border-paper/10 transition-opacity duration-300 hover:opacity-80"
            >
              <iframe
                src={footer.map.embedSrc}
                title="Wat Sang location on Google Maps"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-40 w-full"
                style={{
                  border: 0,
                  pointerEvents: "none",
                  filter: "invert(90%) hue-rotate(180deg) brightness(0.9) contrast(1.1)",
                }}
              />
            </a>
          </div>
        </div>

        <div className="footer-col mt-16 flex flex-col gap-4 border-t border-paper/10 pt-8 text-[0.65rem] uppercase tracking-[0.24em] text-paper/30 sm:flex-row sm:items-center sm:justify-between sm:pr-24">
          <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
          <span className="font-jp normal-case tracking-normal text-paper/20">瓦桑寺</span>
          <a
            href="https://leadstrikes.com"
            target="_blank"
            rel="noopener noreferrer"
            className="normal-case tracking-normal text-paper/30 transition-colors duration-300 hover:text-paper/60"
          >
            Website by LeadStrikes.com
          </a>
        </div>
      </Container>
    </footer>
  );
}
