/**
 * Generates the illustrative images and sample PDFs used by the DEMO listings.
 *
 *   npx tsx scripts/generate-demo-media.ts
 *
 * These are original, flat architectural illustrations in the brand palette, not
 * photographs: demo listings must never look like real, photographed properties.
 * Replace them by uploading real photos from the admin dashboard.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT_IMG = path.join(process.cwd(), "public/images/demo");
const OUT_DOC = path.join(process.cwd(), "public/documents/demo");

const C = {
  paper: "#fbf9f5",
  paper2: "#f4efe6",
  paper3: "#e8e0d2",
  ivory: "#fdfbf7",
  ink: "#333a42",
  ink2: "#474e57",
  burgundy: "#58111a",
  burgundy2: "#6d1a25",
  burgundy3: "#440d14",
  gold: "#c5a059",
  gold2: "#dcc28c",
  champagne: "#ede2cb",
  sand: "#d8c4a0",
  stone: "#ddd3c3",
  stone2: "#cbbda6",
  leaf: "#4b6148",
  leaf2: "#5e7558",
  leafDusk: "#2c1a17",
};

// Deterministic pseudo-random numbers so the output is stable between runs.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

type Mood = "day" | "dusk" | "warm";

function sky(w: number, h: number, mood: Mood, id: string) {
  const stops =
    mood === "dusk"
      ? [C.burgundy3, "#6d2a2c", "#b0835a", "#e2c08c"]
      : mood === "warm"
        ? ["#e7d6b8", "#efe3cd", "#f5ede0", C.paper]
        : ["#d9e1e8", "#e6e8e8", "#f3efe6", C.paper];
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    ${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("")}
  </linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id})"/>`;
}

function sun(x: number, y: number, r: number, mood: Mood) {
  const fill = mood === "dusk" ? "#e8c88f" : "#f1dfba";
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${mood === "dusk" ? 0.9 : 0.75}"/>`;
}

function windows(x: number, y: number, w: number, h: number, cols: number, rows: number, r: () => number, mood: Mood, color = C.ink2) {
  const gx = w / cols;
  const gy = h / rows;
  let out = "";
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const lit = mood === "dusk" && r() > 0.55;
      const fill = lit ? "#e9cf98" : color;
      const op = lit ? 0.95 : mood === "dusk" ? 0.55 : 0.5;
      out += `<rect x="${(x + i * gx + gx * 0.22).toFixed(1)}" y="${(y + j * gy + gy * 0.2).toFixed(1)}" width="${(gx * 0.56).toFixed(1)}" height="${(gy * 0.58).toFixed(1)}" fill="${fill}" opacity="${op}"/>`;
    }
  }
  return out;
}

function palm(x: number, base: number, height: number, color: string) {
  const top = base - height;
  const lean = height * 0.12;
  let fronds = "";
  const angles = [-160, -130, -100, -70, -40, -15, 15];
  for (const a of angles) {
    const rad = (a * Math.PI) / 180;
    const len = height * 0.42;
    const ex = x + lean + Math.cos(rad) * len;
    const ey = top + Math.sin(rad) * len * 0.55 + len * 0.25;
    const cx = x + lean + Math.cos(rad) * len * 0.5;
    const cy = top + Math.sin(rad) * len * 0.5 - len * 0.12;
    fronds += `<path d="M${x + lean} ${top} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${color}" stroke-width="${(height * 0.035).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
  }
  return `<path d="M${x} ${base} Q${x + lean * 0.2} ${base - height * 0.5} ${x + lean} ${top}" stroke="${color}" stroke-width="${(height * 0.04).toFixed(1)}" fill="none" stroke-linecap="round"/>${fronds}`;
}

/** Najdi-style triangular parapet along a roof line. */
function parapet(x: number, y: number, w: number, color: string, size = 14) {
  let d = `M${x} ${y}`;
  const n = Math.max(2, Math.floor(w / (size * 1.6)));
  const step = w / n;
  for (let i = 0; i < n; i++) {
    d += ` L${(x + i * step + step / 2).toFixed(1)} ${y - size} L${(x + (i + 1) * step).toFixed(1)} ${y}`;
  }
  return `<path d="${d} Z" fill="${color}"/>`;
}

