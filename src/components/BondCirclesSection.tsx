"use client";

import React, { memo, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BOND_PILLARS } from "@/lib/content";
import { BOND_TIMELINE, prefersReducedMotion } from "@/lib/motion";
import { AsteriskIcon, PlaceholderArtwork } from "@/components/Icons";
import { TransitionLink } from "@/components/PageTransition";

gsap.registerPlugin(ScrollTrigger);

const BOND_STATEMENT_WORDS =
  "We're thinkers, makers, and motion craftspeople—curious by nature, strategic by choice. We explore, question, and connect until the idea clicks into place. Every project is a journey, and we're here for the ride.".split(
    " "
  );

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function BondCirclesSectionInner() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const topCircleRef = useRef<SVGCircleElement | null>(null);
  const bottomCircleRef = useRef<SVGCircleElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const cardWrapRef = useRef<HTMLDivElement | null>(null);
  const cardItemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const svg = svgRef.current;
    const topCircle = topCircleRef.current;
    const bottomCircle = bottomCircleRef.current;
    const intro = introRef.current;
    const content = contentRef.current;
    const cardWrap = cardWrapRef.current;
    if (
      !section ||
      !stage ||
      !svg ||
      !topCircle ||
      !bottomCircle ||
      !intro ||
      !content ||
      !cardWrap
    ) {
      return;
    }

    const reduced = prefersReducedMotion();
    const charEls = Array.from(
      content.querySelectorAll<HTMLElement>("[data-bond-char]")
    );

    let vw = stage.clientWidth || window.innerWidth || 1440;
    let vh = stage.clientHeight || window.innerHeight || 900;
    let lastCardIdx = -1;

    const setCardIndex = (idx: number) => {
      if (idx === lastCardIdx) return;
      lastCardIdx = idx;
      cardItemRefs.current.forEach((el, i) => {
        if (!el) return;
        el.style.opacity = i === idx ? "1" : "0";
        el.style.zIndex = i === idx ? "10" : "0";
      });
    };

    const syncSvgGeometry = () => {
      vw = stage.clientWidth || window.innerWidth || 1440;
      vh = stage.clientHeight || window.innerHeight || 900;
      svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
      const r = Math.max(
        vh * BOND_TIMELINE.circleRadiusVhRatio,
        vw * BOND_TIMELINE.circleRadiusVwRatio
      );
      const cx = vw / 2;
      topCircle.setAttribute("cx", String(cx));
      topCircle.setAttribute("r", String(r));
      bottomCircle.setAttribute("cx", String(cx));
      bottomCircle.setAttribute("r", String(r));
      return r;
    };

    const applyProgress = (rawProgress: number) => {
      const p = clamp01(rawProgress);
      const r = Math.max(
        vh * BOND_TIMELINE.circleRadiusVhRatio,
        vw * BOND_TIMELINE.circleRadiusVwRatio
      );

      if (reduced) {
        topCircle.setAttribute("cy", String(vh * 0.5));
        bottomCircle.setAttribute("cy", String(vh * 0.5));
        intro.style.transform = "translate3d(0, -100%, 0)";
        intro.style.opacity = "0";
        content.style.transform = "translate3d(0, 0%, 0)";
        cardWrap.style.opacity = "1";
        cardWrap.style.transform = "translate3d(0, 0px, 0)";
        for (const el of charEls) {
          el.style.opacity = "1";
        }
        setCardIndex(0);
        return;
      }

      // Phase 1: Two giant orange circles converge from top & bottom edges over cream
      const mergeT = clamp01(p / BOND_TIMELINE.circlesMergeEnd);
      const topStartCy = -r;
      const topEndCy = vh * 0.5 - r * BOND_TIMELINE.circleFinalOffsetRatio;
      const bottomStartCy = vh + r;
      const bottomEndCy = vh * 0.5 + r * BOND_TIMELINE.circleFinalOffsetRatio;

      const topCy = topStartCy + (topEndCy - topStartCy) * mergeT;
      const bottomCy = bottomStartCy + (bottomEndCy - bottomStartCy) * mergeT;

      topCircle.setAttribute("cy", String(topCy));
      bottomCircle.setAttribute("cy", String(bottomCy));

      // Phase 2: Once full orange, lift "NICE TO / BOND / WITH YOU" out & slide statement + scalloped card in
      const swapT = easeInOutQuad(
        clamp01(
          (p - BOND_TIMELINE.swapStart) /
            (BOND_TIMELINE.swapEnd - BOND_TIMELINE.swapStart)
        )
      );
      intro.style.transform = `translate3d(0, ${-100 * swapT}%, 0)`;
      intro.style.opacity = "1";
      content.style.transform = `translate3d(0, ${100 * (1 - swapT)}%, 0)`;
      cardWrap.style.opacity = String(swapT);
      cardWrap.style.transform = `translate3d(0, ${
        BOND_TIMELINE.cardOffsetY * (1 - swapT)
      }px, 0)`;

      // Phase 3: Sequential character opacity illumination across the editorial statement
      const charsT = clamp01(
        (p - BOND_TIMELINE.charsRevealStart) /
          (BOND_TIMELINE.charsRevealEnd - BOND_TIMELINE.charsRevealStart)
      );
      const totalChars = charEls.length;
      if (totalChars > 0) {
        const windowSpan = 0.08;
        for (let i = 0; i < totalChars; i++) {
          const charStart = (i / totalChars) * (1 - windowSpan);
          const localT = clamp01((charsT - charStart) / windowSpan);
          const op =
            BOND_TIMELINE.charStartOpacity +
            (1 - BOND_TIMELINE.charStartOpacity) * localT;
          charEls[i].style.opacity = op.toFixed(3);
        }
      }

      // Cycle bottom-right scalloped artwork smoothly during Phase 2 & 3
      if (p < BOND_TIMELINE.swapStart) {
        setCardIndex(0);
      } else {
        const cardT = clamp01(
          (p - BOND_TIMELINE.swapStart) / (1 - BOND_TIMELINE.swapStart)
        );
        const nextIdx = Math.min(
          BOND_PILLARS.length - 1,
          Math.floor(cardT * BOND_PILLARS.length)
        );
        setCardIndex(nextIdx);
      }
    };

    const computeScrollProgress = () => {
      const rect = section.getBoundingClientRect();
      const startOffset = vh * 0.25;
      const totalTravel = Math.max(1, rect.height - vh + startOffset);
      const scrolled = startOffset - rect.top;
      return clamp01(scrolled / totalTravel);
    };

    let rafId = 0;
    const syncFromScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        applyProgress(computeScrollProgress());
      });
    };

    const onResize = () => {
      syncSvgGeometry();
      applyProgress(computeScrollProgress());
      ScrollTrigger.refresh();
    };

    syncSvgGeometry();
    applyProgress(computeScrollProgress());

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 25%",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          applyProgress(self.progress);
        },
      });
    }, section);

    // Native scroll + resize listeners guarantee smooth updates even if accordions above change height
    window.addEventListener("scroll", syncFromScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        syncFromScroll();
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncFromScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} data-orange-section="true" className="relative">
      <div className="relative h-[520vh] md:h-[600vh]">
        <div
          ref={stageRef}
          className="sticky top-0 h-[100vh] w-full overflow-hidden bg-[#f3f0ea]"
        >
          {/* Single viewport-sized vector layer: two giant #0f7a55 emerald circles converging from top & bottom */}
          <svg
            ref={svgRef}
            viewBox="0 0 1440 900"
            className="pointer-events-none absolute inset-0 z-0 size-full"
            aria-hidden="true"
          >
            <circle
              ref={topCircleRef}
              cx="720"
              cy="-1350"
              r="1350"
              fill="#0f7a55"
            />
            <circle
              ref={bottomCircleRef}
              cx="720"
              cy="2250"
              r="1350"
              fill="#0f7a55"
            />
          </svg>

          {/* Top-left "* ABOUT US" in cream: hidden over cream until top emerald circle sweeps behind it */}
          <div className="absolute top-0 left-0 z-10 flex items-center gap-1.5 p-[var(--padding-x)] text-[#f3f0ea]">
            <AsteriskIcon className="spin-asterisk size-5 md:size-6" />
            <p className="h3-type uppercase">About us</p>
          </div>

          {/* Phase 1: Cream display headline revealed organically by the converging emerald circles */}
          <div
            ref={introRef}
            className="pointer-events-none absolute inset-0 z-10 flex h-screen w-full items-center justify-center px-[var(--padding-x)]"
          >
            <h2 className="display-type max-w-[800px] text-center leading-[0.80]! whitespace-pre-line text-[#f3f0ea]">
              {"Nice to\nbond\nwith you"}
            </h2>
          </div>

          {/* Phase 2: Editorial statement + BOND MORE WITH US link sliding up once full emerald */}
          <div
            ref={contentRef}
            style={{ transform: "translate3d(0, 100%, 0)" }}
            className="absolute inset-0 z-10 flex h-screen w-full items-center px-[var(--padding-x)] py-6 md:py-14 lg:px-20"
          >
            <div className="flex max-w-[1220px] flex-col gap-6 md:gap-14">
              <div className="h1-type flex flex-wrap gap-x-2 text-[#f3f0ea] md:gap-x-4">
                {BOND_STATEMENT_WORDS.map((word, wIdx) => (
                  <span key={`${word}-${wIdx}`} className="flex">
                    {word.split("").map((ch, cIdx) => (
                      <span
                        key={`${wIdx}-${cIdx}`}
                        data-bond-char=""
                        className="inline-block opacity-45"
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                ))}
              </div>

              <TransitionLink
                href="/about/"
                data-cursor="GO"
                className="group flex w-max items-center gap-2"
              >
                <span className="h3-type relative overflow-hidden pb-2 text-[#f3f0ea] uppercase underline underline-offset-8 transition-colors duration-300 group-hover:text-[#ff9ec4]">
                  BOND MORE WITH US
                </span>
              </TransitionLink>
            </div>
          </div>

          {/* Bottom-right scalloped artwork stack cycling with Phase 2 & 3 scroll */}
          <div
            ref={cardWrapRef}
            style={{ opacity: 0, transform: "translate3d(0, 50px, 0)" }}
            className="pointer-events-none absolute right-5 bottom-5 z-20 aspect-square w-full max-w-[150px] md:max-w-[260px]"
          >
            {BOND_PILLARS.map((pillar, idx) => (
              <div
                key={pillar.id}
                ref={(el) => {
                  cardItemRefs.current[idx] = el;
                }}
                style={{
                  opacity: idx === 0 ? 1 : 0,
                  zIndex: idx === 0 ? 10 : 0,
                }}
                className="scallop-mask absolute inset-0 size-full overflow-hidden bg-[#0f7a55] transition-opacity duration-500"
              >
                <PlaceholderArtwork
                  photo={pillar.photo}
                  palette={pillar.palette}
                  label={pillar.title}
                  sublabel={pillar.caption}
                  variant="culture"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export const BondCirclesSection = memo(BondCirclesSectionInner);
