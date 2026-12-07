// Painted backgrounds: layered canvas brushwork baked into Pixi textures.
// Three scenes share one harbour — dusk dock, lamp room, dawn ending.
import { VIEW_W, SCENE_H, seededRandom } from './config.js';

function canvas() {
  const c = document.createElement('canvas');
  c.width = VIEW_W; c.height = SCENE_H;
  return [c, c.getContext('2d')];
}
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of stops) g.addColorStop(t, col);
  return g;
}
function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function brush(ctx, rng, x, y, w, colour, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = colour;
  ctx.lineWidth = 2 + rng() * 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y + (rng() - 0.5) * 7, x + w, y + (rng() - 0.5) * 4);
  ctx.stroke(); ctx.restore();
}
function cloud(ctx, rng, x, y, w, colour, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = colour;
  for (let i = 0; i < 9; i++) {
    const cx = x + (rng() - 0.5) * w, cy = y + (rng() - 0.5) * 22;
    ctx.beginPath(); ctx.ellipse(cx, cy, w * (0.16 + rng() * 0.2), 12 + rng() * 15, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function pineHill(ctx, rng, base, peak, colour, snow) {
  poly(ctx, [[-20, base], [150, peak + 70], [330, peak], [520, peak + 90], [700, peak + 30], [900, base]], colour);
  ctx.save(); ctx.fillStyle = snow; ctx.globalAlpha = 0.75;
  poly(ctx, [[300, peak + 26], [330, peak], [362, peak + 28], [344, peak + 20], [330, peak + 34], [316, peak + 18]], snow);
  ctx.restore();
  ctx.fillStyle = 'rgba(10,24,32,0.85)';
  for (let i = 0; i < 90; i++) {
    const x = rng() * 880, y = peak + 55 + rng() * (base - peak - 55), h = 14 + rng() * 22;
    poly(ctx, [[x, y - h], [x - h * 0.32, y], [x + h * 0.32, y]], 'rgba(10,24,32,0.8)');
  }
}
function seaPaint(ctx, rng, top, dawn) {
  ctx.fillStyle = grad(ctx, 0, top, 0, 560, dawn
    ? [[0, '#7fb6b2'], [0.4, '#3d7f8c'], [1, '#1d4e63']]
    : [[0, '#e8906a'], [0.18, '#7a5a78'], [0.5, '#274b6b'], [1, '#12283f']]);
  ctx.fillRect(0, top, VIEW_W, 560 - top);
  for (let i = 0; i < 260; i++) {
    const y = top + 6 + rng() * 150, x = rng() * VIEW_W;
    const warm = Math.abs(x - 300) < 150 || dawn;
    brush(ctx, rng, x, y, 18 + rng() * 70,
      warm ? (dawn ? '#ffe3a8' : '#ffb37a') : '#9fc6d8', 0.10 + rng() * 0.30);
  }
  glow(ctx, dawn ? 330 : 300, top + 60, 240, dawn ? '#ffd98a' : '#ff9a5c', 0.35);
}
function dockBoards(ctx, rng) {
  poly(ctx, [[0, 512], [1280, 492], [1280, SCENE_H], [0, SCENE_H]], '#4a3428');
  for (let i = 0; i < 15; i++) {
    const y = 506 + i * 9;
    ctx.fillStyle = i % 2 ? '#5a4030' : '#634631';
    ctx.fillRect(0, y, VIEW_W, 8);
    ctx.fillStyle = 'rgba(20,12,8,0.55)'; ctx.fillRect(0, y + 7, VIEW_W, 2);
  }
  for (let i = 0; i < 130; i++)
    brush(ctx, rng, rng() * VIEW_W, 512 + rng() * 112, 30 + rng() * 90, rng() > 0.5 ? '#7a5a3e' : '#38261c', 0.25);
  for (const x of [70, 360, 640, 920, 1210]) {           // mooring posts + rope
    ctx.fillStyle = '#33241b'; ctx.fillRect(x, 470, 18, 90);
    ctx.fillStyle = '#57402e'; ctx.fillRect(x, 470, 6, 90);
    ctx.beginPath(); ctx.ellipse(x + 9, 470, 11, 5, 0, 0, 7); ctx.fillStyle = '#6d5138'; ctx.fill();
  }
  ctx.strokeStyle = 'rgba(216,190,150,0.8)'; ctx.lineWidth = 3;
  for (const [a, b] of [[79, 369], [369, 649], [649, 929]]) {
    ctx.beginPath(); ctx.moveTo(a, 486);
    ctx.quadraticCurveTo((a + b) / 2, 516, b, 486); ctx.stroke();
  }
}
function boathouse(ctx, rng) {
  poly(ctx, [[28, 520], [28, 330], [150, 262], [282, 330], [282, 520]], '#3d4a63');
  for (let i = 0; i < 26; i++) brush(ctx, rng, 36 + rng() * 230, 340 + rng() * 170, 34, rng() > 0.5 ? '#4c5a78' : '#2e3a52', 0.4);
  poly(ctx, [[8, 338], [150, 248], [302, 338], [272, 338], [150, 272], [38, 338]], '#26314c');
  poly(ctx, [[8, 338], [150, 248], [302, 338], [286, 330], [150, 258], [24, 330]], '#7a3b34');
  ctx.fillStyle = '#2a1f18'; ctx.fillRect(118, 408, 76, 112);           // door
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.strokeRect(118, 408, 76, 112);
  ctx.beginPath(); ctx.arc(182, 466, 5, 0, 7); ctx.fillStyle = '#e8b95a'; ctx.fill();
  glow(ctx, 72, 392, 66, '#ffb84d', 0.55);                              // warm window
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(48, 366, 48, 54);
  ctx.strokeStyle = '#26314c'; ctx.lineWidth = 5; ctx.strokeRect(48, 366, 48, 54);
  ctx.beginPath(); ctx.moveTo(72, 366); ctx.lineTo(72, 420); ctx.moveTo(48, 393); ctx.lineTo(96, 393); ctx.stroke();
  ctx.fillStyle = '#f6ead2'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('EMBERWICK', 178, 384);
  ctx.font = 'italic 14px Georgia, serif'; ctx.fillStyle = '#cdbb96';
  ctx.fillText('lamp oil · rope · tea', 178, 402);
}
function rowboat(ctx, rng, withCloth) {
  ctx.save(); ctx.translate(196, 548); ctx.rotate(-0.02);
  poly(ctx, [[-150, -34], [150, -34], [108, 26], [-104, 26]], '#6e3b2e');
  poly(ctx, [[-150, -34], [150, -34], [138, -16], [-138, -16]], '#8a4f38');
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(40,20,14,0.5)'; ctx.fillRect(-132 + i * 6, -12 + i * 8, 264 - i * 12, 3); }
  ctx.fillStyle = '#a9744c'; ctx.fillRect(-92, -30, 58, 10); ctx.fillRect(28, -30, 58, 10);
  ctx.strokeStyle = '#4c3620'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-118, -30); ctx.lineTo(-166, -98); ctx.stroke();   // mast stub
  if (withCloth) {
    poly(ctx, [[-168, -96], [-104, -84], [-112, -34], [-158, -40]], '#efe3c2');
    poly(ctx, [[-168, -96], [-132, -90], [-138, -38], [-158, -40]], '#d9c69c');
  }
  ctx.restore();
  for (let i = 0; i < 26; i++) brush(ctx, rng, 40 + rng() * 320, 576 + rng() * 22, 26 + rng() * 50, '#bfe0ea', 0.35);
}
function crateAndBarrels(ctx, rng, shearsGone) {
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(548, 486, 86, 76);
  ctx.fillStyle = '#8f6c44'; ctx.fillRect(548, 486, 86, 16);
  ctx.strokeStyle = '#4c3620'; ctx.lineWidth = 4; ctx.strokeRect(548, 486, 86, 76);
  ctx.beginPath(); ctx.moveTo(548, 486); ctx.lineTo(634, 562); ctx.moveTo(634, 486); ctx.lineTo(548, 562); ctx.stroke();
  for (const [x, y, s] of [[512, 500, 1], [648, 512, 0.82]]) {
    ctx.fillStyle = '#5d4630'; ctx.beginPath(); ctx.ellipse(x, y + 30 * s, 27 * s, 34 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#75593c'; ctx.beginPath(); ctx.ellipse(x, y, 24 * s, 9 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2e2118'; ctx.lineWidth = 4;
    for (const dy of [8, 30, 52]) { ctx.beginPath(); ctx.ellipse(x, y + dy * s, 26 * s, 7 * s, 0, 0, Math.PI); ctx.stroke(); }
  }
  if (!shearsGone) {  // shears glinting on the crate lid
    ctx.strokeStyle = '#dfe8ee'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(576, 478); ctx.lineTo(606, 458); ctx.moveTo(606, 478); ctx.lineTo(580, 456); ctx.stroke();
    ctx.strokeStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(572, 482, 7, 0, 7); ctx.arc(610, 482, 7, 0, 7); ctx.stroke();
  }
}
function oilDrum(ctx, crankOn) {
  glow(ctx, 724, 512, 90, '#ff9a5c', 0.20);
  ctx.fillStyle = grad(ctx, 686, 0, 762, 0, [[0, '#37506b'], [0.45, '#5d7f9c'], [1, '#24384e']]);
  ctx.beginPath(); ctx.ellipse(724, 562, 40, 14, 0, 0, 7); ctx.fill();
  ctx.fillRect(684, 462, 80, 100);
  ctx.beginPath(); ctx.ellipse(724, 462, 40, 13, 0, 0, 7); ctx.fillStyle = '#7d9db8'; ctx.fill();
  ctx.strokeStyle = '#18293c'; ctx.lineWidth = 4;
  for (const y of [492, 528]) { ctx.beginPath(); ctx.ellipse(724, y, 40, 11, 0, 0, Math.PI); ctx.stroke(); }
  ctx.fillStyle = '#f6ead2'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('STORM', 724, 514); ctx.fillText('OIL', 724, 534);
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(712, 424, 24, 34);            // pump body
  ctx.fillStyle = '#c9973f'; ctx.beginPath(); ctx.arc(724, 424, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(736, 432); ctx.quadraticCurveTo(772, 440, 774, 472); ctx.stroke(); // spout
  if (crankOn) {
    ctx.strokeStyle = '#e8b95a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(724, 424); ctx.lineTo(762, 400); ctx.lineTo(762, 374); ctx.stroke();
    ctx.fillStyle = '#7a3b34'; ctx.beginPath(); ctx.arc(762, 370, 9, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#141c33'; ctx.fillRect(716, 416, 16, 16);         // empty square socket
  }
}
function tideBell(ctx) {
  ctx.fillStyle = '#33241b'; ctx.fillRect(842, 372, 14, 190); ctx.fillRect(796, 372, 118, 13);
  ctx.fillStyle = '#57402e'; ctx.fillRect(842, 372, 5, 190);
  poly(ctx, [[800, 385], [849, 340], [898, 385]], '#26314c');
  ctx.strokeStyle = '#d8be96'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(849, 385); ctx.lineTo(849, 402); ctx.stroke();
  glow(ctx, 849, 438, 74, '#ffb84d', 0.30);
  const bell = grad(ctx, 812, 0, 886, 0, [[0, '#8a6a30'], [0.4, '#f0c96a'], [1, '#7a5a24']]);
  ctx.fillStyle = bell;
  ctx.beginPath(); ctx.moveTo(849, 400);
  ctx.bezierCurveTo(822, 408, 818, 446, 806, 470); ctx.lineTo(892, 470);
  ctx.bezierCurveTo(880, 446, 876, 408, 849, 400); ctx.fill();
  ctx.fillStyle = '#5d451c'; ctx.fillRect(802, 468, 94, 10);
  ctx.beginPath(); ctx.arc(849, 488, 9, 0, 7); ctx.fillStyle = '#3d2c10'; ctx.fill();
  ctx.strokeStyle = 'rgba(216,190,150,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(849, 496); ctx.quadraticCurveTo(838, 526, 846, 552); ctx.stroke();
}
function lighthouse(ctx, rng, lit) {
  const x = 1052;
  poly(ctx, [[952, 560], [1002, 430], [1160, 430], [1216, 560]], '#2c3448');       // rocks
  for (let i = 0; i < 40; i++) brush(ctx, rng, 960 + rng() * 240, 450 + rng() * 100, 26, rng() > 0.5 ? '#46536e' : '#1e2638', 0.5);
  for (let i = 0; i < 7; i++) {                                                     // striped tower
    const y = 428 - i * 46, wTop = 118 - i * 7, wBot = 125 - i * 7;
    poly(ctx, [[x - wBot / 2, y], [x + wBot / 2, y], [x + wTop / 2, y - 46], [x - wTop / 2, y - 46]],
      i % 2 ? '#e8dcc2' : '#b84a3c');
    poly(ctx, [[x + wBot / 6, y], [x + wBot / 2, y], [x + wTop / 2, y - 46], [x + wTop / 6, y - 46]],
      'rgba(20,20,40,0.22)');
  }
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 13, 318, 26, 34);                     // tower window
  ctx.strokeStyle = '#26314c'; ctx.lineWidth = 4; ctx.strokeRect(x - 13, 318, 26, 34);
  glow(ctx, x, 335, 44, '#ffb84d', 0.5);
  ctx.fillStyle = '#26314c'; ctx.fillRect(x - 62, 106, 124, 16);                     // gallery
  ctx.strokeStyle = '#141c33'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(x - 58 + i * 14, 106); ctx.lineTo(x - 58 + i * 14, 86); ctx.stroke(); }
  ctx.fillRect(x - 62, 82, 124, 6);
  if (lit) glow(ctx, x, 150, 190, '#ffd98a', 0.85);
  ctx.fillStyle = lit ? '#ffe9b0' : '#33415e'; ctx.fillRect(x - 42, 122, 84, 56);    // lamp glass
  ctx.strokeStyle = '#141c33'; ctx.lineWidth = 5; ctx.strokeRect(x - 42, 122, 84, 56);
  ctx.beginPath(); ctx.moveTo(x, 122); ctx.lineTo(x, 178); ctx.stroke();
  poly(ctx, [[x - 56, 122], [x, 68], [x + 56, 122]], '#7a3b34');                      // cap
  ctx.beginPath(); ctx.arc(x, 66, 7, 0, 7); ctx.fillStyle = '#c9973f'; ctx.fill();
  ctx.fillStyle = '#2a1f18';                                                        // door
  ctx.beginPath(); ctx.moveTo(x - 30, 562); ctx.lineTo(x - 30, 478);
  ctx.quadraticCurveTo(x, 452, x + 30, 478); ctx.lineTo(x + 30, 562); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 18, 524, 5, 0, 7); ctx.fillStyle = '#e8b95a'; ctx.fill();
}
function stringLights(ctx, rng) {
  const spans = [[282, 330, 849, 356], [849, 356, 1006, 300]];
  for (const [x0, y0, x1, y1] of spans) {
    ctx.strokeStyle = 'rgba(16,20,36,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 64, x1, y1); ctx.stroke();
    for (let i = 1; i < 12; i++) {
      const t = i / 12, mx = (x0 + x1) / 2, my = Math.max(y0, y1) + 64;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
      glow(ctx, x, y + 9, 26, i % 3 ? '#ffb84d' : '#7fd8c9', 0.55);
      ctx.beginPath(); ctx.arc(x, y + 9, 5, 0, 7);
      ctx.fillStyle = i % 3 ? '#ffd98a' : '#b8f0e2'; ctx.fill();
    }
  }
}
function skyPaint(ctx, rng, dawn) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 420, dawn
    ? [[0, '#8fb8d8'], [0.45, '#f2c48d'], [0.8, '#ffb37a'], [1, '#ff9a6a']]
    : [[0, '#101a3d'], [0.38, '#2c3a6e'], [0.68, '#7a4a72'], [0.88, '#e07a52'], [1, '#ffb37a']]);
  ctx.fillRect(0, 0, VIEW_W, 420);
  if (!dawn) {
    ctx.fillStyle = '#fff6dd';
    for (let i = 0; i < 170; i++) {
      ctx.globalAlpha = 0.25 + rng() * 0.75;
      ctx.beginPath(); ctx.arc(rng() * VIEW_W, rng() * 270, rng() * 1.7 + 0.4, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    glow(ctx, 300, 118, 120, '#ffeec2', 0.55);
    ctx.beginPath(); ctx.arc(300, 118, 34, 0, 7); ctx.fillStyle = '#fdf3d0'; ctx.fill();
    ctx.beginPath(); ctx.arc(286, 108, 7, 0, 7); ctx.arc(312, 130, 5, 0, 7);
    ctx.fillStyle = 'rgba(190,170,140,0.5)'; ctx.fill();
  } else {
    glow(ctx, 330, 372, 260, '#ffe3a8', 0.8);
    ctx.beginPath(); ctx.arc(330, 378, 42, 0, 7); ctx.fillStyle = '#fff0c0'; ctx.fill();
  }
  cloud(ctx, rng, 180, 96, 340, dawn ? '#ffffff' : '#3a4478', 0.55);
  cloud(ctx, rng, 640, 70, 420, dawn ? '#ffe8d0' : '#2c3560', 0.6);
  cloud(ctx, rng, 980, 150, 330, dawn ? '#ffd9c0' : '#5a4470', 0.5);
  cloud(ctx, rng, 460, 210, 520, dawn ? '#ffc9a8' : '#8a5570', 0.38);
  ctx.strokeStyle = 'rgba(20,24,44,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {                                    // gulls
    const x = 420 + rng() * 420, y = 120 + rng() * 130, s = 7 + rng() * 7;
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x - s / 2, y - s * 0.7, x, y);
    ctx.quadraticCurveTo(x + s / 2, y - s * 0.7, x + s, y); ctx.stroke();
  }
}
function ferry(ctx, rng) {
  ctx.save(); ctx.translate(560, 416);
  poly(ctx, [[-150, 26], [160, 26], [118, 58], [-112, 58]], '#26314c');
  ctx.fillStyle = '#f2e6cc'; ctx.fillRect(-104, -18, 208, 44);
  ctx.fillStyle = '#b84a3c'; ctx.fillRect(-104, -18, 208, 9);
  ctx.fillStyle = '#33415e'; ctx.fillRect(28, -58, 30, 42);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 8; i++) ctx.fillRect(-92 + i * 25, -4, 15, 17);
  glow(ctx, 0, 4, 150, '#ffb84d', 0.35);
  ctx.strokeStyle = '#26314c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-118, 24); ctx.lineTo(-118, -64); ctx.stroke();
  poly(ctx, [[-118, -64], [-86, -52], [-118, -40]], '#e2705a');
  ctx.restore();
  for (let i = 0; i < 40; i++) brush(ctx, rng, 380 + rng() * 380, 500 + rng() * 26, 30 + rng() * 60, '#ffe3a8', 0.4);
}
function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 300, 380, 640, 320, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,10,26,0.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, SCENE_H);
}

