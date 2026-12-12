// Rendering: every screen of the descent as DOM, with all creatures drawn
// as inline SVG shapes. Big type and hard contrast throughout, so a single
// glance — even shrunk to a thumbnail — shows hand, energy, intents and map.
import { CARDS, CARD_TYPES } from './cards.js';
import { intentText } from './enemies.js';
import { ROOM_TYPES } from './map.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(id, options = {}) {
  const card = CARDS[id];
  const type = CARD_TYPES[card.type];
  const classes = ['card', options.big ? 'card-big' : '', options.selected ? 'selected' : '',
    options.unplayable ? 'unplayable' : '', options.mini ? 'card-mini' : ''].join(' ');
  const style = `--card:${type.colour};--card-deep:${type.deep};${options.style || ''}`;
  const action = options.action ? `data-action="${options.action}" data-index="${options.index ?? ''}"` : '';
  return `<button type="button" class="${classes}" style="${style}" ${action} aria-label="${esc(card.name)}">
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-art"><span class="card-icon">${card.icon}</span><span class="card-sparks">✦ ✧ ✦</span></span>
    <span class="card-type">${type.label}${card.exhaust ? ' · EXHAUST' : ''}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${options.keyHint ? `<span class="card-key">${options.keyHint}</span>` : ''}
  </button>`;
}

function heroSvg() {
  return `<svg viewBox="0 0 220 300" class="creature-svg" aria-hidden="true">
    <ellipse cx="110" cy="282" rx="74" ry="14" fill="#000" opacity=".45"/>
    <path d="M110 34 L158 96 L172 272 L48 272 L62 96 Z" fill="#134e4a"/>
    <path d="M110 34 L158 96 L166 200 L110 168 L54 200 L62 96 Z" fill="#0f766e"/>
    <path d="M62 96 L110 168 L158 96 L146 76 L110 128 L74 76 Z" fill="#f59e0b"/>
    <circle cx="110" cy="66" r="30" fill="#fde68a"/>
    <path d="M78 58 Q110 18 142 58 L142 44 Q110 6 78 44 Z" fill="#78350f"/>
    <circle cx="99" cy="66" r="4" fill="#1c1917"/><circle cx="121" cy="66" r="4" fill="#1c1917"/>
    <path d="M98 82 Q110 90 122 82" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M150 130 L196 168" stroke="#fde68a" stroke-width="13" stroke-linecap="round"/>
    <g class="lantern-swing">
      <line x1="196" y1="168" x2="196" y2="188" stroke="#fbbf24" stroke-width="4"/>
      <rect x="172" y="188" width="48" height="62" rx="10" fill="#451a03" stroke="#fbbf24" stroke-width="5"/>
      <circle cx="196" cy="219" r="17" fill="#fde047"/>
      <circle cx="196" cy="219" r="30" fill="#facc15" opacity=".28"/>
      <path d="M196 202 Q208 219 196 236 Q184 219 196 202" fill="#fff7cc"/>
    </g>
    <path d="M66 132 L34 196" stroke="#fde68a" stroke-width="13" stroke-linecap="round"/>
    <rect x="70" y="196" width="80" height="16" rx="8" fill="#f59e0b"/>
  </svg>`;
}

