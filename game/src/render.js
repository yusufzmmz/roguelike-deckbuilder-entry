// All screens as HTML strings: menu, branching map, combat with hand +
// energy + intents, reward draft, market, rest, grove events, deck view.
// Big type and callouts on purpose — the game must read at thumbnail size.
import { CARDS, RELICS, TONICS, resolveCard } from './cards.js';
import { ENEMIES, intentLabel } from './enemies.js';
import { ROOM_KINDS, reachableRooms, nodeById } from './map.js';
import { MODES, GOALS } from './state.js';
import { cardCost } from './combat.js';
import { kancilSvg, enemySvg, cardHtml, orchardScene } from './art.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const relicById = (id) => RELICS.find((r) => r.id === id);
export const tonicById = (id) => TONICS.find((t) => t.id === id);

export function topBar(run) {
  if (!run) return '';
  const relics = run.relics.map((id) => {
    const r = relicById(id);
    return `<span class="relic" title="${r.name}: ${r.text}">${r.icon}</span>`;
  }).join('');
  return `<header class="topbar">
    <span class="brand">🏮 Kancil's Lantern Orchard</span>
    <span class="stat hp">♥ ${run.hp}/${run.maxHp}</span>
    <span class="stat gold">🪙 ${run.gold}</span>
    <button class="stat btn" data-action="deck">🃏 Deck ${run.deck.length}</button>
    <span class="stat">${MODES.find((m) => m.id === run.mode).name}${run.loop > 1 ? ` · Loop ${run.loop}` : ''}</span>
    <span class="relics">${relics}</span>
    <span class="stat goals-stat">🏆 ${run.goalsDone.size}/${GOALS.length} goals</span>
  </header>`;
}

export function menuScreen(best) {
  const modes = MODES.map((m) => `<button class="mode-card" data-action="mode" data-idx="${m.id}">
      <span class="mode-icon">${m.icon}</span><span class="mode-name">${m.name}</span>
      <span class="mode-text">${m.text}</span></button>`).join('');
  const goals = GOALS.map((g) => `<li><b>${g.name}</b> — ${g.text}</li>`).join('');
  return `<main class="screen menu">
    <div class="menu-hero">${kancilSvg(190)}
      <div><h1>Kancil's Lantern Orchard</h1>
      <p class="tagline">A roguelike deckbuilder: draft <b>66 cards</b> (combo, pierce and execute
      builds), out-plan <b>15 pests</b> whose intents you can read, cross a <b>branching map of
      21 rooms</b> that ends at Old Blightback, collect <b>18 relics</b> and <b>8 sap tonics</b>,
      brave <b>10 grove events</b>, chase <b>18 goals</b> across <b>5 modes</b>.</p>
      <p class="how">🖱 Click a card, then click an enemy. Keys 1–9 play cards, <b>E</b> ends the turn,
      <b>D</b> shows your deck. Energy refills each turn; block falls at turn start; poison ticks down.</p>
      ${best ? `<p class="best">Best run score: ${best}</p>` : ''}</div>
    </div>
    <div class="modes">${modes}</div>
    <section class="goals-panel"><h2>🏆 ${GOALS.length} Run Goals</h2><ul>${goals}</ul></section>
  </main>`;
}

