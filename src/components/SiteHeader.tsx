"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import {
  DUR,
  EASE_HEADER,
  EASE_OUT,
  STAGGER,
  prefersReducedMotion,
} from "@/lib/motion";
import { NAV_LINKS, SITE_BRAND } from "@/lib/content";
import { StudioWordmark } from "@/components/Icons";
import { TransitionLink } from "@/components/PageTransition";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const linksWrapRef = useRef<HTMLUListElement | null>(null);
  const openScrollYRef = useRef<number>(0);
  const lastScrollYRef = useRef<number>(0);

  const isHome = pathname === "/" || pathname === "";
  const isLightTheme = (isHome && !scrolled) || menuOpen;

  // Hide header on scroll-down / inside orange sections, show on scroll-up (0.4s, power2.out)
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const isInsideOrangeSection = () => {
      const headerMidY = 34;
      const orangeSections = document.querySelectorAll<HTMLElement>(
        "[data-orange-section='true']"
      );
      for (const el of orangeSections) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= headerMidY && rect.bottom >= headerMidY) {
          return true;
        }
      }
      return false;
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      setScrolled(currentY > 140);

      if (menuOpen && Math.abs(currentY - openScrollYRef.current) > 120) {
        setMenuOpen(false);
      }

      if (menuOpen || currentY <= 40) {
        setHidden(false);
      } else if (delta > 4) {
        // Scrolling down: hide header cleanly
        setHidden(true);
      } else if (delta < -4) {
        // Scrolling up: reveal header
        setHidden(false);
      } else if (isInsideOrangeSection() && currentY > 120) {
        setHidden(true);
      }

      lastScrollYRef.current = currentY;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  // Animate header visibility with measured timing (0.4s, power2.out)
  useEffect(() => {
    if (!headerRef.current) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      gsap.to(headerRef.current, {
        yPercent: reduced ? 0 : hidden && !menuOpen ? -100 : 0,
        opacity: hidden && !menuOpen ? 0 : 1,
        duration: DUR.headerToggle,
        ease: EASE_HEADER,
      });
    }, headerRef);
    return () => ctx.revert();
  }, [hidden, menuOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!overlayRef.current) return;
    const reduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const linkEls = linksWrapRef.current?.querySelectorAll("[data-menu-item]");
      if (menuOpen) {
        gsap.set(overlayRef.current, { display: "flex" });
        gsap.fromTo(
          overlayRef.current,
          { opacity: 0 },
          { opacity: 1, duration: DUR.fast, ease: EASE_OUT }
        );
        if (linkEls && linkEls.length > 0) {
          gsap.fromTo(
            linkEls,
            reduced ? { opacity: 0 } : { y: "100%", opacity: 0 },
            {
              y: "0%",
              opacity: 1,
              duration: DUR.menu,
              stagger: STAGGER.menu,
              ease: EASE_OUT,
            }
          );
        }
      } else {
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: DUR.fast * 0.65,
          ease: EASE_OUT,
          onComplete: () => {
            if (overlayRef.current) {
              gsap.set(overlayRef.current, { display: "none" });
            }
          },
        });
      }
    });

    return () => ctx.revert();
  }, [menuOpen]);

  const handleToggle = () => {
    if (!menuOpen) {
      openScrollYRef.current = window.scrollY;
      setHidden(false);
    }
    setMenuOpen((prev) => !prev);
  };

  return (
    <>
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 will-change-transform">
        <nav
          aria-label="Main Navigation"
          className={`h-[var(--nav-height)] w-full transition-colors duration-300 ${
            menuOpen
              ? "bg-transparent text-[#f3f0ea]"
              : isHome && !scrolled
              ? "bg-transparent text-[#f3f0ea]"
              : "bg-[#f3f0ea]/95 text-[#1d2b25] backdrop-blur-sm"
          }`}
        >
          <div
            className={`flex h-full w-full items-center justify-between border-b px-[var(--padding-x)] py-4 ${
              menuOpen
                ? "border-transparent"
                : isHome && !scrolled
                ? "border-[#f3f0ea]/40"
                : "border-[#1d2b25]/20"
            }`}
          >
            <div className="w-full max-w-[152px] shrink-0">
              <TransitionLink
                href="/"
                aria-label={SITE_BRAND.name}
                onClick={() => setMenuOpen(false)}
                className="inline-block transition-opacity hover:opacity-80"
              >
                <StudioWordmark
                  className="h-6 w-auto md:h-7"
                  accent={menuOpen || (isHome && !scrolled) ? "#ff9ec4" : "#0f7a55"}
                />
              </TransitionLink>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Toggle menu"
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                aria-controls="fullscreen-navigation"
                onClick={handleToggle}
                data-cursor={menuOpen ? "CLOSE" : "MENU"}
                className={`relative flex size-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                  menuOpen
                    ? "border-[#ff9ec4] bg-[#f3f0ea] text-[#1d2b25]"
                    : isLightTheme
                    ? "border-transparent bg-[#f3f0ea] text-[#1d2b25] hover:bg-[#ff9ec4]"
                    : "border-transparent bg-[#1d2b25] text-[#f3f0ea] hover:bg-[#0f7a55]"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-4 transition-transform duration-300"
                  style={{ transform: menuOpen ? "rotate(45deg)" : "rotate(0deg)" }}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Full-screen navigation dialog: hovered link white -> #AAAAAA in 0.15s, others stay white */}
      <div
        ref={overlayRef}
        id="fullscreen-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        onClick={(e) => {
          if (e.target === overlayRef.current) setMenuOpen(false);
        }}
        className="fixed inset-0 z-40 hidden flex-col items-center justify-center bg-[#0f7a55] px-6 text-[#f3f0ea]"
      >
        <nav aria-label="Overlay Navigation">
          <ul ref={linksWrapRef} className="flex flex-col items-center gap-1 md:gap-2">
            {NAV_LINKS.map((item) => (
              <li key={item.href} className="overflow-hidden">
                <div data-menu-item="">
                  <TransitionLink
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    data-cursor="GO"
                    className="block text-center font-headline text-[54px] leading-[0.94] uppercase text-[#f3f0ea] transition-colors ease-out hover:text-[#ff9ec4] md:text-[108px] lg:text-[148px]"
                    style={{ transitionDuration: `${DUR.navHover}s` }}
                  >
                    {item.label}
                  </TransitionLink>
                </div>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
