"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SERVICES } from "@/lib/content";
import { DUR, EASE_OUT, prefersReducedMotion } from "@/lib/motion";
import { AsteriskIcon, ScallopedBlobShape, ServiceSculpture } from "@/components/Icons";
import { TransitionLink } from "@/components/PageTransition";

export function ServicesSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const sculptureRef = useRef<HTMLDivElement | null>(null);

  // Collapse on narrow mobile (< 640px) both on mount and viewport resize so "Performance & Growth"
  // starts collapsed on phones and opens cleanly when tapped, while desktop/tablet stay expanded
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => {
      if (mq.matches) {
        setActiveIndex(-1);
      } else {
        setActiveIndex((prev) => (prev === -1 ? 0 : prev));
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!sculptureRef.current) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sculptureRef.current,
        reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, rotate: -6 },
        {
          opacity: 1,
          scale: 1,
          rotate: 0,
          duration: DUR.fast,
          ease: EASE_OUT,
        }
      );
    }, sculptureRef);
    return () => ctx.revert();
  }, [activeIndex]);

  const activeService = SERVICES[activeIndex >= 0 ? activeIndex : 0];

  return (
    <>
      <section className="relative bg-[#f3f0ea] px-[var(--padding-x)] py-5">
        <div className="flex items-center gap-1.5 text-[#1d2b25]">
          <AsteriskIcon className="spin-asterisk size-5 text-[#0f7a55] md:size-6" />
          <p className="h3-type">SERVICES</p>
        </div>

        <div className="mx-auto flex min-h-[420px] max-w-[1170px] flex-col items-start justify-between gap-10 py-10 md:min-h-0 md:py-16 lg:flex-row lg:items-center">
          <div className="flex w-full max-w-[700px] flex-col gap-4">
            {SERVICES.map((service, idx) => {
              const isOpen = idx === activeIndex;
              return (
                <div key={service.id} className="py-1 md:py-2">
                  <h2 className="h1-type">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`service-panel-${service.id}`}
                      onClick={() =>
                        setActiveIndex((prev) => (prev === idx ? -1 : idx))
                      }
                      data-cursor="OPEN"
                      className={`group flex w-full items-center text-left uppercase transition-colors duration-300 focus:outline-none ${
                        isOpen
                          ? "text-[#0f7a55]"
                          : "text-[#9aa59f] hover:text-[#1d2b25]"
                      }`}
                    >
                      {service.title}
                    </button>
                  </h2>

                  {isOpen && (
                    <div
                      id={`service-panel-${service.id}`}
                      className="mt-3 space-y-4 pb-2"
                    >
                      <p className="max-w-2xl text-[15px] text-[#1d2b25] md:text-base">
                        {service.description}
                      </p>
                      <ul className="flex flex-wrap gap-[10px]">
                        {service.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-full border border-[#1d2b25]/45 px-3.5 py-1.5 text-xs text-[#1d2b25] md:text-sm"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            ref={sculptureRef}
            className="flex w-full shrink-0 items-center justify-start lg:w-auto lg:justify-end"
          >
            <ServiceSculpture motif={activeService.motif} />
          </div>
        </div>
      </section>

      {/* Emerald pill CTA banner */}
      <section className="flex w-full flex-col items-center justify-center gap-6 bg-[#f3f0ea] px-[var(--padding-x)] py-14">
        <div className="flex w-full max-w-[1170px] flex-col items-center justify-between gap-6 rounded-[30px] bg-[#0f7a55] px-[35px] py-10 text-[#f3f0ea] md:flex-row md:rounded-full md:px-14 md:py-9">
          <p className="h2-type max-w-2xl text-center leading-[0.95]! md:text-left">
            READY WHEN YOU ARE. REACH OUT AND SEE WHAT HAPPENS WHEN THE RIGHT
            MINDS CONNECT
          </p>
          <TransitionLink
            href="/contact/"
            data-cursor="BOND"
            className="blob-cta-wobble group relative inline-flex size-28 shrink-0 items-center justify-center bg-[#ff9ec4] text-[#1d2b25] md:size-32"
          >
            <ScallopedBlobShape className="pointer-events-none absolute -inset-1 size-[108%] text-[#ff9ec4] transition-transform duration-500 group-hover:rotate-12" />
            <span className="relative z-10 font-headline text-lg tracking-wide uppercase">
              LET&apos;S BOND
            </span>
          </TransitionLink>
        </div>
      </section>
    </>
  );
}
