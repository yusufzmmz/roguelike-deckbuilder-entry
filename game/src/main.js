// Game controller: screens, room flow, rewards, market, rest, events,
// keyboard + mouse input, and deterministic screenshot setups (?shot=).
import { CARDS, RELICS, TONICS, cardById, resolveCard } from './cards.js';
import { nodeById } from './map.js';
import { newRun, note, completeGoal } from './state.js';
import { startCombat, playCard, endTurn, useTonic, shuffle } from './combat.js';
import { EVENTS } from './events.js';
import { sfx } from './audio.js';
import * as R from './render.js';

const app = document.getElementById('app');
let run = null;
let selected = null;
let deckOpen = false;
let selectedKeeper = 'kancil';
let best = Number(localStorage.getItem('kancil-best') || 0) || null;

function render() {
  let html = R.topBar(run);
  if (!run) html += R.menuScreen(best, selectedKeeper);
  else if (run.screen === 'map') html += R.mapScreen(run);
  else if (run.screen === 'combat') html += R.combatScreen(run, selected);
  else if (run.screen === 'reward') html += R.rewardScreen(run);
  else if (run.screen === 'shop') html += R.shopScreen(run);
  else if (run.screen === 'rest') html += R.restScreen(run);
  else if (run.screen === 'event') html += R.eventScreen(run);
  else if (run.screen === 'over') html += R.overScreen(run);
  if (deckOpen && run) html += R.deckOverlay(run);
  app.innerHTML = html;
}

const pick = (arr) => arr[Math.floor(run.rng() * arr.length)];
function randomCardEntry(rareBoost = 0) {
  const roll = run.rng();
  const rarity = roll < 0.08 + rareBoost ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
  const pool = CARDS.filter((c) => c.rarity === rarity);
  return { id: pick(pool).id, up: false };
}
function gainRelic() {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!pool.length) return null;
  const relic = pick(pool);
  run.relics.push(relic.id);
  if (relic.id === 'seed') { run.maxHp += 10; run.hp += 10; }
  if (relic.id === 'saddlebag') run.gold += 60;
  if (run.relics.length >= 3) completeGoal(run, 'relic3');
  if (run.relics.length >= 5) completeGoal(run, 'relic5');
  if (run.relics.length >= 8) completeGoal(run, 'relic8');
  return `${relic.icon} ${relic.name}`;
}
function gainTonic() {
  if (run.tonics.length >= (run.relics.includes('flask') ? 3 : 2)) return null;
  const tonic = pick(TONICS);
  run.tonics.push(tonic.id);
  return `${tonic.icon} ${tonic.name}`;
}

function startMode(mode) {
  const today = new Date();
  const seed = mode === 'daily'
    ? today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()
    : Math.floor(Math.random() * 1e9);
  run = newRun(mode, seed, selectedKeeper);
  if (mode === 'pilgrim') {
    run.maxHp = Math.min(60, run.maxHp); run.hp = run.maxHp; run.gold = 120;
    gainRelic(); gainTonic();
    note(run, 'The pilgrim starts frail, but the lantern is already lit.');
  }
  selected = null;
  sfx.win();
  render();
}

function enterRoom(id) {
  const node = nodeById(run.map, id);
  run.at = id;
  run.room = node;
  selected = null;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind, node.floor);
    if (run.stormBuff) { run.combat.strength += 2; run.stormBuff = false; }
    if (run.owlBuff) { run.combat.energy += 1; run.combat.maxEnergy += 1; run.owlBuff = false; }
    sfx.hit();
  } else if (node.kind === 'shop') {
    const relicPool = RELICS.filter((r) => !run.relics.includes(r.id));
    run.shop = {
      cards: [0, 1, 2].map(() => ({ entry: randomCardEntry(), price: 45 + Math.floor(run.rng() * 45) })),
      relic: relicPool.length ? pick(relicPool).id : null,
      relicPrice: 140, tonic: pick(TONICS).id, pruning: false,
    };
    run.screen = 'shop'; sfx.coin();
  } else if (node.kind === 'rest') {
    run.restUpgrading = false;
    run.screen = 'rest';
  } else if (node.kind === 'treasure') {
    const gold = 60 + Math.floor(run.rng() * 50);
    run.gold += gold;
    const relic = gainRelic();
    run.reward = { gold, relic: relic ? run.relics[run.relics.length - 1] : null,
      tonic: null, cards: [randomCardEntry(0.1), randomCardEntry(0.1), randomCardEntry(0.1)] };
    node.done = true;
    run.screen = 'reward'; sfx.coin();
    note(run, `Buried cache: +${gold} gold${relic ? ` and ${relic}` : ''}.`);
  } else if (node.kind === 'event') {
    run.event = pick(EVENTS);
    run.screen = 'event';
  }
  render();
}

