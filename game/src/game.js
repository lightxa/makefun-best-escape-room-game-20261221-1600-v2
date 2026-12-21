// game: state, inventory, hotspot actions, modals, hints, timer and the win.
// The room art and puzzle data live in art.js and puzzles.js; sound in audio.js.

import { roomSVG } from './art.js';
import { ITEMS, TRUNK_SYMBOLS, TRUNK_SOLUTION, TUNE, KEYPAD_CODE, PIANO_KEYS, currentObjective } from './puzzles.js';
import { sfx, pianoNote, gramophoneTune, setSound, soundOn } from './audio.js';

const $ = (id) => document.getElementById(id);

function freshState() {
  return {
    hairpin: false, drawerOpen: false, scissors: false,
    trunkDials: ['☀', '☀', '☀'], trunkOpen: false, crank: false, oil: false,
    pulleyOiled: false, curtainUp: false, brassKey: false,
    crankIn: false, gramPlayed: false, showNotes: false,
    pianoOpen: false, fuse: false, ticket: false, fuseIn: false, bulbsLit: false,
    padlockOpen: false, keypadOpen: false, ropeCut: false, won: false,
    inventory: [], selected: null, hintsUsed: 0, hintTier: 0, hintObjective: null,
    startedAt: Date.now(), elapsed: 0,
  };
}

let s = freshState();
let timerId = null;
let toastId = null;

const locksOpen = () => [s.padlockOpen, s.keypadOpen, s.ropeCut].filter(Boolean).length;
const has = (item) => s.inventory.includes(item);

function say(text) { $('message').textContent = text; }

function toast(text) {
  const el = $('toast');
  el.textContent = text; el.hidden = false;
  clearTimeout(toastId);
  toastId = setTimeout(() => { el.hidden = true; }, 2600);
}

function give(item) {
  if (!has(item)) s.inventory.push(item);
  sfx.pickup();
  toast(`Picked up: ${ITEMS[item].icon} ${ITEMS[item].name}`);
}

function take(item) {
  s.inventory = s.inventory.filter((i) => i !== item);
  if (s.selected === item) s.selected = null;
}

function render() {
  $('room').innerHTML = roomSVG(s);
  $('lock-status').textContent = `${locksOpen() === 3 ? '🔓' : '🔒'} ${locksOpen()} / 3 locks`;
  const inv = $('inventory');
  inv.innerHTML = '';
  for (const item of s.inventory) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'inv-slot' + (s.selected === item ? ' selected' : '');
    b.dataset.item = item;
    b.title = ITEMS[item].blurb;
    b.innerHTML = `<span class="inv-icon">${ITEMS[item].icon}</span><span>${ITEMS[item].name.replace(/^(Silver|Brass|Ceramic|Torn|Gramophone) /, '')}</span>`;
    b.addEventListener('click', () => clickItem(item));
    inv.appendChild(b);
  }
  for (let i = s.inventory.length; i < 5; i++) {
    const d = document.createElement('div');
    d.className = 'inv-empty';
    inv.appendChild(d);
  }
}

function clickItem(item) {
  sfx.click();
  if (item === 'ticket') { s.selected = item; render(); openTicket(); return; }
  s.selected = s.selected === item ? null : item;
  say(s.selected ? `${ITEMS[item].name} — ${ITEMS[item].blurb} Now click where to use it.` : ITEMS[item].blurb);
  render();
}

// True when the player means to use `item` here: selected, or simply carrying it.
function using(item) {
  if (s.selected && s.selected !== item) return false;
  return has(item);
}
function wrongItem() {
  if (!s.selected) return false;
  sfx.denied();
  say(`The ${ITEMS[s.selected].name.toLowerCase()} does nothing here.`);
  return true;
}

function checkWinReady() {
  if (locksOpen() === 3 && !s.won) {
    say('Chain down, keypad green, rope cut. The stage door is yours — click it and go.');
    toast('🔓 All three locks are open');
  }
}

function win() {
  s.won = true;
  s.elapsed = Math.floor((Date.now() - s.startedAt) / 1000);
  clearInterval(timerId);
  $('timer').textContent = `${String(Math.floor(s.elapsed / 60)).padStart(2, '0')}:${String(s.elapsed % 60).padStart(2, '0')}`;
  sfx.creak(); sfx.fanfare();
  const mins = Math.floor(s.elapsed / 60), secs = s.elapsed % 60;
  const grade = s.elapsed < 420 && s.hintsUsed <= 2 ? 'S — a flawless exit'
    : s.elapsed < 720 && s.hintsUsed <= 5 ? 'A — the audience never knew'
    : s.elapsed < 1200 ? 'B — out before the cleaners' : 'C — out, and that is what counts';
  $('win-stats').innerHTML =
    `<span><b>${mins}:${String(secs).padStart(2, '0')}</b>time in the room</span>` +
    `<span><b>${s.hintsUsed}</b>hints taken</span>` +
    `<span><b>${grade.split(' ')[0]}</b>${grade.slice(4)}</span>`;
  render();
  $('win-overlay').hidden = false;
}

