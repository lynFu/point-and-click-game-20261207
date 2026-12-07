// Rendering: painted backdrop sprite + Pixi layers for glow, particles,
// characters, hotspot labels, dialogue, inventory strip and overlays.
import { VIEW_W, VIEW_H, STRIP_Y, PALETTE, ITEMS, OBJECTIVES, seededRandom } from './config.js';
import { HOTSPOTS, SPEAKERS } from './story.js';
import { paintDock, paintLampRoom } from './paint.js';
import { drawWren, drawBram } from './characters.js';
import { drawItemIcon } from './items.js';

export const SLOT = { x: 372, y: STRIP_Y + 8, size: 68, gap: 8, count: 7 };
export const BUTTONS = [
  { id: 'hint', label: 'HINT  H', rect: [1046, STRIP_Y + 14, 96, 52] },
  { id: 'pause', label: 'PAUSE  Esc', rect: [1152, STRIP_Y + 14, 112, 52] },
];

function text(str, size, colour, opts = {}) {
  return new PIXI.Text({
    text: str,
    style: {
      fontFamily: opts.font || 'Georgia, "Times New Roman", serif',
      fontSize: size, fill: colour, fontWeight: opts.bold ? 'bold' : 'normal',
      fontStyle: opts.italic ? 'italic' : 'normal',
      wordWrap: !!opts.wrap, wordWrapWidth: opts.wrap || 0,
      lineHeight: opts.lineHeight || size * 1.28,
      align: opts.align || 'left',
      stroke: opts.stroke ? { color: 0x10162c, width: opts.stroke } : undefined,
    },
  });
}
function pill(g, x, y, w, h, fill, alpha, strokeColour) {
  g.roundRect(x, y, w, h, h / 2).fill({ color: fill, alpha });
  if (strokeColour) g.roundRect(x, y, w, h, h / 2).stroke({ width: 2, color: strokeColour, alpha: 0.9 });
}

export function createView(app) {
  const root = new PIXI.Container(); app.stage.addChild(root);
  const bg = new PIXI.Sprite(); root.addChild(bg);
  const fx = new PIXI.Graphics(); root.addChild(fx);
  const glowLayer = new PIXI.Graphics(); root.addChild(glowLayer);
  const bramG = new PIXI.Graphics(); root.addChild(bramG);
  const wrenG = new PIXI.Graphics(); root.addChild(wrenG);
  const labelLayer = new PIXI.Container(); root.addChild(labelLayer);
  const ui = new PIXI.Container(); root.addChild(ui);
  const particles = [];
  const rng = seededRandom(20261207);
  for (let i = 0; i < 90; i++) particles.push({
    x: rng() * VIEW_W, y: rng() * 600, r: 1 + rng() * 2.6,
    phase: rng() * Math.PI * 2, speed: 0.25 + rng() * 0.8,
  });
  return { root, bg, fx, glowLayer, bramG, wrenG, labelLayer, ui, particles, bgKey: '', uiKey: '' };
}

export function refreshBackdrop(view, state) {
  const f = state.flags;
  const key = [state.scene, f.clothTaken, f.shearsTaken, f.crankOn, f.matchesTaken,
               f.cleaned, f.trimmed, f.lit].join('|');
  if (key === view.bgKey) return;
  view.bgKey = key;
  const painted = state.scene === 'lamp'
    ? paintLampRoom(f)
    : paintDock({ ...f, dawn: state.scene === 'dawn', lit: f.lit });
  const old = view.bg.texture;
  view.bg.texture = PIXI.Texture.from(painted);
  if (old && old !== PIXI.Texture.EMPTY) old.destroy(true);
}