function finishRoom() {
  if (run.room) run.room.done = true;
  run.screen = 'map';
  render();
}

function claimReward() {
  const c = run.combat;
  run.battlesWon++;
  completeGoal(run, 'first');
  if (c.kind === 'elite') { completeGoal(run, 'elite'); run.elitesDown = (run.elitesDown || 0) + 1;
    if (run.elitesDown >= 2) completeGoal(run, 'elite2');
    if (run.elitesDown >= 4) completeGoal(run, 'elite4'); }
  if (run.deck.length <= 12) completeGoal(run, 'lean');
  if (!c.tookDamage) completeGoal(run, 'flawless');
  let gold = c.kind === 'boss' ? 150 : c.kind === 'elite' ? 80 : 32 + Math.floor(run.rng() * 26);
  if (run.relics.includes('coin')) gold = Math.round(gold * 1.25);
  if (run.relics.includes('compass') && c.kind !== 'battle') gold += 30;
  if (run.mode === 'storm') gold = Math.round(gold * 1.5);
  if (run.mode === 'blightmoon') gold = Math.round(gold * 2);
  run.gold += gold;
  if (run.gold >= 200) completeGoal(run, 'rich');
  if (run.gold >= 350) completeGoal(run, 'gold500');
  run.hp = Math.min(run.maxHp, run.hp + 4 + (run.relics.includes('gourd') ? 4 : 0)); // lantern warmth
  run.score += gold + c.enemies.reduce((s, e) => s + e.maxHp, 0);
  const relic = (c.kind === 'elite' || c.kind === 'boss') ? gainRelic() : null;
  const tonic = run.rng() < 0.4 ? gainTonic() : null;
  run.reward = { gold, relic: relic ? run.relics[run.relics.length - 1] : null,
    tonic: tonic ? run.tonics[run.tonics.length - 1] : null,
    cards: [randomCardEntry(c.kind === 'boss' ? 0.3 : 0), randomCardEntry(), randomCardEntry()] };
  if (c.kind === 'boss') {
    completeGoal(run, 'boss');
    if (run.mode === 'daily') completeGoal(run, 'dailywin');
    if (run.mode === 'storm') completeGoal(run, 'stormwin');
    if (run.mode === 'blightmoon') completeGoal(run, 'blightwin');
    run.score += Math.round((500 + run.hp * 5) * (run.mode === 'storm' ? 1.5 : run.mode === 'blightmoon' ? 2 : 1));
    if (run.mode === 'endless') {
      run.loop++;
      if (run.loop >= 2) completeGoal(run, 'deep');
      run.map = newRun(run.mode, run.seed + run.loop * 7919).map;
      run.at = null; run.room = null;
      note(run, `Loop ${run.loop}: the grove regrows, thornier.`);
    }
  }
  run.screen = 'reward';
  sfx.win();
  render();
}

function draftCard(idx) {
  if (idx !== null) {
    const entry = run.reward.cards[idx];
    run.deck.push(entry);
    note(run, `Drafted ${resolveCard(entry).name}. Deck: ${run.deck.length} cards.`);
    if (run.deck.length >= 20) completeGoal(run, 'deck20');
    if (run.deck.length >= 25) completeGoal(run, 'deck25');
    if (run.deck.length >= 30) completeGoal(run, 'deck30');
    sfx.card();
  } else note(run, 'Skipped the draft. A lean deck draws its best cards oftener.');
  const wasBoss = run.room && run.room.kind === 'boss';
  run.reward = null;
  if (wasBoss && run.mode !== 'endless') {
    run.over = 'win'; run.screen = 'over';
    if (!best || run.score > best) { best = run.score; localStorage.setItem('kancil-best', String(best)); }
    render();
  } else finishRoom();
}

function gameOver() {
  run.over = 'lose';
  run.screen = 'over';
  run.score += run.battlesWon * 40 + run.goalsDone.size * 25;
  if (!best || run.score > best) { best = run.score; localStorage.setItem('kancil-best', String(best)); }
  sfx.lose();
  render();
}

const eventHelpers = {
  gainRelic, gainTonic,
  draftCard() {
    const entry = randomCardEntry(0.1);
    run.deck.push(entry);
    if (run.deck.length >= 20) completeGoal(run, 'deck20');
    if (run.deck.length >= 25) completeGoal(run, 'deck25');
    if (run.deck.length >= 30) completeGoal(run, 'deck30');
    return resolveCard(entry).name;
  },
};