function archWindow(x: number, y: number, w: number, h: number, fill: string, frame?: string) {
  const r = w / 2;
  return `<path d="M${x} ${y + h} L${x} ${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} L${x + w} ${y + h} Z" fill="${fill}"${frame ? ` stroke="${frame}" stroke-width="${Math.max(2, w * 0.05)}"` : ""}/>`;
}

function ground(w: number, h: number, y: number, mood: Mood) {
  const c1 = mood === "dusk" ? "#4a2f33" : C.paper3;
  const c2 = mood === "dusk" ? "#33232a" : C.stone2;
  return `<rect x="0" y="${y}" width="${w}" height="${h - y}" fill="${c1}"/><rect x="0" y="${y + (h - y) * 0.55}" width="${w}" height="${(h - y) * 0.45}" fill="${c2}" opacity="0.6"/>`;
}

function svg(w: number, h: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

// ---------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------
const W = 1600;
const H = 1067;

function towers(seed: number, mood: Mood, opts: { count: number; tall: number; glass?: boolean; crown?: boolean }) {
  const r = rng(seed);
  const gy = H * 0.8;
  let body = sky(W, H, mood, `s${seed}`) + sun(W * (0.25 + r() * 0.5), H * 0.3, 70 + r() * 40, mood);
  // Distant skyline
  for (let i = 0; i < 9; i++) {
    const bw = 90 + r() * 120;
    const bh = 120 + r() * 220;
    const x = r() * W;
    body += `<rect x="${x.toFixed(0)}" y="${(gy - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" fill="${mood === "dusk" ? "#5a3a3f" : C.stone}" opacity="0.7"/>`;
  }
  const slot = W / opts.count;
  for (let i = 0; i < opts.count; i++) {
    const bw = slot * (0.55 + r() * 0.2);
    const bh = H * (opts.tall * (0.7 + r() * 0.3));
    const x = i * slot + (slot - bw) / 2;
    const y = gy - bh;
    const face = opts.glass ? (mood === "dusk" ? "#3f3a44" : "#a9b6c1") : i % 2 ? C.ivory : C.stone;
    const side = opts.glass ? "#2f2b33" : C.stone2;
    body += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${face}"/>`;
    body += `<rect x="${x + bw}" y="${y + 10}" width="${bw * 0.14}" height="${bh - 10}" fill="${side}"/>`;
    if (opts.glass) {
      for (let m = 1; m < 8; m++) body += `<rect x="${x + (bw / 8) * m}" y="${y}" width="2" height="${bh}" fill="${C.champagne}" opacity="0.5"/>`;
      body += windows(x, y, bw, bh, 8, Math.round(bh / 46), r, mood, "#d7dee4");
    } else {
      body += windows(x, y + 18, bw, bh - 30, 4, Math.round(bh / 60), r, mood);
      for (let f = y + 40; f < gy - 20; f += 60) body += `<rect x="${x - 4}" y="${f}" width="${bw + 8}" height="5" fill="${C.paper3}"/>`;
    }
    if (opts.crown) body += `<rect x="${x + bw * 0.1}" y="${y - 30}" width="${bw * 0.8}" height="30" fill="${C.gold}" opacity="0.85"/>` + `<rect x="${x + bw * 0.1}" y="${y - 34}" width="${bw * 0.8}" height="4" fill="${C.champagne}"/>`;
  }
  body += ground(W, H, gy, mood);
  for (let i = 0; i < 5; i++) body += palm(80 + i * 360 + r() * 60, gy + 30, 170 + r() * 60, mood === "dusk" ? C.leafDusk : C.leaf);
  return svg(W, H, body);
}

function villa(seed: number, mood: Mood, variant: "villa" | "townhouse" | "row") {
  const r = rng(seed);
  const gy = H * 0.78;
  let body = sky(W, H, mood, `s${seed}`) + sun(W * 0.78, H * 0.26, 90, mood);
  const units = variant === "villa" ? 1 : variant === "townhouse" ? 3 : 4;
  const totalW = variant === "villa" ? W * 0.62 : W * 0.86;
  const x0 = (W - totalW) / 2;
  const uw = totalW / units;
  for (let u = 0; u < units; u++) {
    const x = x0 + u * uw;
    const h1 = H * (variant === "villa" ? 0.27 : 0.25);
    const h2 = H * 0.2;
    const wall = u % 2 ? C.ivory : "#f1e8d8";
    // ground floor
    body += `<rect x="${x}" y="${gy - h1}" width="${uw}" height="${h1}" fill="${wall}"/>`;
    // upper floor (set back)
    const ux = x + uw * (variant === "villa" ? 0.08 : 0.04);
    const uwid = uw * (variant === "villa" ? 0.58 : 0.92);
    body += `<rect x="${ux}" y="${gy - h1 - h2}" width="${uwid}" height="${h2}" fill="${wall}"/>`;
    body += parapet(ux, gy - h1 - h2, uwid, wall, 16);
    body += `<rect x="${ux}" y="${gy - h1 - h2}" width="${uwid}" height="6" fill="${C.paper3}"/>`;
    body += `<rect x="${x}" y="${gy - h1}" width="${uw}" height="6" fill="${C.paper3}"/>`;
    // windows
    const n = variant === "villa" ? 4 : 2;
    for (let k = 0; k < n; k++) {
      const wx = ux + (uwid / n) * k + uwid / n / 2 - 22;
      body += archWindow(wx, gy - h1 - h2 + 40, 44, 90, mood === "dusk" ? "#e2c58e" : C.ink2);
    }
    // door + arcade
    const ax = x + uw * 0.08;
    const arches = variant === "villa" ? 5 : 2;
    const aw = (uw * 0.84) / arches;
    for (let k = 0; k < arches; k++) body += archWindow(ax + k * aw + aw * 0.12, gy - h1 + 50, aw * 0.76, h1 - 50, mood === "dusk" ? "#4a3236" : "#cdbfa5");
    body += archWindow(x + uw * 0.44, gy - 150, 70, 150, C.gold);
    if (variant === "villa") body += `<rect x="${x + uw * 0.7}" y="${gy - h1 - h2 - 60}" width="${uw * 0.18}" height="60" fill="${C.champagne}" opacity="0.9"/>`;
  }
  // boundary wall and garden
  body += ground(W, H, gy, mood);
  body += `<rect x="0" y="${gy - 70}" width="${W}" height="70" fill="${mood === "dusk" ? "#3d2a2e" : C.stone2}" opacity="0.9"/>`;
  body += parapet(0, gy - 70, W, mood === "dusk" ? "#3d2a2e" : C.stone2, 10);
  for (let i = 0; i < 4; i++) body += palm(120 + i * 430 + r() * 50, gy + 10, 260 + r() * 70, mood === "dusk" ? C.leafDusk : C.leaf);
  return svg(W, H, body);
}

function land(seed: number) {
  const r = rng(seed);
  const hy = H * 0.52;
  let body = sky(W, H, "warm", `s${seed}`) + sun(W * 0.3, H * 0.25, 80, "warm");
  body += `<path d="M0 ${hy} Q ${W * 0.3} ${hy - 30} ${W * 0.55} ${hy - 10} T ${W} ${hy - 25} L ${W} ${H} L 0 ${H} Z" fill="${C.sand}"/>`;
  body += `<rect x="0" y="${hy}" width="${W}" height="${H - hy}" fill="#dcc8a6"/>`;
  // plot grid in perspective
  for (let i = -6; i <= 6; i++) body += `<line x1="${W / 2 + i * 40}" y1="${hy}" x2="${W / 2 + i * 420}" y2="${H}" stroke="${C.gold}" stroke-width="2" opacity="0.45"/>`;
  for (let j = 1; j < 7; j++) {
    const y = hy + (H - hy) * (j / 7) ** 1.6;
    body += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${C.gold}" stroke-width="2" opacity="0.4"/>`;
  }
  // corner markers
  for (const [x, y] of [[W * 0.36, H * 0.66], [W * 0.64, H * 0.66], [W * 0.28, H * 0.86], [W * 0.72, H * 0.86]]) {
    body += `<rect x="${x - 6}" y="${y - 40}" width="12" height="40" fill="${C.burgundy}"/><rect x="${x - 6}" y="${y - 40}" width="12" height="12" fill="${C.gold2}"/>`;
  }
  for (let i = 0; i < 6; i++) body += `<rect x="${r() * W}" y="${hy - 60 - r() * 50}" width="${60 + r() * 80}" height="${60 + r() * 50}" fill="${C.stone}" opacity="0.6"/>`;
  return svg(W, H, body);
}

function retail(seed: number, mood: Mood) {
  const r = rng(seed);
  const gy = H * 0.82;
  let body = sky(W, H, mood, `s${seed}`);
  const top = H * 0.3;
  body += `<rect x="${W * 0.06}" y="${top}" width="${W * 0.88}" height="${gy - top}" fill="${C.ivory}"/>`;
  body += parapet(W * 0.06, top, W * 0.88, C.ivory, 18);
  body += `<rect x="${W * 0.06}" y="${top + 90}" width="${W * 0.88}" height="8" fill="${C.gold}"/>`;
  const n = 6;
  const aw = (W * 0.88) / n;
  for (let i = 0; i < n; i++) {
    const x = W * 0.06 + i * aw;
    body += archWindow(x + aw * 0.1, top + 130, aw * 0.8, gy - top - 130, mood === "dusk" ? "#e5c993" : "#b4bfc8");
    body += `<rect x="${x + aw * 0.1}" y="${top + 130 + aw * 0.4}" width="${aw * 0.8}" height="4" fill="${C.ivory}" opacity="0.8"/>`;
  }
  body += ground(W, H, gy, mood);
  for (let i = 0; i < 3; i++) body += palm(200 + i * 600 + r() * 50, gy + 40, 240, C.leaf);
  return svg(W, H, body);
}

type Room = "living" | "bedroom" | "kitchen" | "lobby";

function interior(seed: number, room: Room, tone: "light" | "warm" = "light") {
  const r = rng(seed);
  const wall = tone === "warm" ? "#efe4d2" : C.ivory;
  const floorY = H * 0.72;
  let body = `<rect width="${W}" height="${H}" fill="${wall}"/>`;
  // ceiling cove light
  body += `<rect x="0" y="0" width="${W}" height="60" fill="${C.paper2}"/><rect x="0" y="60" width="${W}" height="6" fill="${C.champagne}" opacity="0.7"/>`;
  // floor
  body += `<rect x="0" y="${floorY}" width="${W}" height="${H - floorY}" fill="${C.paper3}"/>`;
  for (let i = 0; i < 9; i++) body += `<line x1="${(W / 8) * i}" y1="${floorY}" x2="${(W / 8) * i + (i - 4) * 90}" y2="${H}" stroke="${C.stone2}" stroke-width="2" opacity="0.6"/>`;
  // arched windows with a view
  const wins = room === "lobby" ? 4 : room === "kitchen" ? 1 : 2;
  const ww = room === "lobby" ? 210 : 260;
  const startX = room === "kitchen" ? W * 0.62 : W / 2 - (wins * ww + (wins - 1) * 80) / 2;
  for (let i = 0; i < wins; i++) {
    const x = startX + i * (ww + 80);
    const y = H * 0.16;
    const h = floorY - y - (room === "kitchen" ? 160 : 40);
    body += archWindow(x - 14, y - 14, ww + 28, h + 14, C.paper2);
    body += archWindow(x, y, ww, h, "#e1e6ea");
    body += `<rect x="${x}" y="${y + h * 0.62}" width="${ww}" height="${h * 0.38}" fill="${C.stone}" opacity="0.8"/>`;
    body += palm(x + ww * 0.55, y + h, h * 0.55, C.leaf2);
    body += `<rect x="${x + ww / 2 - 2}" y="${y}" width="4" height="${h}" fill="${C.paper2}"/>`;
  }
  if (room === "living") {
    body += `<rect x="${W * 0.18}" y="${floorY - 120}" width="${W * 0.46}" height="120" fill="${C.burgundy}"/>`;
    body += `<rect x="${W * 0.16}" y="${floorY - 175}" width="${W * 0.5}" height="70" rx="6" fill="${C.burgundy2}"/>`;
    body += `<rect x="${W * 0.26}" y="${floorY - 155}" width="110" height="60" fill="${C.champagne}"/><rect x="${W * 0.48}" y="${floorY - 155}" width="110" height="60" fill="${C.gold2}"/>`;
    body += `<ellipse cx="${W * 0.42}" cy="${floorY + 120}" rx="${W * 0.22}" ry="48" fill="${C.sand}" opacity="0.7"/>`;
    body += `<rect x="${W * 0.34}" y="${floorY + 40}" width="${W * 0.16}" height="22" fill="${C.ink}" opacity="0.85"/>`;
    body += `<rect x="${W * 0.76}" y="${floorY - 230}" width="12" height="230" fill="${C.gold}"/><path d="M${W * 0.76 - 50} ${floorY - 230} L${W * 0.76 + 62} ${floorY - 230} L${W * 0.76 + 30} ${floorY - 300} L${W * 0.76 - 18} ${floorY - 300} Z" fill="${C.champagne}"/>`;
  } else if (room === "bedroom") {
    body += `<rect x="${W * 0.22}" y="${floorY - 330}" width="${W * 0.56}" height="200" fill="${C.burgundy2}"/>`;
    body += `<rect x="${W * 0.2}" y="${floorY - 140}" width="${W * 0.6}" height="140" fill="${C.ivory}"/><rect x="${W * 0.2}" y="${floorY - 140}" width="${W * 0.6}" height="30" fill="${C.paper2}"/>`;
    body += `<rect x="${W * 0.2}" y="${floorY - 70}" width="${W * 0.6}" height="70" fill="${C.champagne}" opacity="0.8"/>`;
    body += `<rect x="${W * 0.27}" y="${floorY - 190}" width="160" height="60" rx="8" fill="${C.paper}"/><rect x="${W * 0.6}" y="${floorY - 190}" width="160" height="60" rx="8" fill="${C.paper}"/>`;
    body += `<rect x="${W * 0.08}" y="${floorY - 110}" width="140" height="110" fill="${C.gold}"/><rect x="${W * 0.83}" y="${floorY - 110}" width="140" height="110" fill="${C.gold}"/>`;
  } else if (room === "kitchen") {
    body += `<rect x="${W * 0.05}" y="${H * 0.18}" width="${W * 0.5}" height="200" fill="${C.ink2}"/>`;
    for (let i = 1; i < 4; i++) body += `<rect x="${W * 0.05 + (W * 0.5 / 4) * i}" y="${H * 0.18}" width="3" height="200" fill="${C.ink}"/>`;
    body += `<rect x="${W * 0.05}" y="${floorY - 240}" width="${W * 0.5}" height="20" fill="${C.stone}"/>`;
    body += `<rect x="${W * 0.05}" y="${floorY - 220}" width="${W * 0.5}" height="220" fill="${C.ink}"/>`;
    body += `<rect x="${W * 0.2}" y="${floorY - 40}" width="${W * 0.5}" height="40" fill="${C.ink}" opacity="0.15"/>`;
    body += `<rect x="${W * 0.22}" y="${floorY - 150}" width="${W * 0.46}" height="150" fill="${C.ivory}"/><rect x="${W * 0.21}" y="${floorY - 168}" width="${W * 0.48}" height="18" fill="${C.stone}"/>`;
    for (let i = 0; i < 3; i++) body += `<line x1="${W * 0.3 + i * 180}" y1="70" x2="${W * 0.3 + i * 180}" y2="${floorY - 330}" stroke="${C.ink}" stroke-width="2"/><path d="M${W * 0.3 + i * 180 - 34} ${floorY - 300} L${W * 0.3 + i * 180 + 34} ${floorY - 300} L${W * 0.3 + i * 180 + 20} ${floorY - 330} L${W * 0.3 + i * 180 - 20} ${floorY - 330} Z" fill="${C.gold}"/>`;
  } else {
    body += `<rect x="${W * 0.32}" y="${floorY - 110}" width="${W * 0.36}" height="110" fill="${C.burgundy}"/><rect x="${W * 0.32}" y="${floorY - 118}" width="${W * 0.36}" height="10" fill="${C.gold}"/>`;
    for (let i = 0; i < 2; i++) body += `<rect x="${W * (0.08 + i * 0.78)}" y="${H * 0.1}" width="70" height="${floorY - H * 0.1}" fill="${C.stone}"/>`;
    body += `<ellipse cx="${W / 2}" cy="${floorY + 130}" rx="${W * 0.3}" ry="60" fill="${C.ivory}" opacity="0.6"/>`;
  }
  // subtle variation
  if (r() > 0.5) body += `<rect x="0" y="0" width="${W}" height="${H}" fill="${C.champagne}" opacity="0.06"/>`;
  return svg(W, H, body);
}

function pool(seed: number) {
  const r = rng(seed);
  const hy = H * 0.5;
  let body = sky(W, H, "day", `s${seed}`) + sun(W * 0.7, H * 0.2, 70, "day");
  body += `<rect x="0" y="${hy - 160}" width="${W}" height="160" fill="${C.ivory}"/>`;
  body += parapet(0, hy - 160, W, C.ivory, 14);
  for (let i = 0; i < 7; i++) body += archWindow(80 + i * 220, hy - 130, 120, 130, C.stone);
  body += `<rect x="0" y="${hy}" width="${W}" height="${H - hy}" fill="${C.paper3}"/>`;
  body += `<path d="M${W * 0.12} ${H * 0.62} L${W * 0.88} ${H * 0.62} L${W * 0.98} ${H * 0.95} L${W * 0.02} ${H * 0.95} Z" fill="#8fb3ad"/>`;
  for (let i = 0; i < 6; i++) body += `<path d="M${W * 0.15 + i * 200} ${H * 0.7 + (i % 2) * 60} q 40 -12 80 0 t 80 0" stroke="${C.ivory}" stroke-width="4" fill="none" opacity="0.6"/>`;
  for (let i = 0; i < 4; i++) body += `<rect x="${W * 0.1 + i * 120}" y="${hy + 30}" width="90" height="26" fill="${C.ivory}"/><rect x="${W * 0.1 + i * 120}" y="${hy + 56}" width="90" height="8" fill="${C.gold}"/>`;
  body += palm(W * 0.8, hy + 40, 330, C.leaf) + palm(W * 0.92, hy + 50, 280, C.leaf);
  void r;
  return svg(W, H, body);
}

function garden(seed: number, courtyard = false) {
  const r = rng(seed);
  let body = sky(W, H, "warm", `s${seed}`);
  const gy = H * 0.66;
  if (courtyard) {
    body += `<rect x="0" y="${H * 0.12}" width="${W}" height="${gy - H * 0.12}" fill="${C.ivory}"/>`;
    for (let i = 0; i < 6; i++) body += archWindow(70 + i * 250, H * 0.3, 170, gy - H * 0.3, "#d6c9b0");
    body += parapet(0, H * 0.12, W, C.ivory, 16);
  }
  body += `<rect x="0" y="${gy}" width="${W}" height="${H - gy}" fill="${courtyard ? C.paper3 : "#c9c3a2"}"/>`;
  body += `<path d="M${W * 0.45} ${gy} L${W * 0.55} ${gy} L${W * 0.7} ${H} L${W * 0.3} ${H} Z" fill="${C.stone}"/>`;
  if (courtyard) body += `<ellipse cx="${W / 2}" cy="${H * 0.8}" rx="160" ry="42" fill="#8fb3ad"/><rect x="${W / 2 - 10}" y="${H * 0.7}" width="20" height="80" fill="${C.stone2}"/>`;
  for (let i = 0; i < 10; i++) {
    const x = r() * W;
    const s = 50 + r() * 70;
    body += `<ellipse cx="${x}" cy="${gy + 20 + r() * 40}" rx="${s}" ry="${s * 0.55}" fill="${C.leaf2}" opacity="${0.7 + r() * 0.3}"/>`;
  }
  for (let i = 0; i < 4; i++) body += palm(150 + i * 420 + r() * 60, gy + 30, 260 + r() * 80, C.leaf);
  return svg(W, H, body);
}

/** Abstract pillar composition derived from the logo mark, used for service headers. */
function serviceArt(seed: number, accent: string, motif: "pillars" | "arches" | "rise" | "keys") {
  const r = rng(seed);
  let body = `<rect width="${W}" height="${H}" fill="${C.burgundy3}"/>`;
  for (let i = 0; i < 26; i++) body += `<rect x="${i * 64}" y="0" width="1" height="${H}" fill="${C.champagne}" opacity="0.06"/>`;
  const base = H * 0.78;
  if (motif === "pillars" || motif === "rise") {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const mid = (n - 1) / 2;
      const hh = motif === "rise" ? 120 + i * 55 : 420 - Math.abs(i - mid) * 70;
      body += `<rect x="${W * 0.18 + i * 115}" y="${base - hh}" width="70" height="${hh}" fill="${i === Math.round(mid) ? accent : C.burgundy2}"/>`;
    }
  } else if (motif === "arches") {
    for (let i = 0; i < 5; i++) body += archWindow(W * 0.15 + i * 230, base - 420, 170, 420, i === 2 ? accent : C.burgundy2);
  } else {
    for (let i = 0; i < 4; i++) {
      const x = W * 0.22 + i * 260;
      body += `<circle cx="${x}" cy="${base - 300}" r="60" fill="none" stroke="${i === 1 ? accent : C.burgundy2}" stroke-width="22"/><rect x="${x - 11}" y="${base - 245}" width="22" height="240" fill="${i === 1 ? accent : C.burgundy2}"/>`;
    }
  }
  body += `<rect x="${W * 0.12}" y="${base + 18}" width="${W * 0.76}" height="16" fill="${C.gold2}"/>`;
  if (r() > 2) body += "";
  return svg(W, H, body);
}

