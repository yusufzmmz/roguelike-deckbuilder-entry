// The orchard's pests: 36 named foes. Each has a readable intent cycle —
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
  { id:'mantis', name:'Mantis Duelist', tier:'normal', hp:36, hue:120, shape:'beetle',
    blurb:'Bows before it cuts you. Manners first, always.',
    moves:[{k:'atk2',n:4},{k:'block',n:6},{k:'atk',n:11},{k:'buff',n:1}] },
  { id:'crow', name:'Crow Pickpocket', tier:'normal', hp:30, hue:260, shape:'bird',
    blurb:'Your gold looks shinier from the canopy.',
    moves:[{k:'atk',n:6},{k:'weaken',n:1},{k:'atk2',n:3},{k:'atk',n:9}] },
  { id:'dartfrog', name:'Poison Dart Frog', tier:'normal', hp:28, hue:80, shape:'toad',
    blurb:'Tiny, jewel-bright, and absolutely not a snack.',
    moves:[{k:'poison',n:4},{k:'atk',n:5},{k:'poison',n:3},{k:'atk',n:8}] },
  { id:'sporecap', name:'Sporecap Elder', tier:'normal', hp:54, hue:100, shape:'fungus',
    blurb:'Older than the fence. The spores remember everything.',
    moves:[{k:'poison',n:3},{k:'block',n:10},{k:'atk',n:10},{k:'buff',n:1}] },
  { id:'foxfire', name:'Foxfire Fox', tier:'normal', hp:42, hue:15, shape:'cat',
    blurb:'Its tail-light leads travellers off the path, giggling.',
    moves:[{k:'atk',n:9},{k:'atk2',n:4},{k:'weaken',n:2},{k:'atk',n:12}] },
  { id:'pondeel', name:'Pond Eel', tier:'normal', hp:40, hue:190, shape:'snake',
    blurb:'The irrigation pond has opinions, and teeth.',
    moves:[{k:'atk',n:8},{k:'poison',n:3},{k:'atk2',n:5},{k:'block',n:8}] },
  { id:'mite', name:'Mite Matriarch', tier:'elite', hp:74, hue:10, shape:'spider',
    blurb:'Elite. A thousand children, all of them hungry.',
    moves:[{k:'poison',n:5},{k:'atk2',n:6},{k:'buff',n:2},{k:'atk',n:15}] },
  { id:'owl', name:'Owl Inquisitor', tier:'elite', hp:64, hue:230, shape:'bird',
    blurb:'Elite. It has read your deck. It is disappointed.',
    moves:[{k:'weaken',n:2},{k:'atk',n:13},{k:'block',n:12},{k:'atk2',n:7}] },
  { id:'stag', name:'Stag Warden', tier:'elite', hp:84, hue:35, shape:'beetle',
    blurb:'Elite. Antlers like a gate; the gate is closed.',
    moves:[{k:'block',n:14},{k:'atk',n:14},{k:'buff',n:2},{k:'atk2',n:8}] },
  { id:'glowmoth', name:'Glowmoth Herald', tier:'normal', hp:34, hue:55, shape:'bird',
    blurb:'It worships your lantern. Then it bites the hand holding it.',
    moves:[{k:'atk',n:7},{k:'buff',n:1},{k:'atk2',n:4},{k:'weaken',n:1}] },
  { id:'emberant', name:'Ember Ant Legion', tier:'normal', hp:38, hue:18, shape:'swarm',
    blurb:'Ten thousand tiny arsonists in formation.',
    moves:[{k:'atk2',n:4},{k:'atk',n:9},{k:'buff',n:1},{k:'atk2',n:5}] },
  { id:'moonmantis', name:'Moon Mantis', tier:'elite', hp:72, hue:210, shape:'beetle',
    blurb:'Elite. It duels by moonlight and keeps score.',
    moves:[{k:'atk2',n:7},{k:'block',n:10},{k:'atk',n:16},{k:'buff',n:2}] },
  { id:'sapwyrm', name:'Sap Wyrm', tier:'elite', hp:80, hue:150, shape:'snake',
    blurb:'Elite. It drinks the orchard dry, one tree a night.',
    moves:[{k:'poison',n:5},{k:'atk',n:13},{k:'atk2',n:6},{k:'buff',n:2},{k:'atk',n:18}] },
  { id:'duskowl2', name:'Dusk Herald', tier:'normal', hp:44, hue:250, shape:'bird',
    blurb:'It announces the night, then charges admission.',
    moves:[{k:'weaken',n:2},{k:'atk',n:10},{k:'atk2',n:5},{k:'block',n:9}] },
  { id:'thornstag2', name:'Blight Stag', tier:'elite', hp:88, hue:330, shape:'boar',
    blurb:'Elite. Blight grows from its antlers like black fruit.',
    moves:[{k:'block',n:12},{k:'atk',n:15},{k:'poison',n:4},{k:'atk2',n:8}] },
  { id:'embermoth', name:'Ember Moth', tier:'normal', hp:32, hue:30, shape:'bird',
    blurb:'It circles the lantern, then the keeper, then the throat.',
    moves:[{k:'atk',n:7},{k:'atk2',n:4},{k:'buff',n:1},{k:'atk',n:10}] },
  { id:'glowtoad', name:'Glow Toad', tier:'normal', hp:46, hue:90, shape:'toad',
    blurb:'Its glow is a warning label with legs.',
    moves:[{k:'poison',n:3},{k:'atk',n:9},{k:'block',n:9},{k:'atk',n:12}] },
  { id:'novabeetle', name:'Nova Beetle', tier:'elite', hp:76, hue:45, shape:'beetle',
    blurb:'Elite. Its shell stores sunlight and grudges.',
    moves:[{k:'block',n:12},{k:'atk',n:14},{k:'buff',n:2},{k:'atk2',n:7}] },
  { id:'duskpython', name:'Dusk Python', tier:'elite', hp:84, hue:280, shape:'snake',
    blurb:'Elite. The path narrows. So does your future.',
    moves:[{k:'atk',n:12},{k:'poison',n:5},{k:'atk2',n:7},{k:'atk',n:18}] },
  { id:'thornmyna', name:'Thorn Myna', tier:'normal', hp:34, hue:120, shape:'bird',
    blurb:'It repeats your last words in a mocking tone.',
    moves:[{k:'atk2',n:4},{k:'weaken',n:2},{k:'atk',n:10},{k:'buff',n:1}] },
  { id:'emberstag', name:'Ember Stag', tier:'elite', hp:90, hue:15, shape:'boar',
    blurb:'Elite. Antlers like a burning gate; the gate charges.',
    moves:[{k:'atk',n:15},{k:'block',n:12},{k:'atk2',n:8},{k:'buff',n:2}] },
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
    ? [pick(['boar', 'heron', 'python', 'hornbill', 'mite', 'owl', 'stag', 'moonmantis', 'sapwyrm', 'thornstag2', 'novabeetle', 'duskpython', 'emberstag']), pick(['aphid', 'myna', 'locust', 'crow', 'glowmoth', 'embermoth'])]
    : [pick(['boar', 'heron', 'python', 'hornbill', 'mite', 'owl', 'stag', 'moonmantis', 'sapwyrm', 'thornstag2', 'novabeetle', 'duskpython', 'emberstag'])];
  if (floor <= 1) return [pick(['aphid', 'bat', 'toad', 'myna', 'crow', 'dartfrog', 'glowmoth', 'embermoth'])];
  if (floor <= 3) return rng() < 0.5
    ? [pick(['aphid', 'spider', 'locust', 'mantis', 'emberant']), pick(['bat', 'toad', 'myna', 'foxfire', 'glowmoth'])]
    : [pick(['beetle', 'fungus', 'spider', 'snail', 'civet', 'sporecap', 'pondeel', 'duskowl2', 'glowtoad'])];
  return rng() < 0.65
    ? [pick(['beetle', 'fungus', 'snail', 'civet', 'foxfire', 'mantis', 'duskowl2', 'glowtoad']), pick(['spider', 'bat', 'aphid', 'locust', 'dartfrog', 'crow', 'emberant', 'thornmyna'])]
    : [pick(['fungus', 'beetle', 'civet', 'sporecap', 'pondeel', 'duskowl2', 'glowtoad'])];
}
