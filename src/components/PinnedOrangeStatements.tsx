"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BondPillar } from "@/lib/content";
import {
  DUR,
  EASE_IO,
  EASE_OUT,
  SLIDE_EXIT_EXTRA_ROT,
  SLIDE_ROTATIONS,
  SLIDE_TINT_COLOR,
  prefersReducedMotion,
} from "@/lib/motion";
import { AsteriskIcon, PlaceholderArtwork } from "@/components/Icons";

gsap.registerPlugin(ScrollTrigger);

interface PinnedOrangeStatementsProps {
  label?: string;
  pillars: BondPillar[];
}

export function PinnedOrangeStatements({
  label = "OUR BOND",
  pillars,
}: PinnedOrangeStatementsProps) {
  // Pinned orange statement slides per measured timing spec
  const slides = pillars;
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const textSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tintSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeRef = useRef<number>(0);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Time-based slide transition timeline (total ≈ 1.0s, no scrub for text)
  const transitionToSlide = useCallback(
    (nextIndex: number) => {
      const prevIndex = activeRef.current;
      if (nextIndex === prevIndex || nextIndex < 0 || nextIndex >= slides.length) {
        return;
      }

      activeRef.current = nextIndex;
      setActiveIndex(nextIndex);

      const reduced = prefersReducedMotion();
      const prevText = textSlotRefs.current[prevIndex];
      const nextText = textSlotRefs.current[nextIndex];
      const prevPhoto = photoSlotRefs.current[prevIndex];
      const nextPhoto = photoSlotRefs.current[nextIndex];
      const nextTint = tintSlotRefs.current[nextIndex];

      if (transitionTlRef.current) {
        transitionTlRef.current.kill();
      }

      // Immediately hide every slide except prevIndex and nextIndex so rapid jumps never overlap text
      for (let idx = 0; idx < slides.length; idx++) {
        if (idx === prevIndex || idx === nextIndex) continue;
        const tEl = textSlotRefs.current[idx];
        const pEl = photoSlotRefs.current[idx];
        if (tEl) gsap.set(tEl, { opacity: 0, pointerEvents: "none" });
        if (pEl) gsap.set(pEl, { opacity: 0, zIndex: 1 });
      }

      const prevRot = SLIDE_ROTATIONS[prevIndex % SLIDE_ROTATIONS.length];
      const nextRot = SLIDE_ROTATIONS[nextIndex % SLIDE_ROTATIONS.length];
      const exitRot = prevRot + (prevRot < 0 ? -SLIDE_EXIT_EXTRA_ROT : SLIDE_EXIT_EXTRA_ROT);

      const tl = gsap.timeline();
      transitionTlRef.current = tl;

      // 1) Immediately clear previous text so fast scroll transitions never leave two headlines overlapping
      if (prevText) {
        gsap.set(prevText, { opacity: 0, pointerEvents: "none" });
      }

      // 2) Next headline+body enters cleanly: opacity 0.3 -> 1, y 20 -> 0 over 0.4s
      if (nextText) {
        tl.fromTo(
          nextText,
          reduced
            ? { opacity: 0.3, y: 0, pointerEvents: "auto" }
            : { opacity: 0.3, y: 20, pointerEvents: "auto" },
          {
            opacity: 1,
            y: 0,
            duration: DUR.slideIn,
            ease: EASE_OUT,
            pointerEvents: "auto",
          },
          0
        );
      }

      // 3) Stacked photo transition: immediately hide non-adjacent jumps, smoothly rotate adjacent step
      if (prevPhoto) {
        if (Math.abs(nextIndex - prevIndex) > 1) {
          gsap.set(prevPhoto, { opacity: 0, zIndex: 1 });
        } else {
          tl.to(
            prevPhoto,
            reduced
              ? { opacity: 0, duration: DUR.slidePhoto, ease: EASE_IO }
              : {
                  opacity: 0,
                  rotation: exitRot,
                  duration: DUR.slidePhoto,
                  ease: EASE_IO,
                },
            0
          ).set(prevPhoto, { zIndex: 1 });
        }
      }

      if (nextPhoto) {
        tl.set(nextPhoto, { zIndex: 5 }, 0).fromTo(
          nextPhoto,
          reduced
            ? { opacity: 0, scale: 1, rotation: 0 }
            : { opacity: 0, scale: 1.05, rotation: nextRot },
          {
            opacity: 1,
            scale: 1,
            rotation: reduced ? 0 : nextRot,
            duration: DUR.slidePhoto,
            ease: EASE_OUT,
          },
          0
        );
      }

      // 4) Orange multiply overlay (#EE4410, opacity 0.6 -> 0) removed over 0.4s
      if (nextTint) {
        tl.fromTo(
          nextTint,
          { opacity: 0.6 },
          { opacity: 0, duration: DUR.slideTint, ease: EASE_OUT },
          0
        );
      }
    },
    [slides.length]
  );

  // Set up ScrollTrigger pin with 3 steps (~100vh per step, snap to step) + first slide entrance
  useEffect(() => {
    if (!sectionRef.current) return;
    const reduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      // Initialize slide visibility & stacked transforms cleanly
      slides.forEach((_, idx) => {
        const textEl = textSlotRefs.current[idx];
        const photoEl = photoSlotRefs.current[idx];
        const tintEl = tintSlotRefs.current[idx];
        const rot = reduced ? 0 : SLIDE_ROTATIONS[idx % SLIDE_ROTATIONS.length];

        if (textEl) {
          gsap.set(textEl, {
            opacity: idx === 0 ? 1 : 0,
            y: 0,
            pointerEvents: idx === 0 ? "auto" : "none",
          });
        }
        if (photoEl) {
          gsap.set(photoEl, {
            opacity: idx === 0 ? 1 : 0,
            scale: 1,
            rotation: rot,
            zIndex: idx === 0 ? 5 : 1,
          });
        }
        if (tintEl) {
          gsap.set(tintEl, { opacity: 0 });
        }
      });

      const stepCount = slides.length;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        onEnter: () => {
          // First slide entrance: headline opacity 0.3 -> 1 over 0.4s; photo fades in 0.3s
          const firstText = textSlotRefs.current[0];
          const firstPhoto = photoSlotRefs.current[0];
          const firstTint = tintSlotRefs.current[0];
          if (firstText) {
            gsap.fromTo(
              firstText,
              { opacity: 0.3 },
              { opacity: 1, duration: DUR.slideFirstHeadline, ease: EASE_OUT }
            );
          }
          if (firstPhoto) {
            gsap.fromTo(
              firstPhoto,
              { opacity: 0.25 },
              { opacity: 1, duration: DUR.slideFirstPhoto, ease: EASE_OUT }
            );
          }
          if (firstTint) {
            gsap.fromTo(
              firstTint,
              { opacity: 0.6 },
              { opacity: 0, duration: DUR.slideTint, ease: EASE_OUT }
            );
          }
        },
        onUpdate: (self) => {
          const idx = Math.min(
            stepCount - 1,
            Math.round(self.progress * (stepCount - 1))
          );
          if (idx !== activeRef.current) {
            transitionToSlide(idx);
          }
        },
      });
    }, sectionRef);

    return () => {
      if (transitionTlRef.current) {
        transitionTlRef.current.kill();
      }
      ctx.revert();
    };
  }, [slides, transitionToSlide]);

  return (
    <section
      ref={sectionRef}
      data-orange-section="true"
      className="relative h-[420vh] w-full bg-[#0f7a55] p-[var(--padding-x)] text-[#f3f0ea] md:h-[460vh] lg:h-[400vh]"
    >
      <div
        ref={pinStageRef}
        className="sticky top-0 flex h-screen min-h-[680px] w-full flex-col justify-between overflow-hidden bg-[#0f7a55]"
      >
        {/* Top-left asterisk label + step indicators */}
        <div className="flex items-center justify-between pt-4 md:pt-6">
          <div className="flex items-center gap-1.5 text-[#f3f0ea]">
            <AsteriskIcon className="spin-asterisk size-5 text-[#ff9ec4] md:size-6" />
            <p className="h3-type">{label}</p>
          </div>
          <div className="flex items-center gap-2">
            {slides.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Show ${p.title}`}
                onClick={() => transitionToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? "w-8 bg-[#ff9ec4]" : "w-2 bg-[#f3f0ea]/40"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Main statement + stacked rotated photo frame */}
        <div className="mx-auto grid w-full flex-1 grid-cols-1 items-center gap-8 py-4 lg:grid-cols-12">
          <div className="relative min-h-[200px] max-w-[480px] md:min-h-[290px] lg:col-span-6">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                ref={(el) => {
                  textSlotRefs.current[idx] = el;
                }}
                className={
                  idx === 0
                    ? "relative space-y-4"
                    : "absolute inset-0 space-y-4 opacity-0"
                }
              >
                <h2 className="font-headline text-[58px] leading-[0.88] text-[#f3f0ea] uppercase md:text-[120px] xl:text-[170px]">
                  {slide.title}
                </h2>
                <p className="max-w-[480px] text-[15px] leading-relaxed text-[#f3f0ea]/95 md:text-base">
                  {slide.description}
                </p>
              </div>
            ))}
          </div>

          <div className="relative flex items-center justify-center lg:col-span-6">
            <div className="relative h-[260px] w-[240px] sm:h-[320px] sm:w-[300px] md:h-[400px] md:w-[380px]">
              <div
                aria-hidden="true"
                className="absolute inset-0 -rotate-6 rounded-[20px] bg-[#f3f0ea]/25"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 rotate-12 rounded-[20px] bg-[#f3f0ea]/20"
              />
              {slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  ref={(el) => {
                    photoSlotRefs.current[idx] = el;
                  }}
                  className="absolute inset-0 overflow-hidden rounded-[18px] shadow-xl will-change-transform"
                >
                  <PlaceholderArtwork
                    photo={slide.photo}
                    palette={slide.palette}
                    label={slide.title}
                    sublabel={slide.caption}
                    variant="portrait"
                  />
                  {/* Emerald multiply tint overlay removed over 0.4s on slide entrance */}
                  <div
                    ref={(el) => {
                      tintSlotRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: SLIDE_TINT_COLOR,
                      mixBlendMode: "multiply",
                      opacity: 0,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs tracking-wider text-[#f3f0ea]/80 uppercase">
          <span>
            0{activeIndex + 1} / 0{slides.length}
          </span>
          <span>SCROLL TO EXPLORE</span>
        </div>
      </div>
    </section>
  );
}