function drawEffects(view, state, t) {
  const g = view.fx; g.clear();
  const dawn = state.scene === 'dawn', lamp = state.scene === 'lamp';
  // sweeping light beam once the lamp burns
  if ((dawn || (lamp && state.flags.lit))) {
    const ox = lamp ? 830 : 1052, oy = lamp ? 292 : 150;
    const ang = Math.sin(t * 0.45) * 0.34 + (lamp ? 0.1 : 2.86);
    const len = 980, spread = 0.13;
    g.poly([ox, oy,
      ox + Math.cos(ang - spread) * len, oy + Math.sin(ang - spread) * len,
      ox + Math.cos(ang + spread) * len, oy + Math.sin(ang + spread) * len])
      .fill({ color: 0xffd98a, alpha: 0.13 });
    g.circle(ox, oy, 54 + Math.sin(t * 3) * 5).fill({ color: 0xffd98a, alpha: 0.20 });
  }
  // fireflies on the dock, dust motes in the lamp room, sparkles at dawn
  for (const p of view.particles) {
    if (!lamp && p.y < 290 && p.phase > 2.2) continue;
    const x = p.x + Math.sin(t * p.speed + p.phase) * 26;
    const y = p.y + Math.cos(t * p.speed * 0.8 + p.phase) * 16;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + p.phase));
    g.circle(x, y, p.r).fill({
      color: lamp ? 0xffe9b0 : dawn ? 0xfff3c0 : 0xb8f0c9, alpha: 0.5 * tw,
    });
  }
  if (!lamp) {  // water sparkle band
    for (let i = 0; i < 42; i++) {
      const x = (i * 173 + Math.sin(t * 1.3 + i) * 22 + VIEW_W) % VIEW_W;
      const y = 418 + (i * 37) % 86;
      g.moveTo(x, y).lineTo(x + 16 + (i % 5) * 7, y)
        .stroke({ width: 2, color: dawn ? 0xffe3a8 : 0xffc490, alpha: 0.30 });
    }
  }
  // bell rings + startled gulls
  const bellAge = t - (state.bellAt || -99);
  if (bellAge >= 0 && bellAge < 2.4 && !lamp) {
    for (let i = 0; i < 3; i++) {
      const r = 30 + bellAge * 90 + i * 34;
      g.circle(849, 438, r).stroke({ width: 3, color: 0xffd98a, alpha: Math.max(0, 0.5 - bellAge * 0.2 - i * 0.12) });
    }
    for (let i = 0; i < 6; i++) {
      const gx = 849 + (i - 2.5) * 46 + bellAge * (i % 2 ? 90 : -70);
      const gy = 380 - bellAge * 78 - (i % 3) * 22 + Math.sin(t * 9 + i) * 5;
      const s = 10, flap = Math.sin(t * 11 + i * 2) * 6;
      g.moveTo(gx - s, gy + flap).quadraticCurveTo(gx - s / 2, gy - 7, gx, gy)
        .quadraticCurveTo(gx + s / 2, gy - 7, gx + s, gy + flap)
        .stroke({ width: 3, color: 0xf2eee2, alpha: 0.95, cap: 'round' });
    }
  }
}

function drawHotspots(view, state, t) {
  const g = view.glowLayer; g.clear();
  view.labelLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
  for (const spot of HOTSPOTS[state.scene]) {
    const [x, y, w, h] = spot.rect;
    const hovered = state.hover === spot.id;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + x * 0.01);
    g.roundRect(x, y, w, h, 16).fill({ color: PALETTE.amber, alpha: hovered ? 0.16 : 0.045 + pulse * 0.03 });
    g.roundRect(x, y, w, h, 16)
      .stroke({ width: hovered ? 3.5 : 2, color: hovered ? 0xffd98a : PALETTE.amber, alpha: hovered ? 0.95 : 0.42 + pulse * 0.25 });
    const [lx, ly] = spot.labelAt;
    const label = text((hovered && state.selected ? `Use ${ITEMS[state.selected].short} on ` : '') + spot.label,
      hovered ? 19 : 16, hovered ? 0x1c1628 : PALETTE.cream, { bold: true });
    label.anchor.set(0.5, 0.5); label.position.set(lx, ly);
    const padX = 13, pw = label.width + padX * 2, ph = hovered ? 32 : 27;
    const bgG = new PIXI.Graphics();
    pill(bgG, lx - pw / 2, ly - ph / 2, pw, ph, hovered ? PALETTE.amber : 0x141c33, hovered ? 0.96 : 0.78,
      hovered ? 0xfff3c0 : PALETTE.brass);
    view.labelLayer.addChild(bgG, label);
    // sparkle marker so usable things read at thumbnail size
    const sx = lx + pw / 2 - 2, sy = ly - ph / 2;
    g.poly([sx, sy - 8, sx + 2.5, sy - 2.5, sx + 8, sy, sx + 2.5, sy + 2.5,
            sx, sy + 8, sx - 2.5, sy + 2.5, sx - 8, sy, sx - 2.5, sy - 2.5])
      .fill({ color: 0xffd98a, alpha: 0.65 + pulse * 0.35 });
  }
}