function hero() {
  const w = 2400;
  const h = 1350;
  const r = rng(77);
  const gy = h * 0.84;
  let body = sky(w, h, "dusk", "hero") + `<circle cx="${w * 0.3}" cy="${h * 0.42}" r="120" fill="#e8c88f" opacity="0.85"/>`;
  for (let i = 0; i < 16; i++) {
    const bw = 110 + r() * 160;
    const bh = 160 + r() * 380;
    body += `<rect x="${r() * w}" y="${gy - bh}" width="${bw}" height="${bh}" fill="#5b2a30" opacity="0.8"/>`;
  }
  // foreground arcade
  const n = 7;
  const aw = w / n;
  body += `<rect x="0" y="${h * 0.5}" width="${w}" height="${gy - h * 0.5}" fill="${C.burgundy3}"/>`;
  for (let i = 0; i < n; i++) body += archWindow(i * aw + aw * 0.14, h * 0.56, aw * 0.72, gy - h * 0.56, "url(#heroin)");
  body = body.replace("</linearGradient></defs>", `</linearGradient><linearGradient id="heroin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d2a2c"/><stop offset="0.6" stop-color="#a87c55"/><stop offset="1" stop-color="#d9b98a"/></linearGradient></defs>`);
  body += parapet(0, h * 0.5, w, C.burgundy3, 22);
  body += `<rect x="0" y="${gy}" width="${w}" height="${h - gy}" fill="${C.burgundy3}"/>`;
  for (let i = 0; i < 6; i++) body += palm(150 + i * 430 + r() * 60, gy + 10, 300 + r() * 120, "#260a0e");
  return svg(w, h, body);
}