// ---------- modals ----------
function openModal(html) {
  $('modal-body').innerHTML = html;
  $('modal-backdrop').hidden = false;
}
function closeModal() { $('modal-backdrop').hidden = true; }

function openPoster() {
  openModal(`<h2>The Moonlit Fox</h2>
    <p>One night only, and what a night. Under each painted mask, a symbol — the
    printer set them like a signature, left to right, top to bottom:</p>
    <div class="clue-card"><small>COMEDY · TRAGEDY · THE FOX</small>
    ☾ &nbsp; ★ &nbsp; ◆<br><small style="margin-top:8px">moon · star · diamond</small></div>
    <p>Someone in this company loved that order enough to reuse it.</p>`);
}

function openTicket() {
  openModal(`<h2>Torn ticket stub</h2>
    <div class="clue-card"><small>THE ORPHEUM · ADMIT ONE</small>
    ROW 4 &nbsp;·&nbsp; SEAT 9 &nbsp;·&nbsp; BOX —<br>
    <small style="margin-top:8px">the box number is torn away</small></div>
    <p>Three numbers for a three-digit keypad, if only the third survived.
    Perhaps the room remembers it somewhere.</p>`);
}

function openTrunk() {
  if (s.trunkOpen) {
    openModal(`<h2>Costume trunk</h2><p>Silk, sequins and a smell of mothballs.
      You already took the gramophone crank and the oil can hiding under the fox costume.</p>`);
    return;
  }
  openModal(`<h2>Costume trunk</h2>
    <p>Three brass dials, each turning through sun, moon, star, diamond and key.
    The right three symbols, in the right order, will spring the lid.</p>
    <div class="dial-row">${s.trunkDials.map((d, i) =>
      `<button type="button" class="dial" data-dial="${i}">${d}<small>DIAL ${i + 1}</small></button>`).join('')}
    </div>
    <p style="text-align:center;font-style:italic">Click a dial to turn it.</p>`);
  document.querySelectorAll('[data-dial]').forEach((btn) =>
    btn.addEventListener('click', () => turnDial(Number(btn.dataset.dial))));
}

function turnDial(i) {
  const next = TRUNK_SYMBOLS[(TRUNK_SYMBOLS.indexOf(s.trunkDials[i]) + 1) % TRUNK_SYMBOLS.length];
  s.trunkDials[i] = next;
  sfx.dial();
  render();
  if (s.trunkDials.join() === TRUNK_SOLUTION.join()) {
    s.trunkOpen = true; s.crank = true; s.oil = true;
    sfx.unlock();
    give('crank'); give('oil');
    say('Moon, star, diamond — the lid springs open. Under the fox costume: a gramophone crank and an oil can.');
    closeModal(); render();
  } else {
    openTrunk();
  }
}

let tuneProgress = [];
function openPiano() {
  tuneProgress = [];
  const keys = PIANO_KEYS.map((k) =>
    `<button type="button" class="piano-key" data-note="${k.note}">
       <span class="note-dot" style="background:${k.color}"></span>${k.note}</button>`).join('');
  openModal(`<h2>Upright piano</h2>
    <p>${s.pianoOpen
      ? 'The lid compartment stands open and empty. The fuse and the ticket stub were inside.'
      : s.gramPlayed
        ? 'The painted backdrop and the gramophone agree on a tune of five notes. Play it, and the lid compartment should answer.'
        : 'Sheet music, a locked lid compartment, and seven painted keys. You do not know this theatre’s tune yet — something in the room can teach it.'}</p>
    <div id="tune-progress">○ ○ ○ ○ ○</div>
    <div class="piano-keys">${keys}</div>`);
  document.querySelectorAll('[data-note]').forEach((btn) =>
    btn.addEventListener('click', () => playKey(btn)));
}