export function mapScreen(run) {
  const reach = reachableRooms(run);
  const W = 920, H = 448;
  const pos = (n) => {
    const row = run.map[n.floor];
    const x = W / 2 + (n.col - (row.length - 1) / 2) * 195;
    const y = H - 40 - n.floor * 54;
    return { x, y };
  };
  let edges = '';
  for (const row of run.map) for (const n of row) for (const nextId of n.next) {
    const a = pos(n), b = pos(nodeById(run.map, nextId));
    const live = reach.includes(nextId) && (run.at === n.id || !run.at);
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge${live ? ' live' : ''}"/>`;
  }
  let nodes = '';
  for (const row of run.map) for (const n of row) {
    const { x, y } = pos(n);
    const kind = ROOM_KINDS[n.kind];
    const state = n.done ? 'done' : reach.includes(n.id) ? 'open' : run.at === n.id ? 'here' : 'locked';
    nodes += `<g class="node ${state} kind-${n.kind}" ${state === 'open' ? `data-action="room" data-idx="${n.id}"` : ''} transform="translate(${x},${y})">
      <circle r="27"/><text class="node-icon" y="2">${n.done ? '✓' : kind.icon}</text>
      <text class="node-label" y="45">${kind.name}</text></g>`;
  }
  const here = run.at ? ROOM_KINDS[nodeById(run.map, run.at).kind].name : 'Orchard Gate';
  return `<main class="screen map-screen">
    <h2>🗺 The Orchard Road — pick your next room</h2>
    <p class="sub">You are at <b>${here}</b>. Glowing rooms are reachable. The crown at the top is
    Old Blightback: the run ends there, win or lose. Rest before him if you can.</p>
    <svg class="map" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>
    ${logHtml(run)}
  </main>`;
}

export function logHtml(run) {
  return `<div class="log">${run.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>`;
}

function statusBadges(list) {
  return list.filter(([, n]) => n > 0)
    .map(([icon, n, label]) => `<span class="badge" title="${label}">${icon} ${n}</span>`).join('');
}