export function paintDock(flags = {}) {
  const [c, ctx] = canvas();
  const rng = seededRandom(flags.dawn ? 777 : 4242);
  skyPaint(ctx, rng, flags.dawn);
  pineHill(ctx, rng, 418, 238, flags.dawn ? '#4a6a72' : '#2c2c54', '#e8eef2');
  seaPaint(ctx, rng, 404, flags.dawn);
  if (flags.dawn) ferry(ctx, rng);
  dockBoards(ctx, rng);
  boathouse(ctx, rng);
  rowboat(ctx, rng, !flags.clothTaken);
  crateAndBarrels(ctx, rng, flags.shearsTaken);
  oilDrum(ctx, flags.crankOn);
  tideBell(ctx);
  lighthouse(ctx, rng, flags.lit || flags.dawn);
  stringLights(ctx, rng);
  vignette(ctx);
  return c;
}

export function paintLampRoom(flags = {}) {
  const [c, ctx] = canvas();
  const rng = seededRandom(9911);
  ctx.fillStyle = grad(ctx, 0, 0, 0, SCENE_H, [[0, '#3a3350'], [0.55, '#4c3f56'], [1, '#2c2438']]);
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.strokeStyle = 'rgba(20,16,34,0.55)'; ctx.lineWidth = 3;      // stone courses
  for (let y = 34; y < 520; y += 44) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
    for (let x = (y % 88 ? 40 : 110); x < VIEW_W; x += 150) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 44); ctx.stroke();
    }
  }
  for (let i = 0; i < 160; i++) brush(ctx, rng, rng() * VIEW_W, rng() * 500, 40 + rng() * 80,
    rng() > 0.5 ? '#5d4d68' : '#332a44', 0.30);
  // arched storm window, left
  ctx.save();
  ctx.beginPath(); ctx.moveTo(96, 452); ctx.lineTo(96, 210);
  ctx.quadraticCurveTo(196, 96, 296, 210); ctx.lineTo(296, 452); ctx.closePath(); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 90, 0, 452, [[0, '#1c2a52'], [0.6, '#5a4470'], [1, '#c96a4e']]);
  ctx.fillRect(80, 80, 240, 380);
  glow(ctx, 238, 176, 70, '#ffeec2', 0.7);
  ctx.beginPath(); ctx.arc(238, 176, 22, 0, 7); ctx.fillStyle = '#fdf3d0'; ctx.fill();
  pineHill(ctx, rng, 368, 286, '#23234a', '#dfe8ee');
  seaPaint(ctx, rng, 356, false);
  ctx.strokeStyle = 'rgba(190,220,240,0.55)'; ctx.lineWidth = 2;   // rain on glass
  for (let i = 0; i < 46; i++) {
    const x = 100 + rng() * 192, y = 130 + rng() * 300;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#1c1628'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(96, 452); ctx.lineTo(96, 210);
  ctx.quadraticCurveTo(196, 96, 296, 210); ctx.lineTo(296, 452); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(196, 128); ctx.lineTo(196, 452);
  ctx.moveTo(96, 300); ctx.lineTo(296, 300); ctx.stroke();
  // floor + rug
  poly(ctx, [[0, 500], [1280, 500], [1280, SCENE_H], [0, SCENE_H]], '#4a3428');
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? '#5a4030' : '#634631'; ctx.fillRect(0, 500 + i * 11, VIEW_W, 10);
  }
  ctx.beginPath(); ctx.ellipse(640, 584, 330, 42, 0, 0, 7); ctx.fillStyle = '#7a3b4a'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(640, 584, 290, 33, 0, 0, 7); ctx.fillStyle = '#93505a'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(640, 584, 200, 21, 0, 0, 7); ctx.fillStyle = '#c9973f'; ctx.fill();
  // tide chart + shelf with books and the match box
  ctx.fillStyle = '#efe3c2'; ctx.fillRect(356, 150, 150, 196);
  ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 5; ctx.strokeRect(356, 150, 150, 196);
  ctx.strokeStyle = '#2e8f86'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x <= 126; x += 6) {
    const y = 262 + Math.sin(x / 17) * 34;
    x === 0 ? ctx.moveTo(368 + x, y) : ctx.lineTo(368 + x, y);
  }
  ctx.stroke();
  ctx.fillStyle = '#33415e'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TIDE TABLE', 431, 182);
  ctx.font = '13px Georgia, serif'; ctx.fillText('ferry — last tide', 431, 204);
  ctx.fillStyle = '#3d2c1e'; ctx.fillRect(352, 410, 196, 14);
  const bookCols = ['#b84a3c', '#2e8f86', '#c9973f', '#4c5a78', '#7a3b6e'];
  bookCols.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(366 + i * 27, 356 + (i % 2) * 8, 22, 54 - (i % 2) * 8); });
  if (!flags.matchesTaken) {
    ctx.fillStyle = '#e2705a'; ctx.fillRect(506, 378, 42, 32);
    ctx.fillStyle = '#f6ead2'; ctx.font = 'bold 11px Georgia, serif'; ctx.fillText('MATCH', 527, 398);
    glow(ctx, 527, 397, 40, '#ffb84d', 0.4);
  }
  // brass reservoir tank
  glow(ctx, 610, 470, 90, '#ff9a5c', 0.18);
  ctx.fillStyle = grad(ctx, 566, 0, 656, 0, [[0, '#7a5a24'], [0.45, '#d9ab4e'], [1, '#6e501e']]);
  ctx.fillRect(568, 428, 86, 104);
  ctx.beginPath(); ctx.ellipse(611, 428, 43, 13, 0, 0, 7); ctx.fillStyle = '#e8c97a'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(611, 532, 43, 12, 0, 0, 7); ctx.fillStyle = '#8a6a30'; ctx.fill();
  ctx.strokeStyle = '#4c3a14'; ctx.lineWidth = 4;
  for (const y of [458, 500]) { ctx.beginPath(); ctx.ellipse(611, y, 43, 10, 0, 0, Math.PI); ctx.stroke(); }
  ctx.fillStyle = '#2c2438'; ctx.font = 'bold 15px Georgia, serif'; ctx.fillText('OIL', 611, 486);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 9;                    // pipe to the burner
  ctx.beginPath(); ctx.moveTo(654, 470); ctx.quadraticCurveTo(712, 470, 726, 430); ctx.stroke();
  // the great lens on its pedestal
  const lx = 830, ly = 292;
  poly(ctx, [[756, 540], [786, 428], [874, 428], [904, 540]], '#26314c');
  ctx.fillStyle = '#33415e'; ctx.fillRect(742, 528, 176, 16);
  ctx.fillStyle = '#c9973f'; ctx.fillRect(776, 414, 108, 18);
  if (flags.lit) {
    glow(ctx, lx, ly, 330, '#ffd98a', 0.9);
    poly(ctx, [[lx, ly], [1280, ly - 190], [1280, ly + 150]], 'rgba(255,217,138,0.20)');
    poly(ctx, [[lx, ly], [330, ly - 150], [330, ly + 110]], 'rgba(255,217,138,0.13)');
  } else glow(ctx, lx, ly, 200, '#7a86b8', 0.25);
  for (let i = 6; i >= 0; i--) {                                     // Fresnel rings
    ctx.beginPath(); ctx.ellipse(lx, ly, 34 + i * 13, 94 - i * 2, 0, 0, 7);
    ctx.fillStyle = flags.lit
      ? `rgba(255,${196 - i * 9},${96 - i * 6},${0.92 - i * 0.07})`
      : `rgba(${120 + i * 8},${150 + i * 6},${190 - i * 4},${0.5 - i * 0.03})`;
    ctx.fill();
    ctx.strokeStyle = flags.lit ? 'rgba(160,90,20,0.65)' : 'rgba(220,235,250,0.55)';
    ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(lx, ly, 30, 76, 0, 0, 7);
  ctx.fillStyle = flags.lit ? '#fff3c0' : '#5d6f92'; ctx.fill();
  if (!flags.cleaned && !flags.lit) {                                // salt-fog smears
    for (let i = 0; i < 26; i++)
      brush(ctx, rng, lx - 90 + rng() * 130, ly - 82 + rng() * 164, 40 + rng() * 70, '#e8f0f2', 0.20);
  }
  ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 8;                    // lens frame
  ctx.beginPath(); ctx.ellipse(lx, ly, 118, 104, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#2b2b33'; ctx.fillRect(lx - 34, 400, 68, 26);      // burner + wick
  ctx.fillStyle = flags.trimmed ? '#f6ead2' : '#3a3a44';
  ctx.fillRect(lx - 20, flags.trimmed ? 388 : 380, 40, flags.trimmed ? 14 : 22);
  if (flags.lit) {
    glow(ctx, lx, 372, 90, '#ffb84d', 0.9);
    poly(ctx, [[lx - 17, 392], [lx, 332], [lx + 17, 392]], '#ffb84d');
    poly(ctx, [[lx - 9, 392], [lx, 352], [lx + 9, 392]], '#fff3c0');
  }
  // gears, hanging lantern, stairs hatch
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 7;
  for (const [gx, gy, r] of [[1010, 470, 42], [1086, 516, 30]]) {
    ctx.beginPath(); ctx.arc(gx, gy, r, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r);
      ctx.lineTo(gx + Math.cos(a) * (r + 11), gy + Math.sin(a) * (r + 11)); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(gx, gy, 9, 0, 7); ctx.fillStyle = '#c9973f'; ctx.fill();
  }
  ctx.strokeStyle = '#141c33'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1120, 0); ctx.lineTo(1120, 120); ctx.stroke();
  glow(ctx, 1120, 152, 92, '#ffb84d', 0.65);
  poly(ctx, [[1092, 122], [1120, 100], [1148, 122]], '#26314c');
  ctx.fillStyle = '#26314c'; ctx.fillRect(1096, 120, 48, 10);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(1102, 130, 36, 44);
  ctx.strokeStyle = '#26314c'; ctx.lineWidth = 4; ctx.strokeRect(1102, 130, 36, 44);
  poly(ctx, [[1128, 632], [1168, 520], [1246, 520], [1270, 632]], '#33241b');  // stairs down
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#57402e' : '#463322'; ctx.fillRect(1158 + i * 4, 528 + i * 21, 92 - i * 6, 12); }
  ctx.fillStyle = '#f6ead2'; ctx.font = 'bold 14px Georgia, serif'; ctx.fillText('STAIRS', 1204, 512);
  vignette(ctx);
  return c;
}
