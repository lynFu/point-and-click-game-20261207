// Deterministic screenshot scenes (?shot=1..4): real game states, frozen
// at a fixed time so the four cover images render identically every run.
import { line } from './story.js';

export function applyShot(state, shot) {
  if (!shot) return false;
  state.frozen = true;
  state.dialogue = [];
  const f = state.flags;
  if (shot === '1') {                       // cover: dock, Bram, hotspots, items
    state.scene = 'dock'; state.objective = 'tasks';
    Object.assign(f, { talked: true, crankTaken: true });
    state.inventory = ['key', 'flask', 'crank'];
    state.selected = 'crank'; state.hover = 'drum';
    state.hoverText = 'Use Pump crank on the Storm-oil drum';
    state.player = { x: 505, y: 592, facing: -1, phase: 0.6, walking: false, tx: 505, ty: 592 };
    state.dialogue = [line('Bram', 'Oil for the reservoir, shears for the wick, sailcloth for the lens — then one match.')];
  } else if (shot === '2') {                // lamp room, ready to polish
    state.scene = 'lamp'; state.objective = 'lamp';
    Object.assign(f, { talked: true, crankTaken: true, crankOn: true, shearsTaken: true,
                       clothTaken: true, matchesTaken: true });
    state.inventory = ['oil', 'shears', 'cloth', 'matches'];
    state.selected = 'cloth'; state.hover = 'lens';
    state.hoverText = 'Use Soft sailcloth on the Great lens';
    state.player = { x: 702, y: 596, facing: 1, phase: 0.6, walking: false, tx: 702, ty: 596 };
    state.dialogue = [line('Wren', 'Salt-fogged and dull. Round and round with the sailcloth, Bram said…')];
  } else if (shot === '3') {                // tide bell, Bram remembers
    state.scene = 'dock'; state.objective = 'tasks';
    Object.assign(f, { talked: true, crankTaken: true, crankOn: true, shearsTaken: true,
                       clothTaken: true, rangBell: true });
    state.inventory = ['key', 'oil', 'shears', 'cloth'];
    state.hover = 'bell'; state.bellAt = 2.15;
    state.hoverText = 'Ring the Tide bell';
    state.player = { x: 768, y: 592, facing: 1, phase: 1.2, walking: false, tx: 768, ty: 592 };
    state.dialogue = [line('Bram', 'Yes, I heard the tide bell. The gulls are still writing their review.')];
  } else if (shot === '4') {                // dawn ending, ferry home
    state.scene = 'dawn'; state.objective = 'done'; state.won = true;
    Object.assign(f, { talked: true, crankOn: true, shearsTaken: true, clothTaken: true,
                       matchesTaken: true, oiled: true, trimmed: true, cleaned: true, lit: true });
    state.inventory = ['key', 'flask'];
    state.hover = 'ferry'; state.hoverText = 'Wave at the ferry';
    state.player = { x: 528, y: 590, facing: -1, phase: 0.6, walking: false, tx: 528, ty: 590 };
  } else return false;
  return true;
}
