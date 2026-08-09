"use client";

import { useEffect, useState } from "react";

import { useLenis } from "@leadstrikes/motion-engine";

import { Button } from "./Button";

interface MenuViewerButtonProps {
  href: string;
  label: string;
}

/**
 * Opens the menu PDF in a fullscreen in-page viewer instead of a new tab —
 * so a guest can page through it the way they would on the printed sheet,
 * without ever leaving the site. The href still works as a plain link inside
 * the viewer for anyone who wants to open it in a new tab or download it.
 */
export function MenuViewerButton({ href, label }: MenuViewerButtonProps) {
  const [open, setOpen] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    if (!open) return;

    document.documentElement.style.overflow = "hidden";
    // Lenis hijacks wheel/touch scrolling directly and ignores the
    // `overflow` CSS property, so the background would otherwise keep
    // scrolling behind this fullscreen modal on touch devices.
    lenis?.stop();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = "";
      lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, lenis]);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {label}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className="fixed inset-0 z-[250] flex flex-col bg-charcoal"
        >
          <div className="flex items-center justify-between border-b border-paper/10 px-6 py-4 sm:px-10">
            <span className="font-display text-sm font-medium uppercase tracking-[0.2em] text-paper">{label}</span>

            <div className="flex items-center gap-6">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-sans text-[0.68rem] font-medium uppercase tracking-[0.2em] text-paper/60 transition-colors duration-300 hover:text-paper"
              >
                Open in new tab
              </a>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="-m-2.5 flex h-11 w-11 cursor-pointer items-center justify-center text-2xl leading-none text-paper/70 transition-colors duration-300 hover:text-paper"
              >
                ×
              </button>
            </div>
          </div>

          <iframe src={href} title={label} className="h-full w-full flex-1 bg-paper" />
        </div>
      )}
    </>
  );
}
