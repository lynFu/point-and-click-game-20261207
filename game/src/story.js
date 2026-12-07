// Story data: hotspot geometry for each scene and the spoken lines.
// The puzzle chain is taught by Bram and the tide chart, never by guessing.
export const SPEAKERS = {
  Wren: 0xffd98a, Bram: 0x9fd8c9, Narrator: 0xcdbb96, Ferry: 0xb8c8f0,
};
export const line = (who, text) => ({ who, text });

// rect = clickable area, stand = where Wren walks to, labelAt = name pill anchor.
export const HOTSPOTS = {
  dock: [
    { id: 'boat', label: 'Rowboat', verb: 'Search', rect: [52, 452, 300, 140], stand: [238, 590], labelAt: [168, 496] },
    { id: 'crate', label: 'Crate & shears', verb: 'Open', rect: [500, 440, 180, 132], stand: [590, 592], labelAt: [616, 424] },
    { id: 'bram', label: 'Bram, the keeper', verb: 'Talk to', rect: [372, 398, 110, 176], stand: [500, 588], labelAt: [427, 366] },
    { id: 'drum', label: 'Storm-oil drum', verb: 'Use', rect: [672, 398, 118, 172], stand: [724, 594], labelAt: [724, 386] },
    { id: 'bell', label: 'Tide bell', verb: 'Ring', rect: [788, 330, 124, 196], stand: [849, 592], labelAt: [849, 318] },
    { id: 'door', label: 'Lamp-room door', verb: 'Open', rect: [1004, 440, 104, 132], stand: [1052, 592], labelAt: [1052, 428] },
  ],
  lamp: [
    { id: 'window', label: 'Storm window', verb: 'Look through', rect: [88, 110, 216, 348], stand: [250, 584], labelAt: [196, 98] },
    { id: 'chart', label: 'Tide chart', verb: 'Read', rect: [348, 142, 166, 212], stand: [431, 584], labelAt: [431, 130] },
    { id: 'shelf', label: 'Shelf & matches', verb: 'Search', rect: [348, 348, 208, 76], stand: [460, 590], labelAt: [452, 336] },
    { id: 'tank', label: 'Oil reservoir', verb: 'Use', rect: [556, 414, 112, 130], stand: [611, 592], labelAt: [611, 402] },
    { id: 'lens', label: 'Great lens', verb: 'Use', rect: [706, 164, 250, 262], stand: [830, 594], labelAt: [830, 150] },
    { id: 'wick', label: 'Lamp wick', verb: 'Use', rect: [772, 380, 120, 58], stand: [830, 594], labelAt: [950, 402] },
    { id: 'stairs', label: 'Stairs down', verb: 'Take', rect: [1120, 500, 150, 132], stand: [1196, 598], labelAt: [1196, 488] },
  ],
  dawn: [
    { id: 'bram', label: 'Bram, the keeper', verb: 'Talk to', rect: [372, 398, 110, 176], stand: [500, 588], labelAt: [427, 386] },
    { id: 'ferry', label: 'The ferry', verb: 'Wave at', rect: [396, 372, 330, 126], stand: [560, 592], labelAt: [560, 360] },
    { id: 'bell', label: 'Tide bell', verb: 'Ring', rect: [788, 330, 124, 196], stand: [849, 592], labelAt: [849, 318] },
    { id: 'door', label: 'Lamp-room door', verb: 'Open', rect: [1004, 440, 104, 132], stand: [1052, 592], labelAt: [1052, 428] },
  ],
};

export const INTRO = [
  line('Narrator', 'Emberwick harbour, last light. The storm lantern is dark, and the ferry is feeling for the shore.'),
  line('Wren', 'Bram? The light\u2019s out. Tell me it\u2019s only sleeping.'),
  line('Bram', 'Wren. Good — my knees have filed a complaint. Click me and I\u2019ll tell you the whole sorry list.'),
];

export function bramFirstTalk(flags) {
  const lines = [
    line('Bram', 'Three things, in any order you like. One: the reservoir is dry — fill your flask at the storm-oil drum.'),
    line('Bram', 'Two: the wick is a ragged mop. Trim it with the shears on that crate. Three: salt has fogged the lens — polish it with soft sailcloth from the rowboat.'),
    line('Bram', 'Then a storm match, and Emberwick shines again. Here — the lamp-room key. Mind the stairs; they gossip.'),
  ];
  if (flags.triedDoor) lines.unshift(line('Bram', 'Tried the lamp-room door already, did you? Locked doors are my one reliable employee.'));
  if (flags.rangBell) lines.unshift(line('Bram', 'And yes, I heard the tide bell. The gulls are still writing their review.'));
  return lines;
}

export function bramProgressTalk(flags, doneCount) {
  if (doneCount >= 3) return [
    line('Bram', 'Oil, wick and lens all ready? Then strike the match, keeper. The ferry is listening for light.'),
  ];
  const missing = [];
  if (!flags.oiled) missing.push('oil in the reservoir');
  if (!flags.trimmed) missing.push('a trimmed wick');
  if (!flags.cleaned) missing.push('a clear lens');
  const lines = [line('Bram', `Still wanting: ${missing.join(', ')}. ${doneCount ? 'You\u2019re getting there.' : 'Start anywhere — the drum, the crate, the rowboat.'}`)];
  if (flags.rangBell && !flags.bellTeased) {
    flags.bellTeased = true;
    lines.push(line('Bram', 'Ring that bell again and I\u2019ll charge you a gull. One is tradition. Two is a concert.'));
  }
  return lines;
}

export const ENDING = [
  line('Narrator', 'The lens catches. A blade of light sweeps the water — and far out, the ferry answers with its horn.'),
  line('Bram', 'There she is. You did that, Wren. Oil, wick, lens and nerve.'),
  line('Wren', 'We did it. You kept the list; I just ran the stairs.'),
  line('Bram', 'Keeper\u2019s rule: whoever lights the lamp names the dawn. Well?'),
  line('Wren', 'Then this one is called Homecoming.'),
];
