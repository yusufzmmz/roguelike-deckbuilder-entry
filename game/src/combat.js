// Combat engine: energy, hand, block, poison, intents, and the v4
// Lantern Glow engine — Glow cards charge the lantern; every 5 Glow
// fires a Lantern Nova (damage to ALL); Retain cards stay in hand. Pure state
// transitions — render.js draws whatever this leaves behind, and every
// hit pushes a floater so damage numbers land on screen.
import { resolveCard } from './cards.js';
import { enemyById, encounterFor } from './enemies.js';
import { hpScale, note, completeGoal } from './state.js';

const has = (run, id) => run.relics.includes(id);

export function shuffle(run, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(run.rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function startCombat(run, kind, floor) {
  const ids = encounterFor(kind, floor, run.rng);
  const enemies = ids.map((id, i) => {
    const def = enemyById(id);
    const hp = Math.round(def.hp * hpScale(run, floor));
    return { ...def, uid: i, hp, maxHp: hp, block: 0, poison: (has(run, 'emberlantern') ? 3 : 0) + (run.keeper === 'bajing' ? 2 : 0),
      weak: has(run, 'fan') ? 1 : 0, vuln: has(run, 'mirror') ? 1 : 0,
      strength: (run.mode === 'storm' || run.mode === 'blightmoon' ? 1 : 0) + (run.feastBuff ? 1 : 0),
      moveIdx: Math.floor(run.rng() * def.moves.length) };
  });
  run.combat = {
    kind, floor, enemies, turn: 1,
    drawPile: shuffle(run, run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 3 + (has(run, 'boot') ? 1 : 0), maxEnergy: 3,
    block: (has(run, 'bell') ? 4 : 0) + (has(run, 'dawnstone') ? 6 : 0) + (run.keeper === 'kancil' ? 4 : 0),
    strength: (has(run, 'kite') ? 1 : 0) + (has(run, 'embercrown') ? 1 : 0),
    glow: (has(run, 'glowjar') ? 2 : 0) + (has(run, 'retainsatchel') ? 1 : 0)
      + (has(run, 'embercrown') ? 1 : 0) + (has(run, 'dawnstone') ? 1 : 0)
      + (has(run, 'emberboots') ? 1 : 0) + (run.keeper === 'musang' ? 2 : 0),
    glowThisTurn: 0,
    thorns: (has(run, 'anchor') ? 3 : 0) + (has(run, 'thornboots') ? 2 : 0)
      + (has(run, 'emberboots') ? 2 : 0)
      + (run.keeper === 'kukang' ? 3 : 0), weak: 0, poison: 0, powers: [],
    cardsThisTurn: 0, firstAttackUsed: false, tookDamage: false, dmgThisTurn: 0,
    floaters: [], over: null,
  };
  drawCards(run, 5 + (has(run, 'lens') ? 1 : 0) + (has(run, 'retainsatchel') ? 1 : 0) + (has(run, 'patientring') ? 1 : 0));
  run.feastBuff = false;
  run.screen = 'combat';
  note(run, `${enemies.map((e) => e.name).join(' + ')} blocks the path!`);
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      c.drawPile = shuffle(run, c.discard.splice(0));
      if (!c.drawPile.length) return;
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function floater(c, text, cls, x, y) {
  c.floaters.push({ text, cls, x, y, id: Math.random() });
  if (c.floaters.length > 14) c.floaters.shift();
}

export function damageEnemy(run, enemy, amount, label, pierce = false) {
  const c = run.combat;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = pierce ? 0 : Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  c.dmgThisTurn = (c.dmgThisTurn || 0) + dealt;
  if (c.dmgThisTurn >= 30) completeGoal(run, 'bigturn', c.floaters);
  if (c.dmgThisTurn >= 50) completeGoal(run, 'bigturn50', c.floaters);
  const x = 62 + enemy.uid * 17;
  floater(c, dealt > 0 ? `-${dealt}` : 'BLOCKED!', dealt > 0 ? 'hit' : 'blocked', x, 30);
  if (label) floater(c, label, 'callout', x, 22);
  if (enemy.hp <= 0) floater(c, `${enemy.name} DOWN!`, 'callout', x, 16);
  return dealt;
}

function damagePlayer(run, amount) {
  const c = run.combat;
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  if (dealt > 0) { c.tookDamage = true; floater(c, `-${dealt} HP`, 'hurt', 22, 30); }
  else floater(c, 'BLOCKED!', 'blocked', 22, 30);
  if (run.hp <= 0) { run.hp = 0; c.over = 'lose'; }
}

// Can this hand card be played right now? (Energy, drum relic discount.)
// Gain Glow; every full 5 fires a Lantern Nova at ALL enemies.
export function gainGlow(run, n) {
  const c = run.combat;
  if (!c || n <= 0) return;
  c.glow += n; c.glowThisTurn = (c.glowThisTurn || 0) + n;
  if (c.glowThisTurn >= 10) completeGoal(run, 'glow10', c.floaters);
  if (c.glowThisTurn >= 15) completeGoal(run, 'glow15', c.floaters);
  floater(c, `✦ GLOW ${c.glow}/5`, 'glow', 22, 58);
  while (c.glow >= 5 && !c.over) {
    c.glow -= 5;
    let nova = 12 + (has(run, 'novaprism') ? 6 : 0);
    for (const p of c.powers) { if (p.id === 'novacore') nova += p.up ? 14 : 8;
      if (p.id === 'novathorns') nova += p.up ? 10 : 6; }
    floater(c, `🏮 LANTERN NOVA ${nova}!`, 'nova', 50, 12);
    c.enemies.filter((e) => e.hp > 0).forEach((e) => damageEnemy(run, e, nova, 'NOVA!'));
    run.novas = (run.novas || 0) + 1;
    completeGoal(run, 'nova1', c.floaters);
    if (run.novas >= 3) completeGoal(run, 'nova3', c.floaters);
    if (run.novas >= 5) completeGoal(run, 'nova5', c.floaters);
    if (has(run, 'dawnbell')) run.hp = Math.min(run.maxHp, run.hp + 3);
    if (has(run, 'novabell')) run.hp = Math.min(run.maxHp, run.hp + 4);
    checkCombatEnd(run);
  }
}

export function cardCost(run, entry) {
  const card = resolveCard(entry);
  const c = run.combat;
  if (has(run, 'drum') && c && c.cardsThisTurn % 3 === 2) return 0;
  if (has(run, 'firecrown') && card.type === 'power') return Math.max(0, card.cost - 1);
  return card.cost;
}

export function playCard(run, handIdx, targetIdx) {
  const c = run.combat;
  const entry = c.hand[handIdx];
  if (!entry || c.over) return false;
  const card = resolveCard(entry);
  const cost = cardCost(run, entry);
  if (cost > c.energy) { floater(c, 'NOT ENOUGH ENERGY!', 'blocked', 50, 62); return false; }
  const alive = c.enemies.filter((e) => e.hp > 0);
  const target = c.enemies[targetIdx] && c.enemies[targetIdx].hp > 0
    ? c.enemies[targetIdx] : alive[0];
  c.energy -= cost;
  c.hand.splice(handIdx, 1);
  const combo = c.cardsThisTurn > 0; // not the first card this turn
  c.cardsThisTurn++;
  run.cardsPlayed++;
  if (c.cardsThisTurn >= 6) completeGoal(run, 'combo6', c.floaters);
  floater(c, `${card.icon} ${card.name}${combo && (card.combo || card.comboDraw || card.comboEnergy || card.comboBlock || card.comboHits || card.comboPoison) ? ' · COMBO!' : ''}`, 'played', 50, 58);

  let dealtTotal = 0;
  const hit = (enemy, base) => {
    let dmg = base + c.strength + (has(run, 'whetstone') ? 1 : 0);
    if (combo && card.combo) dmg += card.combo + (has(run, 'prism') ? 3 : 0);
    if (card.execute && enemy.hp * 2 <= enemy.maxHp) dmg += card.execute;
    if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (card.type === 'attack' && !c.firstAttackUsed && has(run, 'quiver')) dmg += 4;
    const wasAlive = enemy.hp > 0;
    dealtTotal += damageEnemy(run, enemy, Math.max(0, dmg), null, !!card.pierce);
    if (wasAlive && enemy.hp <= 0 && card.execute) completeGoal(run, 'execute', c.floaters);
  };
  if (card.dmg && target) {
    const hits = (card.hits || 1) + (combo && card.comboHits ? card.comboHits : 0);
    for (let i = 0; i < hits; i++) if (target.hp > 0) hit(target, card.dmg);
    c.firstAttackUsed = true;
  }
  if (card.dmgAll) { alive.forEach((e) => hit(e, card.dmgAll)); c.firstAttackUsed = true; }
  if (card.blockFromDmg && dealtTotal > 0) {
    c.block += dealtTotal;
    floater(c, `+${dealtTotal} BLOCK`, 'block', 22, 40);
  }
  if (card.doublePoison && target && target.poison > 0) {
    target.poison *= 2;
    floater(c, `☠ POISON ${target.poison}!`, 'poison', 62 + target.uid * 17, 38);
    if (target.poison >= 15) completeGoal(run, 'poison', c.floaters);
  }
  const blockGain = (card.block || 0) + (combo && card.comboBlock ? card.comboBlock : 0);
  if (blockGain) {
    c.block += blockGain + (has(run, 'stone') ? 2 : 0);
    floater(c, `+${blockGain} BLOCK`, 'block', 22, 40);
    if (c.block >= 30) completeGoal(run, 'block30', c.floaters);
  }
  const poisonGain = (card.poison || 0) + (combo && card.comboPoison ? card.comboPoison : 0)
    + (card.poison && has(run, 'venomvial') ? 2 : 0);
  if (poisonGain && target) {
    target.poison += poisonGain;
    floater(c, `☠ POISON ${target.poison}`, 'poison', 62 + target.uid * 17, 38);
    if (target.poison >= 15) completeGoal(run, 'poison', c.floaters);
  }
  if (combo && card.comboEnergy) c.energy += card.comboEnergy;
  const glowGain = (card.glow || 0) + (combo && card.comboGlow ? card.comboGlow : 0);
  if (glowGain) gainGlow(run, glowGain);
  if (card.type === 'skill' && c.powers.some((p) => p.id === 'mothcourt')) gainGlow(run, 1);
  if (card.poisonAll) alive.forEach((e) => { e.poison += card.poisonAll + (has(run, 'venomvial') ? 2 : 0); });
  if (card.vulnAll) alive.forEach((e) => { e.vuln += card.vulnAll; });
  if (card.weak && target) target.weak += card.weak;
  if (card.weakAll) alive.forEach((e) => { e.weak += card.weakAll; });
  if (card.vuln && target) target.vuln += card.vuln;
  if (card.strength) { c.strength += card.strength; floater(c, `+${card.strength} STRENGTH`, 'callout', 22, 48); }
  if (card.heal) { run.hp = Math.min(run.maxHp, run.hp + card.heal); floater(c, `+${card.heal} HP`, 'heal', 22, 36); }
  if (card.thorns) { c.thorns += card.thorns; if (c.thorns >= 8) completeGoal(run, 'thorns', c.floaters); }
  if (card.gold) { run.gold += card.gold; floater(c, `+${card.gold} GOLD`, 'gold', 50, 48); }
  if (card.energy) c.energy += card.energy;
  if (card.power) {
    c.powers.push({ id: card.power, up: card.up });
    if (card.power === 'novathorns') c.thorns += card.up ? 3 : 2;
    if (card.power === 'crown') c.thorns += card.up ? 5 : 3;
    if (card.power === 'thornmail') c.thorns += card.up ? 4 : 2;
    if (c.powers.length >= 3) completeGoal(run, 'power3', c.floaters);
    floater(c, 'POWER IN PLAY!', 'callout', 22, 54);
  }
  const drawN = (card.draw || 0) + (combo && card.comboDraw ? card.comboDraw : 0);
  if (drawN) drawCards(run, drawN);
  if (card.exhaust || card.type === 'power') c.exhausted.push(entry);
  else c.discard.push(entry);
  checkCombatEnd(run);
  return true;
}

export function useTonic(run, idx, tonic) {
  const c = run.combat;
  const mult = has(run, 'jar') ? 1.5 : 1;
  if (tonic.heal) run.hp = Math.min(run.maxHp, run.hp + Math.round(tonic.heal * mult));
  if (tonic.energy) c.energy += tonic.energy;
  if (tonic.block) c.block += Math.round(tonic.block * mult);
  if (tonic.poisonAll) c.enemies.filter((e) => e.hp > 0)
    .forEach((e) => { e.poison += Math.round(tonic.poisonAll * mult); });
  if (tonic.draw) drawCards(run, tonic.draw);
  if (tonic.strength) c.strength += tonic.strength;
  if (tonic.weakAll) c.enemies.filter((e) => e.hp > 0).forEach((e) => { e.weak += tonic.weakAll; });
  if (tonic.vulnAll) c.enemies.filter((e) => e.hp > 0).forEach((e) => { e.vuln += tonic.vulnAll; });
  if (tonic.dmgAll) c.enemies.filter((e) => e.hp > 0)
    .forEach((e) => damageEnemy(run, e, Math.round(tonic.dmgAll * mult)));
  if (tonic.glow) gainGlow(run, tonic.glow);
  floater(c, `${tonic.icon} ${tonic.name}!`, 'callout', 50, 52);
  run.tonics.splice(idx, 1);
  run.tonicsUsed = (run.tonicsUsed || 0) + 1;
  if (run.tonicsUsed >= 3) completeGoal(run, 'tonic3', c.floaters);
  checkCombatEnd(run);
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = 'win';
    if (c.hand.some((e) => resolveCard(e).retain)) completeGoal(run, 'retain', c.floaters);
    if (run.keeper === 'musang') completeGoal(run, 'keeper4', c.floaters);
  }
}

export function endTurn(run) {
  const c = run.combat;
  if (c.over) return;
  // Retain cards stay in hand; the rest discard.
  const kept = c.hand.filter((e) => resolveCard(e).retain);
  c.discard.push(...c.hand.filter((e) => !resolveCard(e).retain));
  c.hand = kept;
  if (kept.length) floater(c, `🃏 RETAIN ${kept.length}`, 'callout', 50, 66);
  for (const p of c.powers) {
    if (p.id === 'emberveil') gainGlow(run, 1);
    if (p.id === 'thornfield') c.enemies.filter((e) => e.hp > 0)
      .forEach((e) => damageEnemy(run, e, p.up ? 5 : 3, 'THORN FIELD!'));
  }
  checkCombatEnd(run);
  if (c.over) return;
  // Enemies act on the intent they showed all turn.
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0 || c.over) continue;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      floater(c, `☠ -${enemy.poison}`, 'poison', 62 + enemy.uid * 17, 26);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { floater(c, `${enemy.name} DOWN!`, 'callout', 62 + enemy.uid * 17, 16); continue; }
    }
    const move = enemy.moves[enemy.moveIdx % enemy.moves.length];
    enemy.block = 0;
    const atk = (n) => {
      let dmg = n + enemy.strength;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      damagePlayer(run, Math.max(0, dmg));
      if (c.thorns > 0 && enemy.hp > 0) damageEnemy(run, enemy, c.thorns, 'THORNS!');
    };
    if (move.k === 'atk') atk(move.n);
    else if (move.k === 'atk2') { atk(move.n); if (!c.over) atk(move.n); }
    else if (move.k === 'block') enemy.block += move.n;
    else if (move.k === 'buff') { enemy.strength += move.n; floater(c, '💪 STRONGER!', 'callout', 62 + enemy.uid * 17, 22); }
    else if (move.k === 'weaken') c.weak += move.n;
    else if (move.k === 'poison') c.poison += move.n;
    enemy.moveIdx++;
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
  }
  checkCombatEnd(run);
  if (c.over) return;
  // Player upkeep: poison ticks, block falls, powers fire, fresh hand.
  if (c.poison > 0) { run.hp -= c.poison; floater(c, `☠ -${c.poison} HP`, 'hurt', 22, 26); c.poison--; if (run.hp <= 0) { run.hp = 0; c.over = 'lose'; return; } }
  if (c.weak > 0) c.weak--;
  if (!c.powers.some((p) => p.id === 'oldgrowth')) c.block = 0;
  c.turn++;
  c.cardsThisTurn = 0;
  c.dmgThisTurn = 0;
  c.glowThisTurn = 0;
  if (has(run, 'wickkeeper')) gainGlow(run, 1);
  c.energy = c.maxEnergy;
  for (const p of c.powers) {
    if (p.id === 'swarm') c.enemies.filter((e) => e.hp > 0).forEach((e) => { e.poison += p.up ? 3 : 2; });
    if (p.id === 'banyan') c.block += p.up ? 6 : 4;
    if (p.id === 'solar') { c.energy += 1; if (p.up) drawCards(run, 1); }
    if (p.id === 'bees') c.enemies.filter((e) => e.hp > 0).forEach((e) => damageEnemy(run, e, p.up ? 4 : 2));
    if (p.id === 'roots') run.hp = Math.min(run.maxHp, run.hp + (p.up ? 4 : 2));
    if (p.id === 'monsoon') { c.block += p.up ? 5 : 3; drawCards(run, 1); }
    if (p.id === 'emberheart') { c.strength += 1; if (p.up) c.block += 4; }
    if (p.id === 'nightmarket') run.gold += p.up ? 14 : 8;
    if (p.id === 'oldgrowth' && p.up) c.block += 3;
    if (p.id === 'frost') c.enemies.filter((e) => e.hp > 0).forEach((e) => { e.weak += p.up ? 2 : 1; });
    if (p.id === 'harvest') { run.hp = Math.min(run.maxHp, run.hp + (p.up ? 3 : 2)); run.gold += p.up ? 10 : 6; }
    if (p.id === 'thornmail') c.thorns += 1;
    if (p.id === 'echo') { drawCards(run, 1); if (p.up) c.energy += 1; }
    if (p.id === 'emberrain') c.enemies.filter((e) => e.hp > 0).forEach((e) => { e.poison += p.up ? 2 : 1; damageEnemy(run, e, p.up ? 5 : 3); });
    if (p.id === 'stoneheart') c.block += p.up ? 9 : 6;
    if (p.id === 'goldleaf') run.gold += p.up ? 22 : 14;
    if (p.id === 'secondskin') { run.hp = Math.min(run.maxHp, run.hp + (p.up ? 5 : 3)); c.block += p.up ? 5 : 3; }
    if (p.id === 'everglow') gainGlow(run, p.up ? 2 : 1);
    if (p.id === 'glowroots') { c.block += p.up ? 6 : 3; gainGlow(run, 1); }
    if (p.id === 'mothcourt' && p.up) drawCards(run, 1);
    if (p.id === 'brightthorns') { c.thorns += p.up ? 3 : 2; gainGlow(run, 1); }
    if (p.id === 'dawnchorus') { drawCards(run, 1); gainGlow(run, p.up ? 2 : 1); }
    if (p.id === 'emberveil') c.block += p.up ? 8 : 5;
    if (p.id === 'patientmoon') { run.hp = Math.min(run.maxHp, run.hp + (p.up ? 4 : 2)); gainGlow(run, 1); }
  }
  if (has(run, 'sunamulet')) run.hp = Math.min(run.maxHp, run.hp + 3);
  if (has(run, 'tortoise')) c.block += 2;
  if (has(run, 'canteen')) run.hp = Math.min(run.maxHp, run.hp + 2);
  checkCombatEnd(run);
  if (!c.over) drawCards(run, 5 + (has(run, 'spectacles') ? 1 : 0));
}