export function combatScreen(run, selected) {
  const c = run.combat;
  const enemies = c.enemies.map((e, i) => {
    const move = e.moves[e.moveIdx % e.moves.length];
    const intent = intentLabel(move, e.strength);
    const hpPct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
    return `<div class="enemy ${e.hp <= 0 ? 'dead' : ''} ${selected !== null ? 'targetable' : ''}"
        data-action="enemy" data-idx="${i}">
      <div class="intent" title="Next move">${intent.icon} ${intent.text}</div>
      ${enemySvg(e, e.tier === 'boss' ? 210 : 158)}
      <div class="enemy-name">${e.name}${e.tier !== 'normal' ? ` <span class="tier">${e.tier.toUpperCase()}</span>` : ''}</div>
      <div class="hpbar"><span style="width:${hpPct}%"></span><label>♥ ${Math.max(0, e.hp)}/${e.maxHp}</label></div>
      <div class="badges">${statusBadges([['🛡', e.block, 'Block'], ['☠', e.poison, 'Poison'],
        ['🌫', e.weak, 'Weak'], ['🎯', e.vuln, 'Vulnerable'], ['💪', e.strength, 'Strength']])}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((entry, i) => {
    const cost = cardCost(run, entry);
    return cardHtml(entry, { idx: i, data: 'card', cost,
      disabled: cost > c.energy, selected: selected === i });
  }).join('');
  const tonics = run.tonics.map((id, i) => {
    const t = tonicById(id);
    return `<button class="tonic" data-action="tonic" data-idx="${i}" title="${t.name}: ${t.text}">${t.icon} ${t.name}</button>`;
  }).join('');
  const powers = c.powers.map((p) => `<span class="badge power">✦ ${p.id}${p.up ? '+' : ''}</span>`).join('');
  const floaters = c.floaters.map((f) =>
    `<span class="floater ${f.cls}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</span>`).join('');
  const over = c.over === 'win'
    ? `<div class="banner win">🏆 VICTORY! <button data-action="claim">Claim reward →</button></div>`
    : c.over === 'lose'
      ? `<div class="banner lose">💀 KANCIL FALLS <button data-action="gameover">See the run's end →</button></div>` : '';
  return `<main class="screen combat">
    ${orchardScene()}
    ${floaters}${over}
    <section class="arena">
      <div class="hero">
        <div class="intent hero-intent">Turn ${c.turn} · ${c.kind === 'boss' ? 'BOSS FIGHT' : c.kind === 'elite' ? 'ELITE FIGHT' : 'Pest battle'}</div>
        ${kancilSvg(168)}
        <div class="enemy-name">Kancil, Lantern Keeper</div>
        <div class="hpbar hero-hp"><span style="width:${Math.round((run.hp / run.maxHp) * 100)}%"></span>
          <label>♥ ${run.hp}/${run.maxHp}</label></div>
        <div class="badges">${statusBadges([['🛡', c.block, 'Block'], ['💪', c.strength, 'Strength'],
          ['🌵', c.thorns, 'Thorns'], ['🌫', c.weak, 'Weak'], ['☠', c.poison, 'Poison']])}${powers}
          ${c.cardsThisTurn ? `<span class="badge combo">🪘 ${c.cardsThisTurn} played · combo live</span>` : ''}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </section>
    <section class="handbar">
      <div class="energy" title="Energy"><span class="energy-num">${c.energy}</span><small>/ ${c.maxEnergy} ENERGY</small></div>
      <div class="piles">
        <span title="Draw pile">🂠 Draw ${c.drawPile.length}</span>
        <span title="Discard pile">♻ Discard ${c.discard.length}</span>
        <span title="Exhausted">🔥 Exhaust ${c.exhausted.length}</span>
        ${tonics}
      </div>
      <div class="hand">${hand || '<p class="empty-hand">Hand empty — end the turn.</p>'}</div>
      <button class="endturn" data-action="endturn" ${c.over ? 'disabled' : ''}>END TURN ⏭<small>key E</small></button>
    </section>
    <p class="hint">${selected !== null ? 'Now click an enemy to strike it.' :
      'Click a card to play it (attacks then ask for a target). Read the intent badges first!'}</p>
  </main>`;
}

export function rewardScreen(run) {
  const r = run.reward;
  const cards = r.cards.map((entry, i) =>
    cardHtml(entry, { idx: i, data: 'draft' })).join('');
  return `<main class="screen panel-screen">
    <h2>🎁 Spoils of the Grove</h2>
    <p class="sub">+${r.gold} gold${r.relic ? ` · relic won: <b>${relicById(r.relic).icon} ${relicById(r.relic).name}</b> — ${relicById(r.relic).text}` : ''}
    ${r.tonic ? ` · tonic found: <b>${tonicById(r.tonic).icon} ${tonicById(r.tonic).name}</b>` : ''}</p>
    <p class="sub">Draft <b>one card</b> into your deck (${run.deck.length} cards now), or skip to stay lean:</p>
    <div class="draft">${cards}</div>
    <button class="big-btn ghost" data-action="skipdraft">Skip — keep the deck lean</button>
    ${logHtml(run)}
  </main>`;
}

export function shopScreen(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) =>
    cardHtml(item.entry, { idx: i, data: 'buycard', price: item.price, disabled: run.gold < item.price })).join('');
  const relic = s.relic ? relicById(s.relic) : null;
  const tonic = s.tonic ? tonicById(s.tonic) : null;
  return `<main class="screen panel-screen">
    <h2>🏪 Firefly Market</h2>
    <p class="sub">Gold: <b>🪙 ${run.gold}</b>. Cards for the deck, a relic, a tonic — or prune a weak card for 50 gold.</p>
    <div class="draft">${cards}</div>
    <div class="shop-row">
      ${relic ? `<button class="big-btn" data-action="buyrelic" ${run.gold < s.relicPrice ? 'disabled' : ''}>${relic.icon} ${relic.name} — ${relic.text} · 🪙 ${s.relicPrice}</button>` : ''}
      ${tonic ? `<button class="big-btn" data-action="buytonic" ${run.gold < 40 ? 'disabled' : ''}>${tonic.icon} ${tonic.name} — ${tonic.text} · 🪙 40</button>` : ''}
      <button class="big-btn" data-action="prune" ${run.gold < 50 ? 'disabled' : ''}>✂ Prune a card · 🪙 50</button>
      <button class="big-btn ghost" data-action="leaveshop">Leave market →</button>
    </div>
    ${s.pruning ? `<p class="sub">Click a card to remove it from your deck:</p>
      <div class="deckgrid">${run.deck.map((e, i) => cardHtml(e, { idx: i, data: 'prunecard' })).join('')}</div>` : ''}
  </main>`;
}