const CREATURE_PATHS = {
  moth: (h) => `<ellipse cx="52" cy="96" rx="48" ry="72" fill="${h}" opacity=".75" transform="rotate(-24 52 96)"/>
    <ellipse cx="168" cy="96" rx="48" ry="72" fill="${h}" opacity=".75" transform="rotate(24 168 96)"/>
    <ellipse cx="110" cy="140" rx="42" ry="86" fill="#2e1065"/>
    <circle cx="92" cy="86" r="13" fill="#fde047"/><circle cx="128" cy="86" r="13" fill="#fde047"/>
    <circle cx="92" cy="86" r="6" fill="#111"/><circle cx="128" cy="86" r="6" fill="#111"/>
    <path d="M92 52 Q70 14 44 10 M128 52 Q150 14 176 10" stroke="${h}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="10" r="8" fill="#fde047"/><circle cx="176" cy="10" r="8" fill="#fde047"/>`,
  hound: (h) => `<path d="M28 190 Q20 110 92 96 L150 66 Q196 52 202 96 L188 140 L160 150 L166 226 L138 226 L128 168 L76 176 L66 226 L38 226 L44 168 Q28 214 28 190Z" fill="${h}"/>
    <path d="M150 66 L138 22 L172 44 L196 18 L198 70Z" fill="#7c2d12"/>
    <circle cx="176" cy="92" r="8" fill="#111"/><path d="M188 118 L206 112 L192 132Z" fill="#fff7ed"/>
    <path d="M30 150 Q2 120 14 84" stroke="${h}" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="130" r="17" fill="#ffedd5" opacity=".8"/>`,
  eel: (h) => `<path d="M110 18 Q176 70 142 132 Q112 186 158 238 Q120 272 74 238 Q112 190 76 136 Q40 78 110 18Z" fill="${h}" opacity=".9"/>
    <path d="M110 18 Q140 66 118 118 Q96 168 124 222" stroke="#ecfeff" stroke-width="9" fill="none" opacity=".75"/>
    <circle cx="94" cy="66" r="9" fill="#082f49"/><circle cx="128" cy="66" r="9" fill="#082f49"/>
    <path d="M92 96 Q110 110 130 96" stroke="#082f49" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M52 130 L14 104 L30 156Z M168 130 L206 104 L190 156Z" fill="${h}"/>`,
  wraith: (h) => `<path d="M110 16 Q176 40 172 128 L186 244 L146 208 L116 252 L86 208 L52 246 L50 128 Q46 40 110 16Z" fill="${h}" opacity=".88"/>
    <ellipse cx="86" cy="96" rx="13" ry="20" fill="#1e1b2e"/><ellipse cx="134" cy="96" rx="13" ry="20" fill="#1e1b2e"/>
    <ellipse cx="110" cy="146" rx="15" ry="24" fill="#1e1b2e"/>
    <path d="M58 44 Q110 2 162 44 L150 66 Q110 34 70 66Z" fill="#facc15"/>
    <circle cx="110" cy="196" r="18" fill="#facc15"/><path d="M92 196 h36" stroke="#92400e" stroke-width="6"/>`,
  imp: (h) => `<path d="M110 62 Q168 76 164 152 Q160 224 110 238 Q60 224 56 152 Q52 76 110 62Z" fill="${h}"/>
    <path d="M70 72 L44 18 L96 48 M150 72 L176 18 L124 48" fill="#7f1d1d"/>
    <circle cx="88" cy="122" r="11" fill="#fef08a"/><circle cx="132" cy="122" r="11" fill="#fef08a"/>
    <path d="M76 168 Q110 196 144 168 L132 188 L118 172 L104 190 L90 172Z" fill="#fff7ed"/>
    <path d="M56 150 L16 196 M164 150 L204 196" stroke="${h}" stroke-width="16" stroke-linecap="round"/>`,
  sentinel: (h) => `<rect x="52" y="58" width="116" height="168" rx="26" fill="#365314"/>
    <rect x="66" y="74" width="88" height="64" rx="16" fill="${h}"/>
    <circle cx="92" cy="104" r="10" fill="#111"/><circle cx="128" cy="104" r="10" fill="#111"/>
    <rect x="86" y="126" width="48" height="8" rx="4" fill="#1a2e05"/>
    <path d="M52 110 L10 176 M168 110 L210 176" stroke="#4d7c0f" stroke-width="24" stroke-linecap="round"/>
    <circle cx="110" cy="184" r="24" fill="#facc15"/><path d="M110 166 v36 M92 184 h36" stroke="#713f12" stroke-width="7"/>
    <path d="M74 58 L110 14 L146 58Z" fill="#facc15"/>`,
  boss: (h) => `<ellipse cx="44" cy="110" rx="42" ry="96" fill="${h}" opacity=".55" transform="rotate(-18 44 110)"/>
    <ellipse cx="176" cy="110" rx="42" ry="96" fill="${h}" opacity=".55" transform="rotate(18 176 110)"/>
    <path d="M110 8 Q186 44 178 150 L194 262 L148 224 L116 272 L84 224 L48 264 L42 150 Q34 44 110 8Z" fill="#3b0764"/>
    <path d="M62 40 L110 2 L158 40 L142 70 L110 40 L78 70Z" fill="#facc15"/>
    <ellipse cx="84" cy="104" rx="15" ry="24" fill="#fde047"/><ellipse cx="136" cy="104" rx="15" ry="24" fill="#fde047"/>
    <ellipse cx="110" cy="162" rx="22" ry="34" fill="#f0abfc"/>
    <circle cx="110" cy="216" r="20" fill="#facc15"/>
    <path d="M40 170 L4 226 M180 170 L216 226" stroke="${h}" stroke-width="17" stroke-linecap="round"/>`,
};

