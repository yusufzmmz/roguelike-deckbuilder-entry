// Six named Strange Grove events. Each choice is a real trade: gold for
// blood, a card for a curse-free prune, healing for a harder road ahead.
// apply(run, helpers) returns a log line; helpers give draft/relic rolls.
export const EVENTS = [
  { id:'shrine', icon:'⛩', name:'Moss Shrine',
    text:'A mossy shrine hums with fireflies. An offering bowl waits, and so does a blessing.',
    choices:[
      { label:'🪙 Offer 40 gold — gain a relic', apply(run, h) {
        if (run.gold < 40) return 'Not enough gold. The fireflies dim, politely.';
        run.gold -= 40; const r = h.gainRelic(); return r ? `The shrine grants ${r}.` : 'The shrine is spent.';
      } },
      { label:'🙏 Pray — heal 14 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 14); return 'Warm light knits your wounds. +14 HP.';
      } },
      { label:'🚶 Walk on', apply() { return 'You leave the shrine to its fireflies.'; } },
    ] },
  { id:'bees', icon:'🐝', name:'Angry Beehive',
    text:'A hive the size of a barrel blocks the path, humming like a struck bell.',
    choices:[
      { label:'🍯 Raid it — +70 gold, take 8 damage', apply(run) {
        run.gold += 70; run.hp = Math.max(1, run.hp - 8);
        return 'Honey and gold, paid for in stings. +70 gold, -8 HP.';
      } },
      { label:'🌼 Offer a flower — gain a tonic', apply(run, h) {
        const t = h.gainTonic(); return t ? `The bees accept. You gain ${t}.` : 'Your tonic belt is full.';
      } },
      { label:'🚶 Detour around', apply() { return 'The long way smells of rain.'; } },
    ] },
  { id:'pond', icon:'🪷', name:'Mirror Pond',
    text:'Your reflection holds a card you do not own. It is smiling. You are not.',
    choices:[
      { label:'🃏 Take the card — lose 6 max HP', apply(run, h) {
        run.maxHp -= 6; run.hp = Math.min(run.hp, run.maxHp);
        return `The reflection keeps a little of you. Drafted ${h.draftCard()}.`;
      } },
      { label:'💧 Drink — heal to full, lose 50 gold', apply(run) {
        if (run.gold < 50) return 'The pond wants payment you do not have.';
        run.gold -= 50; run.hp = run.maxHp; return 'Sweet water. Fully healed.';
      } },
      { label:'🚶 Walk on', apply() { return 'Your reflection waves goodbye.'; } },
    ] },
  { id:'cart', icon:'🛒', name:'Abandoned Cart',
    text:'A merchant cart, wheels in the mud, crates still strapped down.',
    choices:[
      { label:'📦 Pry a crate — random card + 30 gold', apply(run, h) {
        run.gold += 30; return `Inside: 30 gold and ${h.draftCard()}.`;
      } },
      { label:'🔨 Fix the wheel — upgrade a random card', apply(run) {
        const plain = run.deck.filter((c) => !c.up);
        if (!plain.length) return 'Every card already shines.';
        const card = plain[Math.floor(run.rng() * plain.length)];
        card.up = true; run.upgrades++;
        return 'Grateful ghosts sharpen a card for you.';
      } },
      { label:'🚶 Walk on', apply() { return 'The cart creaks behind you.'; } },
    ] },
  { id:'storm', icon:'⛈', name:'Lantern Storm',
    text:'Wind claws at the lantern flame. The grove ahead is either shelter or ambush.',
    choices:[
      { label:'🏃 Run through — next battle, start with +2 Strength', apply(run) {
        run.stormBuff = true; return 'You ride the storm. Next fight: +2 Strength.';
      } },
      { label:'🏕 Camp — heal 10, lose 30 gold to the wind', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 10);
        run.gold = Math.max(0, run.gold - 30);
        return 'A wet night, a lighter purse. +10 HP.';
      } },
    ] },
  { id:'elder', icon:'🦉', name:'Elder Owl',
    text:'An owl in spectacles offers to prune your deck — for a story, not gold.',
    choices:[
      { label:'📖 Tell a story — prune a random starter card', apply(run) {
        const i = run.deck.findIndex((c) => ['jab', 'guard'].includes(c.id));
        if (i < 0) return 'The owl nods: your deck is already lean.';
        run.deck.splice(i, 1); return 'The owl eats a weak card and the story both.';
      } },
      { label:'🎓 Ask for wisdom — draw power: +1 max Energy next fight', apply(run) {
        run.owlBuff = true; return 'Wisdom banked: +1 Energy next fight.';
      } },
      { label:'🚶 Walk on', apply() { return 'The owl returns to its book.'; } },
    ] },
];
