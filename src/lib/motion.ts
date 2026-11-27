/**
 * Global motion constants — single source of truth for all durations,
 * eases, delays, staggers, and measured animation parameters.
 */

export const EASE_OUT = "power3.out";
export const EASE_IO = "power2.inOut";
export const EASE_HEADER = "power2.out";
export const EASE_PINWHEEL_IN = "back.out(1.7)";
export const EASE_LINEAR = "none";

export const DUR = {
  navHover: 0.15,
  pinwheelIn: 0.3,
  slideFirstPhoto: 0.3,
  slideSnap: 0.35,
  fast: 0.4,
  headerToggle: 0.4,
  slideFirstHeadline: 0.4,
  slideIn: 0.4,
  slidePhoto: 0.4,
  slideTint: 0.4,
  heroChar: 0.5,
  heroIntro: 0.5,
  slideOut: 0.5,
  menu: 0.6,
  quote: 0.6,
  transition: 0.7,
  base: 0.8,
  slow: 1.2,
  spring: 2.0,
  pinwheelSpin: 2.0,
  wobble: 3.0,
  pinwheel: 8.0,
  asterisk: 10.0,
  badge: 20.0,
  marquee: 30.0,
} as const;

export const STAGGER_CHAR = 0.03;

export const STAGGER = {
  char: STAGGER_CHAR,
  heroChar: 0.06,
  menu: 0.08,
  card: 0.12,
  item: 0.06,
} as const;

export const DELAY = {
  none: 0,
  heroStart: 0.1,
  caption: 0.25,
  pinwheelAfterHeading: 0.4,
  slideNextAt: 0.4,
  transitionHold: 0.45,
  introAfterHeading: 0.5,
} as const;

export const HERO_CHAR_OFFSET_Y = "0.35em";
export const HERO_CHAR_COLORS = {
  from: "#9AA59F",
  to: "#1D2B25",
} as const;

export const PINWHEEL_COLORS = {
  from: "#FF9EC4",
  to: "#0F7A55",
} as const;

export const SLIDE_TINT_COLOR = "#0F7A55";
export const SLIDE_ROTATIONS = [-12, 11, -14] as const;
export const SLIDE_EXIT_EXTRA_ROT = 10;

export const CURSOR_LERP = 0.15;
export const QUOTE_INTERVAL_MS = 5000;
export const HERO_WORD_INTERVAL_MS = 6500;
export const MONTAGE_CUT_MS = 1100;
export const MONTAGE_INITIAL_HOLD_MS = 4500;
export const FEATURED_WORK_STEP_VH = 0.65;

export const MANIFESTO_TIMELINE = {
  waveStartOffset: "42%",
  waveEndOffset: "-70%",
  waveSlideDur: 0.65,
  waveFadeAt: 0.56,
  waveFadeDur: 0.12,
  statementInAt: 0.66,
  statementInDur: 0.18,
  statementHoldDur: 0.16,
  statementOffsetY: 50,
} as const;

export const BOND_TIMELINE = {
  circleRadiusVhRatio: 1.5,
  circleRadiusVwRatio: 0.92,
  circleFinalOffsetRatio: 0.35,
  circlesMergeEnd: 0.38,
  swapStart: 0.46,
  swapEnd: 0.6,
  charsRevealStart: 0.6,
  charsRevealEnd: 0.9,
  cardOffsetY: 50,
  charStartOpacity: 0.45,
} as const;

/**
 * Deterministic ±10deg character tilt so SSR/hydration stays 100% consistent
 * while producing natural organic per-character rotation.
 */
const CHAR_TILTS = [-9, 7, -5, 10, -8, 4, 9, -10, 6, -4, 8, -7, 5, -9, 10, -6];

export function getCharTilt(index: number): number {
  return CHAR_TILTS[index % CHAR_TILTS.length];
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
