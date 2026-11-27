"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS } from "@/lib/content";
import {
  DUR,
  EASE_OUT,
  STAGGER,
  prefersReducedMotion,
} from "@/lib/motion";
import { AsteriskIcon, PlaceholderArtwork } from "@/components/Icons";
import { TransitionLink } from "@/components/PageTransition";

gsap.registerPlugin(ScrollTrigger);

function DownArrowIcon({ rotated = false }: { rotated?: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="size-7 transition-transform duration-300 md:size-9"
      style={{ transform: rotated ? "rotate(180deg)" : "rotate(0deg)" }}
      aria-hidden="true"
    >
      <path
        d="M14 4V23M14 23L6 15M14 23L22 15"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FeaturedWorkSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const detailRef = useRef<HTMLDivElement | null>(null);

  // highlightedIndex tracks which single item is currently highlighted as you scroll/hover (like picture-5.png)
  // expandedIndex tracks which item has been clicked open to show its details
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  // One-by-one reveal & scroll-driven focus highlight across each project row
  useEffect(() => {
    if (!sectionRef.current) return;
    const reduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const rows = rowRefs.current.filter(Boolean) as HTMLDivElement[];

      // Stagger rows in one by one as the section enters viewport
      if (!reduced && rows.length > 0) {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
          onEnter: () => {
            gsap.fromTo(
              rows,
              { opacity: 0.2, y: 36 },
              {
                opacity: 1,
                y: 0,
                duration: DUR.base,
                stagger: STAGGER.card,
                ease: EASE_OUT,
              }
            );
          },
        });
      }

      // Highlight one item at a time as each row crosses the vertical focus band while scrolling
      rows.forEach((row, idx) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 62%",
          end: "bottom 38%",
          onEnter: () => setHighlightedIndex(idx),
          onEnterBack: () => setHighlightedIndex(idx),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Animate detail panel when a user clicks an item open
  useEffect(() => {
    if (expandedIndex === null || !detailRef.current) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        detailRef.current,
        reduced ? { opacity: 0.25 } : { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: DUR.fast, ease: EASE_OUT }
      );
    }, detailRef);
    return () => ctx.revert();
  }, [expandedIndex]);

  const handleToggle = (idx: number) => {
    setHighlightedIndex(idx);
    setExpandedIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative bg-[#f3f0ea] p-[var(--padding-x)]"
    >
      <div className="mb-6 flex items-center gap-1.5 text-[#1d2b25]">
        <AsteriskIcon className="spin-asterisk size-5 text-[#0f7a55] md:size-6" />
        <p className="h3-type">FEATURED WORK</p>
      </div>

      {/* Stacked huge uppercase names: one highlights in ink with flanking down arrows on scroll, then opens on click */}
      <div className="mx-auto flex w-full max-w-[1240px] flex-col items-center gap-2 py-8 md:gap-4 md:py-12">
        {PROJECTS.map((project, idx) => {
          const isExpanded = idx === expandedIndex;
          const isHighlighted = idx === highlightedIndex || isExpanded;

          return (
            <div
              key={project.id}
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              onMouseEnter={() => setHighlightedIndex(idx)}
              className="w-full"
            >
              <div className="relative flex w-full items-center justify-center px-7 md:px-14">
                {/* Left flanking downward arrow (visible on the single scroll-highlighted / active row) */}
                <div className="absolute left-0 flex justify-start">
                  <button
                    type="button"
                    aria-label={`${isExpanded ? "Collapse" : "Expand"} ${project.name}`}
                    onClick={() => handleToggle(idx)}
                    tabIndex={isHighlighted ? 0 : -1}
                    className={`text-[#1d2b25] transition-all duration-300 hover:text-[#0f7a55] focus:outline-none ${
                      isHighlighted
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none -translate-y-2 opacity-0"
                    }`}
                  >
                    <DownArrowIcon rotated={isExpanded} />
                  </button>
                </div>

                {/* Centered huge project title */}
                <h2 className="display-type w-full leading-[0.88]!">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => handleToggle(idx)}
                    data-cursor={isExpanded ? "CLOSE" : "VIEW"}
                    className={`w-full text-center uppercase transition-colors duration-300 focus:outline-none ${
                      isHighlighted
                        ? "text-[#1d2b25]"
                        : "text-[#9aa59f] hover:text-[#1d2b25]"
                    }`}
                  >
                    {project.name}
                  </button>
                </h2>

                {/* Right flanking downward arrow */}
                <div className="absolute right-0 flex justify-end">
                  <button
                    type="button"
                    aria-label={`${isExpanded ? "Collapse" : "Expand"} ${project.name}`}
                    onClick={() => handleToggle(idx)}
                    tabIndex={isHighlighted ? 0 : -1}
                    className={`text-[#1d2b25] transition-all duration-300 hover:text-[#0f7a55] focus:outline-none ${
                      isHighlighted
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none -translate-y-2 opacity-0"
                    }`}
                  >
                    <DownArrowIcon rotated={isExpanded} />
                  </button>
                </div>
              </div>

              {/* Detail panel opens cleanly when clicked */}
              {isExpanded && (
                <div
                  ref={detailRef}
                  className="mx-auto mt-6 mb-10 grid max-w-[1240px] grid-cols-1 items-center gap-8 border-y border-[#1d2b25]/15 py-8 md:grid-cols-12"
                >
                  <div className="space-y-5 md:col-span-5">
                    <p className="text-[15px] leading-relaxed text-[#1d2b25] md:text-base">
                      {project.summary}
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full border border-[#1d2b25]/45 px-3.5 py-1 text-xs text-[#1d2b25]"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                    <TransitionLink
                      href="/work/"
                      data-cursor="VIEW"
                      className="inline-flex items-center gap-2 font-headline text-xl tracking-wide text-[#0f7a55] underline underline-offset-4 transition-colors hover:text-[#1d2b25]"
                    >
                      EXPLORE ALL WORK →
                    </TransitionLink>
                  </div>

                  <div className="md:col-span-7">
                    <TransitionLink
                      href="/work/"
                      data-cursor="VIEW"
                      className="group block overflow-hidden"
                    >
                      <div className="scallop-wide-mask relative aspect-[16/10] w-full overflow-hidden">
                        <div className="size-full transition-transform duration-500 ease-out group-hover:scale-105">
                          <PlaceholderArtwork
                            photo={project.photo}
                            palette={project.palette}
                            label={project.name}
                            sublabel={project.accentLabel}
                            variant="project"
                          />
                        </div>
                      </div>
                    </TransitionLink>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