function playKey(btn) {
  const note = btn.dataset.note;
  pianoNote(note);
  btn.classList.add('pressed');
  setTimeout(() => btn.classList.remove('pressed'), 220);
  if (s.pianoOpen) return;
  if (!s.gramPlayed) { say('Pretty, but random. Learn the tune first — the gramophone knows it.'); return; }
  tuneProgress.push(note);
  if (TUNE[tuneProgress.length - 1] !== note) {
    tuneProgress = note === TUNE[0] ? [note] : [];
    sfx.denied();
    say('A wrong note; somewhere a spring resets. Begin the tune again.');
  }
  $('tune-progress').textContent =
    TUNE.map((_, i) => (i < tuneProgress.length ? '●' : '○')).join(' ');
  if (tuneProgress.length === TUNE.length) {
    s.pianoOpen = true; s.fuse = true; s.ticket = true;
    sfx.unlock();
    give('fuse'); give('ticket');
    say('The fifth note lands and the lid compartment clicks open: a ceramic fuse and a torn ticket stub.');
    closeModal(); render();
  }
}

let keypadEntry = '';
function openKeypad() {
  keypadEntry = '';
  if (s.keypadOpen) {
    openModal(`<h2>Keypad — open</h2><p>The little screen glows green. Box, row and seat;
      the theatre’s own seating plan was the combination all along.</p>`);
    return;
  }
  openModal(`<h2>Stage door keypad</h2>
    <p>Three digits. The stage manager swore she would never forget them,
    because the theatre itself remembers for her.</p>
    <div class="keypad-display" id="keypad-display">···</div>
    <div class="keypad-grid">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) =>
        `<button type="button" class="keypad-key" data-digit="${d}">${d}</button>`).join('')}
      <button type="button" class="keypad-key clear" data-digit="C">Clear</button>
      <button type="button" class="keypad-key" data-digit="0">0</button>
      <button type="button" class="keypad-key enter" data-digit="E">Enter</button>
    </div>`);
  document.querySelectorAll('[data-digit]').forEach((btn) =>
    btn.addEventListener('click', () => keypadPress(btn.dataset.digit)));
}

function keypadPress(d) {
  const disp = $('keypad-display');
  if (d === 'C') { keypadEntry = ''; sfx.click(); }
  else if (d === 'E') {
    if (keypadEntry === KEYPAD_CODE) {
      s.keypadOpen = true;
      sfx.unlock();
      say('7, 4, 9 — box, row, seat. The keypad chirps green and the bolt slides back.');
      closeModal(); render(); checkWinReady();
      return;
    }
    sfx.denied();
    disp.classList.remove('shake'); void disp.offsetWidth; disp.classList.add('shake');
    say(keypadEntry.length < 3 ? 'The keypad wants all three digits.' : 'Red flash. That is not the theatre’s number.');
    keypadEntry = '';
  } else if (keypadEntry.length < 3) {
    keypadEntry += d; sfx.keypadBeep();
  }
  disp.textContent = (keypadEntry + '···').slice(0, 3);
}

