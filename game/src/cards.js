// Card catalogue: 66 named cards in three families. Every card is data;
// combat.js interprets the effect fields, so a new card is one line here.
// Fields: cost, type, rarity, icon, text, then any of dmg / hits / dmgAll /
// block / draw / energy / poison / poisonAll / weak / weakAll / vuln /
// strength / heal / thorns / gold / exhaust, plus the combo family:
// combo (bonus damage when it is not the first card played this turn),
// pierce (damage ignores enemy Block), execute (bonus damage to a foe
// below half HP). `up` overrides fields when the card is upgraded at a
// rest site (name gains a +).

export const CARDS = [
  // ---- Attacks (30) ----
  { id:'jab', name:'Hoof Jab', cost:1, type:'attack', rarity:'starter', icon:'⚔', text:'Deal 6 damage.', dmg:6, up:{dmg:9, text:'Deal 9 damage.'} },
  { id:'swing', name:'Lantern Swing', cost:2, type:'attack', rarity:'starter', icon:'🏮', text:'Deal 11 damage.', dmg:11, up:{dmg:15, text:'Deal 15 damage.'} },
  { id:'lash', name:'Thorn Lash', cost:1, type:'attack', rarity:'common', icon:'🌿', text:'Deal 4 damage. Apply 3 Poison.', dmg:4, poison:3, up:{dmg:6, poison:5, text:'Deal 6 damage. Apply 5 Poison.'} },
  { id:'slam', name:'Bramble Slam', cost:2, type:'attack', rarity:'common', icon:'🪵', text:'Deal 8 damage. Apply 2 Vulnerable.', dmg:8, vuln:2, up:{dmg:11, vuln:3, text:'Deal 11 damage. Apply 3 Vulnerable.'} },
  { id:'scatter', name:'Seed Scatter', cost:1, type:'attack', rarity:'common', icon:'🌰', text:'Deal 3 damage 3 times.', dmg:3, hits:3, up:{dmg:4, text:'Deal 4 damage 3 times.'} },
  { id:'mortar', name:'Mango Mortar', cost:2, type:'attack', rarity:'uncommon', icon:'🥭', text:'Deal 14 damage.', dmg:14, up:{dmg:19, text:'Deal 19 damage.'} },
  { id:'whip', name:'Vine Whip', cost:1, type:'attack', rarity:'common', icon:'🪢', text:'Deal 5 damage. Draw 1 card.', dmg:5, draw:1, up:{dmg:8, text:'Deal 8 damage. Draw 1 card.'} },
  { id:'charge', name:'Antler Charge', cost:2, type:'attack', rarity:'uncommon', icon:'🦌', text:'Deal 9 damage. Gain 6 Block.', dmg:9, block:6, up:{dmg:12, block:9, text:'Deal 12 damage. Gain 9 Block.'} },
  { id:'flurry', name:'Firefly Flurry', cost:0, type:'attack', rarity:'common', icon:'✨', text:'Deal 3 damage.', dmg:3, up:{dmg:5, text:'Deal 5 damage.'} },
  { id:'quake', name:'Rootquake', cost:3, type:'attack', rarity:'rare', icon:'🌳', text:'Deal 16 damage to ALL enemies.', dmgAll:16, up:{dmgAll:22, text:'Deal 22 damage to ALL enemies.'} },
  { id:'siphon', name:'Sap Siphon', cost:1, type:'attack', rarity:'uncommon', icon:'🍯', text:'Deal 7 damage. Heal 3 HP.', dmg:7, heal:3, up:{dmg:10, heal:5, text:'Deal 10 damage. Heal 5 HP.'} },
  { id:'shears', name:'Pruning Shears', cost:1, type:'attack', rarity:'common', icon:'✂', text:'Deal 8 damage.', dmg:8, up:{dmg:11, text:'Deal 11 damage.'} },
  { id:'bomb', name:'Moonfruit Bomb', cost:2, type:'attack', rarity:'uncommon', icon:'🌕', text:'Deal 10 damage to ALL. Apply 1 Weak to ALL.', dmgAll:10, weakAll:1, up:{dmgAll:14, text:'Deal 14 damage to ALL. Apply 1 Weak to ALL.'} },
  { id:'quill', name:'Quill Volley', cost:1, type:'attack', rarity:'uncommon', icon:'🦔', text:'Deal 2 damage 4 times.', dmg:2, hits:4, up:{dmg:3, text:'Deal 3 damage 4 times.'} },
  { id:'axe', name:'Orchard Axe', cost:3, type:'attack', rarity:'rare', icon:'🪓', text:'Deal 22 damage.', dmg:22, up:{dmg:30, text:'Deal 30 damage.'} },
  { id:'dart', name:'Dewdrop Dart', cost:0, type:'attack', rarity:'common', icon:'💧', text:'Deal 2 damage. Apply 2 Poison.', dmg:2, poison:2, up:{dmg:3, poison:4, text:'Deal 3 damage. Apply 4 Poison.'} },
  { id:'tangle', name:'Tanglevine', cost:1, type:'attack', rarity:'common', icon:'🕸', text:'Deal 5 damage. Apply 2 Weak.', dmg:5, weak:2, up:{dmg:7, weak:3, text:'Deal 7 damage. Apply 3 Weak.'} },
  { id:'reaper', name:'Harvest Reaper', cost:2, type:'attack', rarity:'rare', icon:'🌾', text:'Deal 12 damage. Gain 15 gold.', dmg:12, gold:15, up:{dmg:16, gold:25, text:'Deal 16 damage. Gain 25 gold.'} },
  { id:'star', name:'Starfruit Star', cost:1, type:'attack', rarity:'common', icon:'⭐', text:'Deal 7 damage. Apply 1 Vulnerable.', dmg:7, vuln:1, up:{dmg:10, vuln:2, text:'Deal 10 damage. Apply 2 Vulnerable.'} },
  { id:'spear', name:'Bamboo Spear', cost:1, type:'attack', rarity:'uncommon', icon:'🎋', text:'Deal 9 damage. Exhaust.', dmg:9, exhaust:true, up:{dmg:13, text:'Deal 13 damage. Exhaust.'} },
  { id:'secondwind', name:'Second Harvest', cost:1, type:'attack', rarity:'common', icon:'🌻', text:'Deal 5 damage. Combo: +6 damage.', dmg:5, combo:6, up:{dmg:7, combo:9, text:'Deal 7 damage. Combo: +9 damage.'} },
  { id:'needle', name:'Thorn Needle', cost:1, type:'attack', rarity:'uncommon', icon:'📌', text:'Deal 8 damage. Pierce: ignores Block.', dmg:8, pierce:true, up:{dmg:12, text:'Deal 12 damage. Pierce: ignores Block.'} },
  { id:'finisher', name:'Orchard Finisher', cost:2, type:'attack', rarity:'uncommon', icon:'🍎', text:'Deal 9 damage. Execute: +10 below half HP.', dmg:9, execute:10, up:{dmg:12, execute:14, text:'Deal 12 damage. Execute: +14 below half HP.'} },
  { id:'drumbeat', name:'Drumbeat Strike', cost:0, type:'attack', rarity:'common', icon:'🪘', text:'Deal 2 damage. Combo: draw 1 card.', dmg:2, comboDraw:1, up:{dmg:4, text:'Deal 4 damage. Combo: draw 1 card.'} },
  { id:'caltrops', name:'Seed Caltrops', cost:1, type:'attack', rarity:'common', icon:'🌰', text:'Deal 4 damage to ALL. Apply 2 Poison to ALL.', dmgAll:4, poisonAll:2, up:{dmgAll:6, poisonAll:3, text:'Deal 6 damage to ALL. Apply 3 Poison to ALL.'} },
  { id:'riposte', name:'Lantern Riposte', cost:1, type:'attack', rarity:'uncommon', icon:'🏮', text:'Deal 6 damage. Gain Block equal to damage dealt.', dmg:6, blockFromDmg:true, up:{dmg:9, text:'Deal 9 damage. Gain Block equal to damage dealt.'} },
  { id:'gale', name:'Gale of Petals', cost:2, type:'attack', rarity:'rare', icon:'🌸', text:'Deal 5 damage 3 times. Combo: +1 hit.', dmg:5, hits:3, comboHits:1, up:{dmg:6, text:'Deal 6 damage 3 times. Combo: +1 hit.'} },
  { id:'venomfang', name:'Venom Fang', cost:2, type:'attack', rarity:'rare', icon:'🐍', text:'Deal 8 damage. Double the target Poison.', dmg:8, doublePoison:true, up:{dmg:11, text:'Deal 11 damage. Double the target Poison.'} },
  { id:'sunlance', name:'Sunbeam Lance', cost:3, type:'attack', rarity:'rare', icon:'🌞', text:'Deal 18 damage. Pierce: ignores Block.', dmg:18, pierce:true, up:{dmg:26, text:'Deal 26 damage. Pierce: ignores Block.'} },
  { id:'twinfang', name:'Twin Fang', cost:1, type:'attack', rarity:'common', icon:'🦷', text:'Deal 4 damage twice. Combo: +2 Poison.', dmg:4, hits:2, comboPoison:2, up:{dmg:5, comboPoison:3, text:'Deal 5 damage twice. Combo: +3 Poison.'} },
  // ---- Skills (25) ----
  { id:'guard', name:'Leaf Guard', cost:1, type:'skill', rarity:'starter', icon:'🍃', text:'Gain 5 Block.', block:5, up:{block:8, text:'Gain 8 Block.'} },
  { id:'wall', name:'Bark Wall', cost:2, type:'skill', rarity:'common', icon:'🧱', text:'Gain 11 Block.', block:11, up:{block:16, text:'Gain 16 Block.'} },
  { id:'pouch', name:'Seed Pouch', cost:1, type:'skill', rarity:'starter', icon:'👝', text:'Draw 2 cards.', draw:2, up:{draw:3, text:'Draw 3 cards.'} },
  { id:'rain', name:'Rain Dance', cost:1, type:'skill', rarity:'uncommon', icon:'🌧', text:'Gain 1 Energy. Draw 1 card.', energy:1, draw:1, up:{energy:2, text:'Gain 2 Energy. Draw 1 card.'} },
  { id:'compost', name:'Compost Heap', cost:0, type:'skill', rarity:'common', icon:'♻', text:'Draw 1 card. Exhaust.', draw:1, exhaust:true, up:{draw:2, text:'Draw 2 cards. Exhaust.'} },
  { id:'glow', name:'Lantern Glow', cost:1, type:'skill', rarity:'common', icon:'🕯', text:'Gain 4 Block. Draw 1 card.', block:4, draw:1, up:{block:7, text:'Gain 7 Block. Draw 1 card.'} },
  { id:'net', name:'Mosquito Net', cost:1, type:'skill', rarity:'common', icon:'🥅', text:'Gain 6 Block. Apply 1 Weak to ALL.', block:6, weakAll:1, up:{block:9, text:'Gain 9 Block. Apply 1 Weak to ALL.'} },
  { id:'healrain', name:'Healing Rain', cost:2, type:'skill', rarity:'uncommon', icon:'💦', text:'Heal 6 HP.', heal:6, up:{heal:10, text:'Heal 10 HP.'} },
  { id:'armor', name:'Root Armor', cost:2, type:'skill', rarity:'uncommon', icon:'🛡', text:'Gain 8 Block and 2 Thorns.', block:8, thorns:2, up:{block:12, thorns:3, text:'Gain 12 Block and 3 Thorns.'} },
  { id:'pollen', name:'Pollen Cloud', cost:1, type:'skill', rarity:'common', icon:'🌼', text:'Apply 2 Weak to ALL enemies.', weakAll:2, up:{weakAll:3, text:'Apply 3 Weak to ALL enemies.'} },
  { id:'dew', name:'Dew Shield', cost:0, type:'skill', rarity:'common', icon:'🔷', text:'Gain 3 Block.', block:3, up:{block:6, text:'Gain 6 Block.'} },
  { id:'mapcard', name:'Orchard Map', cost:1, type:'skill', rarity:'uncommon', icon:'🗺', text:'Draw 2 cards. Gain 1 Energy.', draw:2, energy:1, up:{draw:3, text:'Draw 3 cards. Gain 1 Energy.'} },
  { id:'fert', name:'Fertilizer', cost:1, type:'skill', rarity:'uncommon', icon:'💪', text:'Gain 1 Strength.', strength:1, up:{strength:2, text:'Gain 2 Strength.'} },
  { id:'moon', name:'Moonlight', cost:2, type:'skill', rarity:'rare', icon:'🌙', text:'Gain 2 Energy. Draw 2 cards.', energy:2, draw:2, up:{energy:3, text:'Gain 3 Energy. Draw 2 cards.'} },
  { id:'snare', name:'Snare Trap', cost:1, type:'skill', rarity:'common', icon:'🪤', text:'Apply 5 Poison.', poison:5, up:{poison:8, text:'Apply 8 Poison.'} },
  { id:'veil', name:'Canopy Veil', cost:2, type:'skill', rarity:'rare', icon:'🌲', text:'Gain 10 Block. Draw 1 card.', block:10, draw:1, up:{block:15, draw:2, text:'Gain 15 Block. Draw 2 cards.'} },
  { id:'secondlook', name:'Second Look', cost:0, type:'skill', rarity:'common', icon:'👀', text:'Draw 1 card. Combo: gain 1 Energy.', draw:1, comboEnergy:1, up:{draw:2, text:'Draw 2 cards. Combo: gain 1 Energy.'} },
  { id:'thornwall', name:'Thornwall', cost:2, type:'skill', rarity:'uncommon', icon:'🌵', text:'Gain 9 Block and 4 Thorns.', block:9, thorns:4, up:{block:13, thorns:6, text:'Gain 13 Block and 6 Thorns.'} },
  { id:'feast', name:'Harvest Feast', cost:2, type:'skill', rarity:'uncommon', icon:'🧺', text:'Heal 5 HP. Draw 2 cards.', heal:5, draw:2, up:{heal:8, draw:3, text:'Heal 8 HP. Draw 3 cards.'} },
  { id:'smokescreen', name:'Pollen Screen', cost:1, type:'skill', rarity:'common', icon:'🌫', text:'Gain 5 Block. Apply 2 Weak to ALL.', block:5, weakAll:2, up:{block:8, weakAll:3, text:'Gain 8 Block. Apply 3 Weak to ALL.'} },
  { id:'deepbreath', name:'Deep Breath', cost:1, type:'skill', rarity:'uncommon', icon:'🍃', text:'Gain 2 Energy. Exhaust.', energy:2, exhaust:true, up:{energy:3, text:'Gain 3 Energy. Exhaust.'} },
  { id:'graft', name:'Grafting Knife', cost:1, type:'skill', rarity:'rare', icon:'🔪', text:'Gain 1 Strength. Draw 2 cards.', strength:1, draw:2, up:{strength:2, text:'Gain 2 Strength. Draw 2 cards.'} },
  { id:'mistveil', name:'Mist Veil', cost:1, type:'skill', rarity:'common', icon:'🌁', text:'Gain 7 Block. Combo: +5 Block.', block:7, comboBlock:5, up:{block:10, comboBlock:8, text:'Gain 10 Block. Combo: +8 Block.'} },
  { id:'toxinfog', name:'Toxin Fog', cost:2, type:'skill', rarity:'uncommon', icon:'☁', text:'Apply 6 Poison to ALL enemies.', poisonAll:6, up:{poisonAll:9, text:'Apply 9 Poison to ALL enemies.'} },
  { id:'lanternfest', name:'Lantern Festival', cost:3, type:'skill', rarity:'rare', icon:'🎆', text:'Draw 3 cards. Gain 2 Energy. Heal 4 HP.', draw:3, energy:2, heal:4, up:{draw:4, heal:7, text:'Draw 4 cards. Gain 2 Energy. Heal 7 HP.'} },
  // ---- Powers (11): stay in play for the whole fight ----
  { id:'swarm', name:'Firefly Swarm', cost:2, type:'power', rarity:'uncommon', icon:'🪰', text:'Power: at turn start, apply 2 Poison to ALL.', power:'swarm', up:{text:'Power: at turn start, apply 3 Poison to ALL.'} },
  { id:'banyan', name:'Ancient Banyan', cost:3, type:'power', rarity:'rare', icon:'🌴', text:'Power: gain 4 Block at turn start.', power:'banyan', up:{text:'Power: gain 6 Block at turn start.'} },
  { id:'crown', name:'Thorn Crown', cost:2, type:'power', rarity:'uncommon', icon:'👑', text:'Power: gain 3 Thorns.', power:'crown', up:{text:'Power: gain 5 Thorns.'} },
  { id:'solar', name:'Solar Leaves', cost:2, type:'power', rarity:'rare', icon:'☀', text:'Power: gain 1 extra Energy each turn.', power:'solar', up:{text:'Power: gain 1 extra Energy and draw 1 each turn.'} },
  { id:'bees', name:'Bee Alliance', cost:2, type:'power', rarity:'uncommon', icon:'🐝', text:'Power: deal 2 damage to ALL at turn start.', power:'bees', up:{text:'Power: deal 4 damage to ALL at turn start.'} },
  { id:'roots', name:'Deep Roots', cost:2, type:'power', rarity:'uncommon', icon:'🫚', text:'Power: heal 2 HP at turn start.', power:'roots', up:{text:'Power: heal 4 HP at turn start.'} },
  { id:'monsoon', name:'Monsoon Blessing', cost:2, type:'power', rarity:'uncommon', icon:'🌊', text:'Power: gain 3 Block and draw 1 at turn start.', power:'monsoon', up:{text:'Power: gain 5 Block and draw 1 at turn start.'} },
  { id:'emberheart', name:'Ember Heart', cost:2, type:'power', rarity:'rare', icon:'🔥', text:'Power: gain 1 Strength every turn.', power:'emberheart', up:{text:'Power: gain 1 Strength and 4 Block every turn.'} },
  { id:'thornfield', name:'Thorn Field', cost:2, type:'power', rarity:'uncommon', icon:'🌾', text:'Power: deal 3 damage to ALL at turn end.', power:'thornfield', up:{text:'Power: deal 5 damage to ALL at turn end.'} },
  { id:'nightmarket', name:'Night Market', cost:1, type:'power', rarity:'uncommon', icon:'🎪', text:'Power: gain 8 gold at turn start.', power:'nightmarket', up:{text:'Power: gain 14 gold at turn start.'} },
  { id:'oldgrowth', name:'Old Growth', cost:3, type:'power', rarity:'rare', icon:'🌳', text:'Power: your Block no longer falls at turn start.', power:'oldgrowth', up:{text:'Power: Block stays, and gain 3 Block at turn start.'} },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);

