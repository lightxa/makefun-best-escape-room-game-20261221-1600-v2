// room-art: the whole backstage room as one hand-built SVG scene.
// Pure function of game state; hotspots carry data-act for the controller.

const esc = (s) => s;

function hot(act, x, y, w, h, label, dotX, dotY) {
  const lw = label.length * 7.6 + 20;
  const lx = Math.max(6, Math.min(1280 - lw - 6, x + w / 2 - lw / 2));
  const ly = y + h + 6 > 632 ? y - 34 : y + h + 6;
  return `<g class="hot" data-act="${act}" tabindex="0" role="button" aria-label="${label}">
    <rect class="hot-zone" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>
    <circle class="hot-dot" cx="${dotX ?? x + w / 2}" cy="${dotY ?? y + 14}" r="4.5"/>
    <g class="hot-label"><rect x="${lx}" y="${ly}" width="${lw}" height="27" rx="13.5" fill="rgba(24,10,28,.92)" stroke="#c9a24d"/>
    <text x="${lx + lw / 2}" y="${ly + 18.5}" text-anchor="middle" font-size="15" fill="#ffe9a8" font-family="Georgia,serif">${label}</text></g></g>`;
}

function mirrorBulbs(lit) {
  let out = '';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const x = 158 + Math.cos(a) * 92, y = 205 + Math.sin(a) * 118;
    out += lit
      ? `<circle class="bulb-lit${i === 3 ? ' flicker' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#ffe6a3" stroke="#c9a24d" stroke-width="1.5"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#8d7d94" stroke="#5a4a63" stroke-width="1.5"/>`;
  }
  return out;
}

function maskFace(cx, cy, r, kind, color) {
  const eyes = kind === 'fox'
    ? `<path d="M${cx - r * .55} ${cy - r * .1} q${r * .3} ${-r * .28} ${r * .55} 0 q${-r * .28} ${r * .22} ${-r * .55} 0" fill="#241228"/>
       <path d="M${cx + r * .02} ${cy - r * .1} q${r * .3} ${-r * .28} ${r * .55} 0 q${-r * .28} ${r * .22} ${-r * .55} 0" fill="#241228"/>`
    : `<ellipse cx="${cx - r * .36}" cy="${cy - r * .12}" rx="${r * .17}" ry="${r * .11}" fill="#241228"/>
       <ellipse cx="${cx + r * .36}" cy="${cy - r * .12}" rx="${r * .17}" ry="${r * .11}" fill="#241228"/>`;
  const mouth = kind === 'comedy'
    ? `<path d="M${cx - r * .42} ${cy + r * .28} q${r * .42} ${r * .5} ${r * .84} 0" fill="none" stroke="#241228" stroke-width="3.4" stroke-linecap="round"/>`
    : kind === 'tragedy'
      ? `<path d="M${cx - r * .42} ${cy + r * .62} q${r * .42} ${-r * .5} ${r * .84} 0" fill="none" stroke="#241228" stroke-width="3.4" stroke-linecap="round"/>`
      : `<path d="M${cx} ${cy + r * .18} l${-r * .16} ${r * .3} q${r * .16} ${r * .14} ${r * .32} 0 z" fill="#241228"/>`;
  const ears = kind === 'fox'
    ? `<path d="M${cx - r * .8} ${cy - r * .55} l${-r * .18} ${-r * .62} l${r * .62} ${r * .3} z" fill="${color}"/>
       <path d="M${cx + r * .8} ${cy - r * .55} l${r * .18} ${-r * .62} l${-r * .62} ${r * .3} z" fill="${color}"/>`
    : '';
  return `${ears}<ellipse cx="${cx}" cy="${cy}" rx="${r * .86}" ry="${r}" fill="${color}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>${eyes}${mouth}`;
}