// ---------- hotspot actions ----------
const ACTIONS = {
  wig() {
    if (!s.hairpin) {
      s.hairpin = true; give('hairpin');
      say('Pinned into the wig: a long silver hairpin, springy as a lockpick’s dream.');
    } else say('A fine wig. The fox’s ears are sewn in; the hairpin was the useful part.');
  },
  drawer() {
    if (s.drawerOpen) { say('Greasepaint, powder, and one dried rose. You already took the scissors.'); return; }
    if (using('hairpin')) {
      s.drawerOpen = true; s.scissors = true;
      sfx.unlock(); give('scissors');
      say('The hairpin finds the tumblers in seconds. Inside, under a powder puff: heavy tailor’s scissors.');
    } else if (!wrongItem()) {
      sfx.denied();
      say('Locked. A simple ward lock — anything long, thin and springy would do.');
    }
  },
  mirror() {
    if (s.bulbsLit) {
      openModal(`<h2>The lit mirror</h2>
        <div class="clue-card"><small>IN GREASEPAINT, ACROSS THE GLASS</small>BOX 7</div>
        <p>Written for whoever sits here next. With the ticket’s row and seat,
        that makes a full address — and perhaps a combination.</p>`);
    } else {
      say('Your reflection, tired and theatrical. The bulbs around the mirror are dead; in this gloom the glass keeps its secrets.');
    }
  },
  poster() { sfx.click(); openPoster(); },
  costume() {
    say(s.trunkOpen
      ? 'Emerald silk, still warm from the stage lights. The pockets are empty now.'
      : 'Emerald silk with sequinned cuffs. A tag inside reads: “oil lives with the costumes.”');
  },
  trunk() { sfx.click(); openTrunk(); },
  curtain() {
    say(s.curtainUp
      ? 'A painted moonlit hillside, and across it a staff of five coloured notes: yellow, teal, purple, teal, yellow. The tune the fox hums.'
      : 'Heavy velvet, smelling of dust and applause. It hangs from a rope and pulley — the rope is at the right.');
  },
  pulley() {
    if (s.curtainUp) { say('The curtain is up and staying up. The backdrop has things to tell you.'); return; }
    if (!s.pulleyOiled) {
      if (using('oil')) {
        s.pulleyOiled = true; take('oil'); sfx.spark();
        say('Oil seeps into the rusted pulley. It turns, grudgingly, then freely. Pull the rope.');
      } else if (!wrongItem()) {
        sfx.denied();
        say('You haul on the rope; the rusted pulley screams and holds. It wants oil before it wants strength.');
      }
      return;
    }
    s.curtainUp = true; sfx.creak();
    say('The curtain sweeps up. Behind it: a painted backdrop with a staff of coloured notes — and a brass key hanging on a hook.');
    toast('🎭 The backdrop is revealed');
  },
  hookkey() {
    s.brassKey = true; give('brassKey');
    say('A brass key stamped STAGE DOOR. One lock down, in spirit.');
  },
  gramophone() {
    if (!s.crankIn) {
      if (using('crank')) {
        s.crankIn = true; take('crank');
        playGramophone();
        say('The crank fits. You wind, the needle drops, and the record plays five notes: E, G, A, G, E. The backdrop paints the same tune in colour.');
      } else if (!wrongItem()) {
        sfx.denied();
        say('A handsome gramophone with an empty square socket where its crank should be.');
      }
      return;
    }
    playGramophone();
    say('Again: E, G, A, G, E. Yellow, teal, purple, teal, yellow.');
  },
  masks() {
    say('Comedy, the fox, tragedy — the poster’s trio, watching. Under each painted mask on the poster sits a symbol.');
  },
  piano() { sfx.click(); openPiano(); },
  fusebox() {
    if (s.fuseIn) { say('The new fuse hums contentedly. The vanity bulbs burn bright.'); return; }
    if (using('fuse')) {
      s.fuseIn = true; s.bulbsLit = true; take('fuse');
      sfx.spark();
      say('The fuse seats with a spark — and every vanity bulb flares to life. Something is written on the mirror.');
      toast('💡 The mirror bulbs are lit');
    } else if (!wrongItem()) {
      sfx.denied();
      say('One fuse slot is empty and blackened. That is why the vanity bulbs are dead.');
    }
  },
  padlock() {
    if (s.padlockOpen) { say('The chain hangs slack. One lock down.'); return; }
    if (using('brassKey')) {
      s.padlockOpen = true; sfx.unlock();
      say('The brass key turns with a deep, satisfying clunk. The chain slides to the floor.');
      checkWinReady();
    } else if (!wrongItem()) {
      sfx.denied();
      say('A heavy chain padlock. It wants its own brass key, not optimism.');
    }
  },
  keypad() { sfx.click(); openKeypad(); },
  ropebar() {
    if (s.ropeCut) { say('Two frayed ends sway where the rope bar held.'); return; }
    if (using('scissors')) {
      s.ropeCut = true; sfx.snip();
      say('The tailor’s shears bite through the rope in two snips. The bar falls away.');
      checkWinReady();
    } else if (!wrongItem()) {
      sfx.denied();
      say('A rope bar, knotted tight and tarred. Fingers will not undo it; an edge might.');
    }
  },
  door() {
    if (locksOpen() === 3) { win(); return; }
    const left = [
      !s.padlockOpen && 'the chain padlock',
      !s.keypadOpen && 'the keypad',
      !s.ropeCut && 'the rope bar',
    ].filter(Boolean).join(', ');
    sfx.denied();
    say(`The stage door holds fast. Still fastened: ${left}.`);
  },
};

function playGramophone() {
  s.gramPlayed = true;
  s.showNotes = true;
  gramophoneTune(TUNE);
  render();
  setTimeout(() => { s.showNotes = false; render(); }, 3400);
}

function act(name) {
  if (s.won) return;
  const fn = ACTIONS[name];
  if (!fn) return;
  fn();
  render();
}

// ---------- hints, timer, restart ----------
function hint() {
  const obj = currentObjective(s);
  if (!obj) { say('Nothing left to hint at. Out you go.'); return; }
  if (s.hintObjective !== obj.id) { s.hintObjective = obj.id; s.hintTier = 0; }
  const tier = Math.min(s.hintTier, 2);
  s.hintTier += 1;
  s.hintsUsed += 1;
  sfx.click();
  say(`💡 ${obj.hints[tier]}${tier < 2 ? ' (Ask again for a stronger hint.)' : ''}`);
}

