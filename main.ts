// Melody in Frame — "Your Melody" card.
// Draws a 1024x1024 PNG of the SYMPHONY Prelude "Your Melody" section:
// eight ascending notes C4..C5 on a five-line staff, Melody No. 042,
// ivory / navy / gold. Pure Node 22, standard library only, no network,
// no clock, no randomness — two runs write identical bytes.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// Palette.
const IVORY: [number, number, number] = [247, 242, 231];
const CREAM: [number, number, number] = [255, 253, 246];
const NAVY: [number, number, number] = [27, 42, 74];
const GOLD: [number, number, number] = [201, 162, 39];
const GOLD_DARK: [number, number, number] = [140, 109, 31];

type RGB = [number, number, number];
type Pt = [number, number];
type Stroke = Pt[];
type Glyph = Stroke[];

// ---------------------------------------------------------------------------
// Hand-built vector stroke font. Each glyph is a set of polylines on a
// 5 x 7 grid (x 0..4, y 0..6, top to bottom). Strokes are drawn thick with
// round caps, so letters stay legible at any scale.
// ---------------------------------------------------------------------------
const FONT: Record<string, Glyph> = {
  A: [[[0, 6], [2, 0], [4, 6]], [[1, 4], [3, 4]]],
  B: [[[0, 0], [0, 6]], [[0, 0], [2.5, 0], [3.5, 1], [3.5, 2], [2.5, 3], [0, 3]], [[0, 3], [2.5, 3], [3.5, 4], [3.5, 5], [2.5, 6], [0, 6]]],
  C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
  D: [[[0, 0], [0, 6], [2, 6], [4, 4], [4, 2], [2, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3], [2.5, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]], [[0, 0], [4, 0]], [[0, 6], [4, 6]]],
  J: [[[1, 0], [4, 0]], [[3, 0], [3, 5], [2, 6], [1, 6], [0, 5]]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 3], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]],
  P: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]]],
  Q: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]], [[3, 4], [4.5, 6]]],
  R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[2, 3], [4, 6]]],
  S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [0, 6], [2, 3], [4, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
  "0": [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]],
  "1": [[[1, 1], [2, 0], [2, 6]], [[0, 6], [4, 6]]],
  "2": [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 6], [4, 6]]],
  "3": [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 3], [3, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  "4": [[[0, 0], [0, 3], [4, 3]], [[3, 0], [3, 6]]],
  "5": [[[4, 0], [0, 0], [0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  "6": [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3], [1, 3], [0, 3]]],
  "7": [[[0, 0], [4, 0], [3, 2], [2, 6]]],
  "8": [[[1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 2], [0, 1], [1, 0]], [[1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5], [0, 4], [1, 3]]],
  "9": [[[3, 6], [4, 5], [4, 3], [3, 3], [1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 3]]],
  ".": [[[2, 5.8], [2.2, 6]]],
  "-": [[[0, 3], [4, 3]]],
  ":": [[[2, 1], [2.2, 1]], [[2, 5], [2.2, 5]]],
  " ": [],
};

// ---------------------------------------------------------------------------
// Canvas: a flat RGBA buffer with filled discs, lines, rects and ellipses.
// ---------------------------------------------------------------------------
class Canvas {
  buf: Buffer;
  constructor() {
    this.buf = Buffer.alloc(W * H * 4);
    this.fill(IVORY);
  }
  fill(c: RGB): void {
    for (let i = 0; i < W * H; i++) {
      this.buf[i * 4] = c[0];
      this.buf[i * 4 + 1] = c[1];
      this.buf[i * 4 + 2] = c[2];
      this.buf[i * 4 + 3] = 255;
    }
  }
  set(x: number, y: number, c: RGB): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
    const o = (iy * W + ix) * 4;
    this.buf[o] = c[0];
    this.buf[o + 1] = c[1];
    this.buf[o + 2] = c[2];
    this.buf[o + 3] = 255;
  }
  disc(cx: number, cy: number, r: number, c: RGB): void {
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(W - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(H - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r2) this.set(x, y, c);
      }
    }
  }
  line(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(len / 0.6));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.disc(x0 + dx * t, y0 + dy * t, w / 2, c);
    }
  }
  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let yy = Math.max(0, Math.floor(y)); yy < Math.min(H, Math.ceil(y + h)); yy++) {
      for (let xx = Math.max(0, Math.floor(x)); xx < Math.min(W, Math.ceil(x + w)); xx++) {
        this.set(xx, yy, c);
      }
    }
  }
  // Axis-aligned filled ellipse (noteheads), sampled by scanline.
  ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const half = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        this.set(x, y, c);
      }
    }
  }
  ring(cx: number, cy: number, r: number, w: number, c: RGB): void {
    const steps = Math.max(24, Math.ceil(2 * Math.PI * r));
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * 2 * Math.PI;
      this.disc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, w / 2, c);
    }
  }
  roundRect(x: number, y: number, w: number, h: number, r: number, c: RGB): void {
    this.rect(x + r, y, w - 2 * r, h, c);
    this.rect(x, y + r, w, h - 2 * r, c);
    this.disc(x + r, y + r, r, c);
    this.disc(x + w - r, y + r, r, c);
    this.disc(x + r, y + h - r, r, c);
    this.disc(x + w - r, y + h - r, r, c);
  }
}

