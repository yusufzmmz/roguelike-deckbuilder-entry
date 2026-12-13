// All screens as HTML strings: menu, branching map, combat with hand +
// energy + intents, reward draft, market, rest, grove events, deck view.
// Big type and callouts on purpose — the game must read at thumbnail size.
import { CARDS, RELICS, TONICS, resolveCard } from './cards.js';
import { EVENTS } from './events.js';
import { ENEMIES, intentLabel } from './enemies.js';
import { ROOM_KINDS, reachableRooms, nodeById } from './map.js';
import { MODES, GOALS, KEEPERS, keeperById } from './state.js';
import { cardCost } from './combat.js';
import { kancilSvg, enemySvg, cardHtml, cardTag, orchardScene } from './art.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const relicById = (id) => RELICS.find((r) => r.id === id);
export const tonicById = (id) => TONICS.find((t) => t.id === id);

// The whole game's scale on one strip, counted from the data itself so
// it can never drift from the truth. Shown on every screen.
export function scaleStrip() {
  const rooms = 34;
  return `<footer class="scale-strip">🃏 <b>${CARDS.length} cards</b> · 👹 <b>${ENEMIES.length} pests</b>
    · 🏮 <b>${RELICS.length} relics</b> · 🧪 <b>${TONICS.length} tonics</b> · ❓ <b>${EVENTS.length} grove events</b>
    · 🗺 <b>${rooms} rooms</b> · 🏆 <b>${GOALS.length} goals</b> · 🌳 <b>${MODES.length} modes</b>
    · 🐾 <b>${KEEPERS.length} keepers</b></footer>`;
}

// Next-turn forecast: total incoming damage from the shown intents vs
// your Block — the planning number the intent badges exist for.
export function incomingForecast(run) {
  const c = run.combat;
  let incoming = 0; const parts = [];
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    const move = e.moves[e.moveIdx % e.moves.length];
    if (move.k === 'atk' || move.k === 'atk2') {
      let dmg = move.n + e.strength;
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      const total = dmg * (move.k === 'atk2' ? 2 : 1);
      incoming += total;
      parts.push(`${e.name.split(' ')[0]} ${total}`);
    }
  }
  const take = Math.max(0, incoming - c.block);
  return { incoming, take, parts };
}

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

export function menuScreen(best, selectedKeeper = 'kancil') {
  const keepers = KEEPERS.map((k) => `<button class="keeper-card ${k.id === selectedKeeper ? 'chosen' : ''}"
      data-action="keeper" data-idx="${k.id}">
      <span class="keeper-icon">${k.icon}</span>
      <span class="keeper-name">${k.name}</span>
      <span class="keeper-species">${k.species} · ♥ ${k.hp}</span>
      <span class="keeper-passive">${k.passive}</span>
      <span class="keeper-deck">Starter deck: ${k.deck.length} cards</span></button>`).join('');
  const modes = MODES.map((m) => `<button class="mode-card" data-action="mode" data-idx="${m.id}">
      <span class="mode-icon">${m.icon}</span><span class="mode-name">${m.name}</span>
      <span class="mode-text">${m.text}</span></button>`).join('');
  const goals = GOALS.map((g) => `<li><b>${g.name}</b> — ${g.text}</li>`).join('');
  return `<main class="screen menu">
    <div class="menu-hero">${kancilSvg(138)}
      <div><h1>Kancil's Lantern Orchard</h1>
      <p class="tagline">A roguelike deckbuilder: draft <b>${CARDS.length} cards</b> into combo, poison,
      pierce and execute builds, out-plan <b>${ENEMIES.length} pests</b> whose intents you can read,
      cross a <b>branching map of 34 rooms</b> that ends at Old Blightback, collect
      <b>${RELICS.length} relics</b> and <b>${TONICS.length} sap tonics</b>, brave
      <b>${EVENTS.length} grove events</b>, chase <b>${GOALS.length} goals</b> across <b>${MODES.length} modes</b> as one of <b>${KEEPERS.length} keepers</b>.</p>
      <div class="builds">
        <span>🪘 <b>COMBO</b> chains</span><span>☠ <b>POISON</b> stacks</span>
        <span>📌 <b>PIERCE</b> through Block</span><span>🍎 <b>EXECUTE</b> finishers</span>
        <span>✦ <b>POWER</b> engines</span><span>🛡 <b>GUARD</b> walls</span>
        <span>🏮 <b>GLOW</b> → Lantern Nova</span><span>🃏 <b>RETAIN</b> patient hands</span>
      </div>
      <p class="how">🖱 Click a card, then an enemy. Keys 1–9 play cards, <b>E</b> ends the turn, <b>D</b> shows your deck.</p>
      ${best ? `<p class="best">Best run score: ${best}</p>` : ''}</div>
    </div>
    <h2 class="menu-h">🐾 Choose your keeper — each drafts a different deck</h2>
    <div class="keepers">${keepers}</div>
    <h2 class="menu-h">🌳 Choose a mode</h2>
    <div class="modes">${modes}</div>
    <section class="goals-panel"><h2>🏆 ${GOALS.length} Run Goals</h2><ul>${goals}</ul></section>
    ${scaleStrip()}
  </main>`;
}

