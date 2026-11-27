"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BlogPost } from "@/lib/content";
import { DUR, EASE_OUT, STAGGER, prefersReducedMotion } from "@/lib/motion";
import { PlaceholderArtwork } from "@/components/Icons";

gsap.registerPlugin(ScrollTrigger);

interface BlogCardsGridProps {
  posts: BlogPost[];
  variant?: "on-blue" | "on-cream";
  shape?: "arch" | "scallop";
}

export function BlogCardsGrid({
  posts,
  variant = "on-cream",
  shape = "arch",
}: BlogCardsGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  // Cards remain naturally visible (opacity 1) before scroll so full-page captures never see blank areas;
  // ScrollTrigger onEnter plays the crisp stagger lift reveal for scrolling visitors
  useEffect(() => {
    if (!gridRef.current) return;
    const reduced = prefersReducedMotion();
    const cards = gridRef.current.querySelectorAll("[data-blog-card]");
    if (!cards.length || reduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: gridRef.current,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            cards,
            { opacity: 0.25, y: 50 },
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
    }, gridRef);

    return () => ctx.revert();
  }, [posts]);

  const isOnBlue = variant === "on-blue";

  return (
    <>
      <div
        ref={gridRef}
        className={
          isOnBlue
            ? "no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-[var(--padding-x)] pb-2 md:mx-auto md:mt-14 md:grid md:max-w-[1200px] md:grid-cols-3 md:gap-12 md:overflow-visible lg:gap-16"
            : "mt-10 grid grid-cols-2 gap-x-5 gap-y-12 md:mt-14 md:grid-cols-3 md:gap-x-10 md:gap-y-14"
        }
      >
        {posts.map((post) => (
          <article
            key={post.id}
            data-blog-card=""
            className={
              isOnBlue
                ? "w-[72%] shrink-0 snap-start sm:w-[46%] md:w-full"
                : "w-full"
            }
          >
            <a
              href={`#${post.id}`}
              onClick={(e) => {
                e.preventDefault();
                setSelectedPost(post);
              }}
              data-cursor="READ"
              className="group block w-full text-left focus:outline-none"
            >
              <div
                className={`relative aspect-[4/4.3] w-full overflow-hidden ${
                  shape === "arch" ? "arch-card-shape" : "scallop-mask"
                }`}
              >
                <div className="size-full transition-transform duration-500 ease-out group-hover:scale-105">
                  <PlaceholderArtwork
                    photo={post.photo}
                    palette={[post.palette[0], post.palette[1], "#F3F0EA"]}
                    sublabel={post.categories[0]}
                    variant="editorial"
                    duotoneOverlay
                    lightText
                  />
                </div>
              </div>

              <div className="mt-4 text-center">
                <p
                  className={`text-xs ${
                    isOnBlue ? "text-[#f3f0ea]/80" : "text-[#1d2b25]/70"
                  }`}
                >
                  {post.type} • {post.categories.join(", ")}
                </p>
                <h3
                  className={`mt-2 font-body text-[16px] font-semibold leading-snug md:text-[18px] ${
                    isOnBlue
                      ? "text-[#f3f0ea] group-hover:text-[#ff9ec4]"
                      : "text-[#1d2b25] group-hover:text-[#0f7a55]"
                  } transition-colors duration-300`}
                >
                  {post.title}
                </h3>
              </div>
            </a>
          </article>
        ))}
      </div>

      {selectedPost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPost.title}
          onClick={() => setSelectedPost(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1d2b25]/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-[#f3f0ea] p-6 text-[#1d2b25] shadow-2xl md:p-10"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-semibold tracking-wider text-[#0f7a55] uppercase">
                {selectedPost.categories.join(" • ")} — {selectedPost.date} •{" "}
                {selectedPost.readTime}
              </p>
              <button
                type="button"
                aria-label="Close article"
                onClick={() => setSelectedPost(null)}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1d2b25] text-sm text-[#f3f0ea] hover:bg-[#0f7a55]"
              >
                ✕
              </button>
            </div>

            <h2 className="h2-type mt-4 text-[#1d2b25]">{selectedPost.title}</h2>

            <div className="arch-card-shape mt-6 aspect-[16/9] w-full overflow-hidden">
              <PlaceholderArtwork
                photo={selectedPost.photo}
                palette={[selectedPost.palette[0], selectedPost.palette[1], "#F3F0EA"]}
                sublabel={selectedPost.categories[0]}
                variant="editorial"
                duotoneOverlay
                lightText
              />
            </div>

            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#1d2b25]/85 md:text-base">
              <p className="font-semibold text-[#1d2b25]">{selectedPost.excerpt}</p>
              {selectedPost.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