// ---------------------------------------------------------------------------
// Sample PDFs (plain Helvetica, English only, clearly marked as samples)
// ---------------------------------------------------------------------------
function samplePdf(title: string, lines: string[]): Buffer {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const text = [
    "BT /F1 22 Tf 72 760 Td (" + esc(title) + ") Tj ET",
    "BT /F1 11 Tf 72 730 Td (SAMPLE FILE - Raka'iz demo content. Replace it from the admin dashboard.) Tj ET",
    ...lines.map((l, i) => `BT /F1 12 Tf 72 ${690 - i * 20} Td (${esc(l)}) Tj ET`),
    "0.61 0.47 0.27 RG 2 w 72 748 m 523 748 l S",
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(text)} >>\nstream\n${text}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((o, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

async function main() {
  await mkdir(OUT_IMG, { recursive: true });
  await mkdir(OUT_DOC, { recursive: true });

  const images: Record<string, string> = {
    "hero.jpg": hero(),
    "about.jpg": retail(9, "warm"),
    "apartment-1.jpg": towers(11, "day", { count: 3, tall: 0.62 }),
    "apartment-2.jpg": towers(12, "dusk", { count: 2, tall: 0.7, crown: true }),
    "apartment-3.jpg": towers(13, "warm", { count: 3, tall: 0.55 }),
    "apartment-4.jpg": towers(14, "day", { count: 4, tall: 0.5 }),
    "penthouse-1.jpg": towers(15, "dusk", { count: 1, tall: 0.78, crown: true }),
    "building-1.jpg": towers(16, "warm", { count: 2, tall: 0.5 }),
    "office-1.jpg": towers(17, "day", { count: 2, tall: 0.74, glass: true }),
    "villa-1.jpg": villa(21, "day", "villa"),
    "villa-2.jpg": villa(22, "dusk", "villa"),
    "villa-3.jpg": villa(23, "warm", "villa"),
    "townhouse-1.jpg": villa(24, "day", "townhouse"),
    "townhouse-2.jpg": villa(25, "warm", "row"),
    "land-1.jpg": land(31),
    "retail-1.jpg": retail(32, "day"),
    "living-1.jpg": interior(41, "living"),
    "living-2.jpg": interior(42, "living", "warm"),
    "living-3.jpg": interior(43, "lobby"),
    "bedroom-1.jpg": interior(44, "bedroom"),
    "bedroom-2.jpg": interior(45, "bedroom", "warm"),
    "kitchen-1.jpg": interior(46, "kitchen"),
    "lobby-1.jpg": interior(47, "lobby", "warm"),
    "pool-1.jpg": pool(51),
    "garden-1.jpg": garden(52),
    "courtyard-1.jpg": garden(53, true),
    "project-malqa.jpg": villa(61, "warm", "row"),
    "project-obhur.jpg": towers(62, "dusk", { count: 3, tall: 0.66, crown: true }),
    "project-narjis.jpg": villa(63, "day", "townhouse"),
    "project-khobar.jpg": towers(64, "day", { count: 2, tall: 0.72, glass: true }),
    "service-brokerage.jpg": serviceArt(71, C.gold, "pillars"),
    "service-investment.jpg": serviceArt(72, C.gold2, "rise"),
    "service-development.jpg": serviceArt(73, C.champagne, "pillars"),
    "service-management.jpg": serviceArt(74, C.gold, "keys"),
    "service-financing.jpg": serviceArt(75, C.gold2, "arches"),
    "service-selling.jpg": serviceArt(76, C.champagne, "arches"),
    "service-opportunities.jpg": serviceArt(77, C.gold, "rise"),
  };

  for (const [file, markup] of Object.entries(images)) {
    await sharp(Buffer.from(markup)).jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(path.join(OUT_IMG, file));
  }

  await writeFile(
    path.join(OUT_DOC, "rakaiz-al-malqa-brochure.pdf"),
    samplePdf("Raka'iz Al Malqa - Project brochure", [
      "Demonstration project. Figures, plans and specifications are illustrative only.",
      "Upload the real brochure from Admin > Projects > Documents.",
    ]),
  );
  await writeFile(
    path.join(OUT_DOC, "obhur-waterfront-floor-plans.pdf"),
    samplePdf("Obhur Waterfront - Floor plans", [
      "Demonstration project. Floor plans are not available for this sample.",
      "Upload the real floor plans from Admin > Projects > Documents.",
    ]),
  );
  console.log(`Generated ${Object.keys(images).length} illustrations and 2 sample PDFs.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
