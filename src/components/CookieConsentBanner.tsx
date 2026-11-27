"use client";

import React, { useEffect, useState } from "react";

const STORAGE_KEY = "agats-cookie-consent";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(true);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setVisible(false);
      }
    } catch {
      // Ignore storage restrictions in private browsing
    }
  }, []);

  const persistChoice = (value: string) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Ignore storage restrictions
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-30 border border-[#1d2b25]/60 bg-[#f3f0ea] p-4 text-[#1d2b25] shadow-lg md:inset-x-auto md:right-5 md:bottom-5 md:w-[420px] md:p-6"
    >
      <div className="mb-2.5 text-[#0f7a55] md:mb-4" aria-hidden="true">
        <svg viewBox="0 0 40 40" className="size-8 md:size-10" fill="none">
          <path
            d="M21 5C12.7 5 6 11.7 6 20C6 28.3 12.7 35 21 35C29.3 35 36 28.3 36 20C36 18.6 35.8 17.3 35.4 16.1C33.1 16.5 30.8 15.2 30.1 13C27.9 12.6 26.2 10.8 26.1 8.5C24.4 6.3 22.8 5 21 5Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="15" cy="15" r="1.8" fill="currentColor" />
          <circle cx="23" cy="18" r="1.6" fill="currentColor" />
          <circle cx="14" cy="24" r="1.8" fill="currentColor" />
          <circle cx="22" cy="27" r="1.8" fill="currentColor" />
          <circle cx="28" cy="23" r="1.5" fill="currentColor" />
        </svg>
      </div>

      <h3 className="font-body text-[14px] font-medium text-[#1d2b25] md:text-[15px]">
        We Care About Your Privacy
      </h3>

      <p className="mt-1.5 text-[12px] leading-[1.42] text-[#1d2b25]/80 md:mt-2.5 md:text-[13px] md:leading-[1.48]">
        We store and/or access information on a device, such as unique IDs in
        cookies to process personal data. You may accept or manage your choices
        by clicking below, including your right to object where legitimate
        interest is used, or at any time in the privacy policy page. These
        choices will be signaled to our partners and will not affect browsing
        data.
      </p>

      {customizing && (
        <div className="mt-4 space-y-2.5 border-t border-[#1d2b25]/20 pt-3 text-[13px]">
          <label className="flex items-center justify-between text-[#1d2b25]/80">
            <span>Essential cookies (required)</span>
            <input type="checkbox" checked disabled className="accent-[#1d2b25]" />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-[#1d2b25]">
            <span>Analytics &amp; performance</span>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="accent-[#0f7a55]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-[#1d2b25]">
            <span>Personalization &amp; campaigns</span>
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="accent-[#0f7a55]"
            />
          </label>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => persistChoice("all")}
          className="w-full bg-[#1d2b25] px-4 py-3 text-center text-[13px] font-medium text-[#f3f0ea] transition-colors hover:bg-[#0f7a55]"
        >
          Accept all
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          {customizing ? (
            <button
              type="button"
              onClick={() =>
                persistChoice(
                  JSON.stringify({ essential: true, analytics, marketing })
                )
              }
              className="border border-[#1d2b25]/60 bg-transparent px-3 py-2.5 text-center text-[13px] font-medium text-[#1d2b25] transition-colors hover:border-[#0f7a55] hover:text-[#0f7a55]"
            >
              Save choices
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCustomizing(true)}
              className="border border-[#1d2b25]/60 bg-transparent px-3 py-2.5 text-center text-[13px] font-medium text-[#1d2b25] transition-colors hover:border-[#0f7a55] hover:text-[#0f7a55]"
            >
              Customize
            </button>
          )}
          <button
            type="button"
            onClick={() => persistChoice("essential")}
            className="border border-[#1d2b25]/60 bg-transparent px-3 py-2.5 text-center text-[13px] font-medium text-[#1d2b25] transition-colors hover:border-[#0f7a55] hover:text-[#0f7a55]"
          >
            Essential only
          </button>
        </div>
      </div>
    </aside>
  );
}