export function mapScreen(run) {
  const reach = reachableRooms(run);
  const W = 920, H = 420;
  const pos = (n) => {
    const row = run.map[n.floor];
    const spacing = row.length > 5 ? 148 : 172;
    const x = W / 2 + (n.col - (row.length - 1) / 2) * spacing;
    const y = H - 44 - n.floor * 44;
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
      <circle r="24"/><text class="node-icon" y="2">${n.done ? '✓' : kind.icon}</text>
      <text class="node-label" y="40">${kind.name}</text></g>`;
  }
  const here = run.at ? ROOM_KINDS[nodeById(run.map, run.at).kind].name : 'Orchard Gate';
  return `<main class="screen map-screen">
    <h2>🗺 The Orchard Road — 34 rooms, pick your next</h2>
    <p class="sub">You are at <b>${here}</b>. Glowing rooms are reachable; the crown is Old Blightback — the run ends there.</p>
    <svg class="map" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>
    <div class="legend">${Object.values(ROOM_KINDS).map((k) =>
      `<span>${k.icon} <b>${k.name}</b> — ${k.hint}</span>`).join('')}</div>
    ${logHtml(run)}
    ${scaleStrip()}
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
      ${enemySvg(e, e.tier === 'boss' ? 152 : 116)}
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
  const fc = incomingForecast(run);
  const forecast = c.over ? '' : `<div class="forecast ${fc.take > 0 ? 'danger' : 'safe'}">
    ⚔ <b>Incoming ${fc.incoming}</b>${fc.parts.length ? ` (${fc.parts.join(' · ')})` : ''}
    · 🛡 Block ${c.block} · ${fc.take > 0
      ? `♥ <b>you take ${fc.take}</b> — block or kill first`
      : '✅ <b>fully blocked</b> — attack freely'}
    · 🪘 combo ${'●'.repeat(Math.min(6, c.cardsThisTurn))}${'○'.repeat(Math.max(0, 6 - c.cardsThisTurn))}
    · 🏮 <b>Glow ${c.glow || 0}/5</b> ${'✦'.repeat(Math.min(5, c.glow || 0))}${'·'.repeat(Math.max(0, 5 - (c.glow || 0)))} </div>`;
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
        ${kancilSvg(122)}
        <div class="enemy-name">${keeperById(run.keeper).name}, ${keeperById(run.keeper).species}</div>
        <div class="hpbar hero-hp"><span style="width:${Math.round((run.hp / run.maxHp) * 100)}%"></span>
          <label>♥ ${run.hp}/${run.maxHp}</label></div>
        <div class="badges">${statusBadges([['🛡', c.block, 'Block'], ['💪', c.strength, 'Strength'],
          ['🌵', c.thorns, 'Thorns'], ['🌫', c.weak, 'Weak'], ['☠', c.poison, 'Poison']])}${powers}
          ${c.cardsThisTurn ? `<span class="badge combo">🪘 ${c.cardsThisTurn} played · combo live</span>` : ''}
          <span class="badge glow-badge">🏮 Glow ${c.glow || 0}/5</span></div>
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
    ${forecast}
    ${selected !== null ? '<p class="hint">Now click an enemy to strike it.</p>' : ''}
    ${scaleStrip()}
  </main>`;
}

// What the deck already is, so the draft choice is a build decision:
// type split, build-family tags present, average cost.
export function deckSynergy(run) {
  const types = { attack: 0, skill: 0, power: 0 };
  const tags = {}; let cost = 0;
  for (const e of run.deck) {
    const card = resolveCard(e);
    types[card.type]++; cost += card.cost;
    const tag = cardTag(card); tags[tag] = (tags[tag] || 0) + 1;
  }
  const tagLine = Object.entries(tags).sort((a, b) => b[1] - a[1])
    .map(([t, n]) => `${t} ×${n}`).join(' · ');
  return `<div class="synergy">🃏 <b>Your deck: ${run.deck.length} cards</b> —
    ⚔ ${types.attack} attacks · 🍃 ${types.skill} skills · ✦ ${types.power} powers ·
    avg cost ${(cost / Math.max(1, run.deck.length)).toFixed(1)}<br>${tagLine}</div>`;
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
    ${deckSynergy(run)}
    ${scaleStrip()}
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
    ${deckSynergy(run)}
    <p class="sub">Catalogue: ${CARDS.length} cards · ${ENEMIES.length} pests · ${RELICS.length} relics · ${TONICS.length} tonics · ${EVENTS.length} events exist in the orchard.</p>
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
