// Run state, seeded randomness, the 5 modes and the 18 run goals.
import { STARTER_DECK } from './cards.js';
import { buildMap } from './map.js';

// Small deterministic RNG so Daily Seed and screenshot seeds replay.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MODES = [
  { id:'run', name:'Orchard Run', icon:'🌳',
    text:'The classic climb: 21 rooms, one boss, permadeath. Draft a deck that ends Old Blightback.' },
  { id:'daily', name:'Daily Seed', icon:'📅',
    text:'Same seed for everyone today. Tougher pests (+15% HP), score chases the date.' },
  { id:'endless', name:'Endless Grove', icon:'♾',
    text:'Beat the boss and the grove regrows harder, forever. How deep can the lantern go?' },
  { id:'storm', name:'Storm Season', icon:'⛈',
    text:'Pests hit harder (+1 Strength, +25% HP) but every reward pays half again as much gold and score.' },
  { id:'pilgrim', name:'Lantern Pilgrim', icon:'🕯',
    text:'Start frail (60 HP) with a relic, two tonics and 120 gold. A head start with thin skin.' },
];

export const GOALS = [
  { id:'first', name:'First Harvest', text:'Win your first battle.' },
  { id:'elite', name:'Elite Pruner', text:'Defeat an elite pest.' },
  { id:'boss', name:'Orchard Keeper', text:'Defeat Old Blightback and end the run.' },
  { id:'deck20', name:'Thick Canopy', text:'Grow your deck to 20 cards.' },
  { id:'relic3', name:'Relic Gardener', text:'Hold 3 relics at once.' },
  { id:'poison', name:'Slow Venom', text:'Stack 15 Poison on one enemy.' },
  { id:'block30', name:'Bark Fortress', text:'Hold 30 Block in one turn.' },
  { id:'rich', name:'Mango Baron', text:'Hold 200 gold at once.' },
  { id:'flawless', name:'Untouched Leaves', text:'Win a battle taking no damage.' },
  { id:'upgrade', name:'Sharpened Tools', text:'Upgrade 3 cards in one run.' },
  { id:'deep', name:'Second Grove', text:'Reach loop 2 of Endless Grove.' },
  { id:'dailywin', name:'Daily Champion', text:'Win a Daily Seed run.' },
  { id:'combo6', name:'Drum Circle', text:'Play 6 cards in a single turn.' },
  { id:'relic5', name:'Relic Hoard', text:'Hold 5 relics at once.' },
  { id:'tonic3', name:'Sap Sommelier', text:'Drink 3 sap tonics in one run.' },
  { id:'deck25', name:'Whole Canopy', text:'Grow your deck to 25 cards.' },
  { id:'stormwin', name:'Storm Breaker', text:'Win a Storm Season run.' },
  { id:'execute', name:'Clean Finish', text:'Land an Execute bonus kill.' },
];

export function newRun(mode, seed) {
  const rng = mulberry32(seed);
  return {
    mode, seed, rng, loop: 1,
    hp: 80, maxHp: 80, gold: 60,
    deck: STARTER_DECK.map((c) => ({ ...c })),
    relics: [], tonics: ['red'],
    map: buildMap(rng), at: null, room: null,
    screen: 'map', combat: null, reward: null, shop: null, event: null,
    goalsDone: new Set(), upgrades: 0, battlesWon: 0, cardsPlayed: 0, tonicsUsed: 0,
    score: 0, log: ['Kancil lights the lantern. The orchard road forks ahead.'],
    over: null,
  };
}

export function note(run, text) {
  run.log.unshift(text);
  if (run.log.length > 6) run.log.length = 6;
}

export function completeGoal(run, id, floaters) {
  if (run.goalsDone.has(id)) return;
  run.goalsDone.add(id);
  const goal = GOALS.find((g) => g.id === id);
  note(run, `Goal complete: ${goal.name}!`);
  if (floaters) floaters.push({ text:`🏆 ${goal.name}`, cls:'goal', x:50, y:18 });
}

// Enemy HP scaling: deeper floors, Daily Seed, and Endless loops bite.
export function hpScale(run, floor) {
  let scale = 1 + floor * 0.05 + (run.loop - 1) * 0.35;
  if (run.mode === 'daily') scale *= 1.15;
  if (run.mode === 'storm') scale *= 1.25;
  return scale;
}
