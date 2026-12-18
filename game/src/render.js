// BLOOMVAULT v4 renderer — same proven table, richer paint: layered garden
// vault scene (sun rays, hive domes, flower field, bees), scene art on every
// card face, a real keeper portrait, ornate gold-trim panels. Cover is a live
// mid-game table, no title overlay. Animation pass: requestAnimationFrame
// driven (main.js), particles/floaters/card flights live here, ambient bees
// and pollen drift, portrait breathes, banner pops, deal/draft transitions.
import { SUITS, KEEPERS, HIVES, CHARMS, ABILITIES, LANES, counterSuit } from './world.js';
const W = 1280, H = 800;
// deterministic scatter so every frame paints the same garden
function rnd(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function txt(ctx, s, x, y, size, color, align = 'left', weight = 800) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function hex(ctx, cx, cy, s) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; const px = cx + s * Math.cos(a), py = cy + s * Math.sin(a); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath();
}
function suitGlyph(ctx, suit, cx, cy, s, color) {
  ctx.fillStyle = color; ctx.strokeStyle = color;
  if (suit === 0) {
    hex(ctx, cx, cy, s); ctx.fill();
    ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.arc(cx, cy, s * 0.36, 0, 7); ctx.fill();
  } else if (suit === 1) {
    for (const [dx, dy, r] of [[-0.45, 0.25, 0.52], [0.45, 0.25, 0.52], [0, -0.35, 0.58], [0, 0.55, 0.5]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(cx + s * 0.3, cy - s * 0.95, s * 0.5, s * 0.22, -0.6, 0, 7); ctx.fill();
  } else if (suit === 2) {
    ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.55, s * 1.0, 0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#022c22'; ctx.lineWidth = Math.max(2, s * 0.14);
    ctx.beginPath(); ctx.moveTo(cx - s * 0.45, cy + s * 0.75); ctx.lineTo(cx + s * 0.45, cy - s * 0.75); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.15, s * 0.85, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = Math.max(2.5, s * 0.18);
    ctx.beginPath(); ctx.moveTo(cx, cy - s * 0.6); ctx.quadraticCurveTo(cx + s * 0.2, cy - s * 1.1, cx + s * 0.55, cy - s * 1.15); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.arc(cx - s * 0.3, cy - s * 0.15, s * 0.22, 0, 7); ctx.fill();
  }
}
function flower(ctx, cx, cy, s, petal, core, sway = 0) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + sway;
    ctx.beginPath(); ctx.ellipse(cx + s * 0.62 * Math.cos(a), cy + s * 0.62 * Math.sin(a), s * 0.52, s * 0.3, a, 0, 7); ctx.fill();
  }
  ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, s * 0.42, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(cx, cy, s * 0.18, 0, 7); ctx.fill();
}
function bee(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.beginPath(); ctx.ellipse(x - s * 0.3, y - s * 0.55, s * 0.55, s * 0.28, -0.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + s * 0.3, y - s * 0.55, s * 0.55, s * 0.28, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.ellipse(x, y, s * 0.85, s * 0.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x - s * 0.35, y - s * 0.55, s * 0.28, s * 1.1);
  ctx.fillRect(x + s * 0.15, y - s * 0.55, s * 0.28, s * 1.1);
  ctx.beginPath(); ctx.arc(x + s * 0.75, y - s * 0.1, s * 0.16, 0, 7); ctx.fill();
}
// mini painted scene inside a card art window, one per suit
function cardScene(ctx, suit, x, y, w, h, seed) {
  const s = SUITS[suit];
  ctx.save(); rr(ctx, x, y, w, h, 9); ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, s.sky); sky.addColorStop(0.55, s.color); sky.addColorStop(1, s.dark);
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // sun + rays
  ctx.fillStyle = 'rgba(255,251,235,.9)'; ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.2, w * 0.13, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,251,235,.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + seed; ctx.beginPath(); ctx.moveTo(x + w * 0.78, y + h * 0.2); ctx.lineTo(x + w * 0.78 + Math.cos(a) * w * 0.34, y + h * 0.2 + Math.sin(a) * w * 0.34); ctx.stroke(); }
  // rolling hills
  ctx.fillStyle = 'rgba(6,78,59,.75)';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.58, x + w * 0.62, y + h * 0.8);
  ctx.quadraticCurveTo(x + w * 0.85, y + h * 0.95, x + w, y + h * 0.82); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(4,47,36,.9)';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.quadraticCurveTo(x + w * 0.45, y + h * 0.74, x + w, y + h * 0.96); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  const cx = x + w / 2, cy = y + h * 0.52;
  if (suit === 0) { // hive dome on a branch
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 4, y + h * 0.14); ctx.quadraticCurveTo(cx, y + h * 0.2, x + w - 4, y + h * 0.1); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const wy = y + h * 0.26 + i * h * 0.13, ww = w * (0.52 - Math.abs(i - 1.6) * 0.07);
      ctx.fillStyle = i % 2 ? '#d97706' : '#f59e0b';
      ctx.beginPath(); ctx.ellipse(cx, wy, ww / 2, h * 0.085, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(69,26,3,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.arc(cx, y + h * 0.62, w * 0.09, 0, 7); ctx.fill();
    bee(ctx, x + w * 0.2, y + h * 0.42, 6); bee(ctx, x + w * 0.84, y + h * 0.58, 5);
  } else if (suit === 1) { // berry bush
    ctx.fillStyle = '#14532d';
    for (const [dx, dy, r] of [[-0.24, 0.08, 0.3], [0.24, 0.08, 0.3], [0, -0.14, 0.34], [-0.12, 0.2, 0.26], [0.14, 0.2, 0.26]]) {
      ctx.beginPath(); ctx.arc(cx + dx * w, cy + dy * h, r * w, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 14; i++) {
      const bx = cx + (rnd(seed * 31 + i) - 0.5) * w * 0.72, by = cy + (rnd(seed * 57 + i) - 0.5) * h * 0.62;
      ctx.fillStyle = i % 3 ? '#e11d63' : '#fb7185'; ctx.beginPath(); ctx.arc(bx, by, 4.6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(bx - 1.5, by - 1.5, 1.5, 0, 7); ctx.fill();
    }
    flower(ctx, x + w * 0.18, y + h * 0.86, 7, '#fbcfe8', '#fde68a');
  } else if (suit === 2) { // mint sprigs
    for (let i = -2; i <= 2; i++) {
      const bx = cx + i * w * 0.17, top = y + h * (0.22 + Math.abs(i) * 0.07);
      ctx.strokeStyle = '#065f46'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(bx, y + h * 0.92); ctx.quadraticCurveTo(bx + i * 4, y + h * 0.55, bx, top); ctx.stroke();
      for (let j = 0; j < 4; j++) {
        const ly = top + j * h * 0.16, dir = j % 2 ? 1 : -1;
        ctx.fillStyle = j % 2 ? '#10b981' : '#34d399';
        ctx.beginPath(); ctx.ellipse(bx + dir * w * 0.11, ly, w * 0.13, h * 0.06, dir * 0.55, 0, 7); ctx.fill();
      }
      flower(ctx, bx, top - 4, 6.5, '#ecfdf5', '#f59e0b');
    }
  } else { // plum tree
    ctx.strokeStyle = '#3b0764'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.95); ctx.quadraticCurveTo(cx - 3, y + h * 0.6, cx, y + h * 0.42); ctx.stroke();
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.55); ctx.quadraticCurveTo(cx - w * 0.24, y + h * 0.42, cx - w * 0.3, y + h * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.5); ctx.quadraticCurveTo(cx + w * 0.24, y + h * 0.4, cx + w * 0.3, y + h * 0.28); ctx.stroke();
    ctx.fillStyle = 'rgba(76,29,149,.85)';
    for (const [dx, dy, r] of [[-0.26, -0.2, 0.27], [0.26, -0.22, 0.27], [0, -0.34, 0.32], [-0.1, -0.08, 0.24], [0.12, -0.06, 0.24]]) {
      ctx.beginPath(); ctx.arc(cx + dx * w, cy + dy * h, r * w, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 11; i++) {
      const bx = cx + (rnd(seed * 41 + i) - 0.5) * w * 0.78, by = cy - h * 0.2 + (rnd(seed * 73 + i) - 0.5) * h * 0.5;
      ctx.fillStyle = i % 3 ? '#8b5cf6' : '#c4b5fd'; ctx.beginPath(); ctx.arc(bx, by, 5.2, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(bx - 1.6, by - 1.6, 1.6, 0, 7); ctx.fill();
    }
  }
  // foreground flowers + pollen + sparkle glints + vignette for painted depth
  flower(ctx, x + w * 0.14, y + h * 0.9, 8.5, '#ffffff', '#f59e0b');
  flower(ctx, x + w * 0.88, y + h * 0.92, 7.5, s.pale, '#f59e0b');
  flower(ctx, x + w * 0.3, y + h * 0.95, 5.5, s.pale, '#ffffff');
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const gx = x + rnd(seed * 13 + i) * w, gy = y + rnd(seed * 29 + i) * h * 0.55, gr = 3 + rnd(i + seed) * 3;
    ctx.beginPath();
    ctx.moveTo(gx - gr, gy); ctx.lineTo(gx + gr, gy);
    ctx.moveTo(gx, gy - gr); ctx.lineTo(gx, gy + gr); ctx.stroke();
  }
  const vg2 = ctx.createRadialGradient(cx, cy, w * 0.32, cx, cy, w * 0.85);
  vg2.addColorStop(0, 'rgba(0,0,0,0)'); vg2.addColorStop(1, 'rgba(0,0,0,.34)');
  ctx.fillStyle = vg2; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,251,235,.85)';
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x + rnd(seed * 91 + i) * w, y + rnd(seed * 17 + i) * h * 0.7, 1.6, 0, 7); ctx.fill(); }
  ctx.restore();
  rr(ctx, x, y, w, h, 9); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.stroke();
}
function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const s = SUITS[card.suit];
  ctx.save();
  // layered contact shadow + soft drop shadow so cards sit ON the felt
  ctx.fillStyle = 'rgba(0,0,0,.28)'; rr(ctx, x + 6, y + 12, w, h, 13); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(ctx, x + 3, y + 5, w, h, 13); ctx.fill();
  if (opts.glow) { ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 26; }
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#fffbeb'); g.addColorStop(0.5, s.pale); g.addColorStop(1, '#ffffff');
  rr(ctx, x, y, w, h, 13); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = opts.glow ? 5 : 3.5; ctx.strokeStyle = s.deep; ctx.stroke();
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 10); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(217,119,6,.65)'; ctx.stroke();
  // bevel: light catches the top edge, shade pools at the bottom
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 12, y + 2); ctx.lineTo(x + w - 12, y + 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.moveTo(x + 12, y + h - 2); ctx.lineTo(x + w - 12, y + h - 2); ctx.stroke();
  // corner studs in gold
  for (const [sx, sy] of [[x + 9, y + h - 9], [x + w - 9, y + 41]]) {
    ctx.beginPath(); ctx.arc(sx, sy, 2.6, 0, 7); ctx.fillStyle = '#d97706'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(sx - 0.8, sy - 0.8, 1, 0, 7); ctx.fill();
  }
  // header ribbon
  const hg = ctx.createLinearGradient(x, y, x + w, y);
  hg.addColorStop(0, s.deep); hg.addColorStop(0.5, s.color); hg.addColorStop(1, s.deep);
  rr(ctx, x, y, w, 32, 13); ctx.fillStyle = hg; ctx.fill();
  ctx.fillRect(x, y + 19, w, 13);
  txt(ctx, card.rank, x + 11, y + 17, 23, '#ffffff');
  suitGlyph(ctx, card.suit, x + w - 19, y + 16, 9.5, '#ffffff');
  if (h < 115) { // compact lane card: big scene, no name/ability rows
    cardScene(ctx, card.suit, x + 7, y + 37, w - 14, h - 55, card.suit * 7 + card.rankIdx + 1);
  } else {
    cardScene(ctx, card.suit, x + 8, y + 38, w - 16, h - 88, card.suit * 7 + card.rankIdx + 1);
    txt(ctx, card.name.toUpperCase(), x + w / 2, y + h - 37, w < 95 ? 9.5 : 11, s.dark, 'center');
    txt(ctx, ABILITIES[card.suit], x + 8, y + h - 21, 10.5, '#57534e', 'left', 700);
  }
  // power badge
  ctx.beginPath(); ctx.arc(x + w - 15, y + h - 15, 14, 0, 7);
  const pg = ctx.createRadialGradient(x + w - 19, y + h - 20, 2, x + w - 15, y + h - 15, 15);
  pg.addColorStop(0, '#44403c'); pg.addColorStop(1, '#0c0a09');
  ctx.fillStyle = pg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fbbf24'; ctx.stroke();
  txt(ctx, String(card.power), x + w - 15, y + h - 14, 14, '#fde68a', 'center');
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(x + 14 + i * 15, y + h - 11, 4.5, 0, 7);
    ctx.fillStyle = i < card.cost ? '#f59e0b' : '#d6d3d1'; ctx.fill();
    ctx.strokeStyle = 'rgba(69,26,3,.5)'; ctx.lineWidth = 1; ctx.stroke();
  }
  if (opts.badge) {
    rr(ctx, x + 5, y + 36, w - 10, 23, 11); ctx.fillStyle = '#ea580c'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff7ed'; ctx.stroke();
    txt(ctx, opts.badge, x + w / 2, y + 48, 12.5, '#ffffff', 'center');
  }
  ctx.restore();
}
function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(ctx, x + 3, y + 5, w, h, 12); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#5b3413'); g.addColorStop(0.5, '#2e1a08'); g.addColorStop(1, '#4a2a0e');
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#d97706'; ctx.stroke();
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 9); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(251,191,36,.55)'; ctx.stroke();
  ctx.save(); rr(ctx, x + 6, y + 6, w - 12, h - 12, 9); ctx.clip();
  ctx.strokeStyle = 'rgba(251,191,36,.16)'; ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { hex(ctx, x + 18 + c * 34 + (r % 2) * 17, y + 22 + r * 36, 19); ctx.stroke(); }
  ctx.restore();
  hex(ctx, x + w / 2, y + h / 2 - 8, 24); ctx.fillStyle = 'rgba(251,191,36,.22)'; ctx.fill();
  suitGlyph(ctx, 0, x + w / 2, y + h / 2 - 8, 19, '#fbbf24');
  flower(ctx, x + w / 2, y + h - 22, 9, '#e11d63', '#fde68a');
  ctx.restore();
}
function hearts(ctx, n, x, y) {
  for (let i = 0; i < 5; i++) txt(ctx, '♥', x + i * 23, y, 19, i < n ? '#fb7185' : '#44403c', 'center');
}
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(ctx, x + 3, y + 5, w, h, 16); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2b1a0e'); g.addColorStop(0.5, '#1d1108'); g.addColorStop(1, '#120a04');
  rr(ctx, x, y, w, h, 16); ctx.fillStyle = g; ctx.fill();
  // walnut grain: wavy darker streaks clipped to the panel
  ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
  ctx.strokeStyle = 'rgba(120,72,20,.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const gy = y + 18 + i * (h - 36) / 13;
    ctx.beginPath(); ctx.moveTo(x, gy);
    for (let gx = x; gx <= x + w; gx += 24) ctx.lineTo(gx, gy + Math.sin(gx * 0.05 + i * 2.1) * 3);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(251,191,36,.07)';
  for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(x + rnd(i * 7 + x) * w, y + rnd(i * 13 + y) * h, 1.3, 0, 7); ctx.stroke(); }
  ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = '#d97706'; ctx.stroke();
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 12); ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(251,191,36,.45)'; ctx.stroke();
  for (const [cx, cy] of [[x + 13, y + 13], [x + w - 13, y + 13], [x + 13, y + h - 13], [x + w - 13, y + h - 13]]) {
    flower(ctx, cx, cy, 6, '#f59e0b', '#fff7ed');
  }
}
// detailed keeper portrait; robe/hat hues rotate per keeper
function portrait(ctx, keeper, cx, cy, r) {
  const robe = ['#db2777','#92400e','#059669','#b45309','#7c3aed','#16a34a','#374151','#ea580c','#0e7490','#86198f','#65a30d','#7c2d12'][keeper];
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  const bg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  bg.addColorStop(0, '#fde68a'); bg.addColorStop(0.6, '#f59e0b'); bg.addColorStop(1, '#b45309');
  ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.strokeStyle = 'rgba(255,251,235,.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.1); ctx.lineTo(cx + Math.cos(a) * r * 1.3, cy - r * 0.1 + Math.sin(a) * r * 1.3); ctx.stroke(); }
  flower(ctx, cx - r * 0.72, cy + r * 0.55, r * 0.2, '#db2777', '#fde68a');
  flower(ctx, cx + r * 0.74, cy + r * 0.6, r * 0.18, '#7c3aed', '#fde68a');
  // robe + collar
  ctx.fillStyle = robe;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.85, cy + r); ctx.quadraticCurveTo(cx - r * 0.6, cy + r * 0.35, cx, cy + r * 0.32);
  ctx.quadraticCurveTo(cx + r * 0.6, cy + r * 0.35, cx + r * 0.85, cy + r); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.moveTo(cx - r * 0.3, cy + r * 0.34); ctx.lineTo(cx, cy + r * 0.72); ctx.lineTo(cx + r * 0.3, cy + r * 0.34); ctx.closePath(); ctx.fill();
  suitGlyph(ctx, keeper % 4, cx, cy + r * 0.82, r * 0.16, '#ffffff');
  // face
  ctx.fillStyle = '#fcd9b8'; ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.08, r * 0.42, r * 0.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(251,113,133,.55)';
  ctx.beginPath(); ctx.arc(cx - r * 0.27, cy + r * 0.08, r * 0.11, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.27, cy + r * 0.08, r * 0.11, 0, 7); ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath(); ctx.arc(cx - r * 0.16, cy - r * 0.14, r * 0.055, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.16, cy - r * 0.14, r * 0.055, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = Math.max(2, r * 0.05); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - r * 0.26, cy - r * 0.28); ctx.lineTo(cx - r * 0.07, cy - r * 0.24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + r * 0.26, cy - r * 0.28); ctx.lineTo(cx + r * 0.07, cy - r * 0.24); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy + r * 0.1, r * 0.16, 0.25, Math.PI - 0.25); ctx.stroke();
  // beekeeper hat + veil dots
  ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.52, r * 0.78, r * 0.2, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.62, r * 0.44, r * 0.3, 0, Math.PI, 7); ctx.fill();
  ctx.fillRect(cx - r * 0.44, cy - r * 0.64, r * 0.88, r * 0.1);
  flower(ctx, cx + r * 0.4, cy - r * 0.6, r * 0.16, '#e11d63', '#fde68a');
  bee(ctx, cx - r * 0.62, cy - r * 0.35, r * 0.14);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.lineWidth = 3.5; ctx.strokeStyle = '#fbbf24'; ctx.stroke();
}
function intentText(st) {
  if (!st.foeCard) return '';
  return `leads ${st.foeCard.rank} ${SUITS[st.foeCard.suit].key} (${st.foeCard.power})`;
}
function hintText(st) {
  if (!st.foeCard || !st.playerHand.length) return st.banner || '';
  let best = null;
  for (const c of st.playerHand) {
    const eff = c.power + ((c.suit - st.foeCard.suit + 4) % 4 === 3 ? 3 : 0) + (c.suit === st.hive % 4 ? 1 : 0);
    if (!best || eff > best.eff) best = { c, eff };
  }
  const pot = st.foeCard.power + 13;
  return best.eff > st.foeCard.power
    ? `Hint: ${best.c.name} ${best.eff} beats ${st.foeCard.power} — you take pot ${pot}`
    : `Hint: bury ${best.c.name} in SUNBED — blooms back ${best.c.power * 2 + 6}`;
}
function gardenScene(ctx, t = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d3320'); g.addColorStop(0.45, '#0a2a1a'); g.addColorStop(0.78, '#071f13'); g.addColorStop(1, '#140b04');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // felt nap: fine speckle so the table reads as cloth, not flat fill
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.16)';
    ctx.fillRect(rnd(i * 31) * W, rnd(i * 37) * H, 2.2, 1.4);
  }
  // sun glow top center + rays slowly sweeping
  const sunX = 640 + Math.sin(t * 0.11) * 90;
  const sun = ctx.createRadialGradient(sunX, -60, 40, sunX, -60, 560);
  sun.addColorStop(0, 'rgba(253,224,71,.30)'); sun.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, W, 520);
  ctx.strokeStyle = 'rgba(253,230,138,.06)'; ctx.lineWidth = 26;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(sunX, -80);
    ctx.lineTo(sunX + i * 300 + Math.sin(t * 0.11 + i) * 26, 560); ctx.stroke();
  }
  // distant hive domes + hills silhouettes
  ctx.fillStyle = 'rgba(4,60,44,.8)';
  ctx.beginPath(); ctx.moveTo(0, 300);
  for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, 210 + rnd(x) * 70, x + 80, 300);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  for (const [hx, hs] of [[300, 46], [980, 54], [640, 38], [120, 34], [1160, 36]]) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(180,83,9,.55)' : 'rgba(245,158,11,.5)';
      ctx.beginPath(); ctx.ellipse(hx, 252 - i * hs * 0.32, hs * (0.95 - i * 0.16), hs * 0.3, 0, 0, 7); ctx.fill();
    }
  }
  // honeycomb texture
  ctx.strokeStyle = 'rgba(251,191,36,.09)'; ctx.lineWidth = 2;
  for (let r = 0; r < 9; r++) for (let c = 0; c < 16; c++) {
    hex(ctx, 40 + c * 82 + (r % 2) * 41, 40 + r * 92, 44); ctx.stroke();
  }
  // flower field + grass tufts along the bottom and edges
  const petals = ['#e11d63', '#f59e0b', '#8b5cf6', '#ffffff', '#fb7185'];
  for (let i = 0; i < 42; i++) {
    const x = rnd(i * 3 + 1) * W, y = 600 + rnd(i * 7 + 2) * 195;
    if (x > 215 && x < 1065 && y < 790) continue;
    flower(ctx, x, y, 5 + rnd(i) * 7, petals[i % 5], '#fde68a', Math.sin(t * 1.3 + i * 1.7) * 0.22);
  }
  for (let i = 0; i < 46; i++) {
    const x = rnd(i * 11 + 5) * W, y = 640 + rnd(i * 13) * 155;
    if (x > 215 && x < 1065) continue;
    ctx.strokeStyle = 'rgba(74,222,128,.7)'; ctx.lineWidth = 2.5;
    for (let b = -1; b <= 1; b++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + b * 5, y - 12, x + b * 9, y - 20 - rnd(i + b) * 8); ctx.stroke(); }
  }
  // drifting pollen motes, wrap-around so the air never empties
  for (let i = 0; i < 46; i++) {
    const px = (rnd(i * 17) * W + t * (7 + rnd(i) * 13)) % W;
    const py = (rnd(i * 19) * H + Math.sin(t * 0.7 + i * 2.3) * 14 + t * 3) % H;
    ctx.fillStyle = `rgba(254,249,195,${0.3 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + i))})`;
    ctx.beginPath(); ctx.arc(px, py, 1.4 + rnd(i) * 1.9, 0, 7); ctx.fill();
  }
  // bees on lazy figure-eight patrols, wings blur by scale flicker
  const beePath = (cx, cy, rx, ry, sp, ph, s) => {
    const bx = cx + Math.sin(t * sp + ph) * rx, by = cy + Math.sin(t * sp * 2 + ph) * ry;
    bee(ctx, bx, by, s * (1 + Math.sin(t * 26 + ph) * 0.05));
    ctx.strokeStyle = 'rgba(254,249,195,.18)'; ctx.lineWidth = 1.6; ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  };
  beePath(330, 205, 86, 26, 0.55, 0, 9);
  beePath(955, 192, 78, 24, 0.47, 2.4, 8);
  beePath(640, 122, 120, 17, 0.38, 4.6, 7);
  flower(ctx, 226, 96, 16, '#e11d63', '#fde68a', Math.sin(t * 1.5) * 0.18);
  flower(ctx, 1054, 96, 16, '#f59e0b', '#fff7ed', Math.sin(t * 1.5 + 2) * 0.18);
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (v) => 1 - Math.pow(1 - clamp01(v), 3);
const easeBack = (v) => { const u = clamp01(v) - 1; return 1 + 2.2 * u * u * u + 1.2 * u * u; };
const PETALS = ['#e11d63', '#f59e0b', '#8b5cf6', '#fb7185', '#fde68a', '#ffffff'];

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  // --- animation state (persists across frames) ---
  const A = {
    lastT: null, particles: [], floaters: [], flights: [], seed: 1,
    prev: null, screenAt: 0, dealAt: -9, lifeDisp: null, lifeFlashAt: -9,
    wheelAng: 0, lifts: new Array(7).fill(0), bannerAt: -9,
  };
  function spawnBurst(x, y, n, power = 1, palette = PETALS) {
    for (let i = 0; i < n && A.particles.length < 240; i++) {
      const a = rnd(A.seed++) * Math.PI * 2, sp = (60 + rnd(A.seed++) * 230) * power;
      A.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 130 * power,
        rot: rnd(A.seed++) * 7, vr: (rnd(A.seed++) - 0.5) * 9,
        s: 3 + rnd(A.seed++) * 5, life: 0, ttl: 0.9 + rnd(A.seed++) * 0.9,
        color: palette[i % palette.length], petal: i % 3 !== 0,
      });
    }
  }
  function spawnFloater(x, y, text, color = '#4ade80', size = 34) {
    A.floaters.push({ x, y, text, color, size, life: 0, ttl: 1.5 });
  }
  // fx events from main.js / screenshot staging; `at` pins deterministic time
  function fx(name, data = {}, at = null) {
    const t = at ?? A.lastT ?? 0;
    if (name === 'bloom') {
      spawnBurst(data.x ?? 620, data.y ?? 460, data.n ?? 44, 1.05);
      if (!data.noFloater) spawnFloater((data.x ?? 620) + 150, (data.y ?? 460) - 46, '+' + (data.amt ?? 32));
      A.bannerAt = t;
    } else if (name === 'flight') {
      A.flights.push({ card: data.card, x0: data.x, y0: data.y, x1: data.tx ?? 706, y1: data.ty ?? 416, at: t, dur: 0.55 });
    } else if (name === 'deal') A.dealAt = t;
    else if (name === 'damage') { A.lifeFlashAt = t; spawnBurst(52, 136, 22, 0.7, ['#fb7185', '#fda4af', '#ffffff']); }
    else if (name === 'confetti') { for (let i = 0; i < 5; i++) spawnBurst(330 + i * 160, 250, 15, 1.15); }
    else if (name === 'wilt') spawnBurst(620, 300, 24, 0.5, ['#78716c', '#a8a29e', '#57534e', '#fb7185']);
  }
  function stepFx(dt) {
    for (const p of A.particles) {
      p.life += dt; p.vy += 330 * dt; p.vx *= (1 - 1.6 * dt); p.vy *= (1 - 0.7 * dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
    A.particles = A.particles.filter(p => p.life < p.ttl);
    for (const f of A.floaters) f.life += dt;
    A.floaters = A.floaters.filter(f => f.life < f.ttl);
  }
  function drawFx(t) {
    for (const p of A.particles) {
      const k = 1 - p.life / p.ttl;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, k * 1.6);
      if (p.petal) flower(ctx, 0, 0, p.s, p.color, '#fde68a');
      else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(0, 0, p.s * 0.4, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    for (const f of A.floaters) {
      const k = f.life / f.ttl, pop = easeBack(Math.min(1, f.life * 3.2));
      ctx.save(); ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 8;
      txt(ctx, f.text, f.x, f.y - easeOut(k) * 74, f.size * pop, f.color, 'center', 900);
      ctx.restore();
    }
    // card flights: arc + tilt + scale into the clash zone / lane
    A.flights = A.flights.filter(fl => t - fl.at < fl.dur);
    for (const fl of A.flights) {
      const k = easeOut((t - fl.at) / fl.dur);
      const x = fl.x0 + (fl.x1 - fl.x0) * k, y = fl.y0 + (fl.y1 - fl.y0) * k - Math.sin(k * Math.PI) * 90;
      ctx.save(); ctx.translate(x + 50, y + 68); ctx.rotate(Math.sin(k * Math.PI) * 0.22);
      const sc = 1 + Math.sin(k * Math.PI) * 0.14; ctx.scale(sc, sc);
      drawCard(ctx, fl.card, -50, -68, 100, 136, { glow: true });
      ctx.restore();
      if (k > 0.85 && !fl.landed) { fl.landed = true; spawnBurst(fl.x1 + 53, fl.y1 + 72, 18, 0.6); }
    }
  }
  function draw(st, ui = {}) {
    const t = ui.t ?? (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);
    const dt = A.lastT === null ? 0 : Math.min(0.6, Math.max(0, t - A.lastT));
    A.lastT = t;
    const reduced = !!ui.reduced;
    // state-change triggers: screen transitions, damage, score jumps
    if (!A.prev) { A.prev = { screen: st.screen, foeHearts: st.foeHearts, playerScore: st.playerScore, turn: st.turn }; A.screenAt = t; A.lifeDisp = st.foeHearts; }
    if (st.screen !== A.prev.screen) {
      A.screenAt = t;
      if (st.screen === 'win') fx('confetti', {}, t);
      if (st.screen === 'loss') fx('wilt', {}, t);
      if (st.screen === 'table') A.dealAt = t;
    }
    if (st.foeHearts < A.prev.foeHearts) fx('damage', {}, t);
    if (st.playerScore > A.prev.playerScore && st.screen === 'table')
      spawnFloater(932, 420, '+' + (st.playerScore - A.prev.playerScore), '#4ade80', 30);
    A.prev = { screen: st.screen, foeHearts: st.foeHearts, playerScore: st.playerScore, turn: st.turn };
    if (!reduced) stepFx(dt); else { A.particles = []; A.floaters = []; A.flights = []; }
    // LIFE number counts toward the real value, flashes on damage
    if (A.lifeDisp === null) A.lifeDisp = st.foeHearts;
    A.lifeDisp += Math.sign(st.foeHearts - A.lifeDisp) * Math.min(Math.abs(st.foeHearts - A.lifeDisp), dt * 6);
    const lifeFlash = Math.max(0, 1 - (t - A.lifeFlashAt) * 1.6);
    const screenAge = t - A.screenAt;
    gardenScene(ctx, reduced ? 0 : t);

    // LEFT panel: keeper portrait + roster + hive map
    panel(ctx, 12, 84, 198, 704);
    // portrait breathes; damage flash ring + shake
    ctx.save();
    const shake = lifeFlash > 0 && !reduced ? Math.sin(t * 55) * 3 * lifeFlash : 0;
    ctx.translate(52 + shake, 136 + (reduced ? 0 : Math.sin(t * 1.7) * 1.8));
    const br = 1 + (reduced ? 0 : Math.sin(t * 1.7) * 0.016);
    ctx.scale(br, br);
    portrait(ctx, st.keeper, 0, 0, 38);
    ctx.restore();
    if (lifeFlash > 0) {
      ctx.beginPath(); ctx.arc(52, 136, 40 + (1 - lifeFlash) * 16, 0, 7);
      ctx.strokeStyle = `rgba(251,113,133,${lifeFlash * 0.85})`; ctx.lineWidth = 4; ctx.stroke();
    }
    txt(ctx, KEEPERS[st.keeper].toUpperCase(), 96, 104, 10, '#fde68a');
    txt(ctx, HIVES[st.hive] + ' · rival', 98, 122, 10.5, '#d6c7a8', 'left', 700);
    txt(ctx, 'LIFE', 98, 142, 11, '#fda4af');
    txt(ctx, String(Math.round(A.lifeDisp)), 140, 148, 40 + lifeFlash * 9, lifeFlash > 0.25 ? '#fb7185' : '#ffffff');
    hearts(ctx, st.foeHearts, 104, 172);
    txt(ctx, '⚔ 12 KEEPERS', 26, 196, 15.5, '#fbbf24');
    KEEPERS.forEach((k, i) => {
      const y = 216 + i * 24, active = i === st.keeper;
      if (active) { rr(ctx, 20, y - 11.5, 182, 23, 8); ctx.fillStyle = '#7c2d12'; ctx.fill(); ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2; ctx.stroke(); }
      txt(ctx, (i < st.keeper ? '✓ ' : active ? '▶ ' : '· ') + k, 26, y, 12, active ? '#ffedd5' : '#d6d3d1');
      txt(ctx, '♥'.repeat(1 + Math.floor(i / 3)), 198, y, 9, '#fb7185', 'right');
    });
    txt(ctx, '⬡ 36 HIVES', 26, 518, 15.5, '#fbbf24');
    for (let i = 0; i < 36; i++) {
      const x = 36 + (i % 6) * 30, y = 544 + Math.floor(i / 6) * 29;
      hex(ctx, x, y, 12.5);
      const hg = ctx.createRadialGradient(x - 3, y - 4, 2, x, y, 14);
      if (i < st.hive) { hg.addColorStop(0, '#fcd34d'); hg.addColorStop(1, '#d97706'); }
      else if (i === st.hive) { hg.addColorStop(0, '#fb923c'); hg.addColorStop(1, '#c2410c'); }
      else { hg.addColorStop(0, '#52525b'); hg.addColorStop(1, '#27272a'); }
      ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = 'rgba(253,230,138,.5)'; ctx.lineWidth = 1; ctx.stroke();
      if (i === st.hive) txt(ctx, String(st.hive + 1), x, y + 1, 11, '#ffffff', 'center');
    }
    txt(ctx, HIVES[st.hive], 111, 730, 14, '#fde68a', 'center');
    txt(ctx, '3 MODES · CAMPAIGN', 111, 752, 11.5, '#c4b5fd', 'center', 700);
    txt(ctx, '96 cards · 18 boons', 111, 772, 11.5, '#c4b5fd', 'center', 700);

    // RIGHT panel: intent, counter wheel, combos, charms, boons, log
    panel(ctx, 1070, 84, 198, 704);
    rr(ctx, 1080, 94, 178, 74, 10);
    const ig = ctx.createLinearGradient(1080, 94, 1080, 168);
    ig.addColorStop(0, '#7f1d1d'); ig.addColorStop(1, '#450a0a');
    ctx.fillStyle = ig; ctx.fill();
    const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3.4);
    ctx.save(); ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 6 + pulse * 14;
    ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2 + pulse * 1.6; ctx.stroke(); ctx.restore();
    txt(ctx, '⚠ RIVAL INTENDS', 1169, 110, 13.5 + pulse * 0.8, '#fca5a5', 'center');
    txt(ctx, intentText(st), 1169, 131, 13, '#ffffff', 'center');
    txt(ctx, SUITS[counterSuit(st.foeCard?.suit ?? 0)].key + ' counters +3', 1169, 148, 11.5, '#fde68a', 'center', 700);
    txt(ctx, 'or bury: blooms back ×2', 1169, 162, 11, '#86efac', 'center', 700);
    txt(ctx, 'COUNTER WHEEL +3', 1084, 186, 14, '#fbbf24');
    // wheel rotates so the counter suit swings to the top when foe leads
    const wheelTarget = st.foeCard ? -counterSuit(st.foeCard.suit) * Math.PI / 2 : 0;
    let wdiff = wheelTarget - A.wheelAng;
    while (wdiff > Math.PI) wdiff -= Math.PI * 2;
    while (wdiff < -Math.PI) wdiff += Math.PI * 2;
    A.wheelAng += wdiff * Math.min(1, dt * 5 + (dt === 0 ? 0 : 0.04));
    ctx.strokeStyle = 'rgba(251,191,36,.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(1169, 240, 34, 0, 7); ctx.stroke();
    // rotating tick marks
    ctx.strokeStyle = 'rgba(253,230,138,.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = A.wheelAng + i * Math.PI / 6;
      ctx.beginPath();
      ctx.moveTo(1169 + Math.cos(a) * 39, 240 + Math.sin(a) * 39);
      ctx.lineTo(1169 + Math.cos(a) * 44, 240 + Math.sin(a) * 44); ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 2 + A.wheelAng;
      const x = 1169 + Math.cos(a) * 34, y = 240 + Math.sin(a) * 34;
      const isCounter = st.foeCard && i === counterSuit(st.foeCard.suit);
      const rr2 = isCounter ? 19 + (reduced ? 0 : Math.sin(t * 4) * 1.6) : 17;
      ctx.beginPath(); ctx.arc(x, y, rr2, 0, 7);
      const wg = ctx.createRadialGradient(x - 5, y - 6, 3, x, y, 18);
      wg.addColorStop(0, SUITS[i].sky); wg.addColorStop(1, SUITS[i].deep);
      ctx.fillStyle = wg; ctx.fill();
      ctx.strokeStyle = isCounter ? '#fde68a' : '#fff7ed'; ctx.lineWidth = isCounter ? 3.5 : 2; ctx.stroke();
      suitGlyph(ctx, i, x, y, 9, '#ffffff');
    }
    txt(ctx, 'HONEY > BERRY > MINT > PLUM >', 1169, 296, 10.5, '#e7e5e4', 'center', 700);
    txt(ctx, 'COMBOS', 1084, 318, 14, '#fbbf24');
    txt(ctx, '1 Bloom Pair  streak 2   +4', 1084, 337, 11, '#e7e5e4', 'left', 700);
    txt(ctx, '2 Bloom Trio  streak 3+  +9', 1084, 354, 11, '#e7e5e4', 'left', 700);
    txt(ctx, '3 Chain  same suit win   +3', 1084, 371, 11, '#e7e5e4', 'left', 700);
    txt(ctx, '✿ 24 CHARMS · ' + st.charmsWon + '/24', 1084, 396, 14, '#fbbf24');
    CHARMS.forEach((c, i) => {
      const x = 1096 + (i % 6) * 30, y = 419 + Math.floor(i / 6) * 29;
      rr(ctx, x - 13, y - 13, 26, 26, 7);
      if (i < st.charmsWon) {
        const cg = ctx.createRadialGradient(x - 4, y - 5, 2, x, y, 16);
        cg.addColorStop(0, SUITS[i % 4].sky); cg.addColorStop(1, SUITS[i % 4].deep);
        ctx.fillStyle = cg;
      } else ctx.fillStyle = '#3f3f46';
      ctx.fill();
      ctx.strokeStyle = 'rgba(253,230,138,.4)'; ctx.lineWidth = 1; ctx.stroke();
      suitGlyph(ctx, i % 4, x, y, 7.5, i < st.charmsWon ? '#ffffff' : '#71717a');
    });
    txt(ctx, '🎁 BOONS ' + st.boons.length + '/18 DRAFTED', 1084, 546, 13, '#86efac');
    if (!st.boons.length) txt(ctx, 'win a hive → draft 1 of 3', 1169, 568, 11.5, '#c4b5fd', 'center', 700);
    st.boons.slice(0, 3).forEach((b, i) => {
      const y = 568 + i * 24;
      rr(ctx, 1082, y - 11, 174, 22, 8); ctx.fillStyle = 'rgba(6,78,59,.9)'; ctx.fill();
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 1.5; ctx.stroke();
      txt(ctx, '✿ ' + b.name + ' · ' + b.text, 1090, y, 10, '#d1fae5');
    });
    txt(ctx, '📜 VAULT LOG', 1084, 652, 14, '#fbbf24');
    st.log.slice(0, 3).forEach((l, i) => {
      const words = l.split(' '); let line = '', yy = 672 + i * 34;
      for (const w of words) { if ((line + w).length > 27) { txt(ctx, line, 1084, yy, 10.5, '#d6d3d1', 'left', 600); yy += 13; line = ''; } line += w + ' '; }
      txt(ctx, line, 1084, yy, 10.5, '#d6d3d1', 'left', 600);
    });

    // TOP bar: title + hook + score
    rr(ctx, 218, 10, 844, 66, 16);
    const tg = ctx.createLinearGradient(218, 10, 218, 76);
    tg.addColorStop(0, '#2b1a0e'); tg.addColorStop(1, '#120a04');
    ctx.fillStyle = tg; ctx.fill();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3; ctx.stroke();
    flower(ctx, 252, 30, 11, '#e11d63', '#fde68a');
    txt(ctx, 'BLOOMVAULT', 270, 32, 24, '#fde68a');
    txt(ctx, 'YOU ' + st.playerScore, 236, 59, 15, '#7dd3fc');
    hearts(ctx, st.playerHearts, 330, 59);
    rr(ctx, 466, 18, 348, 50, 13);
    const og = ctx.createLinearGradient(466, 18, 466, 68);
    og.addColorStop(0, '#f97316'); og.addColorStop(1, '#c2410c');
    ctx.fillStyle = og; ctx.fill();
    ctx.strokeStyle = '#ffedd5'; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, '🌱 EVERY BURIED CARD', 640, 34, 16.5, '#ffffff', 'center');
    txt(ctx, 'BLOOMS BACK ×2!', 640, 55, 16.5, '#fff7ed', 'center');
    txt(ctx, KEEPERS[st.keeper].toUpperCase() + ' ' + st.foeScore, 1044, 32, 15, '#fda4af', 'right');
    txt(ctx, 'TURN ' + st.turn + ' · TRICKS ' + st.tricksWon + '–' + st.tricksLost + ' · FIRST TO 6', 1044, 59, 12.5, '#fbbf24', 'right', 700);

    // foe hand + hive weather chip
    txt(ctx, KEEPERS[st.keeper].toUpperCase() + ' · ' + HIVES[st.hive].toUpperCase() + ' · ' + st.foeHand.length + ' IN HAND', 505, 98, 14, '#ffffff', 'center');
    rr(ctx, 742, 86, 300, 26, 13); ctx.fillStyle = SUITS[st.hive % 4].dark; ctx.fill();
    ctx.strokeStyle = SUITS[st.hive % 4].color; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, '☀ HIVE WEATHER: ' + SUITS[st.hive % 4].key + ' +1', 892, 100, 12.5, '#ffffff', 'center');
    st.foeHand.slice(0, 7).forEach((c, i) => {
      // deal-in from the deck, staggered; then a gentle idle bob
      const dk = reduced ? 1 : easeOut((t - A.dealAt - i * 0.07) / 0.45);
      const bx = 252 + i * 112, by = 116 + (reduced ? 0 : Math.sin(t * 1.4 + i * 0.9) * 2.2);
      ctx.save();
      ctx.translate(bx + 50, by + 68);
      ctx.translate((314 - (bx + 50)) * (1 - dk), (470 - (by + 68)) * (1 - dk));
      ctx.rotate((1 - dk) * -0.5); ctx.scale(0.6 + 0.4 * dk, 0.6 + 0.4 * dk);
      drawCardBack(ctx, -50, -68, 100, 136);
      ctx.restore();
    });

    // 3 soil lanes with buried cards planted in them
    txt(ctx, 'SOIL LANES — BURIED CARDS BLOOM BACK DOUBLED', 640, 270, 13, '#fde68a', 'center');
    LANES.forEach((lane, li) => {
      const lx = 252 + li * 268, lw = 256;
      const lg = ctx.createLinearGradient(lx, 278, lx, 404);
      lg.addColorStop(0, li === 0 ? '#78350f' : li === 1 ? '#0c3a52' : '#2e1065');
      lg.addColorStop(1, '#1c0a02');
      rr(ctx, lx, 278, lw, 126, 14); ctx.fillStyle = lg; ctx.fill();
      // soil speckle
      for (let sp = 0; sp < 26; sp++) {
        ctx.fillStyle = sp % 2 ? 'rgba(255,237,213,.10)' : 'rgba(0,0,0,.35)';
        ctx.beginPath(); ctx.arc(lx + 10 + rnd(sp * 3 + li * 40) * (lw - 20), 306 + rnd(sp * 7 + li) * 88, 1.8, 0, 7); ctx.fill();
      }
      const laneActive = st.buryMode && st.buryLane === li;
      ctx.save();
      if (laneActive && !reduced) { ctx.shadowColor = lane.color; ctx.shadowBlur = 12 + Math.sin(t * 4.2) * 7; }
      ctx.lineWidth = laneActive ? 4 : 2.5;
      ctx.strokeStyle = lane.color; ctx.stroke();
      ctx.restore();
      // soil mounds + sprouts
      for (let m = 0; m < 5; m++) {
        const mx = lx + 30 + m * 50;
        ctx.fillStyle = 'rgba(69,26,3,.9)';
        ctx.beginPath(); ctx.ellipse(mx, 396, 26, 9, 0, Math.PI, 7); ctx.fill();
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(mx, 394); ctx.quadraticCurveTo(mx - 3, 382, mx - 7, 376); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(mx, 394); ctx.quadraticCurveTo(mx + 3, 382, mx + 7, 376); ctx.stroke();
        flower(ctx, mx, 372, 5.5, li === 0 ? '#f59e0b' : li === 1 ? '#7dd3fc' : '#c4b5fd', '#fff7ed', reduced ? 0 : Math.sin(t * 2 + m + li * 2) * 0.3);
      }
      txt(ctx, (li + 1) + ' ' + lane.name, lx + 12, 292, 13.5, '#ffffff');
      txt(ctx, lane.rule, lx + lw - 12, 292, 11.5, lane.color, 'right', 700);
      const planted = st.soil.filter(s => s.lane === li);
      if (!planted.length) txt(ctx, 'empty — bury here', lx + lw / 2, 340, 12.5, 'rgba(255,255,255,.65)', 'center', 700);
      planted.slice(0, 2).forEach((s, i) => {
        const px = planted.length === 1 ? lx + 84 : lx + 30 + i * 104;
        // about-to-bloom cards throb and shed pollen
        const throb = s.turns === 1 && !reduced ? Math.sin(t * 5) * 2.4 : 0;
        drawCard(ctx, s.card, px, 302 + throb, 88, 96, { badge: '🌱 ' + s.turns + ' → ×2', glow: s.turns === 1 });
        if (s.turns === 1 && !reduced) {
          for (let pp = 0; pp < 5; pp++) {
            const pa = t * 1.8 + pp * 1.26;
            ctx.fillStyle = 'rgba(254,249,195,.85)';
            ctx.beginPath(); ctx.arc(px + 44 + Math.cos(pa) * 52, 350 + Math.sin(pa) * 40, 2.4, 0, 7); ctx.fill();
          }
        }
      });
    });

    // clash zone: deck / foe card / VS / pick / pot + action buttons
    rr(ctx, 262, 416, 104, 142, 13);
    const dg = ctx.createLinearGradient(262, 416, 366, 558);
    dg.addColorStop(0, '#92400e'); dg.addColorStop(0.5, '#451a03'); dg.addColorStop(1, '#7c2d12');
    ctx.fillStyle = dg; ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke();
    rr(ctx, 269, 423, 90, 128, 10); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(251,191,36,.6)'; ctx.stroke();
    hex(ctx, 314, 466, 30); ctx.fillStyle = 'rgba(251,191,36,.25)'; ctx.fill();
    suitGlyph(ctx, 0, 314, 466, 24, '#fbbf24');
    flower(ctx, 286, 440, 8, '#e11d63', '#fde68a'); flower(ctx, 342, 440, 8, '#8b5cf6', '#fde68a');
    txt(ctx, 'BLOOMVAULT', 314, 516, 12, '#fde68a', 'center');
    txt(ctx, st.deckLeft + ' DECK · ' + (st.discard || 0) + ' DISCARD', 314, 576, 12.5, '#ffffff', 'center', 700);
    if (st.foeCard) drawCard(ctx, st.foeCard, 468, 416 + (reduced ? 0 : Math.sin(t * 1.9) * 2.5), 106, 144, { glow: true });
    const vsR = 29 + (reduced ? 0 : Math.sin(t * 3.2) * 2);
    ctx.beginPath(); ctx.arc(640, 488, vsR, 0, 7);
    const vg = ctx.createRadialGradient(630, 478, 4, 640, 488, 30);
    vg.addColorStop(0, '#fb923c'); vg.addColorStop(1, '#c2410c');
    ctx.fillStyle = vg; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff7ed'; ctx.stroke();
    txt(ctx, 'VS', 640, 489, 21, '#ffffff', 'center');
    if (st.screen !== 'title' && st.foeCard && st.playerHand.length) {
      let be = 0;
      for (const c of st.playerHand) be = Math.max(be, c.power + ((c.suit - st.foeCard.suit + 4) % 4 === 3 ? 3 : 0) + (c.suit === st.hive % 4 ? 1 : 0));
      rr(ctx, 540, 526, 160, 30, 15); ctx.fillStyle = be > st.foeCard.power ? '#14532d' : '#450a0a'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = be > st.foeCard.power ? '#4ade80' : '#f87171'; ctx.stroke();
      txt(ctx, 'BEST ' + be + ' vs ' + st.foeCard.power + (be > st.foeCard.power ? ' · TAKE IT' : ' · BURY IT'), 620, 542, 12, '#ffffff', 'center');
    }
    if (st.playerCard && st.screen !== 'table' && st.screen !== 'title') drawCard(ctx, st.playerCard, 706, 416, 106, 144, { glow: true });
    else {
      rr(ctx, 706, 416, 106, 144, 13); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
      ctx.setLineDash([8, 7]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
      txt(ctx, 'PICK ↓', 759, 488, 18, '#ffffff', 'center');
    }
    rr(ctx, 850, 420, 164, 88, 13); ctx.fillStyle = 'rgba(23,11,51,.88)'; ctx.fill();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(ctx, 'POT', 932, 438, 14, '#fde68a', 'center');
    txt(ctx, String((st.foeCard?.power || 0) + 13), 932, 468, 34, '#ffffff', 'center');
    txt(ctx, 'winner scores it', 932, 496, 11.5, '#c4b5fd', 'center', 700);
    // action button: hover lift + press squash
    const btnHover = ui.hoverX > 845 && ui.hoverX < 1020 && ui.hoverY > 510 && ui.hoverY < 565;
    ctx.save(); ctx.translate(932, 538);
    const bsc = ui.press && btnHover ? 0.94 : btnHover ? 1.05 : 1;
    ctx.scale(bsc, bsc); ctx.translate(-932, -538 + (btnHover && !ui.press ? -2 : 0));
    rr(ctx, 850, 516, 164, 44, 12);
    const ag2 = ctx.createLinearGradient(850, 516, 850, 560);
    if (st.buryMode) { ag2.addColorStop(0, btnHover ? '#34d399' : '#10b981'); ag2.addColorStop(1, '#065f46'); }
    else { ag2.addColorStop(0, btnHover ? '#fb923c' : '#f97316'); ag2.addColorStop(1, '#c2410c'); }
    ctx.fillStyle = ag2; ctx.fill();
    ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(ctx, 856, 520, 152, 14, 7); ctx.fill();
    txt(ctx, st.buryMode ? '🌱 BURY ×2' : '⚔ PLAY CARD', 932, 539, 17, '#ffffff', 'center');
    ctx.restore();

    // hint bar with real preview math
    if (st.screen === 'table' || st.screen === 'title') {
      rr(ctx, 378, 572, 454, 38, 19);
      const hb = ctx.createLinearGradient(378, 572, 378, 610);
      hb.addColorStop(0, '#1d4ed8'); hb.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = hb; ctx.fill();
      ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 2; ctx.stroke();
      txt(ctx, hintText(st), 605, 592, 14.5, '#ffffff', 'center');
    }
    // player hand
    txt(ctx, 'YOUR HAND · NECTAR', 252, 624, 13, '#fde68a');
    for (let i = 0; i < 10; i++) {
      ctx.beginPath(); ctx.arc(452 + i * 20, 624, 6, 0, 7);
      ctx.fillStyle = i < st.nectar ? '#fbbf24' : 'rgba(255,255,255,.3)'; ctx.fill();
      if (i < st.nectar) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(450 + i * 20, 621, 2, 0, 7); ctx.fill(); }
    }
    txt(ctx, st.buryMode ? '🌱 BURY → ' + LANES[st.buryLane].name : '⚔ ANSWER MODE', 1044, 628, 15, st.buryMode ? '#86efac' : '#ffffff', 'right');
    let hintIdx = -1, hintEff = -1;
    if (st.foeCard) st.playerHand.slice(0, 7).forEach((c, i) => {
      const eff = c.power + ((c.suit - st.foeCard.suit + 4) % 4 === 3 ? 3 : 0) + (c.suit === st.hive % 4 ? 1 : 0);
      if (eff > hintEff) { hintEff = eff; hintIdx = i; }
    });
    st.playerHand.slice(0, 7).forEach((c, i) => {
      const x = 252 + i * 112;
      const isCounter = st.foeCard && (c.suit - st.foeCard.suit + 4) % 4 === 3;
      // hover / keyboard-selected lift with tilt toward the cursor, eased
      const hovered = (ui.hoverX >= x && ui.hoverX <= x + 100 && ui.hoverY >= 620 && ui.hoverY <= 790)
        || ui.selected === i;
      const target = hovered && !reduced ? 1 : 0;
      A.lifts[i] += (target - A.lifts[i]) * Math.min(1, dt * 14 + (dt === 0 ? 1 : 0));
      const lift = A.lifts[i];
      const dk = reduced ? 1 : easeOut((t - A.dealAt - 0.15 - i * 0.07) / 0.45);
      ctx.save();
      ctx.translate(x + 50, 642 + 68);
      ctx.translate((314 - (x + 50)) * (1 - dk), (470 - 710) * (1 - dk) - lift * 26);
      ctx.rotate((1 - dk) * 0.5 + lift * Math.max(-0.06, Math.min(0.06, ((ui.hoverX ?? x + 50) - (x + 50)) * 0.0012)));
      const csc = (0.6 + 0.4 * dk) * (1 + lift * 0.07);
      ctx.scale(csc, csc);
      drawCard(ctx, c, -50, -68, 100, 136, { glow: (i === hintIdx && !st.buryMode) || lift > 0.4 });
      ctx.restore();
      const tag = st.buryMode ? (i === hintIdx ? 'BURY → ×2' : null) : i === hintIdx ? 'HINT · ' + hintEff : isCounter ? 'COUNTER +3' : null;
      if (tag) {
        ctx.font = '800 11.5px system-ui, sans-serif';
        const tw = ctx.measureText(tag).width + 18;
        const ty = 632 - lift * 26 + (reduced ? 0 : Math.sin(t * 3 + i) * 1.5);
        rr(ctx, x + 50 - tw / 2, ty, tw, 22, 11);
        ctx.fillStyle = st.buryMode ? '#065f46' : i === hintIdx ? '#1d4ed8' : '#b91c1c'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#fff7ed'; ctx.stroke();
        txt(ctx, tag, x + 50, ty + 12, 11.5, '#ffffff', 'center');
      }
    });

    // cover banner over clash zone only — hands, lanes, score stay visible
    if (st.screen === 'title') {
      // clash cards peek out from behind the banner, tilted like a real duel
      if (st.foeCard) {
        ctx.save(); ctx.translate(418, 487); ctx.rotate(-0.1 + (reduced ? 0 : Math.sin(t * 1.9) * 0.015));
        drawCard(ctx, st.foeCard, -53, -72, 106, 144, { glow: true }); ctx.restore();
      }
      if (st.playerCard) {
        ctx.save(); ctx.translate(802, 487); ctx.rotate(0.1 + (reduced ? 0 : Math.sin(t * 1.9 + 2) * 0.015));
        drawCard(ctx, st.playerCard, -53, -72, 106, 144, { glow: true }); ctx.restore();
      }
      // giant bloom opening behind the banner: rotating petals + light rays
      ctx.save(); ctx.translate(620, 487);
      ctx.strokeStyle = 'rgba(253,224,71,.13)'; ctx.lineWidth = 15;
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + (reduced ? 0 : t * 0.12);
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 120, Math.sin(a) * 62);
        ctx.lineTo(Math.cos(a) * 300, Math.sin(a) * 118); ctx.stroke();
      }
      const bloomScale = reduced ? 1 : 0.92 + Math.sin(t * 1.6) * 0.05;
      ctx.scale(bloomScale, bloomScale * 0.52);
      flower(ctx, 0, 0, 165, 'rgba(219,39,119,.62)', 'rgba(253,230,138,.85)', reduced ? 0 : t * 0.14);
      flower(ctx, 0, 0, 116, 'rgba(249,115,22,.55)', 'rgba(255,247,237,.8)', reduced ? 0 : -t * 0.1);
      ctx.restore();
      // banner pops in with overshoot, then breathes; +32 bobs like a floater
      const pop = reduced ? 1 : easeBack(screenAge / 0.55);
      ctx.save(); ctx.translate(620, 487); ctx.scale(pop, pop); ctx.translate(-620, -487);
      rr(ctx, 436, 416, 368, 142, 20); ctx.fillStyle = 'rgba(18,10,4,.94)'; ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.stroke();
      flower(ctx, 464, 448, 13, '#e11d63', '#fde68a', reduced ? 0 : Math.sin(t * 2.4) * 0.3);
      flower(ctx, 776, 448, 13, '#f59e0b', '#fff7ed', reduced ? 0 : Math.sin(t * 2.4 + 2) * 0.3);
      ctx.save();
      ctx.shadowColor = '#ea580c'; ctx.shadowBlur = 26;
      const bScale = 1 + (reduced ? 0 : Math.sin(t * 2.6) * 0.02);
      txt(ctx, '×2 BLOOM!', 620, 456, 54 * bScale, '#fde68a', 'center', 900);
      txt(ctx, '+32', 782, 430 + (reduced ? 0 : Math.sin(t * 2.2) * 5), 30, '#4ade80', 'center', 900);
      ctx.restore();
      txt(ctx, 'Lose the trick on purpose —', 620, 490, 15, '#fef9c3', 'center', 700);
      txt(ctx, 'win the vault in 3 turns.', 620, 510, 15, '#ffffff', 'center', 700);
      txt(ctx, '96 cards · 12 keepers · 36 hives · 24 charms · 18 boons · 3 lanes', 620, 538, 10.5, '#fde68a', 'center', 700);
      ctx.restore();
      // gold PLAY VAULT: hover lift, press squash, idle shine sweep
      const pvHover = ui.hoverX > 845 && ui.hoverX < 1020 && ui.hoverY > 510 && ui.hoverY < 565;
      ctx.save(); ctx.translate(932, 538);
      const pvSc = ui.press && pvHover ? 0.94 : pvHover ? 1.06 : 1 + (reduced ? 0 : Math.sin(t * 2.6) * 0.012);
      ctx.scale(pvSc, pvSc); ctx.translate(-932, -538);
      rr(ctx, 850, 516, 164, 44, 12);
      const pb = ctx.createLinearGradient(850, 516, 850, 560);
      pb.addColorStop(0, pvHover ? '#fef3c7' : '#fde68a'); pb.addColorStop(0.5, '#f59e0b'); pb.addColorStop(1, '#b45309');
      ctx.fillStyle = pb; ctx.fill();
      ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.save(); rr(ctx, 850, 516, 164, 44, 12); ctx.clip();
      const shineX = 820 + ((t * 90) % 280);
      ctx.fillStyle = 'rgba(255,255,255,.38)';
      ctx.beginPath(); ctx.moveTo(shineX, 560); ctx.lineTo(shineX + 26, 516); ctx.lineTo(shineX + 48, 516); ctx.lineTo(shineX + 22, 560); ctx.closePath(); ctx.fill();
      ctx.restore();
      txt(ctx, '▶ PLAY VAULT', 932, 539, 17, '#451a03', 'center');
      ctx.restore();
    } else if (st.screen === 'win' || st.screen === 'loss') {
      const win = st.screen === 'win';
      // panel reveals with overshoot; draft boons slide up one by one
      const pop = reduced ? 1 : easeBack(screenAge / 0.5);
      ctx.save(); ctx.translate(620, 350); ctx.scale(pop, pop); ctx.translate(-620, -350);
      rr(ctx, 372, 252, 496, 196, 22); ctx.fillStyle = win ? 'rgba(6,78,59,.95)' : 'rgba(69,10,10,.95)'; ctx.fill();
      ctx.strokeStyle = win ? '#34d399' : '#f87171'; ctx.lineWidth = 4; ctx.stroke();
      if (win) {
        flower(ctx, 412, 290, 15, '#e11d63', '#fde68a', reduced ? 0 : t * 0.8);
        flower(ctx, 828, 290, 15, '#f59e0b', '#fff7ed', reduced ? 0 : -t * 0.8);
      }
      txt(ctx, win ? '🏆 VAULT BLOOMED!' : '🥀 VAULT WILTED', 620, 296, 38, '#ffffff', 'center', 900);
      txt(ctx, `You ${st.playerScore} — ${st.foeScore} ${KEEPERS[st.keeper]}`, 620, 340, 21, '#fde68a', 'center');
      txt(ctx, `Tricks ${st.tricksWon}–${st.tricksLost} · Blooms ${st.blooms} · Best streak ×${st.bestStreak}`, 620, 372, 15.5, '#ffffff', 'center', 700);
      txt(ctx, win ? HIVES[st.hive] + ' taken — draft a boon, next hive unlocked!' : KEEPERS[st.keeper] + ' keeps ' + HIVES[st.hive], 620, 400, 14.5, '#fef9c3', 'center', 700);
      ctx.restore();
      if (win && st.draft.length) {
        st.draft.forEach((b, i) => {
          const bx = 392 + i * 160;
          const dk = reduced ? 1 : easeBack((screenAge - 0.35 - i * 0.16) / 0.45);
          const by = 460 + (1 - dk) * 90;
          const dHover = ui.hoverX >= bx && ui.hoverX <= bx + 148 && ui.hoverY >= 460 && ui.hoverY <= 544;
          ctx.save(); ctx.translate(bx + 74, by + 42); ctx.scale(dHover ? 1.06 : 1, dHover ? 1.06 : 1); ctx.translate(-bx - 74, -by - 42);
          rr(ctx, bx, by, 148, 84, 13); ctx.fillStyle = 'rgba(21,8,51,.95)'; ctx.fill();
          ctx.strokeStyle = dHover ? '#fde68a' : '#34d399'; ctx.lineWidth = 2.5; ctx.stroke();
          flower(ctx, bx + 74, by + 24, 11, '#10b981', '#fde68a', reduced ? 0 : Math.sin(t * 2 + i * 2) * 0.35);
          txt(ctx, b.name, bx + 74, by + 48, 13, '#d1fae5', 'center');
          txt(ctx, b.text, bx + 74, by + 68, 11, '#86efac', 'center', 700);
          ctx.restore();
        });
      }
      const nxHover = ui.hoverX > 520 && ui.hoverX < 760 && ui.hoverY > 560 && ui.hoverY < 606;
      ctx.save(); ctx.translate(640, 585); ctx.scale(ui.press && nxHover ? 0.95 : nxHover ? 1.05 : 1, ui.press && nxHover ? 0.95 : nxHover ? 1.05 : 1); ctx.translate(-640, -585);
      rr(ctx, 520, 566, 240, 38, 19); ctx.fillStyle = nxHover ? '#f97316' : '#ea580c'; ctx.fill();
      ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2.5; ctx.stroke();
      txt(ctx, win ? '▶ NEXT HIVE' : '↻ REMATCH', 640, 586, 19, '#ffffff', 'center');
      ctx.restore();
    }
    if (!reduced) drawFx(t);
  }
  return { draw, fx };
}
