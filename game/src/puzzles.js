// Puzzle logic: every solution is taught by Bram, the chart or the object
// itself. Wrong item uses get a specific, in-character refusal.
import { line, bramFirstTalk, bramProgressTalk, ENDING } from './story.js';
import { sfx } from './audio.js';

const has = (s, id) => s.inventory.includes(id);
export const readyCount = (f) => (f.oiled ? 1 : 0) + (f.trimmed ? 1 : 0) + (f.cleaned ? 1 : 0);

export function hintFor(s) {
  const f = s.flags;
  if (s.won) return 'The ferry is home. Press R to play the evening again.';
  if (!f.talked) return 'Hint: talk to Bram — he keeps the list of what the lamp needs.';
  if (!has(s, 'crank') && !f.crankOn && !has(s, 'oil') && !f.oiled)
    return 'Hint: the drum pump has an empty square socket. Bram left its crank in the rowboat.';
  if (!has(s, 'oil') && !f.oiled) return 'Hint: select the flask, then use it on the storm-oil drum.';
  if (!has(s, 'shears') && !f.trimmed) return 'Hint: the wick shears glint on the crate lid, mid-dock.';
  if (!has(s, 'cloth') && !f.cleaned) return 'Hint: soft sailcloth hangs from the rowboat mast.';
  if (s.scene === 'dock') return 'Hint: unlock the lamp-room door with Bram\u2019s brass key.';
  if (!f.oiled) return 'Hint: pour the flask of storm-oil into the brass reservoir.';
  if (!f.trimmed) return 'Hint: select the shears, then use them on the lamp wick.';
  if (!f.cleaned) return 'Hint: select the sailcloth, then use it on the great lens.';
  if (!has(s, 'matches')) return 'Hint: storm matches sit on the shelf, beside the tide chart.';
  return 'Hint: select the storm matches and light the wick.';
}

function wrongItem(s, api, item, targetLabel) {
  sfx.deny();
  api.say([line('Wren', `The ${item} and the ${targetLabel} regard each other politely. Nothing happens.`)]);
}

