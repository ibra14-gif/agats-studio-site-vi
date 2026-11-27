"use client";

import React, { useEffect, useRef, useState } from "react";
import { CURSOR_LERP, prefersReducedMotion } from "@/lib/motion";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [color, setColor] = useState("#ff9ec4");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isCoarse =
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(hover: none)").matches ||
      "ontouchstart" in window;
    if (isCoarse) return;

    setEnabled(true);

    const pos = { x: 0, y: 80 };
    const target = { x: pos.x, y: pos.y };
    let rafId = 0;
    const reduced = prefersReducedMotion();

    const onMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);

      // Sections can override the dot colour (e.g. emerald over the pink manifesto).
      const tinted = (e.target as HTMLElement | null)?.closest("[data-cursor-color]");
      setColor(tinted?.getAttribute("data-cursor-color") || "#ff9ec4");

      const el = (e.target as HTMLElement | null)?.closest("[data-cursor]");
      if (el) {
        setLabel(el.getAttribute("data-cursor") || "GO");
      } else {
        setLabel(null);
      }
    };

    const onLeave = () => {
      setVisible(false);
      setLabel(null);
    };

    const tick = () => {
      const lerp = reduced ? 1 : CURSOR_LERP;
      pos.x += (target.x - pos.x) * lerp;
      pos.y += (target.y - pos.y) * lerp;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const isExpanded = Boolean(label);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[90] flex items-center justify-center rounded-full transition-[width,height,background-color,opacity,border-radius] duration-300 ease-out"
      style={{
        opacity: visible ? 1 : 0,
        width: isExpanded ? 92 : 12,
        height: isExpanded ? 92 : 12,
        backgroundColor: color,
        borderRadius: isExpanded ? "54% 46% 52% 48% / 48% 54% 46% 52%" : "9999px",
        willChange: "transform",
      }}
    >
      {isExpanded && (
        <span className="font-headline text-lg tracking-wider text-[#1d2b25] uppercase select-none">
          {label}
        </span>
      )}
    </div>
  );
}
