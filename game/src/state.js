// Run state, seeded randomness, the 6 modes, 38 run goals, 4 keepers.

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
    text:'The classic climb: 34 rooms, one boss, permadeath. Draft a deck that ends Old Blightback.' },
  { id:'daily', name:'Daily Seed', icon:'📅',
    text:'Same seed for everyone today. Tougher pests (+15% HP), score chases the date.' },
  { id:'endless', name:'Endless Grove', icon:'♾',
    text:'Beat the boss and the grove regrows harder, forever. How deep can the lantern go?' },
  { id:'storm', name:'Storm Season', icon:'⛈',
    text:'Pests hit harder (+1 Strength, +25% HP) but every reward pays half again as much gold and score.' },
  { id:'pilgrim', name:'Lantern Pilgrim', icon:'🕯',
    text:'Start frail (60 HP) with a relic, two tonics and 120 gold. A head start with thin skin.' },
  { id:'blightmoon', name:'Blight Moon', icon:'🌑',
    text:'The hard road: pests +35% HP and +1 Strength, but rewards pay double gold and score.' },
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
  { id:'bigturn', name:'Lantern Nova', text:'Deal 30 damage in a single turn.' },
  { id:'power3', name:'Three Lanterns Lit', text:'Hold 3 Powers in play at once.' },
  { id:'pierce', name:'Through the Bark', text:'Kill an enemy through its Block with Pierce.' },
  { id:'lean', name:'Lean and Mean', text:'Win a battle with a deck of 12 cards or fewer.' },
  { id:'gold500', name:'Orchard Tycoon', text:'Hold 350 gold at once.' },
  { id:'elite2', name:'Gatekeeper Bane', text:'Defeat 2 elite pests in one run.' },
  { id:'upgrade6', name:'Master Smith', text:'Upgrade 6 cards in one run.' },
  { id:'thorns', name:'Do Not Touch', text:'Hold 8 Thorns at once.' },
  { id:'nova1', name:'First Nova', text:'Fire a Lantern Nova (5 Glow).' },
  { id:'nova3', name:'Nova Season', text:'Fire 3 Lantern Novas in one run.' },
  { id:'glow10', name:'Fully Lit', text:'Gain 10 Glow in a single turn.' },
  { id:'retain', name:'Patient Hunter', text:'Win a battle holding a Retain card.' },
  { id:'blightwin', name:'Moonbreaker', text:'Win a Blight Moon run.' },
  { id:'keeper4', name:'Four Keepers', text:'Win a battle as Musang the Glow-Keeper.' },
  { id:'nova5', name:'Nova Habit', text:'Fire 5 Lantern Novas in one run.' },
  { id:'deck30', name:'Living Canopy', text:'Grow your deck to 30 cards.' },
  { id:'relic8', name:'Relic Vault', text:'Hold 8 relics at once.' },
  { id:'elite4', name:'Elite Scourge', text:'Defeat 4 elite pests in one run.' },
  { id:'bigturn50', name:'Supernova Turn', text:'Deal 50 damage in a single turn.' },
  { id:'glow15', name:'Blinding', text:'Gain 15 Glow in a single turn.' },
];

// Four playable keepers, each with its own starter deck and passive —
// the run's build starts before the first room.
export const KEEPERS = [
  { id:'kancil', name:'Kancil', species:'Mouse-Deer Lantern Keeper', icon:'🦌', hp:80,
    passive:'Lantern Heart — start each fight with 4 Block.',
    deck:['jab','jab','jab','jab','guard','guard','guard','guard','swing','pouch'] },
  { id:'bajing', name:'Bajing', species:'Squirrel Venom-Tail', icon:'🐿', hp:72,
    passive:'Venom Tail — enemies start each fight with 2 Poison.',
    deck:['lash','lash','dart','twinfang','snare','guard','guard','jab','pouch','flurry'] },
  { id:'kukang', name:'Kukang', species:'Slow Loris Bark-Skin', icon:'🦥', hp:92,
    passive:'Bark Skin — start each fight with 3 Thorns.',
    deck:['guard','guard','wall','thornmantle','armor','charge','jab','jab','glow','pouch'] },
  { id:'musang', name:'Musang', species:'Civet Glow-Keeper', icon:'🦝', hp:76,
    passive:'Glow-Keeper — start each fight with 2 Glow; Nova comes early.',
    deck:['glowstrike','glowstrike','kindle','wispbite','lanternoil','guard','guard','jab','pouch','sparks'] },
];
export const keeperById = (id) => KEEPERS.find((k) => k.id === id) || KEEPERS[0];

export function newRun(mode, seed, keeperId = 'kancil') {
  const rng = mulberry32(seed);
  const keeper = keeperById(keeperId);
  return {
    mode, seed, rng, loop: 1, keeper: keeper.id,
    hp: keeper.hp, maxHp: keeper.hp, gold: 60,
    deck: keeper.deck.map((id) => ({ id, up: false })),
    relics: [], tonics: ['red'],
    map: buildMap(rng), at: null, room: null,
    screen: 'map', combat: null, reward: null, shop: null, event: null,
    goalsDone: new Set(), upgrades: 0, battlesWon: 0, cardsPlayed: 0, tonicsUsed: 0,
    score: 0, novas: 0, log: [`${keeper.name} lights the lantern. The orchard road forks ahead.`],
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
  if (run.mode === 'blightmoon') scale *= 1.35;
  return scale;
}