function staffNotes() {
  // The painted backdrop's staff: E G A G E, coloured like the piano keys.
  const notes = [
    { x: 585, y: 318, c: '#f1c40f' }, { x: 625, y: 300, c: '#1abc9c' },
    { x: 665, y: 291, c: '#9b59b6' }, { x: 705, y: 300, c: '#1abc9c' },
    { x: 745, y: 318, c: '#f1c40f' },
  ];
  let lines = '';
  for (let i = 0; i < 5; i++) lines += `<line x1="560" y1="${282 + i * 9}" x2="772" y2="${282 + i * 9}" stroke="#d9c9a8" stroke-width="1.6" opacity=".8"/>`;
  const dots = notes.map((n) =>
    `<line x1="${n.x + 8}" y1="${n.y}" x2="${n.x + 8}" y2="${n.y - 30}" stroke="#f4e7c8" stroke-width="2.4"/>
     <ellipse cx="${n.x}" cy="${n.y}" rx="9" ry="6.5" fill="${n.c}" stroke="#f4e7c8" stroke-width="1.6" transform="rotate(-18 ${n.x} ${n.y})"/>`).join('');
  return lines + dots;
}

export function roomSVG(s) {
  const bulbs = mirrorBulbs(s.bulbsLit);
  const curtain = s.curtainUp
    ? `<rect x="522" y="96" width="256" height="392" fill="url(#backdropGrad)"/>
       <circle cx="712" cy="168" r="30" fill="#f6ead0"/><circle cx="700" cy="160" r="26" fill="#2c3556"/>
       ${[[560,140],[600,200],[660,130],[740,240],[575,255],[640,225]].map(([x,y])=>`<text x="${x}" y="${y}" font-size="15" fill="#ffe9a8">✦</text>`).join('')}
       <path d="M522 488 L585 392 L648 452 L712 380 L778 488 Z" fill="#1d2440"/>
       <path d="M522 488 L610 420 L690 470 L778 420 L778 488 Z" fill="#141a30"/>
       ${staffNotes()}
       <text x="650" y="362" text-anchor="middle" font-size="14.5" font-style="italic" fill="#d9c9a8">the tune the fox hums</text>
       <path d="M522 96 q26 196 8 392 l-34 0 q-14 -210 4 -392 z" fill="url(#curtainGrad)"/>
       <path d="M778 96 q-26 196 -8 392 l34 0 q14 -210 -4 -392 z" fill="url(#curtainGrad)"/>`
    : `<rect x="522" y="96" width="256" height="392" fill="url(#curtainGrad)"/>
       ${[548, 584, 620, 656, 692, 728, 758].map((x) => `<path d="M${x} 96 q10 196 0 392" stroke="rgba(0,0,0,.38)" stroke-width="13" fill="none"/><path d="M${x + 9} 96 q10 196 0 392" stroke="rgba(255,170,170,.16)" stroke-width="5" fill="none"/>`).join('')}
       <path d="M522 452 q128 44 256 0 l0 36 q-128 40 -256 0 z" fill="rgba(0,0,0,.28)"/>`;
  const keyOnHook = s.curtainUp && !s.brassKey
    ? `<g><line x1="650" y1="392" x2="650" y2="414" stroke="#c9a24d" stroke-width="3"/>
       <circle cx="650" cy="424" r="11" fill="none" stroke="#e8c96a" stroke-width="5"/>
       <line x1="650" y1="435" x2="650" y2="468" stroke="#e8c96a" stroke-width="6"/>
       <path d="M650 452 h15 M650 466 h12" stroke="#e8c96a" stroke-width="6"/></g>` : '';
  const chain = s.padlockOpen
    ? `<path d="M1132 470 q60 26 112 4" stroke="#9a9aa8" stroke-width="7" fill="none" stroke-dasharray="10 5"/>`
    : `<path d="M1128 150 L1252 330 M1252 150 L1128 330" stroke="#9a9aa8" stroke-width="7" stroke-dasharray="11 5"/>`;
  const padlock = s.padlockOpen
    ? `<g transform="rotate(18 1150 262)"><path d="M1138 262 v-16 a12 12 0 0 1 24 0" fill="none" stroke="#c8c8d4" stroke-width="6"/>
       <rect x="1132" y="260" width="36" height="32" rx="6" fill="#c9a24d" stroke="#7a5a20" stroke-width="2"/><circle cx="1150" cy="274" r="5" fill="#3a2410"/></g>`
    : `<g><path d="M1138 258 v-14 a12 12 0 0 1 24 0 v14" fill="none" stroke="#c8c8d4" stroke-width="6"/>
       <rect x="1130" y="256" width="40" height="36" rx="6" fill="#c9a24d" stroke="#7a5a20" stroke-width="2"/>
       <circle cx="1150" cy="271" r="5.5" fill="#3a2410"/><rect x="1147.5" y="271" width="5" height="10" fill="#3a2410"/></g>`;
  const rope = s.ropeCut
    ? `<path d="M1118 432 q26 10 30 34 M1262 432 q-26 10 -30 34" stroke="#b08954" stroke-width="9" fill="none" stroke-linecap="round"/>
       <circle cx="1122" cy="432" r="9" fill="#8a6a3c"/><circle cx="1258" cy="432" r="9" fill="#8a6a3c"/>`
    : `<rect x="1116" y="424" width="148" height="17" rx="8" fill="#b08954"/>
       ${[1136, 1162, 1188, 1214, 1240].map((x) => `<path d="M${x} 424 l9 17" stroke="#8a6a3c" stroke-width="4"/>`).join('')}
       <circle cx="1122" cy="432" r="10" fill="#8a6a3c"/><circle cx="1258" cy="432" r="10" fill="#8a6a3c"/>`;
  const doorGlow = s.won ? `<rect x="1132" y="78" width="116" height="492" fill="#ffe9b8" opacity=".9"/>` : '';
  const noteBubbles = s.showNotes
    ? [[575, 372, '#f1c40f'], [612, 338, '#1abc9c'], [650, 316, '#9b59b6'], [688, 338, '#1abc9c'], [722, 372, '#f1c40f']]
      .map(([x, y, c]) => `<text x="${x}" y="${y}" font-size="34" fill="${c}" stroke="rgba(0,0,0,.4)" stroke-width=".6">♪</text>`).join('')
    : '';

  return `<svg viewBox="0 0 1280 640" role="img" aria-label="Backstage room with vanity, poster, trunk, curtain, gramophone, piano and a triple locked stage door">
  <defs>
    <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a2440"/><stop offset=".62" stop-color="#38203a"/><stop offset="1" stop-color="#2a1830"/>
    </linearGradient>
    <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a3a22"/><stop offset="1" stop-color="#33200f"/>
    </linearGradient>
    <linearGradient id="curtainGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5e1226"/><stop offset=".5" stop-color="#931f3d"/><stop offset="1" stop-color="#5e1226"/>
    </linearGradient>
    <linearGradient id="backdropGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2c3556"/><stop offset="1" stop-color="#46507a"/>
    </linearGradient>
    <radialGradient id="mirrorGrad" cx=".38" cy=".3" r=".95">
      <stop offset="0" stop-color="#cfe4e2"/><stop offset=".55" stop-color="#7d9a9e"/><stop offset="1" stop-color="#48626a"/>
    </radialGradient>
    <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(255,222,150,.5)"/><stop offset="1" stop-color="rgba(255,222,150,0)"/>
    </radialGradient>
    <pattern id="damask" width="72" height="72" patternUnits="userSpaceOnUse">
      <path d="M36 8 q14 16 0 30 q-14 -14 0 -30 M36 40 q14 16 0 30 q-14 -14 0 -30" fill="none" stroke="rgba(246,217,138,.10)" stroke-width="2"/>
      <circle cx="0" cy="36" r="3" fill="rgba(246,217,138,.10)"/><circle cx="72" cy="36" r="3" fill="rgba(246,217,138,.10)"/>
    </pattern>
  </defs>

  <rect width="1280" height="500" fill="url(#wallGrad)"/>
  <rect width="1280" height="500" fill="url(#damask)"/>
  <rect y="468" width="1280" height="34" fill="#241228"/>
  <rect y="462" width="1280" height="7" fill="#c9a24d" opacity=".55"/>
  <rect y="500" width="1280" height="140" fill="url(#floorGrad)"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<line x1="${i * 128 - 60}" y1="640" x2="${i * 108 + 30}" y2="500" stroke="rgba(0,0,0,.4)" stroke-width="3"/>`).join('')}
  ${[528, 560, 598].map((y) => `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="rgba(0,0,0,.3)" stroke-width="2.5"/>`).join('')}
  <ellipse cx="640" cy="592" rx="330" ry="42" fill="#6e1830"/>
  <ellipse cx="640" cy="592" rx="300" ry="34" fill="none" stroke="#c9a24d" stroke-width="3" opacity=".8"/>
  <ellipse cx="640" cy="592" rx="215" ry="23" fill="none" stroke="#c9a24d" stroke-width="2" opacity=".55"/>
  <circle cx="640" cy="300" r="330" fill="url(#lampGlow)"/>
  ${[[210,120],[430,90],[900,110],[1080,80],[330,430],[980,470]].map(([x,y],i)=>`<circle class="dust" style="animation-delay:${i*1.3}s" cx="${x}" cy="${y}" r="2.4" fill="#ffe9a8" opacity=".5"/>`).join('')}

  <!-- chandelier -->
  <line x1="640" y1="0" x2="640" y2="22" stroke="#c9a24d" stroke-width="3"/>
  <path d="M588 48 q52 -34 104 0" fill="none" stroke="#c9a24d" stroke-width="4"/>
  ${[592, 616, 640, 664, 688].map((x, i) => `<circle class="bulb-lit flicker" style="animation-delay:${i * .7}s" cx="${x}" cy="${44 - Math.abs(i - 2) * -6}" r="6" fill="#ffe6a3"/>`).join('')}

  <!-- vanity -->
  <ellipse cx="158" cy="205" rx="86" ry="112" fill="url(#mirrorGrad)" stroke="#c9a24d" stroke-width="7"/>
  <path d="M104 140 q40 -34 84 -22 M96 250 q30 40 78 46" stroke="rgba(255,255,255,.4)" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${s.bulbsLit ? `<text x="158" y="212" text-anchor="middle" font-size="31" fill="#fff3d0" font-family="Georgia,serif" font-style="italic" transform="rotate(-4 158 205)" style="text-shadow:none">BOX 7</text>
  <text x="158" y="240" text-anchor="middle" font-size="14.5" fill="#eaf4f2" font-style="italic">in greasepaint, for whoever sits here</text>` : ''}
  ${bulbs}
  <rect x="38" y="338" width="242" height="16" rx="4" fill="#6b4423"/>
  <rect x="48" y="354" width="222" height="118" fill="#4e2f16"/>
  <rect x="62" y="368" width="192" height="52" rx="5" fill="${s.drawerOpen ? '#1d1006' : '#5f3a1c'}" stroke="#c9a24d" stroke-width="2"/>
  ${s.drawerOpen ? `<rect x="62" y="404" width="192" height="16" fill="#7a5228"/>` : ''}
  <circle cx="158" cy="394" r="7" fill="#e8c96a"/>
  <rect x="62" y="430" width="88" height="34" rx="4" fill="#5f3a1c" stroke="rgba(201,162,77,.5)"/>
  <rect x="166" y="430" width="88" height="34" rx="4" fill="#5f3a1c" stroke="rgba(201,162,77,.5)"/>
  ${[[76, 322, '#c0392b'], [98, 316, '#8e44ad'], [120, 324, '#d4a017']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="13" height="17" rx="3" fill="${c}"/><rect x="${x + 3}" y="${y - 7}" width="7" height="8" fill="#e8c96a"/>`).join('')}
  <path d="M196 338 q4 -34 30 -40 q26 6 30 40 z" fill="#d9c9e8"/>
  <path d="M202 306 q24 -22 48 0 q-6 16 -24 16 q-18 0 -24 -16" fill="#f2e6f7"/>
  ${s.hairpin ? '' : `<path d="M238 292 l16 -20 M246 296 l14 -16" stroke="#e8e8f2" stroke-width="3.4" stroke-linecap="round"/><circle cx="255" cy="270" r="4.5" fill="#f6d98a"/>`}
  <ellipse cx="158" cy="540" rx="52" ry="15" fill="#7a1f3d"/>
  <path d="M126 548 l-8 34 M190 548 l8 34" stroke="#4e2f16" stroke-width="7"/>

  <!-- poster: the clue in plain sight -->
  <g transform="rotate(-1.2 380 178)">
    <rect x="315" y="55" width="130" height="246" fill="#f4e7c8" stroke="#8a6a3c" stroke-width="4"/>
    <rect x="325" y="65" width="110" height="226" fill="none" stroke="#931f3d" stroke-width="2"/>
    <text x="380" y="92" text-anchor="middle" font-size="13" letter-spacing="1" fill="#7a5a20">THE ORPHEUM</text>
    <text x="380" y="118" text-anchor="middle" font-size="16" font-weight="bold" letter-spacing="1" fill="#5e1226">THE MOONLIT</text>
    <text x="380" y="142" text-anchor="middle" font-size="19" font-weight="bold" letter-spacing="4" fill="#5e1226">FOX</text>
    ${maskFace(346, 182, 20, 'comedy', '#f2d492')}
    ${maskFace(414, 182, 20, 'tragedy', '#d9c9e8')}
    ${maskFace(380, 250, 21, 'fox', '#e08a3c')}
    <text x="346" y="220" text-anchor="middle" font-size="19" fill="#5e1226">☾</text>
    <text x="414" y="220" text-anchor="middle" font-size="19" fill="#5e1226">★</text>
    <text x="380" y="290" text-anchor="middle" font-size="19" fill="#5e1226">◆</text>
  </g>

  <!-- hanging costume -->
  <line x1="1083" y1="86" x2="1083" y2="112" stroke="#c9a24d" stroke-width="3"/>
  <path d="M1083 112 l-24 26 M1083 112 l24 26" stroke="#c9a24d" stroke-width="3.4"/>
  <path d="M1059 138 q24 -14 48 0 l10 96 q-34 16 -68 0 z" fill="#1f6f6b"/>
  <path d="M1059 138 q24 -14 48 0 l4 40 q-28 12 -56 0 z" fill="#2a9d8f"/>
  ${[1063, 1083, 1103].map((x) => `<circle cx="${x}" cy="208" r="4" fill="#f6d98a"/>`).join('')}

  <!-- costume trunk -->
  ${s.trunkOpen
    ? `<path d="M306 452 q84 -58 168 0 l0 14 l-168 0 z" fill="#5f3a1c" stroke="#c9a24d" stroke-width="2.5"/>
       <ellipse cx="390" cy="470" rx="76" ry="15" fill="#ffe9a8" opacity=".75"/>`
    : `<path d="M306 452 q84 -40 168 0 l0 16 l-168 0 z" fill="#6b4423" stroke="#c9a24d" stroke-width="2.5"/>`}
  <rect x="300" y="466" width="180" height="100" rx="9" fill="#4e2f16" stroke="#2c1a08" stroke-width="3"/>
  ${[330, 390, 450].map((x) => `<rect x="${x - 9}" y="452" width="18" height="114" fill="#7a1f3d"/>`).join('')}
  ${[348, 390, 432].map((x, i) => `<circle cx="${x}" cy="516" r="19" fill="#2c1c08" stroke="#c9a24d" stroke-width="3"/>
    <text x="${x}" y="524" text-anchor="middle" font-size="20" fill="#ffe9a8">${esc(s.trunkDials[i])}</text>`).join('')}
  <text x="390" y="556" text-anchor="middle" font-size="13" letter-spacing="3" fill="#d9c9a8">COSTUMES</text>

  <!-- curtain, backdrop, pulley -->
  <rect x="500" y="72" width="300" height="26" rx="10" fill="#5e1226"/>
  ${[520, 560, 600, 640, 680, 720, 760].map((x) => `<path d="M${x} 98 q14 20 28 0" fill="#931f3d"/>`).join('')}
  ${curtain}
  ${keyOnHook}
  <circle cx="820" cy="118" r="17" fill="#3d3d46" stroke="#c9a24d" stroke-width="3.5"/>
  <circle cx="820" cy="118" r="5" fill="#c9a24d"/>
  <line x1="820" y1="135" x2="820" y2="${s.curtainUp ? 300 : 368}" stroke="#b08954" stroke-width="5"/>
  <path d="M820 ${s.curtainUp ? 300 : 368} q14 12 4 26 q-10 12 -22 2" fill="none" stroke="#b08954" stroke-width="5"/>
  ${s.pulleyOiled ? '' : `<text x="820" y="152" text-anchor="middle" font-size="13" fill="#cbb7d9" font-style="italic">rusty</text>`}

  <!-- gramophone -->
  <rect x="508" y="520" width="118" height="12" fill="#4e2f16"/>
  <path d="M520 532 l-6 44 M614 532 l6 44" stroke="#4e2f16" stroke-width="7"/>
  <rect x="522" y="486" width="92" height="36" rx="6" fill="#6b4423" stroke="#2c1a08" stroke-width="2.5"/>
  <ellipse cx="562" cy="486" rx="34" ry="9" fill="#1c1c22"/>
  <ellipse cx="562" cy="484" rx="12" ry="3.5" fill="#931f3d"/>
  <path d="M596 480 q34 -8 40 -52 q30 4 34 34 q-26 34 -74 30 z" fill="#d4a017" stroke="#8a6a10" stroke-width="2.5"/>
  <ellipse cx="652" cy="446" rx="17" ry="24" fill="#f2c94c" stroke="#8a6a10" stroke-width="2.5" transform="rotate(18 652 446)"/>
  ${s.crankIn ? `<path d="M614 504 h22 v-14" stroke="#c8c8d4" stroke-width="5" fill="none"/><circle cx="636" cy="486" r="6" fill="#7a1f3d"/>` : ''}
  ${noteBubbles}

  <!-- masks shelf above piano -->
  <rect x="842" y="228" width="192" height="10" fill="#4e2f16"/>
  ${maskFace(884, 192, 27, 'comedy', '#f2d492')}
  ${maskFace(938, 192, 27, 'fox', '#e08a3c')}
  ${maskFace(992, 192, 27, 'tragedy', '#d9c9e8')}

  <!-- upright piano -->
  <rect x="832" y="272" width="212" height="196" rx="8" fill="#2b1a12" stroke="#120a06" stroke-width="3"/>
  <rect x="848" y="288" width="180" height="86" rx="5" fill="#3a2417" stroke="rgba(201,162,77,.45)"/>
  ${s.pianoOpen ? `<rect x="884" y="300" width="108" height="52" rx="5" fill="#ffe9a8" opacity=".9"/>
    <text x="938" y="333" text-anchor="middle" font-size="13.5" fill="#5e1226" font-style="italic">lid compartment</text>` : ''}
  <rect x="896" y="316" width="84" height="54" fill="#f4e7c8" transform="rotate(-2 938 343)" opacity="${s.pianoOpen ? 0 : 1}"/>
  ${s.pianoOpen ? '' : [0, 1, 2, 3].map((i) => `<line x1="906" y1="${330 + i * 9}" x2="970" y2="${328 + i * 9}" stroke="#8a6a3c" stroke-width="1.6"/>`).join('')}
  <rect x="832" y="404" width="212" height="30" fill="#1d110a"/>
  ${Array.from({ length: 15 }, (_, i) => `<rect x="${838 + i * 13.4}" y="408" width="11.5" height="40" rx="2" fill="#f7efdc" stroke="#b8a888"/>`).join('')}
  ${[1, 2, 4, 5, 6, 8, 9, 11, 12, 13].map((i) => `<rect x="${844 + i * 13.4}" y="408" width="7.5" height="25" fill="#17171d"/>`).join('')}
  <rect x="852" y="468" width="172" height="98" fill="#241509"/>
  ${[900, 938, 976].map((x) => `<rect x="${x - 13}" y="552" width="26" height="9" rx="4" fill="#c9a24d"/>`).join('')}
  <ellipse cx="938" cy="592" rx="66" ry="13" fill="#4e2f16"/>
  <path d="M892 598 l-6 30 M984 598 l6 30" stroke="#33200f" stroke-width="7"/>

  <!-- fuse box -->
  <rect x="1056" y="298" width="54" height="84" rx="7" fill="#3d3d46" stroke="#17171d" stroke-width="3"/>
  <text x="1083" y="318" text-anchor="middle" font-size="11.5" letter-spacing="1.5" fill="#d9c9a8">FUSES</text>
  <rect x="1070" y="328" width="26" height="34" rx="4" fill="${s.fuseIn ? '#2ecc71' : '#17171d'}" stroke="#7a7a8c" stroke-width="2"/>
  ${s.fuseIn ? `<circle class="bulb-lit" cx="1083" cy="345" r="6" fill="#d8ffe2"/>` : `<text x="1083" y="352" text-anchor="middle" font-size="15" fill="#7a7a8c">✕</text>`}

  <!-- stage door with three locks -->
  <rect x="1120" y="64" width="140" height="512" fill="#241228"/>
  ${doorGlow}
  <rect x="1132" y="78" width="116" height="492" fill="${s.won ? 'none' : '#31594f'}" stroke="#17332c" stroke-width="4"/>
  ${s.won ? '' : `<rect x="1148" y="98" width="84" height="128" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="4"/>
  <rect x="1148" y="248" width="84" height="128" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="4"/>
  <rect x="1148" y="398" width="84" height="140" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="4"/>
  <text x="1190" y="66" text-anchor="middle" font-size="17" letter-spacing="4" fill="#f6d98a">STAGE DOOR</text>
  <circle cx="1232" cy="392" r="9" fill="#e8c96a" stroke="#7a5a20" stroke-width="2.5"/>`}
  ${chain}
  ${padlock}
  <g>
    <rect x="1176" y="292" width="56" height="86" rx="9" fill="#23232b" stroke="#7a7a8c" stroke-width="2.5"/>
    <rect x="1184" y="300" width="40" height="18" rx="3" fill="${s.keypadOpen ? '#1f5a34' : '#0d1f14'}"/>
    <text x="1204" y="314" text-anchor="middle" font-size="13" fill="${s.keypadOpen ? '#7dffb0' : '#3f9a5f'}" font-family="Courier New,monospace">${s.keypadOpen ? 'OPEN' : '· · ·'}</text>
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${1185 + c * 14}" y="${324 + r * 15}" width="11" height="11" rx="2.5" fill="#3d3d46"/>`).join('')).join('')}
    <circle cx="1204" cy="370" r="4" fill="${s.keypadOpen ? '#2ecc71' : '#e74c3c'}"/>
  </g>
  ${rope}

  <!-- floor dressing -->
  <g transform="rotate(-14 250 600)"><rect x="218" y="584" width="64" height="34" fill="#f4e7c8"/><text x="250" y="606" text-anchor="middle" font-size="12" fill="#5e1226">PLAYBILL</text></g>
  <path d="M1030 606 q26 -14 40 2 q-20 12 -40 -2" fill="#c0392b"/><path d="M1032 608 q-16 8 -30 6" stroke="#2a7a3c" stroke-width="4" fill="none"/>
  <path d="M96 612 q34 -16 52 0 l4 10 l-60 0 z" fill="#17171d"/><path d="M118 600 q10 -14 24 -8" stroke="#17171d" stroke-width="6" fill="none"/>

  ${hot('door', 1132, 78, 116, 492, 'Stage door — three locks', 1190, 92)}
  ${hot('mirror', 66, 92, 184, 226, 'Vanity mirror', 158, 104)}
  ${hot('wig', 196, 252, 66, 88, s.hairpin ? 'Wig stand' : 'Wig — something glints', 246, 268)}
  ${hot('drawer', 56, 362, 204, 64, s.drawerOpen ? 'Vanity drawer' : 'Vanity drawer — locked', 158, 372)}
  ${hot('poster', 315, 55, 130, 246, 'Poster — The Moonlit Fox', 380, 68)}
  ${hot('costume', 1048, 104, 70, 192, 'Hanging costume', 1083, 118)}
  ${hot('trunk', 300, 408, 180, 158, s.trunkOpen ? 'Costume trunk' : 'Costume trunk — three dials', 390, 420)}
  ${hot('curtain', 522, 96, 256, 392, s.curtainUp ? 'Painted backdrop' : 'Velvet curtain', 650, 110)}
  ${s.curtainUp && !s.brassKey ? hot('hookkey', 622, 388, 56, 92, 'A brass key on a hook', 650, 400) : ''}
  ${hot('pulley', 792, 96, 58, 306, s.pulleyOiled ? 'Curtain rope and pulley' : 'Curtain rope — rusty pulley', 820, 110)}
  ${hot('gramophone', 500, 402, 176, 128, 'Gramophone', 588, 414)}
  ${hot('masks', 842, 156, 192, 80, 'Three masks', 938, 166)}
  ${hot('piano', 832, 272, 212, 196, 'Upright piano', 938, 284)}
  ${hot('fusebox', 1052, 294, 62, 92, 'Fuse box', 1083, 304)}
  ${hot('padlock', 1122, 232, 62, 70, s.padlockOpen ? 'Chain padlock — open' : 'Lock 1 · chain padlock', 1150, 242)}
  ${hot('keypad', 1172, 288, 64, 94, s.keypadOpen ? 'Lock 2 · keypad — open' : 'Lock 2 · keypad', 1204, 298)}
  ${hot('ropebar', 1112, 412, 156, 48, s.ropeCut ? 'Rope bar — cut' : 'Lock 3 · rope bar', 1190, 420)}
  </svg>`;
}
