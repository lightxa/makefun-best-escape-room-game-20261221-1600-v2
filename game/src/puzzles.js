// puzzles: the room's chain of locks, items, clues and tiered hints.
// Chain: hairpin → drawer (scissors) · poster masks → trunk dials (crank + oil)
// oil → pulley → curtain up (brass key + painted tune) · crank → gramophone
// tune → piano compartment (fuse + ticket) · fuse → mirror writing (BOX 7)
// ticket row/seat + box → keypad 749 · key → padlock · scissors → rope bar.

export const ITEMS = {
  hairpin: { icon: '🪡', name: 'Silver hairpin', blurb: 'Long, springy, and exactly lock-shaped.' },
  scissors: { icon: '✂️', name: "Tailor's scissors", blurb: 'Heavy dressmaking shears. They cut more than silk.' },
  crank: { icon: '🗝️', name: 'Gramophone crank', blurb: 'A winding handle with a square socket.' },
  oil: { icon: '🫗', name: 'Oil can', blurb: 'Machine oil, for things that have forgotten how to move.' },
  brassKey: { icon: '🔑', name: 'Brass stage key', blurb: 'Stamped STAGE DOOR. For the chain padlock, surely.' },
  fuse: { icon: '🔌', name: 'Ceramic fuse', blurb: 'A fat old fuse, still good.' },
  ticket: { icon: '🎟️', name: 'Torn ticket stub', blurb: 'ROW 4 · SEAT 9 · BOX — the box number is torn away.' },
};

export const TRUNK_SYMBOLS = ['☀', '☾', '★', '◆', '⚿'];
export const TRUNK_SOLUTION = ['☾', '★', '◆']; // moon, star, diamond — under the poster's masks
export const TUNE = ['E', 'G', 'A', 'G', 'E'];
export const KEYPAD_CODE = '749'; // BOX 7 (mirror) · ROW 4 · SEAT 9 (ticket)

export const PIANO_KEYS = [
  { note: 'C', color: '#e74c3c' }, { note: 'D', color: '#e67e22' },
  { note: 'E', color: '#f1c40f' }, { note: 'F', color: '#2ecc71' },
  { note: 'G', color: '#1abc9c' }, { note: 'A', color: '#9b59b6' },
  { note: 'B', color: '#e91e63' },
];

// Ordered objectives; the first unfinished one owns the hint button.
// Each has three tiers: a nudge, a direction, the answer.
export const OBJECTIVES = [
  {
    id: 'hairpin', done: (s) => s.hairpin,
    hints: [
      'Something on the vanity table is catching the light.',
      'Look at the wig. The leading lady left more than hair behind.',
      'Click the wig on the vanity to take the silver hairpin.',
    ],
  },
  {
    id: 'drawer', done: (s) => s.scissors,
    hints: [
      'A locked drawer and a long thin piece of metal. The theatre teaches improvisation.',
      'Select the hairpin, then try the vanity drawer.',
      'Use the silver hairpin on the vanity drawer to pick it and take the tailor’s scissors.',
    ],
  },
  {
    id: 'trunk', done: (s) => s.trunkOpen,
    hints: [
      'The trunk wants three symbols. The room is already showing them to you, in plain sight.',
      'Study the poster. Each mask has a symbol printed beneath it.',
      'Set the trunk dials to moon, star, diamond — the order under the comedy mask, the tragedy mask and the fox.',
    ],
  },
  {
    id: 'curtain', done: (s) => s.curtainUp,
    hints: [
      'The curtain rope will not move while its pulley is rusted solid.',
      'The trunk held an oil can. Oil first, then pull.',
      'Use the oil can on the curtain pulley, then click the rope to raise the curtain.',
    ],
  },
  {
    id: 'gramophone', done: (s) => s.gramPlayed,
    hints: [
      'The gramophone is silent for want of one small part.',
      'The crank from the trunk fits the gramophone’s side.',
      'Use the crank on the gramophone and listen to the tune it plays.',
    ],
  },
  {
    id: 'piano', done: (s) => s.pianoOpen,
    hints: [
      'The piano lid has a compartment, and compartments in theatres open to music.',
      'Play the gramophone’s tune on the piano. The painted backdrop shows the same notes in colour.',
      'Play E, G, A, G, E — yellow, teal, purple, teal, yellow — on the piano keys.',
    ],
  },
  {
    id: 'fuse', done: (s) => s.bulbsLit,
    hints: [
      'Half the room’s secrets are written where only bright light shows them.',
      'The piano compartment held a fuse. The fuse box by the door is missing one.',
      'Put the ceramic fuse in the fuse box; the vanity bulbs will light the mirror writing.',
    ],
  },
  {
    id: 'locks', done: (s) => s.padlockOpen && s.keypadOpen && s.ropeCut,
    hints: [
      'Three locks, and by now you hold the answer to each: a key, a number, an edge.',
      'Brass key for the padlock, scissors for the rope. The keypad wants box, row and seat — mirror and ticket together.',
      'Padlock: brass key. Rope bar: scissors. Keypad: 7 (box, from the mirror), 4 (row) and 9 (seat) from the ticket stub.',
    ],
  },
  {
    id: 'door', done: (s) => s.won,
    hints: [
      'All three locks are open. The door itself is the only thing left.',
      'Click the stage door.',
      'Click the stage door and walk out into the night.',
    ],
  },
];

export function currentObjective(state) {
  return OBJECTIVES.find((o) => !o.done(state)) || null;
}