// Draw one glyph with its top-left at (x, y), one grid unit = `u` px.
function drawGlyph(cv: Canvas, ch: string, x: number, y: number, u: number, c: RGB): void {
  const glyph = FONT[ch];
  if (!glyph) return;
  const thick = Math.max(1.2, 0.95 * u);
  for (const stroke of glyph) {
    for (let i = 0; i + 1 < stroke.length; i++) {
      const [ax, ay] = stroke[i];
      const [bx, by] = stroke[i + 1];
      cv.line(x + ax * u, y + ay * u, x + bx * u, y + by * u, thick, c);
    }
    if (stroke.length === 1) {
      const [px, py] = stroke[0];
      cv.disc(x + px * u, y + py * u, thick / 2, c);
    }
  }
}

function textWidth(text: string, u: number, tracking: number): number {
  if (text.length === 0) return 0;
  return text.length * 5 * u + (text.length - 1) * tracking;
}

// Draw text centred on `cx`, top edge at `y`.
function drawText(cv: Canvas, text: string, cx: number, y: number, u: number, c: RGB, tracking = 0): void {
  const w = textWidth(text, u, tracking);
  let x = cx - w / 2;
  for (const ch of text) {
    if (ch !== " ") drawGlyph(cv, ch, x, y, u, c);
    x += 5 * u + tracking;
  }
}

// ---------------------------------------------------------------------------
// Minimal PNG encoder: 8-bit RGBA, filter 0, zlib level 9, deterministic.
// ---------------------------------------------------------------------------
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG(cv: Canvas): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0; // filter: none
    cv.buf.copy(raw, y * (1 + W * 4) + 1, y * W * 4, (y + 1) * W * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// The card.
// ---------------------------------------------------------------------------
const NOTES: { name: string; y: number }[] = [
  { name: "C4", y: 500 }, // ledger line below the staff
  { name: "D4", y: 490 }, // space below the staff
  { name: "E4", y: 480 }, // bottom line
  { name: "F4", y: 470 },
  { name: "G4", y: 460 },
  { name: "A4", y: 450 },
  { name: "B4", y: 440 },
  { name: "C5", y: 430 },
];
const NOTE_X = [180, 275, 370, 465, 560, 655, 750, 844];
const STAFF_TOP = 400;
const STAFF_GAP = 20;

function drawCard(): Canvas {
  const cv = new Canvas();

  // Inner cream panel and double frame.
  cv.rect(48, 48, W - 96, H - 96, CREAM);
  cv.line(24, 24, W - 24, 24, 4, GOLD);
  cv.line(24, H - 24, W - 24, H - 24, 4, GOLD);
  cv.line(24, 24, 24, H - 24, 4, GOLD);
  cv.line(W - 24, 24, W - 24, H - 24, 4, GOLD);
  cv.line(38, 38, W - 38, 38, 2, NAVY);
  cv.line(38, H - 38, W - 38, H - 38, 2, NAVY);
  cv.line(38, 38, 38, H - 38, 2, NAVY);
  cv.line(W - 38, 38, W - 38, H - 38, 2, NAVY);

  // Headings.
  drawText(cv, "SYMPHONY PRELUDE", W / 2, 78, 6.2, GOLD, 6);
  drawText(cv, "YOUR MELODY", W / 2, 132, 11.5, NAVY, 4);

  // Gold rule with a centre diamond.
  cv.line(312, 238, 712, 238, 3, GOLD);
  cv.disc(W / 2, 238, 6, GOLD);

  // Navy badge with the Prelude Pass number.
  cv.roundRect(322, 262, 380, 60, 14, NAVY);
  drawText(cv, "MELODY NO. 042", W / 2, 278, 4.6, IVORY, 2);

  // Five-line staff.
  for (let i = 0; i < 5; i++) {
    const y = STAFF_TOP + i * STAFF_GAP;
    cv.line(110, y, 914, y, 3, NAVY);
  }

  // Eight ascending notes, stems up.
  for (let i = 0; i < NOTES.length; i++) {
    const x = NOTE_X[i];
    const y = NOTES[i].y;
    if (i === 0) {
      // Ledger line through the low C.
      cv.line(x - 28, y, x + 28, y, 3, NAVY);
    }
    cv.ellipse(x, y, 17, 12, NAVY);
    cv.line(x + 15, y - 2, x + 15, y - 74, 4, NAVY);
  }

  // Gold index badges (1..8) and note names below the staff.
  for (let i = 0; i < NOTES.length; i++) {
    const x = NOTE_X[i];
    cv.disc(x, 592, 21, GOLD);
    cv.ring(x, 592, 21, 2, GOLD_DARK);
    drawText(cv, String(i + 1), x, 577, 4.4, NAVY, 0);
    drawText(cv, NOTES[i].name, x, 640, 4.6, NAVY, 0);
  }

  // Footer.
  cv.line(262, 892, 762, 892, 3, GOLD);
  drawText(cv, "PRELUDE PASS - CHIIDAICHII1-BOOP", W / 2, 916, 4.4, NAVY, 1.5);

  return cv;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const png = encodePNG(drawCard());
  const outPath = join(outDir, "entry.png");
  writeFileSync(outPath, png);
  console.log(`wrote ${outPath} (${png.length} bytes)`);
}

main();
