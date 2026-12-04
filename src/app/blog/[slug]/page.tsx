import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BLOG_POSTS,
  formatDateId,
  type ArticleBlock,
} from "@/lib/content";
import { PlaceholderArtwork } from "@/components/Icons";
import { TransitionLink } from "@/components/PageTransition";
import { BlogCardsGrid } from "@/components/BlogCardsGrid";
import { ArticleProgressBar } from "@/components/ArticleProgressBar";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: "Artikel tidak ditemukan — Agats" };
  return {
    title: `${post.title} — Agats Journal`,
    description: post.excerpt,
  };
}

/** Render **bold** inline markup inside block text. */
function renderInline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>
      );
    }
    return (
      <React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>
    );
  });
}

function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading":
            return <h2 key={idx}>{renderInline(block.text, `h-${idx}`)}</h2>;
          case "paragraph":
            return <p key={idx}>{renderInline(block.text, `p-${idx}`)}</p>;
          case "list":
            return (
              <ul key={idx}>
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item, `li-${idx}-${i}`)}</li>
                ))}
              </ul>
            );
          case "quote":
            return (
              <blockquote key={idx}>
                {renderInline(block.text, `q-${idx}`)}
              </blockquote>
            );
          case "callout":
            return (
              <div key={idx} className="article-callout">
                {renderInline(block.text, `c-${idx}`)}
              </div>
            );
          case "stat":
            return (
              <div key={idx} className="article-stat">
                <span className="article-stat-value">{block.value}</span>
                <span className="article-stat-label">{block.label}</span>
              </div>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug);

  return (
    <article className="article-fade-in relative min-h-screen bg-[#f3f0ea] px-4 pt-[140px] pb-[80px] text-[#1d2b25] md:px-5 md:pt-[160px] md:pb-[120px]">
      <ArticleProgressBar />

      <div className="mx-auto max-w-[1200px]">
        {/* Back to listing */}
        <TransitionLink
          href="/blog/"
          data-cursor="BACK"
          className="inline-flex items-center gap-2 text-sm font-semibold tracking-wider text-[#1d2b25]/70 uppercase transition-colors hover:text-[#0f7a55]"
        >
          ← Kembali ke Blog
        </TransitionLink>

        {/* Header */}
        <header className="mx-auto mt-10 max-w-[820px] text-center md:mt-14">
          <p className="inline-flex rounded-full bg-[#0f7a55] px-4 py-1.5 text-xs font-semibold tracking-wider text-[#f3f0ea] uppercase">
            {post.categories.join(" • ")}
          </p>
          <h1 className="h1-type mt-6 text-[#1d2b25]">{post.title}</h1>
          <p className="mx-auto mt-6 max-w-[640px] text-lg leading-relaxed text-[#1d2b25]/80 md:text-xl">
            {post.excerpt}
          </p>
          <p className="mt-6 text-sm font-medium tracking-wide text-[#1d2b25]/60">
            Oleh {post.author} • {formatDateId(post.date)} • {post.readTime}
          </p>
        </header>

        {/* Hero visual */}
        <div className="mx-auto mt-10 aspect-[16/9] w-full max-w-[920px] overflow-hidden rounded-[28px] md:mt-14">
          <PlaceholderArtwork
            photo={post.photo}
            palette={[post.palette[0], post.palette[1], "#FF9EC4"]}
            label={post.categories[0].toUpperCase()}
            sublabel={post.type}
            variant="editorial"
            duotoneOverlay
            lightText
          />
        </div>

        {/* Body — calm editorial column */}
        <div className="article-body mx-auto mt-12 md:mt-16">
          <ArticleBody blocks={post.body} />
        </div>

        {/* Sources */}
        <section className="mx-auto mt-16 max-w-[680px] border-t-2 border-[#1d2b25]/10 pt-10">
          <h2 className="h3-type text-[#1d2b25]">Sumber</h2>
          <ul className="mt-4 space-y-2.5">
            {post.sources.map((url) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[15px] leading-relaxed break-all text-[#0f7a55] underline underline-offset-4 transition-colors hover:text-[#1d2b25]"
                >
                  {url}
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Author box */}
        <section className="mx-auto mt-12 flex max-w-[680px] flex-col items-start gap-3 rounded-[28px] bg-[#0f7a55] p-7 text-[#f3f0ea] md:p-9">
          <p className="text-xs font-semibold tracking-wider uppercase opacity-80">
            Ditulis oleh
          </p>
          <p className="font-headline text-3xl tracking-wide uppercase md:text-4xl">
            {post.author}
          </p>
          <p className="text-[15px] leading-relaxed text-[#f3f0ea]/85">
            Anggota tim Agats. Menulis Journal Agats seputar developer, IT,
            bisnis, dan marketing untuk membantu UMKM Indonesia go digital.
          </p>
        </section>

        {/* Soft CTA */}
        <section className="mx-auto mt-12 max-w-[680px] rounded-[28px] bg-[#ff9ec4] p-8 text-center text-[#1d2b25] md:p-10">
          <p className="font-headline text-3xl leading-none tracking-wide uppercase md:text-4xl">
            Butuh website seperti ini?
          </p>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed">
            Ceritakan kebutuhan bisnismu — tim Agats siap membantu dari
            perencanaan sampai website-mu tayang.
          </p>
          <TransitionLink
            href="/contact/"
            data-cursor="BOND"
            className="mt-6 inline-flex rounded-full bg-[#1d2b25] px-7 py-3 text-sm font-semibold tracking-wider text-[#f3f0ea] uppercase transition-colors hover:bg-[#0f7a55]"
          >
            Hubungi Agats
          </TransitionLink>
        </section>

        {/* Related articles */}
        <section className="mt-20 md:mt-24">
          <h2 className="h2-type text-center text-[#1d2b25]/80">
            Baca Juga
          </h2>
          <BlogCardsGrid
            posts={related}
            variant="on-cream"
            shape="arch"
          />
        </section>
      </div>
    </article>
  );
}
