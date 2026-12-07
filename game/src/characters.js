// Wren (yellow raincoat) and Bram (old keeper), drawn fresh each frame with
// Pixi Graphics so the walk cycle, scarf flutter and lantern sway stay alive.
import { PALETTE } from './config.js';

function shadow(g, w) {
  g.ellipse(0, 2, w, w * 0.22).fill({ color: 0x0a0e20, alpha: 0.38 });
}
function limb(g, x, y, len, angle, width, colour) {
  const ex = x + Math.sin(angle) * len, ey = y + Math.cos(angle) * len;
  g.moveTo(x, y).lineTo(ex, ey).stroke({ width, color: colour, cap: 'round' });
  return [ex, ey];
}

// phase advances while walking; idle gives a gentle breathing bob instead.
export function drawWren(g, x, y, scale, facing, phase, walking, t) {
  g.clear(); g.position.set(x, y); g.scale.set(scale * facing, scale);
  const bob = walking ? Math.abs(Math.sin(phase)) * -4 : Math.sin(t * 1.8) * 1.6;
  shadow(g, 34);
  const swing = walking ? Math.sin(phase) * 0.62 : 0.06;
  const [fx1, fy1] = limb(g, -7, -52 + bob, 48, swing, 11, 0x33415e);       // legs
  const [fx2, fy2] = limb(g, 7, -52 + bob, 48, -swing, 11, 0x27355c);
  g.roundRect(fx1 - 9, fy1 - 6, 20, 9, 4).fill(0x7a3b34);                  // boots
  g.roundRect(fx2 - 9, fy2 - 6, 20, 9, 4).fill(0x8a463c);
  // raincoat: flared trapezoid with a shaded side and a bright front
  g.poly([-26, -46 + bob, 26, -46 + bob, 19, -112 + bob, -19, -112 + bob])
    .fill(PALETTE.coat).stroke({ width: 3, color: 0x8a5f10 });
  g.poly([4, -46 + bob, 26, -46 + bob, 19, -112 + bob, 4, -112 + bob]).fill({ color: 0xd98f1c, alpha: 0.75 });
  g.moveTo(0, -112 + bob).lineTo(0, -48 + bob).stroke({ width: 3, color: 0x8a5f10 });
  for (const by of [-98, -82, -66]) g.circle(6, by + bob, 2.6).fill(0x5d451c);
  g.rect(-20, -58 + bob, 40, 7).fill(0x8a5f10);                            // belt
  const armSwing = walking ? Math.sin(phase) * 0.5 : Math.sin(t * 1.8) * 0.05;
  const [hx, hy] = limb(g, 16, -104 + bob, 44, armSwing + 0.20, 10, 0xe8a41f); // front arm
  g.circle(hx, hy, 6).fill(0xf2c49b);
  limb(g, -16, -104 + bob, 42, -armSwing - 0.16, 10, 0xc9831a);            // back arm
  g.roundRect(-34, -84 + bob, 22, 26, 5).fill(0x7a4a2e)                    // satchel
    .stroke({ width: 2.5, color: 0x4c2e1a });
  g.rect(-34, -84 + bob, 22, 8).fill(0x935f38);
  // head, hair bun, hood rim
  g.circle(2, -128 + bob, 17).fill(0xf2c49b).stroke({ width: 2.5, color: 0x9a6a44 });
  g.circle(-13, -142 + bob, 8).fill(0x3a2a3a);
  g.arc(0, -130 + bob, 18, Math.PI * 0.95, Math.PI * 2.05).stroke({ width: 9, color: 0x3a2a3a, cap: 'round' });
  g.arc(-2, -126 + bob, 21, Math.PI * 0.7, Math.PI * 1.65).stroke({ width: 6, color: 0xd98f1c, cap: 'round' });
  g.circle(11, -128 + bob, 2.4).fill(0x1c1628);                            // eye
  g.arc(12, -120 + bob, 5, 0.2, 1.5).stroke({ width: 2, color: 0x9a5a44, cap: 'round' });
  g.circle(15, -121 + bob, 3.4).fill({ color: 0xe2705a, alpha: 0.55 });    // cheek
  // teal scarf, fluttering behind
  const fl = Math.sin(t * 5.2) * 5 + (walking ? 7 : 0);
  g.poly([-4, -112 + bob, -24 - fl * 0.6, -100 + bob + Math.sin(t * 6) * 3, -20 - fl * 0.6, -88 + bob, -2, -102 + bob])
    .fill(PALETTE.scarf).stroke({ width: 2, color: 0x14524c });
  g.roundRect(-13, -118 + bob, 28, 11, 5).fill(0x249186);
}