// A deck entry is {id, up}; resolve it to the printed card.
export function resolveCard(entry) {
  const base = cardById(entry.id);
  if (!entry.up) return { ...base, up: false };
  return { ...base, ...base.up, name: base.name + '+', up: true };
}

export const STARTER_DECK = [
  'jab', 'jab', 'jab', 'jab', 'guard', 'guard', 'guard', 'guard', 'swing', 'pouch',
].map((id) => ({ id, up: false }));

// 18 named relics: passive run-long bonuses, won from elites and treasure.
export const RELICS = [
  { id:'bell', name:'Brass Bell', icon:'🔔', text:'Start each fight with 4 Block.' },
  { id:'gourd', name:'Rain Gourd', icon:'🍶', text:'Heal 4 HP after each battle.' },
  { id:'quiver', name:'Thorn Quiver', icon:'🏹', text:'Your first attack each fight deals +4.' },
  { id:'lens', name:'Firefly Lens', icon:'🔍', text:'Draw 1 extra card on turn 1.' },
  { id:'coin', name:'Mango Coin', icon:'🪙', text:'Gain 25% more gold.' },
  { id:'boot', name:'Mud Boots', icon:'🥾', text:'Gain 1 Energy on turn 1.' },
  { id:'seed', name:'Golden Seed', icon:'🌱', text:'Max HP +10 (heal 10 now).' },
  { id:'fan', name:'Palm Fan', icon:'🪭', text:'Enemies start with 1 Weak.' },
  { id:'jar', name:'Honey Jar', icon:'🍯', text:'Tonics heal/damage 50% more.' },
  { id:'stone', name:'River Stone', icon:'🪨', text:'Block cards give +2 Block.' },
  { id:'kite', name:'Paper Kite', icon:'🪁', text:'Start each fight with 1 Strength.' },
  { id:'drum', name:'Bamboo Drum', icon:'🥁', text:'Every 3rd card each turn costs 0.' },
  { id:'prism', name:'Combo Prism', icon:'🔮', text:'Combo damage bonuses are +3 stronger.' },
  { id:'anchor', name:'Root Anchor', icon:'⚓', text:'Start each fight with 3 Thorns.' },
  { id:'compass', name:'Grove Compass', icon:'🧭', text:'Elites and the boss drop +30 gold.' },
  { id:'mirror', name:'Mirror Leaf', icon:'🪞', text:'Enemies start each fight Vulnerable 1.' },
  { id:'flask', name:'Bottomless Flask', icon:'🧴', text:'Carry 3 sap tonics instead of 2.' },
  { id:'firecrown', name:'Firefly Crown', icon:'👑', text:'Power cards cost 1 less Energy.' },
];

// 8 sap tonics: one-use bottles, 2 slots (3 with the Bottomless Flask).
export const TONICS = [
  { id:'red', name:'Red Sap', icon:'🧪', text:'Heal 12 HP.', heal:12 },
  { id:'amber', name:'Amber Sap', icon:'🫙', text:'Gain 2 Energy.', energy:2 },
  { id:'green', name:'Green Sap', icon:'🍵', text:'Gain 12 Block.', block:12 },
  { id:'violet', name:'Violet Sap', icon:'⚗', text:'Apply 8 Poison to ALL.', poisonAll:8 },
  { id:'clear', name:'Clear Sap', icon:'💧', text:'Draw 3 cards.', draw:3 },
  { id:'gold', name:'Gold Sap', icon:'✨', text:'Gain 1 Strength.', strength:1 },
  { id:'pink', name:'Pink Sap', icon:'🌸', text:'Apply 2 Weak and 2 Vulnerable to ALL.', weakAll:2, vulnAll:2 },
  { id:'black', name:'Black Sap', icon:'🖤', text:'Deal 14 damage to ALL enemies.', dmgAll:14 },
];
