/**
 * Saffron Capital — splash animation (rotating rings of Arabic calligraphy).
 *
 * Framework-agnostic: buildSaffronSplash() returns an HTML string (a stage with one small SVG per ring layer);
 * fitSaffronSplash(root) scales the stage to cover its container. Styles and keyframes: saffron-splash.css.
 * Requires the Amiri font (Bold 700, Regular 400, Italic 400) to be loaded BEFORE building,
 * because word widths are measured with canvas. See SaffronSplash.tsx.
 *
 * Performance: every ring layer is its own HTML element with will-change: transform, opacity,
 * so the browser rasterises the calligraphy once and the GPU compositor only rotates, scales and fades
 * the layers. Nothing is repainted per frame, so the animation runs at the display frame rate even on phones.
 * Words that never reach the screen during the animation are not generated at all.
 *
 * Motion (plays once, no loop, about 7 s):
 *  - 0 s: screen empty (dark diagonal gradient).
 *  - 0–2.2 s: each ring flies in from beyond the edge: scale (r+diag)/r -> 1 and rotate ±40° -> 0,
 *    cubic-bezier(.1,.95,.2,1), 50 ms stagger per ring, 0.6 s fade-in.
 *  - 0–6 s: rings turn (odd clockwise, even counter-clockwise), steady then braking to a stop:
 *    cubic-bezier(.33,.33,.5,1), fill forwards.
 *  - While moving every layer is 100% opaque. 5.6–6.8 s: once frozen, the filled layer fades to 20%
 *    and the outline to 70%, so the rings become a quiet pattern under the wordmark and any UI on top.
 *  - 5.9–6.9 s: wordmark fades in and rises 10 px.
 *  - Two layers per ring, same letter size (font = step * 0.72 * 1.4): back is filled and turns 1.7x slower;
 *    front is a thin outline. Each line has a radial gradient: top of letters lighter, bottom darker.
 *  - prefers-reduced-motion: final frame only (filled layer 20%, outline 70%, wordmark shown).
 */

export type SplashOptions = {
  /** Logical size of the artboard in px. Wireframe phone: 390 x 844. The stage is scaled to cover its container. */
  width?: number;
  height?: number;
  /** Centre of the rings in artboard px (off-screen top-left by default). */
  cx?: number;
  cy?: number;
  /** Distance between rings in artboard px. Font size = step * 0.72 * 1.4. */
  step?: number;
  /** Draw SAFFRON / Capital. */
  wordmark?: boolean;
  /** SAFFRON weight: 400 (Regular, chosen) or 700 (Bold). */
  wordmarkWeight?: 700 | 400;
  /** Unique prefix for gradient ids if several splashes are on one page. */
  idPrefix?: string;
};

/** The proverb “A white coin is useful on a black day” + “saffron”, word by word. */
const WORDS = ["القرش", "الأبيض", "ينفع", "في", "اليوم", "الأسود", "·", "زعفران", "·"];

/** Background: diagonal gradient edge -> centre -> edge. Exported for the style guide. */
export const SPLASH_BG = { edge: "#130A0C", centre: "#4A1820" } as const;

/** Brand ramp: deep wine -> wine -> brick -> vermilion -> saffron. Exported for the style guide. */
export const RAMP: number[][] = [
  [0x40, 0x14, 0x1a],
  [0x76, 0x25, 0x30],
  [0xaf, 0x39, 0x25],
  [0xe9, 0x4e, 0x1b],
  [0xf3, 0x92, 0x00],
];

const mix = (t: number) => {
  t = Math.max(0, Math.min(1, t)) * (RAMP.length - 1);
  const i = Math.min(Math.floor(t), RAMP.length - 2);
  const f = t - i;
  return "rgb(" + RAMP[i]!.map((v, k) => Math.round(v + (RAMP[i + 1]![k]! - v) * f)).join(",") + ")";
};

const LAYERS = [
  { name: "b", dr: -0.22, phase: 0.4, fontK: 1.4, durK: 1.7 }, // back: filled
  { name: "f", dr: 0.12, phase: 0, fontK: 1.4, durK: 1 }, // front: thin outline, same letter size
];

const n1 = (v: number) => v.toFixed(1);

