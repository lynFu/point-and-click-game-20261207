// Emberwick: The Last Tide — game state, walking, dialogue flow and wiring.
// A point-and-click evening: help Bram relight the storm lantern so the
// ferry can find Emberwick harbour before the last tide.
import { VIEW_W, VIEW_H, STRIP_Y, ITEMS, clamp } from './config.js';
import { HOTSPOTS, INTRO, line } from './story.js';
import { interact, examine, hintFor } from './puzzles.js';
import { createView, renderFrame, SLOT, BUTTONS } from './render.js';
import { attachInput } from './input.js';
import { ensureAudio, sfx } from './audio.js';
import { applyShot } from './shots.js';

function freshState() {
  return {
    scene: 'dock', objective: 'start', won: false, paused: false, frozen: false,
    flags: {}, inventory: ['flask'], selected: null, hover: null, hoverText: '',
    hintText: '', dialogue: [], dialogueDone: null, bellAt: -99, time: 0,
    player: { x: 560, y: 590, facing: -1, phase: 0, walking: false, tx: 560, ty: 590 },
    pending: null, stepAt: 0,
  };
}
let state = freshState();
const shot = new URLSearchParams(location.search).get('shot');
const isShot = applyShot(state, shot);
if (!isShot) state.dialogue = [...INTRO];

const app = new PIXI.Application();
await app.init({
  width: VIEW_W, height: VIEW_H, background: 0x10162c,
  antialias: true, resolution: 1, autoDensity: false,
});
document.getElementById('stage').appendChild(app.canvas);
app.canvas.setAttribute('aria-label',
  'Emberwick: The Last Tide. Click to walk, click glowing hotspots to use them, H for a hint.');
const view = createView(app);

const api = {
  say(lines, onDone) {
    state.dialogue.push(...lines);
    if (onDone) state.dialogueDone = onDone;
  },
  give(id) { if (!state.inventory.includes(id)) state.inventory.push(id); },
  remove(id) {
    state.inventory = state.inventory.filter((i) => i !== id);
    if (state.selected === id) state.selected = null;
  },
  replace(from, to) {
    const i = state.inventory.indexOf(from);
    if (i >= 0) state.inventory[i] = to; else api.give(to);
    if (state.selected === from) state.selected = null;
  },
  setObjective(id) { state.objective = id; },
  repaint() { view.bgKey = ''; },
  ringBell() { state.bellAt = state.time; },
  goScene(scene) {
    state.scene = scene; state.hover = null; state.hintText = ''; state.pending = null;
    if (scene === 'lamp') {
      state.objective = 'lamp';
      Object.assign(state.player, { x: 1130, y: 596, tx: 1130, ty: 596, facing: -1 });
    } else if (scene === 'dawn') {
      Object.assign(state.player, { x: 528, y: 590, tx: 528, ty: 590, facing: -1 });
    } else {
      Object.assign(state.player, { x: 1052, y: 592, tx: 1052, ty: 592, facing: -1 });
    }
    view.bgKey = '';
  },
};

function advanceDialogue() {
  state.dialogue.shift();
  sfx.click();
  if (!state.dialogue.length && state.dialogueDone) {
    const done = state.dialogueDone; state.dialogueDone = null; done();
  }
}
function walkTo(x, y, then) {
  state.player.tx = clamp(x, 46, VIEW_W - 46);
  state.player.ty = clamp(y, 496, 614);
  state.pending = then || null;
  if (Math.abs(state.player.tx - state.player.x) > 4)
    state.player.facing = state.player.tx > state.player.x ? 1 : -1;
}
function hotspotAt(x, y) {
  const spots = HOTSPOTS[state.scene];
  for (let i = spots.length - 1; i >= 0; i--) {
    const [rx, ry, w, h] = spots[i].rect;
    if (x >= rx && x <= rx + w && y >= ry && y <= ry + h) return spots[i];
  }
  return null;
}
function showHint() {
  state.hintText = hintFor(state);
  sfx.click();
}
function restart() {
  const keepShot = state.frozen;
  state = freshState();
  state.dialogue = [...INTRO];
  state.frozen = keepShot;
  view.bgKey = ''; view.uiKey = '';
}

