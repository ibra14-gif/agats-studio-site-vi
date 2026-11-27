"use client";

import React from "react";
import { NAV_LINKS, SITE_BRAND } from "@/lib/content";
import { ScallopedBlobShape, StudioWordmark } from "@/components/Icons";
import { TransitionLink } from "@/components/PageTransition";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="currentColor" />
      <path
        d="M15.4 12.9l.4-2.6h-2.5V8.6c0-.7.3-1.4 1.5-1.4H16V5s-1-.2-2-.2c-2.1 0-3.4 1.3-3.4 3.5v2H8.3v2.6h2.3V19h2.7v-6.1h2.1z"
        fill="#1d2b25"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="currentColor" />
      <path
        d="M7.6 10.1v7.5H5.2v-7.5h2.4zm.2-2.2c0 .7-.5 1.3-1.4 1.3h-.1c-.8 0-1.3-.6-1.3-1.3 0-.8.5-1.3 1.4-1.3.9 0 1.4.5 1.4 1.3zM18.8 13.3v4.3h-2.4v-4c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.4-.1.6v4.1h-2.4s0-6.8 0-7.5h2.4v1.1c.3-.5 1-1.3 2.3-1.3 1.6 0 2.8 1.1 2.8 3.4z"
        fill="#1d2b25"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="currentColor" />
      <rect
        x="5.5"
        y="5.5"
        width="13"
        height="13"
        rx="3.8"
        stroke="#1d2b25"
        strokeWidth="1.9"
      />
      <circle cx="12" cy="12" r="3" stroke="#1d2b25" strokeWidth="1.9" />
      <circle cx="15.8" cy="8.2" r="1" fill="#1d2b25" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="currentColor" />
      <path
        d="M16.9 9.7c-1.1 0-2.1-.4-2.8-1.2v5.3a4 4 0 1 1-3.4-4v2.1a1.9 1.9 0 1 0 1.3 1.8V5.5h2.1c.2 1.4 1.3 2.5 2.8 2.6v1.6z"
        fill="#1d2b25"
      />
    </svg>
  );
}

const SOCIAL_ITEMS = [
  { name: "Facebook", icon: FacebookIcon },
  { name: "LinkedIn", icon: LinkedInIcon },
  { name: "Instagram", icon: InstagramIcon },
  { name: "TikTok", icon: TikTokIcon },
];

export function SiteFooter() {
  return (
    <footer className="flex w-full flex-col justify-between overflow-hidden border-t border-[#f3f0ea]/15 bg-[#0f7a55] px-5 pt-10 pb-10 text-[#f3f0ea] md:px-[var(--padding-x)] md:pb-6 lg:min-h-[720px]">
      <div className="mb-16 flex flex-col items-start gap-14 md:mb-28 lg:mb-0 lg:grid lg:grid-cols-2 lg:gap-8">
        {/* Left brand definition column */}
        <div className="flex max-w-md flex-col">
          <TransitionLink
            href="/"
            aria-label={SITE_BRAND.name}
            className="mb-6 inline-block w-44 text-[#f3f0ea] transition-opacity hover:opacity-85 md:w-72"
          >
            <StudioWordmark className="h-auto w-full" />
          </TransitionLink>
          <h4 className="font-body text-[19px] font-medium text-[#f3f0ea]">
            {SITE_BRAND.phonetic}
          </h4>
          <p className="mt-2 text-[15px] leading-snug text-[#f3f0ea]/85 md:text-[16px]">
            {SITE_BRAND.definitionPrefix}
            <em className="text-[#ff9ec4]">{SITE_BRAND.definitionWord}</em>
            {SITE_BRAND.definitionMiddle}
            <em className="text-[#ff9ec4]">{SITE_BRAND.definitionAccent}</em>
            {SITE_BRAND.definitionSuffix}
          </p>
        </div>

        {/* Right huge stacked links + pink blob CTA */}
        <div className="flex w-full flex-col items-start justify-between gap-10 lg:flex-row lg:items-start">
          <nav aria-label="Footer Navigation">
            <ul className="flex flex-col gap-0.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <TransitionLink
                    href={link.href}
                    data-cursor="GO"
                    className="h1-type block leading-[0.94]! text-[#f3f0ea] transition-colors duration-300 hover:text-[#ff9ec4]"
                  >
                    {link.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <TransitionLink
            href="/contact/"
            data-cursor="BOND"
            className="blob-cta-wobble group relative inline-flex size-32 shrink-0 items-center justify-center bg-[#ff9ec4] text-[#1d2b25] md:size-36"
          >
            <ScallopedBlobShape className="pointer-events-none absolute -inset-1 size-[108%] text-[#ff9ec4] opacity-95 transition-transform duration-500 group-hover:rotate-12" />
            <span className="relative z-10 font-headline text-[22px] tracking-wide uppercase">
              LET&apos;S BOND
            </span>
          </TransitionLink>
        </div>
      </div>

      {/* Bottom legal + social row */}
      <div className="flex flex-col items-start justify-between gap-6 pt-6 text-[13px] font-medium text-[#f3f0ea] md:text-[14px] lg:grid lg:grid-cols-[1fr_auto_auto] lg:items-center lg:gap-20">
        <p className="text-[#f3f0ea]">
          Developed and designed by{" "}
          <TransitionLink
            href="/about/"
            className="underline underline-offset-4 transition-colors hover:text-[#ff9ec4]"
          >
            Agats
          </TransitionLink>
          , 2026. All rights reserved by {SITE_BRAND.name}.
        </p>

        <ul className="flex items-center gap-6">
          {SOCIAL_ITEMS.map(({ name, icon: Icon }) => (
            <li key={name}>
              <a
                href="#top"
                aria-label={name}
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="block text-[#f3f0ea] transition-colors hover:text-[#ff9ec4]"
              >
                <Icon />
              </a>
            </li>
          ))}
        </ul>

        <ul className="flex flex-col gap-3 md:flex-row md:items-center md:gap-7">
          <li>
            <TransitionLink
              href="/contact/"
              className="transition-colors hover:text-[#ff9ec4]"
            >
              Terms and Conditions
            </TransitionLink>
          </li>
          <li>
            <TransitionLink
              href="/contact/"
              className="transition-colors hover:text-[#ff9ec4]"
            >
              Privacy Policy
            </TransitionLink>
          </li>
          <li>
            <TransitionLink
              href="/contact/"
              className="transition-colors hover:text-[#ff9ec4]"
            >
              Cookie policy
            </TransitionLink>
          </li>
        </ul>
      </div>
    </footer>
  );
}