function handle(action, idx) {
  if (action === 'keeper') { selectedKeeper = idx; sfx.click(); render(); return; }
  if (action === 'mode') return startMode(idx);
  if (!run) return;
  switch (action) {
    case 'room': enterRoom(idx); break;
    case 'card': {
      const entry = run.combat.hand[Number(idx)];
      const card = resolveCard(entry);
      const needsTarget = (card.dmg || card.poison || card.weak || card.vuln) && !card.dmgAll;
      if (needsTarget && run.combat.enemies.filter((e) => e.hp > 0).length > 1) {
        selected = selected === Number(idx) ? null : Number(idx);
        sfx.click(); render();
      } else {
        const target = run.combat.enemies.findIndex((e) => e.hp > 0);
        if (playCard(run, Number(idx), target)) sfx.card();
        selected = null; render();
      }
      break;
    }
    case 'enemy':
      if (selected !== null) {
        if (playCard(run, selected, Number(idx))) sfx.hit();
        selected = null; render();
      }
      break;
    case 'endturn': selected = null; endTurn(run); sfx.block(); render(); break;
    case 'tonic': {
      const tonic = TONICS.find((t) => t.id === run.tonics[Number(idx)]);
      useTonic(run, Number(idx), tonic); sfx.coin(); render(); break;
    }
    case 'claim': claimReward(); break;
    case 'gameover': gameOver(); break;
    case 'draft': draftCard(Number(idx)); break;
    case 'skipdraft': draftCard(null); break;
    case 'buycard': {
      const item = run.shop.cards[Number(idx)];
      if (item && run.gold >= item.price) {
        run.gold -= item.price; run.deck.push(item.entry);
        run.shop.cards.splice(Number(idx), 1);
        if (run.deck.length >= 20) completeGoal(run, 'deck20');
        if (run.deck.length >= 25) completeGoal(run, 'deck25');
    if (run.deck.length >= 30) completeGoal(run, 'deck30');
        note(run, `Bought ${resolveCard(item.entry).name}.`);
        sfx.coin();
      }
      render(); break;
    }
    case 'buyrelic':
      if (run.shop.relic && run.gold >= run.shop.relicPrice) {
        run.gold -= run.shop.relicPrice;
        run.relics.push(run.shop.relic);
        if (run.shop.relic === 'seed') { run.maxHp += 10; run.hp += 10; }
        if (run.shop.relic === 'saddlebag') run.gold += 60;
        if (run.relics.length >= 3) completeGoal(run, 'relic3');
        run.shop.relic = null; sfx.coin();
      }
      render(); break;
    case 'buytonic':
      if (run.gold >= 40 && run.tonics.length < (run.relics.includes('flask') ? 3 : 2)) {
        run.gold -= 40; run.tonics.push(run.shop.tonic);
        run.shop.tonic = null; sfx.coin();
      }
      render(); break;
    case 'prune': run.shop.pruning = true; render(); break;
    case 'prunecard':
      if (run.gold >= 50) {
        run.gold -= 50;
        const [gone] = run.deck.splice(Number(idx), 1);
        note(run, `Pruned ${resolveCard(gone).name} from the deck.`);
        run.shop.pruning = false; sfx.card();
      }
      render(); break;
    case 'leaveshop': finishRoom(); break;
    case 'restheal': {
      const heal = Math.round(run.maxHp * 0.3);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      note(run, `Slept by the lantern. +${heal} HP.`);
      sfx.win(); finishRoom(); break;
    }
    case 'restupgrade': run.restUpgrading = true; render(); break;
    case 'upgradecard': {
      const entry = run.deck[Number(idx)];
      if (entry && !entry.up) {
        entry.up = true; run.upgrades++;
        if (run.upgrades >= 3) completeGoal(run, 'upgrade');
        note(run, `Upgraded to ${resolveCard(entry).name}.`);
        sfx.win(); finishRoom();
      }
      break;
    }
    case 'eventchoice': {
      const choice = run.event.choices[Number(idx)];
      const line = choice.apply(run, eventHelpers);
      note(run, line);
      if (run.gold >= 200) completeGoal(run, 'rich');
  if (run.gold >= 350) completeGoal(run, 'gold500');
      sfx.coin(); finishRoom(); break;
    }
    case 'deck': deckOpen = true; render(); break;
    case 'closedeck': deckOpen = false; render(); break;
    case 'again': run = null; deckOpen = false; render(); break;
  }
}

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (el) handle(el.dataset.action, el.dataset.idx);
});
document.addEventListener('keydown', (ev) => {
  if (!run) return;
  const key = ev.key.toLowerCase();
  if (key === 'd') { deckOpen = !deckOpen; render(); }
  if (run.screen === 'combat' && !run.combat.over) {
    if (key === 'e') handle('endturn');
    const n = Number(key);
    if (n >= 1 && n <= run.combat.hand.length) handle('card', String(n - 1));
  }
});