export function enemyHtml(enemy, index, targetable) {
  const intent = intentText(enemy);
  const pct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const chips = [
    enemy.guard > 0 ? `<span class="chip chip-guard">◆ ${enemy.guard}</span>` : '',
    enemy.soot > 0 ? `<span class="chip chip-soot">● Soot ${enemy.soot}</span>` : '',
    enemy.cracked > 0 ? `<span class="chip chip-cracked">✕ Cracked</span>` : '',
    enemy.weak > 0 ? `<span class="chip chip-weak">☾ Weak</span>` : '',
    enemy.strength > 0 ? `<span class="chip chip-strength">▲ +${enemy.strength}</span>` : '',
  ].join('');
  return `<div class="enemy ${enemy.boss ? 'enemy-boss' : ''} ${enemy.hp <= 0 ? 'enemy-dead' : ''} ${targetable ? 'targetable' : ''}"
      data-action="enemy" data-index="${index}" role="button" aria-label="${esc(enemy.name)}">
    <div class="intent intent-${intent.label.toLowerCase()}"><span class="intent-icon">${intent.icon}</span>
      <span class="intent-value">${intent.value}</span><span class="intent-label">${intent.label}</span></div>
    <svg viewBox="0 0 220 280" class="creature-svg">${CREATURE_PATHS[enemy.shape](enemy.hue)}</svg>
    <div class="enemy-name">${esc(enemy.name)}</div>
    <div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
      <span class="hptext">♥ ${Math.max(0, enemy.hp)} / ${enemy.maxHp}</span></div>
    <div class="chips">${chips}</div>
  </div>`;
}

export function topBarHtml(run, extra = '') {
  const pct = Math.round((run.hp / run.maxHp) * 100);
  return `<header class="topbar">
    <div class="logo">✦ GLOAMWICK <span>LANTERN DESCENT</span></div>
    <div class="top-hp"><span class="heart">♥</span><div class="hpbar hpbar-top">
      <div class="hpfill" style="width:${pct}%"></div><span class="hptext">${run.hp} / ${run.maxHp}</span></div></div>
    <div class="top-stat">◉ <b>${run.cinders}</b> cinders</div>
    <div class="top-stat">Floor <b>${Math.min(run.map.row, 7)} / 7</b></div>
    <div class="top-relics" title="Relics">${run.relics.map((r) => `<span class="relic">${r.icon}</span>`).join('')}</div>
    <button type="button" class="deck-button" data-action="deck">▦ DECK <b>${run.deck.length}</b></button>
    ${extra}
  </header>`;
}

function backdropHtml() {
  return `<div class="backdrop" aria-hidden="true">
    <svg viewBox="0 0 1280 560" preserveAspectRatio="none">
      <path d="M0 560 L0 190 Q160 60 320 190 L320 560Z" fill="#0b2530"/>
      <path d="M300 560 L300 150 Q480 10 660 150 L660 560Z" fill="#0e2f3a"/>
      <path d="M640 560 L640 180 Q820 40 1000 180 L1000 560Z" fill="#0b2530"/>
      <path d="M980 560 L980 140 Q1140 20 1280 130 L1280 560Z" fill="#08202a"/>
      ${[90, 250, 430, 610, 790, 960, 1140].map((x, i) =>
        `<path d="M${x} 0 L${x + 26} ${86 + (i % 3) * 38} L${x + 52} 0Z" fill="#06181f"/>`).join('')}
      ${[180, 520, 860, 1180].map((x) => `<circle cx="${x}" cy="120" r="5" fill="#fde68a" opacity=".8"/>
        <circle cx="${x + 40}" cy="200" r="3" fill="#fde68a" opacity=".5"/>`).join('')}
    </svg>
    <div class="floor-glow"></div>
  </div>`;
}

