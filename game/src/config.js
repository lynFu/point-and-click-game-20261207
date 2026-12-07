// Emberwick: The Last Tide — shared constants, palette and item catalogue.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 632;          // painted scene above the inventory strip
export const STRIP_Y = 632;
export const TITLE = 'Emberwick: The Last Tide';

export const PALETTE = {
  ink: 0x141c33, paper: 0xf6ead2, amber: 0xffb84d, ember: 0xff8a3d,
  teal: 0x2e8f86, sea: 0x1d4e63, brass: 0xc9973f, coat: 0xf2b134,
  scarf: 0x1f7a72, navy: 0x27355c, cream: 0xfff3d6, rose: 0xe2705a,
};

export const ITEMS = {
  flask:  { name: 'Empty oil flask', short: 'Flask',   examine: 'A dented brass flask. It smells faintly of storm-oil and pepper.' },
  oil:    { name: 'Flask of storm-oil', short: 'Oil',  examine: 'Full to the brim. Storm-oil burns steady even when the wind argues.' },
  key:    { name: 'Brass lamp-room key', short: 'Key', examine: 'Heavy, warm from Bram\u2019s pocket, and stamped with a tiny wave.' },
  crank:  { name: 'Pump crank', short: 'Crank',        examine: 'A square-socket crank. Something round here is missing exactly this.' },
  shears: { name: 'Wick shears', short: 'Shears',      examine: 'Short, sharp shears for trimming a lamp wick to a clean edge.' },
  cloth:  { name: 'Soft sailcloth', short: 'Cloth',    examine: 'Sun-bleached sailcloth, soft as an old shirt. Kind to glass.' },
  matches:{ name: 'Storm matches', short: 'Matches',   examine: 'Fat-headed matches that light in a gale and sulk in a drizzle.' },
};

export const OBJECTIVES = {
  start: 'Objective: ask Bram why the Emberwick light is dark',
  tasks: 'Objective: fetch storm-oil, trim the wick, clean the lens',
  lamp:  'Objective: ready the lamp, then light it for the ferry',
  done:  'The light is lit — the ferry can find its way home',
};

// Deterministic seeded random so painted scenes and screenshots never jitter.
export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
