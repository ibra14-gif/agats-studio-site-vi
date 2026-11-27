"use client";

import React, { useMemo, useState } from "react";
import { BLOG_POSTS, BlogPost, SITE_BRAND } from "@/lib/content";
import { PlaceholderArtwork } from "@/components/Icons";
import { SplitHeading } from "@/components/SplitHeading";
import { BlogCardsGrid } from "@/components/BlogCardsGrid";

const CATEGORIES = ["All", "Marketing", "Digital Advertising", "Social Media", "AI"];

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(6);
  const [featuredOpen, setFeaturedOpen] = useState<BlogPost | null>(null);

  const featuredPost = BLOG_POSTS[0];
  const olderPosts = useMemo(() => {
    const rest = BLOG_POSTS.slice(1);
    if (selectedCategory === "All") return rest;
    return rest.filter((p) => p.categories.includes(selectedCategory));
  }, [selectedCategory]);

  const displayedPosts = olderPosts.slice(0, visibleCount);
  const hasMore = visibleCount < olderPosts.length;

  return (
    /* Exact padding matching capture/routes/blog/README.md: 160 16 48 16 mobile, 160 20 120 20 md+ */
    <section className="relative min-h-screen bg-[#f3f0ea] px-4 pt-[160px] pb-[48px] md:px-5 md:pt-[160px] md:pb-[120px]">
      <div className="mx-auto max-w-[1536px]">
        <div className="absolute top-[80px] left-4 text-xs leading-tight font-medium text-[#1d2b25]/80 md:static md:mb-8 md:text-sm">
          <p>{SITE_BRAND.taglineLine1}</p>
          <p>{SITE_BRAND.taglineLine2}</p>
        </div>

        <div className="text-center">
          <SplitHeading
            lines={["KEEPING YOU IN THE LOOP"]}
            className="display-type text-[#1d2b25]"
            fromColor="#9aa59f"
            toColor="#1d2b25"
          />
        </div>

        {/* Featured post split hero */}
        <div className="mx-auto mt-6 grid max-w-[1380px] grid-cols-1 items-center gap-2 md:mt-14 md:gap-6 lg:grid-cols-12 lg:gap-4">
          <a
            href={`#${featuredPost.id}`}
            onClick={(e) => {
              e.preventDefault();
              setFeaturedOpen(featuredPost);
            }}
            data-cursor="READ"
            className="group relative mx-auto block aspect-square w-full max-w-[560px] overflow-hidden rounded-full lg:col-span-7 lg:max-w-none lg:aspect-[16/10] lg:rounded-[300px]"
          >
            <div className="size-full transition-transform duration-500 ease-out group-hover:scale-105">
              <PlaceholderArtwork
                photo={featuredPost.photo}
                palette={[featuredPost.palette[0], featuredPost.palette[1], "#FF9EC4"]}
                label="FEATURED"
                sublabel={featuredPost.categories.join(" • ")}
                variant="editorial"
                duotoneOverlay
                lightText
              />
            </div>
          </a>

          <div className="flex flex-col items-center justify-center rounded-[40px] bg-[#0f7a55] px-7 py-7 text-center text-[#f3f0ea] lg:col-span-5 lg:aspect-square lg:rounded-full lg:p-12">
            <p className="text-xs text-[#f3f0ea]/85">
              {featuredPost.type} • {featuredPost.categories.join(", ")}
            </p>
            <h2 className="h2-type mt-4 max-w-md leading-[0.95]! text-[#f3f0ea]">
              {featuredPost.title}
            </h2>
            <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-[#f3f0ea]/90">
              {featuredPost.excerpt}
            </p>
            <button
              type="button"
              onClick={() => setFeaturedOpen(featuredPost)}
              data-cursor="READ"
              className="mt-6 font-headline text-xl tracking-wider text-[#f3f0ea] uppercase underline underline-offset-6 transition-colors hover:text-[#ff9ec4]"
            >
              READ BLOG
            </button>
          </div>
        </div>

        {/* Older posts + filter bar */}
        <div className="mx-auto mt-14 max-w-[1260px] md:mt-20 lg:mt-16">
          <h2 className="h2-type text-center text-[#1d2b25]/80">
            READ OUR OLDER POSTS
          </h2>

          <ul className="mt-[28px] flex flex-col items-center justify-center gap-2.5 text-[15px] md:flex-row md:gap-9">
            {CATEGORIES.map((category) => {
              const active = category === selectedCategory;
              return (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(category);
                      setVisibleCount(6);
                    }}
                    className={`inline-flex items-center gap-2 transition-colors ${
                      active
                        ? "font-semibold text-[#0f7a55]"
                        : "text-[#1d2b25]/65 hover:text-[#1d2b25]"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        active ? "bg-[#0f7a55]" : "bg-[#1d2b25]/45"
                      }`}
                    />
                    {category}
                  </button>
                </li>
              );
            })}
          </ul>

          <BlogCardsGrid
            posts={displayedPosts}
            variant="on-cream"
            shape="scallop"
          />

          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 3)}
                data-cursor="MORE"
                className="font-headline text-2xl tracking-wider text-[#1d2b25] uppercase underline underline-offset-6 transition-colors hover:text-[#0f7a55]"
              >
                LOAD MORE
              </button>
            </div>
          )}
        </div>
      </div>

      {featuredOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={featuredOpen.title}
          onClick={() => setFeaturedOpen(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1d2b25]/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-[#f3f0ea] p-6 text-[#1d2b25] shadow-2xl md:p-10"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-semibold tracking-wider text-[#0f7a55] uppercase">
                {featuredOpen.categories.join(" • ")} — {featuredOpen.date} •{" "}
                {featuredOpen.readTime}
              </p>
              <button
                type="button"
                aria-label="Close article"
                onClick={() => setFeaturedOpen(null)}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1d2b25] text-sm text-[#f3f0ea] hover:bg-[#0f7a55]"
              >
                ✕
              </button>
            </div>
            <h2 className="h2-type mt-4 text-[#1d2b25]">{featuredOpen.title}</h2>
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#1d2b25]/85 md:text-base">
              <p className="font-semibold text-[#1d2b25]">{featuredOpen.excerpt}</p>
              {featuredOpen.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