export function combatHtml(run, combat) {
  const targetable = combat.selected >= 0;
  const hand = combat.hand.map((id, i) => {
    const mid = (combat.hand.length - 1) / 2;
    const angle = (i - mid) * 5;
    const lift = Math.abs(i - mid) * 12;
    return cardHtml(id, { index: i, action: 'card', keyHint: i + 1,
      selected: combat.selected === i, unplayable: CARDS[id].cost > combat.energy,
      style: `transform:rotate(${angle}deg) translateY(${lift}px);z-index:${i + 1}` });
  }).join('');
  const floaters = combat.floaters.slice(-4).map((f, i) =>
    `<div class="floater floater-${f.kind}" style="left:${f.enemy ? 62 + combat.enemies.indexOf(f.enemy) * 15 : 18}%;animation-delay:${i * 0.08}s">${f.text}</div>`).join('');
  return `<section class="screen combat-screen">
    ${topBarHtml(run)}
    ${backdropHtml()}
    <div class="arena">
      <div class="hero">
        ${combat.guard > 0 ? `<div class="hero-guard">◆ GUARD ${combat.guard}</div>` : ''}
        ${heroSvg()}
        <div class="enemy-name hero-name">WICK, THE KEEPER</div>
        <div class="hpbar"><div class="hpfill" style="width:${Math.round((run.hp / run.maxHp) * 100)}%"></div>
          <span class="hptext">♥ ${run.hp} / ${run.maxHp}</span></div>
        <div class="chips">${combat.strength ? `<span class="chip chip-strength">▲ Strength +${combat.strength}</span>` : ''}
          ${combat.burnAura ? `<span class="chip chip-soot">♨ Burn aura ${combat.burnAura}</span>` : ''}</div>
      </div>
      <div class="enemies">${combat.enemies.map((e, i) => enemyHtml(e, i, targetable && e.hp > 0)).join('')}</div>
      ${floaters}
    </div>
    <div class="combat-log">${esc(combat.log)} ${targetable ? '<b>Choose a target!</b>' : ''}</div>
    <div class="hand-row">
      <div class="energy-orb"><span class="energy-num">${combat.energy}</span><span class="energy-max">/ ${combat.maxEnergy}</span>
        <span class="energy-label">ENERGY</span></div>
      <div class="pile pile-draw">▦<b>${combat.drawPile.length}</b><span>DRAW</span></div>
      <div class="hand">${hand || '<div class="hand-empty">No cards — end your turn</div>'}</div>
      <div class="pile pile-discard">▤<b>${combat.discardPile.length}</b><span>DISCARD</span></div>
      <button type="button" class="end-turn" data-action="end-turn">END<br>TURN<span>⏎</span></button>
    </div>
  </section>`;
}