export function interact(s, id, item, api) {
  const f = s.flags;
  const say = api.say;
  if (s.scene === 'dock' || s.scene === 'dawn') {
    if (id === 'bram') {
      if (s.won) return say([line('Bram', f.rangBell
        ? 'Homecoming, and a bell concert. Best evening Emberwick has had in years.'
        : 'Homecoming. A good name. I shall carve it on the boathouse door.')]);
      if (!f.talked) {
        f.talked = true; api.setObjective('tasks');
        if (!has(s, 'key')) api.give('key');
        sfx.pickup();
        return say(bramFirstTalk(f));
      }
      return say(bramProgressTalk(f, readyCount(f)));
    }
    if (id === 'boat') {
      if (!f.crankTaken) {
        f.crankTaken = true; api.give('crank'); sfx.pickup();
        return say([line('Wren', 'Under the bench — the pump crank, exactly where Bram said safekeeping was.'),
                    line('Bram', 'Safekeeping! I knew I\u2019d put it somewhere sensible.')]);
      }
      if (!f.clothTaken) {
        f.clothTaken = true; api.give('cloth'); sfx.pickup(); api.repaint();
        return say([line('Wren', 'And the sailcloth off the mast. Soft enough to polish a lens — or a reputation.')]);
      }
      return say([line('Wren', 'Just rope, a bucket, and one very judgemental crab.')]);
    }
    if (id === 'crate') {
      if (!f.shearsTaken) {
        f.shearsTaken = true; api.give('shears'); sfx.pickup(); api.repaint();
        return say([line('Wren', 'Wick shears, oiled and sharp. Bram keeps his tools better than his knees.')]);
      }
      return say([line('Wren', 'Lamp wicks, twine, and a tin labelled \u201Cdo not shake\u201D. I shall not.')]);
    }
    if (id === 'drum') {
      if (item === 'crank' && !f.crankOn) {
        f.crankOn = true; api.remove('crank'); sfx.unlock(); api.repaint();
        return say([line('Wren', 'Square peg, square socket. The pump remembers its manners.'),
                    line('Bram', 'Now the flask under the spout, and mind your boots.')]);
      }
      if ((item === 'flask' || (!item && has(s, 'flask'))) && f.crankOn && !f.oiled) {
        api.replace('flask', 'oil'); sfx.pour();
        return say([line('Wren', 'Glug, glug… full. Storm-oil, and not a drop on the boots.')]);
      }
      if (item && item !== 'flask' && item !== 'oil') return wrongItem(s, api, item, 'oil drum');
      if (!f.crankOn) { sfx.deny(); return say([line('Wren', 'The pump handle is missing — just an empty square socket. Bram mentioned the rowboat…')]); }
      if (has(s, 'oil')) return say([line('Wren', 'Flask\u2019s already full. Any more and I\u2019d be carrying the harbour.')]);
      return say([line('Wren', 'Crank fitted, spout ready. Now the flask.')]);
    }
    if (id === 'bell') {
      const again = f.rangBell;
      f.rangBell = true; sfx.bell(); api.ringBell();
      return say([line('Narrator', again ? 'The tide bell tolls again. Somewhere, a gull files a formal complaint.'
                                         : 'The tide bell tolls across the water. Every gull in Emberwick objects at once.')]);
    }
    if (id === 'door') {
      if (s.won) return say([line('Wren', 'The lamp can mind itself a while. Dawn is doing the work now.')]);
      if (!has(s, 'key')) {
        f.triedDoor = true; sfx.deny();
        return say([line('Wren', 'Locked. Of course. Bram and his one reliable employee.')]);
      }
      sfx.unlock(); api.goScene('lamp');
      return say([line('Narrator', 'The key turns like it has been waiting all evening. Up the gossiping stairs…')]);
    }
    if (id === 'ferry') {
      sfx.bell();
      return say([line('Ferry', 'Two short blasts: thank you, keeper. Coming home.'),
                  line('Wren', 'Any time. Well — preferably before the storm, next time.')]);
    }
  }
  if (s.scene === 'lamp') {
    if (id === 'stairs') { api.goScene('dock'); return say([line('Wren', 'Down we go. Mind the third step; it has opinions.')]); }
    if (id === 'window') return say([line('Wren', 'Rain, dark water, and one ferry light feeling its way in. No pressure, then.')]);
    if (id === 'chart') return say([
      line('Wren', '\u201CLast tide: ferry due at dusk. Lamp lit, or she waits out the storm beyond the point.\u201D'),
      line('Wren', 'Oil, trimmed wick, clear lens, then the match. Bram\u2019s list, in ink.')]);
    if (id === 'shelf') {
      if (!f.matchesTaken) {
        f.matchesTaken = true; api.give('matches'); sfx.pickup(); api.repaint();
        return say([line('Wren', 'Storm matches, between \u201CWeather Signs\u201D and a book of sea shanties.')]);
      }
      return say([line('Wren', '\u201CWeather Signs\u201D, chapter one: if the lamp is out, light it. Helpful.')]);
    }
    if (id === 'tank') {
      if (f.oiled) return say([line('Wren', 'Reservoir full and gleaming. The lamp drinks first tonight.')]);
      if (item === 'oil' || (!item && has(s, 'oil'))) {
        f.oiled = true; api.replace('oil', 'flask'); sfx.pour(); api.repaint();
        return say([line('Wren', 'In it goes — every drop. One of Bram\u2019s three, done.')]);
      }
      if (item) return wrongItem(s, api, item, 'reservoir');
      sfx.deny();
      return say([line('Wren', 'Dry as a sermon. I need the flask filled at the drum downstairs.')]);
    }
    if (id === 'wick') {
      if (f.trimmed && item !== 'matches') return say([line('Wren', 'Trimmed to a clean edge. Ready for fire, whenever the rest is.')]);
      if (item === 'shears' || (!item && has(s, 'shears'))) {
        f.trimmed = true; sfx.snip(); api.repaint();
        return say([line('Wren', 'Snip, snip. From ragged mop to respectable wick.')]);
      }
      if (item === 'matches') return lightLamp(s, api);
      if (item) return wrongItem(s, api, item, 'wick');
      return say([line('Wren', 'A ragged, sooty mop of a wick. The shears from the crate would sort it.')]);
    }
    if (id === 'lens') {
      if (item === 'matches') return lightLamp(s, api);
      if (f.cleaned) return say([line('Wren', 'Clear as spring water. Every ring of glass ready to throw the light.')]);
      if (item === 'cloth' || (!item && has(s, 'cloth'))) {
        f.cleaned = true; sfx.polish(); api.repaint();
        return say([line('Wren', 'Round and round… the salt fog lifts. There you are, beautiful.')]);
      }
      if (item) return wrongItem(s, api, item, 'lens');
      return say([line('Wren', 'Salt-fogged and dull. Soft sailcloth from the rowboat, Bram said.')]);
    }
  }
}

function lightLamp(s, api) {
  const f = s.flags, missing = [];
  if (!f.oiled) missing.push('oil in the reservoir');
  if (!f.trimmed) missing.push('a trimmed wick');
  if (!f.cleaned) missing.push('a clear lens');
  if (missing.length) {
    sfx.deny();
    return api.say([line('Wren', `Not yet — still wanting ${missing.join(', ')}. A match now would only waste the drama.`)]);
  }
  f.lit = true; s.won = true;
  sfx.match(); setTimeout(() => sfx.success(), 350);
  api.setObjective('done');
  api.goScene('dawn'); api.repaint();
  api.say(ENDING);
}

const EXAMINE = {
  boat: 'The rowboat \u201CPatience\u201D. Bram stores everything in her except patience.',
  crate: 'A supply crate. Something sharp glints on the lid.',
  bram: 'Bram, keeper of Emberwick light for forty years. His knees have retired; he has not.',
  drum: 'A storm-oil drum with a hand pump. The socket on top is square and empty.',
  bell: 'The tide bell. One ring is tradition; two is a concert, apparently.',
  door: 'The lamp-room door, iron-bound, with a wave stamped over the keyhole.',
  ferry: 'The evening ferry, lanterns lit, sliding home through the dawn.',
  window: 'Storm glass. Rain writes, then thinks better of it.',
  chart: 'The tide table, annotated in Bram\u2019s square hand.',
  shelf: 'Books, shanties, and a red box of storm matches.',
  tank: 'The brass oil reservoir, piped to the burner.',
  lens: 'The great Fresnel lens — rings of glass that gather one flame into a road of light.',
  wick: 'The lamp wick, ragged and soot-black at the edges.',
  stairs: 'Stairs down to the dock. The third step gossips.',
};
export function examine(s, id, api) {
  api.say([line('Wren', EXAMINE[id] || 'Worth a look, certainly.')]);
}