export function restScreen(run) {
  const heal = Math.round(run.maxHp * 0.3);
  return `<main class="screen panel-screen">
    <h2>🔥 Lantern Rest</h2>
    <p class="sub">The lantern steadies. HP ${run.hp}/${run.maxHp}. Choose one:</p>
    <div class="shop-row">
      <button class="big-btn" data-action="restheal">😴 Sleep — heal ${heal} HP</button>
      <button class="big-btn" data-action="restupgrade">🔨 Sharpen — upgrade a card</button>
    </div>
    ${run.restUpgrading ? `<p class="sub">Click a card to upgrade it (stronger numbers, name gains +):</p>
      <div class="deckgrid">${run.deck.map((e, i) => cardHtml(e, { idx: i, data: 'upgradecard', disabled: e.up })).join('')}</div>` : ''}
    ${logHtml(run)}
  </main>`;
}

export function eventScreen(run) {
  const ev = run.event;
  return `<main class="screen panel-screen">
    <h2>${ev.icon} ${ev.name}</h2>
    <p class="sub event-text">${ev.text}</p>
    <div class="shop-row">${ev.choices.map((ch, i) =>
      `<button class="big-btn" data-action="eventchoice" data-idx="${i}">${ch.label}</button>`).join('')}
    </div>
    ${logHtml(run)}
  </main>`;
}

export function deckOverlay(run) {
  const counts = {};
  for (const e of run.deck) {
    const c = resolveCard(e);
    counts[c.name] = (counts[c.name] || 0) + 1;
  }
  const summary = Object.entries(counts).sort()
    .map(([name, n]) => `<span class="badge">${name} ×${n}</span>`).join('');
  return `<div class="overlay"><div class="overlay-card">
    <h2>🃏 Your Deck — ${run.deck.length} cards</h2>
    <p class="sub">${summary}</p>
    <div class="deckgrid">${run.deck.map((e) => cardHtml(e)).join('')}</div>
    <p class="sub">Catalogue: ${CARDS.length} cards · ${ENEMIES.length} pests · ${RELICS.length} relics · ${TONICS.length} tonics exist in the orchard.</p>
    <button class="big-btn" data-action="closedeck">Close (D)</button>
  </div></div>`;
}

export function overScreen(run) {
  const won = run.over === 'win';
  return `<main class="screen panel-screen over">
    ${kancilSvg(170)}
    <h2>${won ? '🏆 THE ORCHARD BLOOMS AGAIN!' : '💀 THE LANTERN GOES DARK'}</h2>
    <p class="sub">${won
      ? 'Old Blightback flees squealing. Kancil hangs the lantern on the highest branch and the whole grove glows.'
      : 'The pests drag the lantern into the mud. But every run teaches the orchard a new deck.'}</p>
    <div class="score-grid">
      <span>Mode<b>${MODES.find((m) => m.id === run.mode).name}</b></span>
      <span>Score<b>${run.score}</b></span>
      <span>Battles won<b>${run.battlesWon}</b></span>
      <span>Cards played<b>${run.cardsPlayed}</b></span>
      <span>Deck size<b>${run.deck.length}</b></span>
      <span>Goals<b>${run.goalsDone.size}/${GOALS.length}</b></span>
    </div>
    <p class="sub">${GOALS.map((g) => `${run.goalsDone.has(g.id) ? '🏆' : '·'} ${g.name}`).join(' &nbsp; ')}</p>
    <button class="big-btn" data-action="again">🌱 Plant a new run</button>
  </main>`;
}