function tick() {
  const sec = Math.floor((Date.now() - s.startedAt) / 1000);
  $('timer').textContent =
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function restart() {
  s = freshState();
  tuneProgress = []; keypadEntry = '';
  closeModal();
  $('win-overlay').hidden = true;
  clearInterval(timerId);
  timerId = setInterval(tick, 500); tick();
  say('The show ended an hour ago. Someone locked the stage door from the outside — chain, keypad and rope. Everything you need is in this room.');
  render();
}

// Screenshot presets: ?shot=cover|piano|keypad|win stages a real mid-game state.
function stageShot(name) {
  clearInterval(timerId);
  const base = { hairpin: true, drawerOpen: true, scissors: true, trunkOpen: true,
    trunkDials: [...TRUNK_SOLUTION], crank: true, oil: true, inventory: ['hairpin', 'scissors'] };
  if (name === 'cover') {
    Object.assign(s, base, { pulleyOiled: true, curtainUp: true, brassKey: true, crankIn: true,
      gramPlayed: true, pianoOpen: true, fuse: true, ticket: true, fuseIn: true, bulbsLit: true,
      inventory: ['hairpin', 'scissors', 'brassKey', 'ticket'] });
    $('timer').textContent = '04:37';
    say('Curtain up, bulbs lit, brass key in hand. Three locks remain: chain, keypad and rope.');
  } else if (name === 'piano') {
    Object.assign(s, base, { pulleyOiled: true, curtainUp: true, brassKey: true, crankIn: true,
      gramPlayed: true, inventory: ['hairpin', 'scissors', 'brassKey'] });
    $('timer').textContent = '03:12';
    say('E, G, A, G, E — the gramophone’s tune, the backdrop’s colours.');
    render(); openPiano();
    tuneProgress = ['E', 'G'];
    $('tune-progress').textContent = '● ● ○ ○ ○';
    return;
  } else if (name === 'keypad') {
    Object.assign(s, base, { pulleyOiled: true, curtainUp: true, brassKey: true, crankIn: true,
      gramPlayed: true, pianoOpen: true, fuse: true, ticket: true, fuseIn: true, bulbsLit: true,
      padlockOpen: true, inventory: ['hairpin', 'scissors', 'brassKey', 'ticket'] });
    $('timer').textContent = '05:48';
    say('Box 7 from the mirror, row 4 and seat 9 from the ticket. Three digits.');
    render(); openKeypad();
    keypadEntry = '74';
    $('keypad-display').textContent = '74·';
    return;
  } else if (name === 'win') {
    Object.assign(s, base, { pulleyOiled: true, curtainUp: true, brassKey: true, crankIn: true,
      gramPlayed: true, pianoOpen: true, fuse: true, ticket: true, fuseIn: true, bulbsLit: true,
      padlockOpen: true, keypadOpen: true, ropeCut: true,
      inventory: ['hairpin', 'scissors', 'brassKey', 'ticket'] });
    s.startedAt = Date.now() - 372000;
    s.hintsUsed = 1;
    render(); win();
    return;
  }
  render();
}

export function startGame() {
  $('room').addEventListener('click', (e) => {
    const g = e.target.closest('[data-act]');
    if (g) act(g.dataset.act);
  });
  $('room').addEventListener('keydown', (e) => {
    const g = e.target.closest('[data-act]');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(g.dataset.act); }
  });
  $('hint-btn').addEventListener('click', hint);
  $('restart-btn').addEventListener('click', restart);
  $('win-restart').addEventListener('click', restart);
  $('sound-btn').addEventListener('click', () => {
    setSound(!soundOn());
    $('sound-btn').textContent = soundOn() ? '🔊 Sound' : '🔇 Muted';
    if (soundOn()) sfx.click();
  });
  $('modal-close').addEventListener('click', closeModal);
  $('modal-backdrop').addEventListener('click', (e) => {
    if (e.target === $('modal-backdrop')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    else if (e.key.toLowerCase() === 'h' && $('modal-backdrop').hidden) hint();
  });

  render();
  timerId = setInterval(tick, 500); tick();

  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) stageShot(shot);

  // Test hook: lets a headless check drive the real action functions.
  window.__velvet = { act, state: () => s, restart, hint, openTrunk, openPiano, openKeypad, turnDial, keypadPress };
}