export function buildSaffronSplash(opts: SplashOptions = {}): string {
  // Правка проекта (2026-12-22): результат идёт в innerHTML, поэтому каждое значение проверяем.
  // Не число — берём значение по умолчанию; префикс id — только латиница, цифры, _ и -.
  const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
  const w = num(opts.width, 390);
  const h = num(opts.height, 844);
  const cx = num(opts.cx, -137);
  const cy = num(opts.cy, -215);
  const st = num(opts.step, 187) > 0 ? num(opts.step, 187) : 187;
  const wordmark = opts.wordmark !== false;
  const weight = opts.wordmarkWeight === 700 ? 700 : 400;
  const p = typeof opts.idPrefix === "string" && /^[A-Za-z0-9_-]+$/.test(opts.idPrefix) ? opts.idPrefix : "ss";

  const corners = [[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x! - cx, y! - cy));
  const r0 = Math.max(0, Math.min(...corners) - st * 1.2);
  const R = Math.max(...corners) + st;
  const N = Math.ceil((R - r0) / st) + 1;
  const D = Math.hypot(w, h);

  // Angular sector of the screen seen from the rings centre (relative to the direction of the screen centre).
  const inside = cx >= 0 && cx <= w && cy >= 0 && cy <= h;
  const ac = Math.atan2(h / 2 - cy, w / 2 - cx);
  const rel = (v: number) => {
    v = (v - ac) % (Math.PI * 2);
    return v > Math.PI ? v - Math.PI * 2 : v < -Math.PI ? v + Math.PI * 2 : v;
  };
  let s0 = Infinity, s1 = -Infinity;
  if (!inside)
    for (let q = 0; q <= 40; q++)
      for (const [x, y] of [[(w * q) / 40, 0], [(w * q) / 40, h], [0, (h * q) / 40], [w, (h * q) / 40]]) {
        const v = rel(Math.atan2(y! - cy, x! - cx));
        s0 = Math.min(s0, v);
        s1 = Math.max(s1, v);
      }

  const ctx = document.createElement("canvas").getContext("2d")!;
  const origin = `transform-origin:${cx}px ${cy}px`;
  let back = "", front = "";

  for (let i = 1; i < N; i++) {
    for (const ly of LAYERS) {
      const fs = st * 0.72 * ly.fontK;
      ctx.font = `700 ${fs}px Amiri`;
      const r = r0 + i * st + ly.dr * st;
      // Finite spin: 6 s, constant speed that brakes to a stop. Angle = 65% of what a constant
      // (60+12i)*durK-second turn would cover in 6 s. Odd rings clockwise, even counter-clockwise.
      const angle = ((i % 2 ? 1 : -1) * 360 * 6) / ((60 + i * 12) * ly.durK) * 0.65;
      // Rotation range a word goes through: fly-in from ±40° to 0, then spin from 0 to angle.
      const rIn = ((i % 2 ? -40 : 40) * Math.PI) / 180, aRad = (angle * Math.PI) / 180;
      const t0 = Math.min(0, aRad, rIn), t1 = Math.max(0, aRad, rIn);
      let t = "", ang = i * 0.37 + ly.phase, k = i * 3 + (ly.name === "b" ? 4 : 0), pw = 0;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const end = ang + Math.PI * 2;
      while (ang < end) {
        const word = WORDS[k % WORDS.length]!;
        const ww = ctx.measureText(word).width;
        ang += (pw / 2 + ww / 2 - fs * 0.04) / r;
        pw = ww;
        k++;
        if (ang > end) break;
        const d = rel(ang), mg = (ww / 2 + fs) / r;
        if (!inside && (d + t1 < s0 - mg || d + t0 > s1 + mg)) continue; // never on screen
        const x = cx + r * Math.cos(ang), y = cy + r * Math.sin(ang), pad = Math.max(ww / 2, fs) + 4;
        x0 = Math.min(x0, x - pad); y0 = Math.min(y0, y - pad); x1 = Math.max(x1, x + pad); y1 = Math.max(y1, y + pad);
        t += `<text x="${n1(x)}" y="${n1(y)}" transform="rotate(${n1((ang * 180) / Math.PI + 90)} ${n1(x)} ${n1(y)})">${word}</text>`;
      }
      if (!t) continue;

      const q = i / (N - 1), ro = r + fs * 0.75, ri = Math.max(0, r - fs * 0.75), id = `${p}-g${ly.name}${i}`;
      const grad = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${n1(ro)}"><stop offset="${(ri / ro).toFixed(3)}" stop-color="${mix(q - 0.22)}"/><stop offset="1" stop-color="${mix(q + 0.25)}"/></radialGradient>`;
      const ol = ly.name === "f";
      const paint = ol
        ? `fill="none" stroke="url(#${id})" stroke-width="${(st * 0.72 * 0.009).toFixed(2)}" stroke-linejoin="round"`
        : `fill="url(#${id})"`;
      const bw = x1 - x0, bh = y1 - y0;
      // One small SVG per ring layer, placed over the bounding box of its words.
      const svg = `<svg class="ss-art" style="left:${n1(x0)}px;top:${n1(y0)}px" width="${n1(bw)}" height="${n1(bh)}" viewBox="${n1(x0)} ${n1(y0)} ${n1(bw)} ${n1(bh)}" aria-hidden="true"><defs>${grad}</defs><g font-family="Amiri" font-weight="700" font-size="${n1(fs)}" ${paint} text-anchor="middle" dominant-baseline="middle">${t}</g></svg>`;
      const layer =
        `<div class="ss-enter" style="${origin};--ss-s0:${((r + D) / r).toFixed(2)};--ss-r0:${i % 2 ? -40 : 40}deg;animation-delay:${(i * 0.05).toFixed(2)}s">` +
        `<div class="ss-spin ss-layer ${i % 2 ? "ss-cw" : "ss-ccw"}${ol ? " ss-outline" : ""}" style="${origin};--ss-a:${n1(angle)}deg">${svg}</div></div>`;
      if (ly.name === "b") back += layer;
      else front += layer;
    }
  }

  const bg = `<svg class="ss-flat" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="${p}-bg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}"><stop offset="0" stop-color="${SPLASH_BG.edge}"/><stop offset=".5" stop-color="${SPLASH_BG.centre}"/><stop offset="1" stop-color="${SPLASH_BG.edge}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${p}-bg)"/></svg>`;
  const mark = wordmark
    ? `<svg class="ss-flat" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#130A0C" stop-opacity="0"/><stop offset="1" stop-color="#130A0C" stop-opacity=".95"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${p}-fade)"/></svg>` +
      `<svg class="ss-flat ss-mark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Saffron Capital"><g font-family="Amiri" text-anchor="middle" fill="#F7F7F7"><text x="${w / 2 + w * 0.0125}" y="${h - w * 0.4615}" font-weight="${weight}" font-size="${w * 0.092}" letter-spacing="${w * 0.0125}">SAFFRON</text><text x="${w / 2}" y="${h - w * 0.4615 + w * 0.1}" font-style="italic" font-size="${w * 0.095}" fill="#F39200">Capital</text></g></svg>`
    : "";

  return `<div class="ss-stage" style="width:${w}px;height:${h}px">${bg}${back}${front}${mark}</div>`;
}

