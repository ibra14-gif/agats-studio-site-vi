"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { DELAY, DUR, EASE_IO, prefersReducedMotion } from "@/lib/motion";
import { SITE_BRAND } from "@/lib/content";

interface TransitionContextValue {
  navigateTo: (href: string) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateTo: () => {},
  isTransitioning: false,
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const pendingRef = useRef<string | null>(null);

  const navigateTo = useCallback(
    (href: string) => {
      const normalizedTarget = href.replace(/\/$/, "") || "/";
      const normalizedCurrent = (pathname || "/").replace(/\/$/, "") || "/";
      if (normalizedTarget === normalizedCurrent) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (prefersReducedMotion() || !panelRef.current) {
        router.push(href);
        return;
      }

      setIsTransitioning(true);
      pendingRef.current = href;

      const tl = gsap.timeline();
      tl.set(panelRef.current, {
        clipPath: "inset(100% 0% 0% 0%)",
        autoAlpha: 1,
        pointerEvents: "auto",
      })
        .set(textRef.current, { opacity: 0, y: 24 })
        .to(panelRef.current, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: DUR.transition,
          ease: EASE_IO,
        })
        .to(
          textRef.current,
          {
            opacity: 1,
            y: 0,
            duration: DUR.fast,
            ease: EASE_IO,
          },
          `-=${DUR.fast * 0.5}`
        )
        .add(() => {
          router.push(href);
        })
        .to(textRef.current, {
          opacity: 0,
          y: -16,
          duration: DUR.fast * 0.8,
          delay: DELAY.transitionHold,
          ease: EASE_IO,
        })
        .to(panelRef.current, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: DUR.transition,
          ease: EASE_IO,
          onComplete: () => {
            if (panelRef.current) {
              gsap.set(panelRef.current, { autoAlpha: 0, pointerEvents: "none" });
            }
            pendingRef.current = null;
            setIsTransitioning(false);
          },
        });
    },
    [pathname, router]
  );

  // Scroll to top when route settles
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <TransitionContext.Provider value={{ navigateTo, isTransitioning }}>
      {children}
      <div
        ref={panelRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-[#0f7a55] opacity-0"
        style={{ clipPath: "inset(100% 0% 0% 0%)" }}
      >
        <div ref={textRef} className="px-6 text-center text-[#f3f0ea]">
          <p className="display-type leading-[0.88]!">
            {SITE_BRAND.transitionLine1}
            <br />
            {SITE_BRAND.transitionLine2}
          </p>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}

interface TransitionLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
}

export function TransitionLink({ href, onClick, children, ...rest }: TransitionLinkProps) {
  const { navigateTo } = usePageTransition();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || href.startsWith("http") || href.startsWith("#")) {
      return;
    }
    e.preventDefault();
    navigateTo(href);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
