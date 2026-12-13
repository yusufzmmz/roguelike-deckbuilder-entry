// The orchard's pests: 15 named foes. Each has a readable intent cycle —
// the badge above its head always shows exactly what it will do next, so
// the player plans around it (block the big hit, race the buff, and so on).
// Intent kinds: atk (n damage), atk2 (n damage x2), block, buff (+Strength),
// weaken (player Weak), poison (player Poison), summon is left to the boss.

export const ENEMIES = [
  { id:'aphid', name:'Aphid Swarm', tier:'normal', hp:26, hue:95, shape:'swarm',
    blurb:'A green cloud that eats a leaf a second.',
    moves:[{k:'atk',n:5},{k:'atk2',n:3},{k:'buff',n:1},{k:'atk',n:7}] },
  { id:'bat', name:'Fruit Bat Bandit', tier:'normal', hp:34, hue:270, shape:'bat',
    blurb:'Steals mangoes and dignity, in that order.',
    moves:[{k:'atk',n:8},{k:'block',n:8},{k:'atk2',n:4},{k:'atk',n:10}] },
  { id:'beetle', name:'Horn Beetle', tier:'normal', hp:44, hue:25, shape:'beetle',
    blurb:'Armored, patient, and rude about fences.',
    moves:[{k:'block',n:10},{k:'atk',n:9},{k:'atk',n:12},{k:'buff',n:2}] },
  { id:'toad', name:'Mud Toad', tier:'normal', hp:38, hue:140, shape:'toad',
    blurb:'Its croak makes your hooves feel heavy.',
    moves:[{k:'weaken',n:2},{k:'atk',n:7},{k:'poison',n:3},{k:'atk',n:9}] },
  { id:'spider', name:'Weaver Spider', tier:'normal', hp:32, hue:320, shape:'spider',
    blurb:'Weaves nets across the lantern paths.',
    moves:[{k:'atk',n:6},{k:'poison',n:4},{k:'atk2',n:4},{k:'block',n:7}] },
  { id:'fungus', name:'Rot Fungus', tier:'normal', hp:48, hue:45, shape:'fungus',
    blurb:'Spores first, questions never.',
    moves:[{k:'poison',n:3},{k:'atk',n:8},{k:'buff',n:1},{k:'atk',n:11}] },
  { id:'boar', name:'Boar of Thorns', tier:'elite', hp:70, hue:350, shape:'boar',
    blurb:'Elite. Charges through hedges like they owe it money.',
    moves:[{k:'atk',n:12},{k:'buff',n:2},{k:'atk2',n:7},{k:'atk',n:16}] },
  { id:'heron', name:'Heron Duelist', tier:'elite', hp:60, hue:200, shape:'heron',
    blurb:'Elite. Fences with its beak. Never misses twice.',
    moves:[{k:'atk2',n:6},{k:'block',n:12},{k:'atk',n:15},{k:'weaken',n:2}] },
  { id:'myna', name:'Myna Thief', tier:'normal', hp:30, hue:45, shape:'bird',
    blurb:'Mimics your voice, then bills you for it.',
    moves:[{k:'atk',n:6},{k:'atk2',n:3},{k:'weaken',n:1},{k:'atk',n:9}] },
  { id:'snail', name:'Snail Knight', tier:'normal', hp:52, hue:160, shape:'snail',
    blurb:'Slow, armored, and honor-bound to block your path.',
    moves:[{k:'block',n:12},{k:'atk',n:8},{k:'block',n:8},{k:'atk',n:13}] },
  { id:'locust', name:'Locust Cloud', tier:'normal', hp:36, hue:70, shape:'swarm',
    blurb:'A hundred mouths with one appetite.',
    moves:[{k:'atk2',n:4},{k:'buff',n:1},{k:'atk',n:8},{k:'atk2',n:5}] },
  { id:'civet', name:'Civet Shadow', tier:'normal', hp:40, hue:280, shape:'cat',
    blurb:'You hear the coffee cherries, never the civet.',
    moves:[{k:'atk',n:10},{k:'weaken',n:2},{k:'atk2',n:5},{k:'poison',n:3}] },
  { id:'python', name:'Python Matriarch', tier:'elite', hp:78, hue:130, shape:'snake',
    blurb:'Elite. Coils around the oldest tree and squeezes the light out.',
    moves:[{k:'atk',n:11},{k:'poison',n:5},{k:'atk2',n:6},{k:'buff',n:2},{k:'atk',n:17}] },
  { id:'hornbill', name:'Hornbill Captain', tier:'elite', hp:66, hue:20, shape:'bird',
    blurb:'Elite. Commands the canopy watch with a beak like a siege ram.',
    moves:[{k:'atk2',n:6},{k:'buff',n:2},{k:'atk',n:15},{k:'block',n:10}] },
  { id:'king', name:'Old Blightback', tier:'boss', hp:104, hue:0, shape:'king',
    blurb:'BOSS. The boar king who blighted the orchard. End the run here — or be ended.',
    moves:[{k:'atk',n:12},{k:'buff',n:2},{k:'atk2',n:7},{k:'poison',n:4},{k:'atk',n:17},{k:'block',n:16}] },
];

export const enemyById = (id) => ENEMIES.find((e) => e.id === id);

export function intentLabel(move, strength) {
  const s = strength || 0;
  switch (move.k) {
    case 'atk': return { icon:'⚔', text:`Attacks for ${move.n + s}` };
    case 'atk2': return { icon:'⚔⚔', text:`Attacks ${move.n + s} ×2` };
    case 'block': return { icon:'🛡', text:`Blocks ${move.n}` };
    case 'buff': return { icon:'💪', text:`Gains ${move.n} Strength` };
    case 'weaken': return { icon:'🌫', text:`Weakens you ${move.n}` };
    case 'poison': return { icon:'☠', text:`Poisons you ${move.n}` };
    default: return { icon:'?', text:'Stares' };
  }
}

// Encounter tables by floor: early rooms are gentle, elites bite, the
// last room is always Old Blightback and ends the run one way or another.
export function encounterFor(kind, floor, rng) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return rng() < 0.65 ? ['king'] : ['king', 'aphid'];
  if (kind === 'elite') return rng() < 0.25
    ? [pick(['boar', 'heron', 'python', 'hornbill']), pick(['aphid', 'myna', 'locust'])]
    : [pick(['boar', 'heron', 'python', 'hornbill'])];
  if (floor <= 1) return [pick(['aphid', 'bat', 'toad', 'myna'])];
  if (floor <= 3) return rng() < 0.5
    ? [pick(['aphid', 'spider', 'locust']), pick(['bat', 'toad', 'myna'])]
    : [pick(['beetle', 'fungus', 'spider', 'snail', 'civet'])];
  return rng() < 0.65
    ? [pick(['beetle', 'fungus', 'snail', 'civet']), pick(['spider', 'bat', 'aphid', 'locust'])]
    : [pick(['fungus', 'beetle', 'civet'])];
}