/** Back-compat name. */
export const buildSaffronSplashSVG = buildSaffronSplash;

/**
 * Scales the stage inside `root` to cover it (like object-fit: cover) and keeps it fitted on resize.
 * Returns a function that stops observing.
 */
export function fitSaffronSplash(root: HTMLElement): () => void {
  const fit = () => {
    const stage = root.querySelector<HTMLElement>(".ss-stage");
    if (!stage) return;
    const w = stage.offsetWidth, h = stage.offsetHeight, W = root.clientWidth, H = root.clientHeight;
    const k = Math.max(W / w, H / h);
    stage.style.transform = `translate(${(W - w * k) / 2}px,${(H - h * k) / 2}px) scale(${k})`;
  };
  fit();
  if (typeof ResizeObserver === "undefined") return () => {};
  const ro = new ResizeObserver(fit);
  ro.observe(root);
  return () => ro.disconnect();
}

/** Resolves when Amiri is ready (or immediately if the Font Loading API is missing). */
export function loadSplashFonts(): Promise<unknown> {
  const f = (document as Document & { fonts?: FontFaceSet }).fonts;
  return f ? Promise.all([f.load("700 40px Amiri"), f.load("400 40px Amiri"), f.load("italic 400 40px Amiri")]).catch(() => null) : Promise.resolve();
}
