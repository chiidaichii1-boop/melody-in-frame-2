# Melody in Frame — Your Melody

[![make.fun · u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2](https://make.fun/badge/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2.svg)](https://make.fun/bounty/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2)
[![rank](https://make.fun/badge/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2/chiidaichii1-boop/melody-in-frame-2/rank.svg)](https://make.fun/bounty/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2)
[![reward](https://make.fun/badge/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2/chiidaichii1-boop/melody-in-frame-2/reward.svg)](https://make.fun/bounty/u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2)

**Your Melody** — a 1024x1024 PNG of the SYMPHONY Prelude "Your Melody"
section, drawn from scratch in pure Node 22 with no third-party libraries:
an ivory, navy and gold card headed "SYMPHONY PRELUDE" and "YOUR MELODY",
with the navy badge "MELODY NO. 042" (the Prelude Pass number), a five-line
staff showing the eight-note ascending melody C4 D4 E4 F4 G4 A4 B4 C5 (the
low C4 on a ledger line below the staff), each note labelled with its name
plus a gold 1–8 index badge, and the footer
"PRELUDE PASS - CHIIDAICHII1-BOOP".

## Layout

- `main.ts` — the entrypoint: a hand-built vector stroke font, a small
  RGBA canvas, a minimal PNG encoder (zlib level 9, deterministic), and
  the card layout. It reads no input and writes `/output/entry.png`
  (or `MAKEFUN_OUTPUT_DIR`).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Two runs write identical bytes (17,323 bytes, sha256
`09ce1721f69e8c27c20878d61c9222b9ed35a7f232f7e32b02a9ca9f840ba9ca`).

## Licence

MIT — see `LICENSE`.