function onClick(x, y, opts) {
  ensureAudio();
  if (state.frozen) return;
  if (state.paused) { state.paused = false; return; }
  state.hintText = '';
  if (state.dialogue.length) { advanceDialogue(); return; }
  if (y >= STRIP_Y) {
    for (const b of BUTTONS) {
      const [bx, by, bw, bh] = b.rect;
      if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) {
        if (b.id === 'hint') showHint(); else state.paused = true;
        return;
      }
    }
    for (let i = 0; i < SLOT.count; i++) {
      const sx = SLOT.x + i * (SLOT.size + SLOT.gap);
      if (x >= sx && x <= sx + SLOT.size && y >= SLOT.y && y <= SLOT.y + SLOT.size) {
        const id = state.inventory[i];
        if (!id) return;
        if (state.selected === id) {           // second click examines the item
          state.selected = null;
          api.say([line('Wren', ITEMS[id].examine)]);
        } else {
          state.selected = id; sfx.click();
          state.hoverText = `Use ${ITEMS[id].name} on… (click a glowing place)`;
        }
        return;
      }
    }
    return;
  }
  const spot = hotspotAt(x, y);
  if (!spot) { walkTo(x, Math.max(y, 500)); return; }
  const item = state.selected;
  const examineIt = opts.button === 2 || opts.shift;
  walkTo(spot.stand[0], spot.stand[1], () => {
    if (examineIt) examine(state, spot.id, api);
    else interact(state, spot.id, item, api);
    if (!examineIt) state.selected = null;
  });
}
function onMove(x, y) {
  if (state.frozen) return;
  const spot = y < STRIP_Y ? hotspotAt(x, y) : null;
  state.hover = spot ? spot.id : null;
  app.canvas.style.cursor = spot || y >= STRIP_Y ? 'pointer' : 'crosshair';
  if (spot) {
    state.hoverText = state.selected
      ? `Use ${ITEMS[state.selected].name} on the ${spot.label}`
      : `${spot.verb} the ${spot.label}`;
  } else if (!state.selected) state.hoverText = '';
}
function onKey(code, key) {
  ensureAudio();
  if (code === 'Escape') { state.paused = !state.paused; return; }
  if (state.paused) { if (code === 'KeyR') restart(); return; }
  if (code === 'Space' || code === 'Enter') {
    if (state.dialogue.length) advanceDialogue();
    return;
  }
  if (code === 'KeyH') { showHint(); return; }
  if (code === 'KeyR') { restart(); return; }
  if (/^Digit[1-7]$/.test(code)) {
    const id = state.inventory[Number(code.slice(5)) - 1];
    if (id) { state.selected = state.selected === id ? null : id; sfx.click(); }
    return;
  }
  const step = 110, p = state.player;
  if (code === 'ArrowLeft' || code === 'KeyA') walkTo(p.x - step, p.y);
  if (code === 'ArrowRight' || code === 'KeyD') walkTo(p.x + step, p.y);
  if (code === 'ArrowUp' || code === 'KeyW') walkTo(p.x, p.y - 42);
  if (code === 'ArrowDown' || code === 'KeyS') walkTo(p.x, p.y + 42);
}
attachInput(app.canvas, { onClick, onMove, onKey });

app.ticker.add((ticker) => {
  const dt = Math.min(ticker.deltaMS / 1000, 0.05);
  if (!state.frozen && !state.paused) {
    state.time += dt;
    const p = state.player;
    const dx = p.tx - p.x, dy = p.ty - p.y;
    const dist = Math.hypot(dx, dy);
    p.walking = dist > 3 && !state.dialogue.length;
    if (p.walking) {
      const speed = 360 * dt;
      p.x += dx / dist * Math.min(speed, dist);
      p.y += dy / dist * Math.min(speed, dist);
      p.phase += dt * 11;
      if (state.time - state.stepAt > 0.34) { state.stepAt = state.time; sfx.step(); }
    } else if (dist <= 3 && state.pending && !state.dialogue.length) {
      const run = state.pending; state.pending = null; run();
    }
  }
  renderFrame(view, state, state.frozen ? 3.0 : state.time);
});
renderFrame(view, state, state.frozen ? 3.0 : 0);
document.getElementById('status').textContent =
  'Emberwick: The Last Tide loaded. Talk to Bram to begin.';