function buildUi(view, state) {
  const key = JSON.stringify([
    state.scene, state.inventory, state.selected, state.objective,
    state.dialogue[0] || null, state.dialogue.length, state.paused, state.won,
    state.hoverText, state.hintText,
  ]);
  if (key === view.uiKey) return;
  view.uiKey = key;
  view.ui.removeChildren().forEach((c) => c.destroy({ children: true }));
  const g = new PIXI.Graphics(); view.ui.addChild(g);
  // top banner: title + objective
  g.rect(0, 0, VIEW_W, 46).fill({ color: 0x10162c, alpha: 0.72 });
  g.rect(0, 45, VIEW_W, 2).fill({ color: PALETTE.brass, alpha: 0.85 });
  const title = text('EMBERWICK · THE LAST TIDE', 19, PALETTE.amber, { bold: true });
  title.position.set(18, 11); view.ui.addChild(title);
  const obj = text(OBJECTIVES[state.objective], 18, PALETTE.cream, { italic: true });
  obj.anchor.set(1, 0); obj.position.set(VIEW_W - 18, 12); view.ui.addChild(obj);
  // inventory strip
  g.rect(0, STRIP_Y, VIEW_W, VIEW_H - STRIP_Y).fill({ color: 0x141c33, alpha: 0.97 });
  g.rect(0, STRIP_Y, VIEW_W, 3).fill(PALETTE.brass);
  const invLabel = text('INVENTORY', 15, PALETTE.brass, { bold: true });
  invLabel.position.set(20, STRIP_Y + 10); view.ui.addChild(invLabel);
  const verb = text(state.hoverText || 'Click to walk · click a glowing place to use it',
    16, PALETTE.cream, { wrap: 330, lineHeight: 20 });
  verb.position.set(20, STRIP_Y + 32); view.ui.addChild(verb);
  for (let i = 0; i < SLOT.count; i++) {
    const x = SLOT.x + i * (SLOT.size + SLOT.gap), y = SLOT.y;
    const id = state.inventory[i];
    const selected = id && id === state.selected;
    g.roundRect(x, y, SLOT.size, SLOT.size, 10)
      .fill({ color: selected ? 0x5d451c : 0x222f52, alpha: 0.95 })
      .stroke({ width: selected ? 3.5 : 2, color: selected ? PALETTE.amber : 0x46536e });
    if (id) {
      drawItemIcon(g, id, x + SLOT.size / 2, y + 27, 0.92);
      const name = text(ITEMS[id].short, 13, selected ? 0xffd98a : PALETTE.cream, { bold: true });
      name.anchor.set(0.5, 0); name.position.set(x + SLOT.size / 2, y + 48);
      view.ui.addChild(name);
      const num = text(String(i + 1), 11, 0x9fb4d8);
      num.position.set(x + 5, y + 3); view.ui.addChild(num);
    }
  }
  for (const b of BUTTONS) {
    const [x, y, w, h] = b.rect;
    g.roundRect(x, y, w, h, 10).fill(0x222f52).stroke({ width: 2, color: PALETTE.brass });
    const t = text(b.label, 15, PALETTE.cream, { bold: true });
    t.anchor.set(0.5); t.position.set(x + w / 2, y + h / 2); view.ui.addChild(t);
  }
  // dialogue panel
  const current = state.dialogue[0];
  if (current) {
    const dx = 252, dy = 542, dw = 776, dh = 86;
    g.roundRect(dx, dy, dw, dh, 16).fill({ color: 0x10162c, alpha: 0.93 })
      .stroke({ width: 2.5, color: PALETTE.brass });
    const who = text(current.who.toUpperCase(), 16, SPEAKERS[current.who] || PALETTE.amber, { bold: true });
    who.position.set(dx + 22, dy + 12); view.ui.addChild(who);
    const body = text(current.text, 20, PALETTE.cream, { wrap: dw - 48, lineHeight: 27 });
    body.position.set(dx + 22, dy + 36); view.ui.addChild(body);
    const next = text(state.dialogue.length > 1 ? 'click / Space ▸' : 'click / Space ✕', 13, 0x9fb4d8);
    next.anchor.set(1, 1); next.position.set(dx + dw - 16, dy + dh - 8); view.ui.addChild(next);
  } else if (state.hintText) {
    const hint = text(state.hintText, 18, 0x1c1628, { bold: true, wrap: 900, align: 'center' });
    const w = Math.min(980, hint.width + 44);
    pill(g, (VIEW_W - w) / 2, 566, w, 52, 0xffd98a, 0.96, PALETTE.brass);
    hint.anchor.set(0.5); hint.position.set(VIEW_W / 2, 592); view.ui.addChild(hint);
  }
  // ending banner
  if (state.won && state.scene === 'dawn' && !current) {
    g.roundRect(340, 120, 600, 150, 20).fill({ color: 0x10162c, alpha: 0.88 })
      .stroke({ width: 3, color: PALETTE.amber });
    const head = text('★  THE LIGHT IS LIT  ★', 38, PALETTE.amber, { bold: true });
    head.anchor.set(0.5); head.position.set(640, 168); view.ui.addChild(head);
    const sub = text('The ferry is home. Dawn, named Homecoming.\nPress R to play the evening again.', 19,
      PALETTE.cream, { align: 'center', lineHeight: 26 });
    sub.anchor.set(0.5); sub.position.set(640, 224); view.ui.addChild(sub);
  }
  // pause / help overlay
  if (state.paused) {
    g.rect(0, 0, VIEW_W, VIEW_H).fill({ color: 0x0a0e20, alpha: 0.72 });
    g.roundRect(390, 150, 500, 380, 20).fill({ color: 0x141c33, alpha: 0.97 })
      .stroke({ width: 3, color: PALETTE.brass });
    const head = text('Paused — Emberwick', 32, PALETTE.amber, { bold: true });
    head.anchor.set(0.5); head.position.set(640, 196); view.ui.addChild(head);
    const help = text([
      'Click — walk there / use a glowing hotspot',
      'Click an item, then a hotspot — use the item',
      'Right-click or Shift+click — examine',
      '1–7 — select inventory item',
      'Space — next line of dialogue',
      'H — hint      Esc — pause      R — restart',
      '',
      'Light the lamp before the last tide:',
      'oil, a trimmed wick, a clear lens, one match.',
    ].join('\n'), 20, PALETTE.cream, { lineHeight: 30, align: 'center' });
    help.anchor.set(0.5, 0); help.position.set(640, 232); view.ui.addChild(help);
  }
}

export function renderFrame(view, state, t) {
  refreshBackdrop(view, state);
  drawEffects(view, state, t);
  const inDock = state.scene !== 'lamp';
  view.bramG.visible = inDock;
  if (inDock) drawBram(view.bramG, 414, 582, 1.20, state.frozen ? 2.2 : t);
  const p = state.player;
  const depthScale = 0.98 + (p.y - 470) / 150 * 0.32;
  drawWren(view.wrenG, p.x, p.y, depthScale, p.facing, p.phase, p.walking, state.frozen ? 1.4 : t);
  drawHotspots(view, state, state.frozen ? 1.4 : t);
  buildUi(view, state);
}