export function drawBram(g, x, y, scale, t, lanternLit = true) {
  g.clear(); g.position.set(x, y); g.scale.set(scale, scale);
  const sway = Math.sin(t * 1.1) * 1.4;
  shadow(g, 38);
  limb(g, -9, -56, 52, 0.05, 13, 0x2c2c38);
  limb(g, 10, -56, 52, -0.04, 13, 0x22222c);
  g.roundRect(-20, -8, 23, 10, 4).fill(0x241a12);
  g.roundRect(2, -8, 23, 10, 4).fill(0x2e2118);
  g.poly([-30, -44, 30, -44, 23, -128 + sway, -23, -128 + sway])           // long navy coat
    .fill(PALETTE.navy).stroke({ width: 3, color: 0x141c33 });
  g.poly([6, -44, 30, -44, 23, -128 + sway, 6, -128 + sway]).fill({ color: 0x1c294a, alpha: 0.8 });
  for (const by of [-112, -94, -76]) g.circle(8, by + sway, 3).fill(PALETTE.brass);
  g.rect(-24, -66, 48, 8).fill(0x4c3620);
  g.rect(-4, -66, 12, 8).fill(PALETTE.brass);
  const [hx, hy] = limb(g, 20, -118 + sway, 50, 0.52 + Math.sin(t * 1.1) * 0.04, 12, 0x2e3d66);
  g.circle(hx, hy, 6.5).fill(0xe0b08a);
  limb(g, -20, -118 + sway, 48, 0.3, 12, 0x222f52);
  g.moveTo(-34, -74).lineTo(-40, -2).stroke({ width: 5, color: 0x6d5138, cap: 'round' }); // cane
  // lantern in his front hand
  const lx = hx + 4, ly = hy + 16 + Math.sin(t * 2.2) * 2;
  if (lanternLit) g.circle(lx, ly + 12, 44).fill({ color: 0xffb84d, alpha: 0.16 });
  g.moveTo(hx, hy).lineTo(lx, ly).stroke({ width: 3, color: 0x141c33 });
  g.rect(lx - 13, ly, 26, 7).fill(0x26314c);
  g.rect(lx - 10, ly + 7, 20, 24).fill(lanternLit ? 0xffd98a : 0x5d6f92);
  g.rect(lx - 10, ly + 7, 20, 24).stroke({ width: 3, color: 0x26314c });
  g.rect(lx - 13, ly + 31, 26, 6).fill(0x26314c);
  // head, white beard, flat cap
  g.circle(1, -146 + sway, 18).fill(0xe8b98f).stroke({ width: 2.5, color: 0x9a6a44 });
  g.poly([-14, -138 + sway, 16, -138 + sway, 12, -112 + sway, 2, -104 + sway, -8, -114 + sway])
    .fill(0xe8e2d4).stroke({ width: 2, color: 0xb8b0a0 });
  g.circle(11, -148 + sway, 2.6).fill(0x1c1628);
  g.moveTo(4, -156 + sway).lineTo(16, -155 + sway).stroke({ width: 4, color: 0xf2eee2, cap: 'round' });
  g.ellipse(0, -162 + sway, 24, 9).fill(0x3d4a63).stroke({ width: 2.5, color: 0x222f4a });
  g.rect(-24, -164 + sway, 48, 6).fill(0x2c3a54);
  g.ellipse(20, -158 + sway, 12, 4).fill(0x2c3a54);
}