// ---- Deterministic screenshot setups (real game states, seeded) ----
function shotSetup(kind) {
  run = newRun('run', 20261212);
  run.deck.push({ id:'novabrand', up:true }, { id:'everglow', up:false },
    { id:'lanternarc', up:false }, { id:'keeperoath', up:false },
    { id:'quake', up:false }, { id:'swarm', up:false },
    { id:'veil', up:true }, { id:'reaper', up:false }, { id:'bomb', up:false },
    { id:'armor', up:false }, { id:'moon', up:false }, { id:'spear', up:true },
    { id:'gale', up:false }, { id:'venomfang', up:false }, { id:'emberheart', up:false },
    { id:'secondwind', up:true }, { id:'thornburst', up:false }, { id:'frostgrove', up:false });
  run.relics = ['bell', 'lens', 'quiver', 'prism', 'mirror', 'whetstone', 'spectacles', 'glowjar', 'novaprism'];
  run.tonics = ['nova', 'black'];
  run.gold = 246; run.hp = 54;
  run.goalsDone = new Set(['first', 'elite', 'relic3', 'flawless', 'combo6', 'poison', 'rich', 'bigturn', 'power3']);
  if (kind === 'menu') { run = null; return; }
  if (kind === 'map') {
    run.map[0][1].done = true; run.map[1][1].done = true; run.map[2][2].done = true;
    run.at = run.map[2][2].id; run.room = run.map[2][2];
    run.screen = 'map';
    run.log = ['Elite defeated: Combo Prism won. The road forks — market, grove, or thorns?'];
    return;
  }
  if (kind === 'reward') {
    run.room = run.map[3][3];
    run.reward = { gold: 110, relic: 'novaprism', tonic: 'nova',
      cards: [{ id:'novabrand', up:false }, { id:'everglow', up:false }, { id:'novachant', up:false }] };
    run.screen = 'reward';
    note(run, 'Hornbill Captain down! Draft a rare card for the boss road.');
    return;
  }
  const boss = kind === 'boss';
  run.at = boss ? 'boss' : run.map[3][3].id;
  run.room = nodeById(run.map, run.at);
  startCombat(run, boss ? 'boss' : 'elite', boss ? 6 : 3);
  const c = run.combat;
  const foe = (id, name, tier, shape, hue, hp, maxHp, uid, poison, moveIdx, moves, extra = {}) =>
    ({ id, name, tier, shape, hue, hp, maxHp, uid, poison, moveIdx, moves,
       block: 0, weak: 0, vuln: 0, strength: 0, ...extra });
  if (!boss) { // three-pest elite tableau for the cover
    c.enemies = [
      foe('hornbill', 'Hornbill Captain', 'elite', 'bird', 20, 38, 72, 0, 9, 2,
        [{k:'atk2',n:6},{k:'buff',n:2},{k:'atk',n:15},{k:'block',n:10}], { vuln: 2 }),
      foe('spider', 'Weaver Spider', 'normal', 'spider', 320, 19, 32, 1, 6, 1,
        [{k:'atk',n:6},{k:'poison',n:4},{k:'atk2',n:4},{k:'block',n:7}]),
      foe('locust', 'Locust Cloud', 'normal', 'swarm', 70, 24, 40, 2, 0, 0,
        [{k:'atk2',n:4},{k:'buff',n:1},{k:'atk',n:8},{k:'atk2',n:5}]),
    ];
    c.hand = ['novabrand', 'lanternarc', 'glowstrike', 'veil', 'keeperoath']
      .map((id) => ({ id, up: id === 'veil' || id === 'novabrand' }));
    c.cardsThisTurn = 2;
  } else {
    c.enemies = [
      foe('king', 'Old Blightback', 'boss', 'king', 0, 96, 130, 0, 12, 4,
        [{k:'atk',n:12},{k:'buff',n:2},{k:'atk2',n:7},{k:'poison',n:4},{k:'atk',n:17},{k:'block',n:16}]),
      foe('aphid', 'Aphid Swarm', 'normal', 'swarm', 95, 18, 30, 1, 4, 0,
        [{k:'atk',n:5},{k:'atk2',n:3},{k:'buff',n:1},{k:'atk',n:7}]),
    ];
    c.hand = ['novabrand', 'lanternarc', 'everglow', 'dawnveil', 'sunspike']
      .map((id) => ({ id, up: id === 'dawnveil' || id === 'novabrand' }));
    c.cardsThisTurn = 1;
  }
  c.energy = 3; c.block = 14; c.strength = 2; c.turn = boss ? 6 : 4; c.glow = 4;
  c.powers = [{ id:'everglow', up:false }, { id:'emberheart', up:false }];
  c.discard = run.deck.slice(0, 7); c.exhausted = run.deck.slice(0, 2);
  c.floaters = [
    { text:'-18', cls:'hit', x:boss ? 62 : 54, y:15 },
    { text: boss ? '☠ POISON 12' : '☠ POISON 9', cls:'poison', x:boss ? 62 : 54, y:24 },
    { text:'+14 BLOCK', cls:'block', x:22, y:17 },
  ];
  run.screen = 'combat';
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) shotSetup(shot);
render();
