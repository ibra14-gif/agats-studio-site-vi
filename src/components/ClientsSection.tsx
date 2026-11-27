"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CLIENT_LOGOS, TESTIMONIALS } from "@/lib/content";
import {
  DUR,
  EASE_IO,
  EASE_OUT,
  QUOTE_INTERVAL_MS,
  prefersReducedMotion,
} from "@/lib/motion";
import {
  AsteriskIcon,
  ClientLogoImg,
  RatingBadgeSvg,
  SpringCoilSvg,
} from "@/components/Icons";

gsap.registerPlugin(ScrollTrigger);

export function ClientsSection({ showTestimonials = false }: { showTestimonials?: boolean }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const coilWrapRef = useRef<HTMLSpanElement | null>(null);
  const coilPathRef = useRef<SVGPathElement | null>(null);
  const quoteRef = useRef<HTMLDivElement | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Spring coil stroke-dashoffset draw-in + gentle scaleX yoyo (visible by default for static screenshots, draws on enter)
  useEffect(() => {
    if (!sectionRef.current || !coilPathRef.current || !coilWrapRef.current) return;
    const reduced = prefersReducedMotion();
    const path = coilPathRef.current;

    const ctx = gsap.context(() => {
      if (reduced) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        once: true,
        onEnter: () => {
          const totalLength = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDasharray: totalLength, strokeDashoffset: totalLength },
            {
              strokeDashoffset: 0,
              duration: DUR.slow,
              ease: EASE_OUT,
              onComplete: () => {
                gsap.set(path, { strokeDasharray: "none" });
                if (!coilWrapRef.current) return;
                gsap.to(coilWrapRef.current, {
                  scaleX: 1.15,
                  duration: DUR.spring,
                  ease: EASE_IO,
                  repeat: -1,
                  yoyo: true,
                  transformOrigin: "left center",
                });
              },
            }
          );
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!showTestimonials) return;
    const id = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, QUOTE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [showTestimonials]);

  useEffect(() => {
    if (!quoteRef.current) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        quoteRef.current,
        reduced ? { opacity: 0.4 } : { opacity: 0.2, y: 20 },
        { opacity: 1, y: 0, duration: DUR.quote, ease: EASE_OUT }
      );
    }, quoteRef);
    return () => ctx.revert();
  }, [quoteIdx]);

  const activeTestimonial = TESTIMONIALS[quoteIdx];
  // 20 items across duplicated track matching capture/README.md (20 per row)
  const marqueeLogos = [
    ...CLIENT_LOGOS,
    ...CLIENT_LOGOS.slice(0, 2),
    ...CLIENT_LOGOS,
    ...CLIENT_LOGOS.slice(0, 2),
  ];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#f3f0ea] py-5"
    >
      <div className="px-[var(--padding-x)]">
        <div className="flex items-center gap-1.5 text-[#1d2b25]">
          <AsteriskIcon className="spin-asterisk size-5 text-[#0f7a55] md:size-6" />
          <p className="h3-type">OUR CLIENTS</p>
        </div>

        <div className="mx-auto mt-10 max-w-[1240px] md:mt-16">
          <div className="display-type text-[#1d2b25]">
            <span className="block">WHEN THE</span>
            <span className="flex flex-wrap items-center gap-x-2 md:flex-nowrap">
              <span>C</span>
              <span
                ref={coilWrapRef}
                className="inline-flex items-center will-change-transform"
              >
                <SpringCoilSvg
                  className="h-[0.62em] w-auto max-w-[68vw] md:max-w-[44vw]"
                  pathRef={coilPathRef}
                />
              </span>
              <span>NNECTION</span>
            </span>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-3 md:gap-x-6 md:gap-y-4">
              <span>IS REAL, IT SHOWS</span>
              <RatingBadgeSvg className="size-24 md:size-40 lg:size-44" />
            </span>
          </div>
        </div>
      </div>

      {/* Infinite Logo Marquee (30s linear, pauses on hover, grayscale placeholder logos) */}
      <div className="marquee-wrapper mt-12 w-full overflow-hidden py-6 md:mt-[104px] md:py-8">
        <div className="marquee-track flex items-center gap-10 md:gap-20">
          {marqueeLogos.map((logo, idx) => (
            <div
              key={`${logo.name}-${idx}`}
              className="flex shrink-0 items-center justify-center px-3"
            >
              <ClientLogoImg name={logo.name} style={logo.style} />
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials carousel (shown on /about matching capture/routes/about/screenshot-1440.png) */}
      {showTestimonials && (
        <div className="mx-auto mt-20 max-w-[1040px] px-[var(--padding-x)] pt-12 pb-28 text-center md:mt-24 md:pt-16 md:pb-36">
          <div ref={quoteRef} className="min-h-[210px] md:min-h-[240px]">
            <blockquote className="font-headline text-[26px] leading-[1.08] tracking-normal text-[#1d2b25]/85 uppercase sm:text-3xl md:text-[42px]">
              {activeTestimonial.quote}
            </blockquote>
            <p className="mt-6 font-headline text-[19px] tracking-wider text-[#1d2b25] uppercase">
              {activeTestimonial.author}
            </p>
            <div className="mx-auto mt-4 flex size-16 items-center justify-center rounded-full bg-white font-headline text-xl tracking-wider text-[#1d2b25] shadow-xs">
              {activeTestimonial.monogram}
            </div>
          </div>

          <div
            className="mt-8 flex items-center justify-center gap-2.5"
            role="tablist"
            aria-label="Client testimonials"
          >
            {TESTIMONIALS.map((item, idx) => {
              const active = idx === quoteIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show testimonial from ${item.company}`}
                  onClick={() => setQuoteIdx(idx)}
                  className={`size-2.5 rounded-full transition-all duration-300 ${
                    active ? "w-6 bg-[#0f7a55]" : "bg-[#9aa59f] hover:bg-[#1d2b25]/60"
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
