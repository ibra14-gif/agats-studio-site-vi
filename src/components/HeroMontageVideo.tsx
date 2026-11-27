"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MONTAGE_CUT_MS,
  MONTAGE_INITIAL_HOLD_MS,
  prefersReducedMotion,
} from "@/lib/motion";

interface MontageFrame {
  bg1: string;
  bg2: string;
  accent: string;
  title: string;
  subtitle: string;
  badge: string;
}

const MONTAGE_FRAMES: MontageFrame[] = [
  {
    bg1: "#E6EFEA",
    bg2: "#C4DDD1",
    accent: "#0F7A55",
    title: "AGATS REEL 01",
    subtitle: "STRATEGY & CRAFT",
    badge: "SCENE 01 / 05",
  },
  {
    bg1: "#FBE6EF",
    bg2: "#F4C4D8",
    accent: "#FF9EC4",
    title: "MOTION LAB 02",
    subtitle: "INTERACTIVE SYSTEMS",
    badge: "SCENE 02 / 05",
  },
  {
    bg1: "#F3F0EA",
    bg2: "#D5E2DB",
    accent: "#0F7A55",
    title: "WORKSHOP 03",
    subtitle: "RAPID PROTOTYPES",
    badge: "SCENE 03 / 05",
  },
  {
    bg1: "#E3EDE8",
    bg2: "#BED8CB",
    accent: "#1D2B25",
    title: "CAMPAIGN 04",
    subtitle: "BRAND STORYTELLING",
    badge: "SCENE 04 / 05",
  },
  {
    bg1: "#F9E2EC",
    bg2: "#F2C2D6",
    accent: "#0F7A55",
    title: "LAUNCH DAY 05",
    subtitle: "AGATS • PAPUA",
    badge: "SCENE 05 / 05",
  },
];

function buildPosterUri(frame: MontageFrame): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 720"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${frame.bg1}"/><stop offset="100%" stop-color="${frame.bg2}"/></linearGradient></defs><rect width="800" height="720" fill="url(#g)"/><circle cx="590" cy="180" r="170" fill="${frame.accent}" opacity="0.28"/><rect x="170" y="310" width="460" height="430" rx="220" fill="#1D2B25" opacity="0.12"/><circle cx="400" cy="270" r="112" fill="#1D2B25" opacity="0.14"/><path d="M80 620 Q 400 470 720 620" stroke="${frame.accent}" stroke-width="24" fill="none" opacity="0.45" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const INITIAL_POSTER = buildPosterUri(MONTAGE_FRAMES[0]);

function drawMontageFrame(
  ctx: CanvasRenderingContext2D,
  frame: MontageFrame,
  frameIndex: number,
  w: number,
  h: number
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, frame.bg1);
  grad.addColorStop(1, frame.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Distinct geometric composition per hard-cut scene
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = frame.accent;
  if (frameIndex % 2 === 0) {
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.28, w * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(w * 0.26, h * 0.3, w * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 0.14;
  ctx.fillStyle = "#1D2B25";
  ctx.beginPath();
  ctx.roundRect(w * 0.22, h * 0.44, w * 0.56, h * 0.56, 180);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.36, w * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = frame.accent;
  ctx.lineWidth = 20;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.12, h * 0.85);
  ctx.quadraticCurveTo(w * 0.5, h * 0.66, w * 0.88, h * 0.85);
  ctx.stroke();
  ctx.restore();

  // Crisp editorial typography
  ctx.fillStyle = "#1D2B25";
  ctx.textAlign = "center";
  ctx.font = "700 54px sans-serif";
  ctx.fillText(frame.title, w / 2, h * 0.52);

  ctx.fillStyle = "#1D2B25";
  ctx.font = "600 20px sans-serif";
  ctx.fillText(frame.subtitle, w / 2, h * 0.58);

  // Corner scene indicator
  ctx.fillStyle = "rgba(29, 43, 37, 0.82)";
  ctx.beginPath();
  ctx.roundRect(28, 28, 172, 34, 17);
  ctx.fill();

  ctx.fillStyle = "#F3F0EA";
  ctx.textAlign = "left";
  ctx.font = "600 13px sans-serif";
  ctx.fillText(frame.badge, 46, 50);
}

export function HeroMontageVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [streamReady, setStreamReady] = useState(false);

  // Hard-cut scene ticker (no crossfade; calm initial settle on Scene 01 before looping hard cuts)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let intervalId: number | undefined;
    const startTimeout = window.setTimeout(() => {
      setSceneIdx((prev) => (prev + 1) % MONTAGE_FRAMES.length);
      intervalId = window.setInterval(() => {
        setSceneIdx((prev) => (prev + 1) % MONTAGE_FRAMES.length);
      }, MONTAGE_CUT_MS);
    }, MONTAGE_INITIAL_HOLD_MS);

    return () => {
      window.clearTimeout(startTimeout);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, []);

  // Stream live offscreen canvas frames into the <video> element
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawMontageFrame(ctx, MONTAGE_FRAMES[0], 0, canvas.width, canvas.height);

    if (typeof canvas.captureStream === "function") {
      try {
        const stream = canvas.captureStream(24);
        video.srcObject = stream;
        video.play().catch(() => {});
        setStreamReady(true);
        return () => {
          stream.getTracks().forEach((t) => t.stop());
          video.srcObject = null;
        };
      } catch {
        setStreamReady(false);
      }
    }
  }, []);

  // Instant hard cut onto canvas when sceneIdx changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawMontageFrame(
      ctx,
      MONTAGE_FRAMES[sceneIdx],
      sceneIdx,
      canvas.width,
      canvas.height
    );
  }, [sceneIdx]);

  const currentFrame = MONTAGE_FRAMES[sceneIdx];

  return (
    <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-[24px] bg-[#1d2b25] shadow-sm">
      <canvas
        ref={canvasRef}
        width={800}
        height={720}
        className="hidden"
        aria-hidden="true"
      />

      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        poster={INITIAL_POSTER}
        aria-label="Agats reel placeholder montage video"
        className="size-full object-cover"
      />

      {/* Crisp hard-cut fallback overlay if canvas captureStream isn't active */}
      {!streamReady && (
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
          style={{
            background: `linear-gradient(135deg, ${currentFrame.bg1} 0%, ${currentFrame.bg2} 100%)`,
          }}
        >
          <span className="absolute top-5 left-5 rounded-full bg-[#1d2b25]/80 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#f3f0ea] uppercase">
            {currentFrame.badge}
          </span>
          <span className="font-headline text-4xl tracking-wide text-[#1d2b25] md:text-5xl">
            {currentFrame.title}
          </span>
          <span className="mt-2 rounded-full bg-[#f3f0ea]/80 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#1d2b25] uppercase">
            {currentFrame.subtitle}
          </span>
        </div>
      )}
    </div>
  );
}