export function mapHtml(run) {
  const { rows, row, index } = run.map;
  const pos = (r, node) => ({ x: 150 + node.col * 330, y: 676 - r * 74 });
  let ropes = '';
  rows.forEach((nodes, r) => {
    if (r === rows.length - 1) return;
    nodes.forEach((node) => node.links.forEach((link) => {
      const a = pos(r, node); const b = pos(r + 1, rows[r + 1][link]);
      const active = r === row && nodes.indexOf(node) === index;
      ropes += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="rope ${active ? 'rope-active' : ''}"/>`;
    }));
  });
  const reachable = new Set(rows[row][index].links);
  const nodes = rows.map((list, r) => list.map((node, i) => {
    const p = pos(r, node);
    const info = ROOM_TYPES[node.type];
    const state = r === row && i === index ? 'node-here'
      : r === row + 1 && reachable.has(i) ? 'node-open' : node.done ? 'node-done' : 'node-locked';
    const action = state === 'node-open' ? `data-action="room" data-row="${r}" data-index="${i}"` : '';
    return `<button type="button" class="map-node ${state} ${node.type === 'boss' ? 'node-boss' : ''}"
      style="left:${p.x}px;top:${p.y}px;--node:${info.colour}" ${action}>
      <span class="node-icon">${info.icon}</span><span class="node-label">${info.label}</span></button>`;
  }).join('')).join('');
  const legend = Object.values(ROOM_TYPES).slice(0, 6).map((t) =>
    `<span class="legend-item" style="--node:${t.colour}"><b>${t.icon}</b> ${t.label}</span>`).join('');
  return `<section class="screen map-screen">
    ${topBarHtml(run)}
    <div class="map-title"><h1>THE HOLLOW DEEP</h1><p>Choose your next room — every road ends at the Mother of Soot.</p></div>
    <div class="map-board">
      <svg class="map-ropes" viewBox="0 0 980 730">${ropes}</svg>
      ${nodes}
    </div>
    <aside class="map-side">
      <h2>YOUR LANTERN</h2>
      <p class="side-big">♥ ${run.hp} / ${run.maxHp}</p>
      <p>▦ Deck of <b>${run.deck.length}</b> cards</p>
      <p>◉ <b>${run.cinders}</b> cinders</p>
      <h3>RELICS</h3>
      ${run.relics.map((r) => `<p class="relic-line"><span class="relic">${r.icon}</span> <b>${esc(r.name)}</b><br><small>${esc(r.text)}</small></p>`).join('')}
      <div class="legend">${legend}</div>
      <p class="hint">Click a glowing room.<br>Keys: 1–5 play cards · ⏎ end turn · D deck</p>
    </aside>
  </section>`;
}

export function rewardHtml(run, choices, heading = 'VICTORY — CHOOSE A CARD', sub = 'Add one card to your deck, or walk away.') {
  return `<section class="screen reward-screen">
    ${topBarHtml(run)}
    ${backdropHtml()}
    <div class="reward-banner"><h1>${heading}</h1><p>${sub}</p></div>
    <div class="reward-cards">${choices.map((id, i) =>
      cardHtml(id, { big: true, action: 'reward', index: i, keyHint: i + 1 })).join('')}</div>
    <button type="button" class="skip-button" data-action="skip-reward">SKIP — take 12 ◉ cinders instead</button>
    <div class="deck-strip"><span>YOUR DECK (${run.deck.length}):</span>
      ${run.deck.map((id) => `<span class="mini-chip" style="--card:${CARD_TYPES[CARDS[id].type].colour}">${CARDS[id].icon} ${esc(CARDS[id].name)}</span>`).join('')}
    </div>
  </section>`;
}

export function simpleRoomHtml(run, title, body, buttons) {
  return `<section class="screen room-screen">
    ${topBarHtml(run)}${backdropHtml()}
    <div class="room-panel"><h1>${title}</h1><div class="room-body">${body}</div>
    <div class="room-buttons">${buttons.map((b, i) =>
      `<button type="button" class="room-button" data-action="${b.action}" data-index="${i}">${b.label}</button>`).join('')}
    </div></div>
  </section>`;
}

export function titleHtml() {
  return `<section class="screen title-screen">
    ${backdropHtml()}
    <div class="title-hero">${heroSvg()}</div>
    <div class="title-copy">
      <p class="title-kicker">A ROGUELIKE DECKBUILDER</p>
      <h1>GLOAMWICK</h1>
      <h2>LANTERN DESCENT</h2>
      <p class="title-blurb">Carry the last lantern down seven floors of living dark.
        Draft ember, glass and violet cards, read every enemy's intent, and burn
        the Mother of Soot before your light goes out.</p>
      <button type="button" class="start-button" data-action="start">☀ BEGIN THE DESCENT</button>
      <p class="hint">Mouse or keys 1–5 play cards · ⏎ ends the turn · D views your deck</p>
    </div>
  </section>`;
}

export function endHtml(run, won) {
  return `<section class="screen end-screen">
    ${backdropHtml()}
    <div class="end-panel">
      <p class="title-kicker">${won ? 'THE DEEP IS LIT AGAIN' : 'THE LANTERN GOES OUT'}</p>
      <h1>${won ? '☀ DAWN BELOW' : '☾ RUN ENDED'}</h1>
      <p>${won ? 'The Mother of Soot unravels into harmless ash. Wick climbs home by lantern-light.'
        : `Wick's light faded on floor ${Math.min(run.map.row, 7)} of 7. The deep keeps the deck — draft a better one.`}</p>
      <div class="end-stats">
        <span>Floors<b>${Math.min(run.map.row, 7)} / 7</b></span>
        <span>Cards drafted<b>${run.deck.length}</b></span>
        <span>Cinders<b>${run.cinders}</b></span>
        <span>Relics<b>${run.relics.length}</b></span>
      </div>
      <button type="button" class="start-button" data-action="restart">↻ NEW RUN</button>
    </div>
  </section>`;
}

export function deckOverlayHtml(run) {
  const counts = {};
  for (const id of run.deck) counts[id] = (counts[id] || 0) + 1;
  return `<div class="overlay"><div class="deck-panel">
    <h1>▦ YOUR DECK — ${run.deck.length} CARDS</h1>
    <div class="deck-grid">${Object.entries(counts).map(([id, n]) =>
      `<div class="deck-entry">${cardHtml(id, {})}<span class="deck-count">×${n}</span></div>`).join('')}</div>
    <button type="button" class="skip-button" data-action="close-deck">CLOSE (D)</button>
  </div></div>`;
}
