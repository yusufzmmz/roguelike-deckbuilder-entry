// Twenty-four named Strange Grove events. Each choice is a real trade: gold for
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
  { id:'gamble', icon:'🎲', name:'Firefly Dice',
    text:'Two fireflies roll glowing dice on a stump. Double or nothing, they chirp.',
    choices:[
      { label:'🎲 Bet 50 gold — win 130 or lose the stake', apply(run) {
        if (run.gold < 50) return 'No stake, no game. The fireflies shrug.';
        if (run.rng() < 0.5) { run.gold += 80; return 'Snake eyes glow gold! +80 gold net.'; }
        run.gold -= 50; return 'The dice dim. -50 gold.';
      } },
      { label:'🚶 Walk on', apply() { return 'The dice keep rolling without you.'; } },
    ] },
  { id:'forge', icon:'🔨', name:'Root Forge',
    text:'A forge grown from living roots. It sharpens cards and bites fingers.',
    choices:[
      { label:'🔥 Upgrade two random cards — take 7 damage', apply(run) {
        run.hp = Math.max(1, run.hp - 7);
        let done = 0;
        for (const c of run.deck) { if (!c.up && done < 2) { c.up = true; done++; } }
        run.upgrades += done;
        return done ? `Sparks fly. ${done} card(s) upgraded, -7 HP.` : 'Nothing left to sharpen.';
      } },
      { label:'🪙 Pay 60 gold — upgrade one card, no burns', apply(run) {
        if (run.gold < 60) return 'The forge wants coin you do not have.';
        const plain = run.deck.filter((c) => !c.up);
        if (!plain.length) return 'Every card already shines.';
        run.gold -= 60; plain[0].up = true; run.upgrades++;
        return 'A clean edge, honestly bought.';
      } },
      { label:'🚶 Walk on', apply() { return 'The roots cool behind you.'; } },
    ] },
  { id:'feast', icon:'🍈', name:'Fallen Durian Feast',
    text:'A durian the size of a barrel split open on the path. Rich, ripe, risky.',
    choices:[
      { label:'🍽 Eat deep — heal 18, next fight pests +1 Strength', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 18); run.feastBuff = true;
        return 'Glorious. The smell will announce you. +18 HP.';
      } },
      { label:'🧺 Pack it — gain a tonic and 25 gold', apply(run, h) {
        run.gold += 25; const t = h.gainTonic();
        return t ? `Packed away: ${t} and 25 gold.` : 'Packed away: 25 gold. Belt full.';
      } },
    ] },
  { id:'statue', icon:'🗿', name:'Kancil Statue',
    text:'A stone mouse-deer, older than the orchard, holds an empty lantern.',
    choices:[
      { label:'🏮 Light it — gain a relic, lose 8 max HP', apply(run, h) {
        run.maxHp -= 8; run.hp = Math.min(run.hp, run.maxHp);
        const r = h.gainRelic();
        return r ? `The statue glows. You gain ${r}.` : 'The statue glows, but gives nothing new.';
      } },
      { label:'🙏 Bow — heal 10 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 10); return 'Stone ears, warm heart. +10 HP.';
      } },
    ] },
  { id:'well', icon:'🕳', name:'Singing Well',
    text:'The well sings back your own voice, one note lower. Something glints below.',
    choices:[
      { label:'🪙 Drop 30 gold — draw up a tonic and a card', apply(run, h) {
        if (run.gold < 30) return 'Empty pockets, empty echo.';
        run.gold -= 30; const t = h.gainTonic();
        return `The bucket rises: ${h.draftCard()}${t ? ' and ' + t : ''}.`;
      } },
      { label:'🎵 Sing along — heal 12 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 12); return 'The harmony knits you. +12 HP.';
      } },
      { label:'🚶 Walk on', apply() { return 'The song fades behind you.'; } },
    ] },
  { id:'tortoise', icon:'🐢', name:'Old Tortoise',
    text:'A tortoise the size of a cart offers a ride — slowly, but the view is wise.',
    choices:[
      { label:'🐢 Ride — upgrade a random card, gain 20 gold', apply(run) {
        const plain = run.deck.filter((c) => !c.up);
        if (plain.length) { plain[Math.floor(run.rng() * plain.length)].up = true; run.upgrades++; }
        run.gold += 20; return 'Slow miles, sharp lessons. +20 gold.';
      } },
      { label:'🍃 Feed it leaves — heal 16 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 16); return 'It shares its salad. +16 HP.';
      } },
    ] },
  { id:'marketghost', icon:'👻', name:'Ghost Market',
    text:'Stalls of moonlight, prices in memories. The vendors bow as you pass.',
    choices:[
      { label:'🪙 Pay 70 gold — gain a relic', apply(run, h) {
        if (run.gold < 70) return 'The ghosts shake their heads, sadly.';
        run.gold -= 70; const r = h.gainRelic();
        return r ? `Moonlight solidifies: ${r}.` : 'The stall is empty tonight.';
      } },
      { label:'🃏 Trade a memory — draft a rare card, lose 5 max HP', apply(run, h) {
        run.maxHp -= 5; run.hp = Math.min(run.hp, run.maxHp);
        return `You forget a birthday. Drafted ${h.draftCard()}.`;
      } },
      { label:'🚶 Walk on', apply() { return 'The stalls fold into mist.'; } },
    ] },
  { id:'flood', icon:'🌊', name:'Irrigation Flood',
    text:'A sluice gate bursts. Water, fish and somebody\'s lost crate rush past.',
    choices:[
      { label:'🏄 Ride the crate — +55 gold, take 6 damage', apply(run) {
        run.gold += 55; run.hp = Math.max(1, run.hp - 6);
        return 'A glorious, bruising ride. +55 gold, -6 HP.';
      } },
      { label:'🐟 Catch fish — heal 14 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 14); return 'Grilled on the spot. +14 HP.';
      } },
    ] },
  { id:'moths', icon:'🦋', name:'Lantern Moths',
    text:'A spiral of moths orbits your lantern, spelling something almost readable.',
    choices:[
      { label:'🏮 Follow them — gain a tonic and 30 gold', apply(run, h) {
        run.gold += 30; const t = h.gainTonic();
        return t ? `They lead you to ${t} and 30 gold.` : 'They lead you to 30 gold.';
      } },
      { label:'✨ Let them dust you — next fight +1 max Energy', apply(run) {
        run.owlBuff = true; return 'Moth-dust tingles. +1 Energy next fight.';
      } },
    ] },
  { id:'bones', icon:'🦴', name:'Pest Graveyard',
    text:'Neat rows of tiny headstones. Even pests bury their captains with honours.',
    choices:[
      { label:'⚔ Take the captain\'s blade — draft a card, pests +1 Strength next fight', apply(run, h) {
        run.feastBuff = true;
        return `The blade hums: ${h.draftCard()}. The graveyard notices.`;
      } },
      { label:'🌸 Leave flowers — heal 10, gain 25 gold from mourners', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 10); run.gold += 25;
        return 'Grateful widows press coins on you. +10 HP, +25 gold.';
      } },
      { label:'🚶 Walk on', apply() { return 'You tiptoe between the stones.'; } },
    ] },
  { id:'glowshrine', icon:'✦', name:'Glow Shrine',
    text:'A shrine of bottled firefly light. The keeper of the shrine is a very old moth.',
    choices:[
      { label:'✦ Drink the light — draft a Glow card, take 6 damage', apply(run, h) {
        run.hp = Math.max(1, run.hp - 6);
        return `Light in your veins: ${h.draftCard()}. -6 HP.`;
      } },
      { label:'🪙 Buy bottled glow — 45 gold for a tonic', apply(run, h) {
        if (run.gold < 45) return 'The moth shakes its head. Not enough gold.';
        run.gold -= 45; const t = h.gainTonic();
        return t ? `You gain ${t}.` : 'Your tonic belt is full; the moth refunds you.';
      } },
      { label:'🚶 Walk on', apply() { return 'The moth bows you out.'; } },
    ] },
  { id:'novafield', icon:'💥', name:'Nova Field',
    text:'Scorched earth in a perfect circle. Something bright happened here, recently.',
    choices:[
      { label:'🔍 Search the ash — gain a relic, pests +1 Strength next fight', apply(run, h) {
        run.feastBuff = true; const r = h.gainRelic();
        return r ? `In the ash: ${r}. The field remembers you.` : 'Only ash and echoes.';
      } },
      { label:'🌱 Plant seeds — heal 12 HP, gain 30 gold', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 12); run.gold += 30;
        return 'Green shoots by morning. +12 HP, +30 gold.';
      } },
    ] },
  { id:'retreat', icon:'🦝', name:"Musang's Cache",
    text:'A civet has buried coffee cherries and, apparently, a small armoury.',
    choices:[
      { label:'🃏 Take a card — lose 30 gold', apply(run, h) {
        if (run.gold < 30) return 'The civet wants payment up front.';
        run.gold -= 30; return `Drafted ${h.draftCard()}. The civet approves.`;
      } },
      { label:'☕ Share the cherries — heal 16 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 16);
        return 'Bitter, bright, restorative. +16 HP.';
      } },
    ] },
  { id:'blightmoon', icon:'🌑', name:'Blight Moon Rising',
    text:'A black moon climbs over the canopy. The pests grow bold and rich.',
    choices:[
      { label:'🌑 Hunt under it — +90 gold, take 10 damage', apply(run) {
        run.gold += 90; run.hp = Math.max(1, run.hp - 10);
        return 'Rich pickings, sharp teeth. +90 gold, -10 HP.';
      } },
      { label:'🏮 Light every lantern — heal 10, gain a tonic', apply(run, h) {
        run.hp = Math.min(run.maxHp, run.hp + 10); const t = h.gainTonic();
        return t ? `The grove glows back. +10 HP, ${t}.` : 'The grove glows back. +10 HP.';
      } },
    ] },
  { id:'dawnmarket', icon:'🌅', name:'Dawn Market',
    text:'A market that exists only at first light. Prices are honest, briefly.',
    choices:[
      { label:'🃏 Buy a card — 55 gold', apply(run, h) {
        if (run.gold < 55) return 'The stalls fold away. Not enough gold.';
        run.gold -= 55; return `Drafted ${h.draftCard()} at dawn prices.`;
      } },
      { label:'🧪 Buy a tonic — 35 gold', apply(run, h) {
        if (run.gold < 35) return 'First light, last chance, empty purse.';
        run.gold -= 35; const t = h.gainTonic();
        return t ? `You gain ${t}.` : 'Your tonic belt is full.';
      } },
    ] },
  { id:'embergrove', icon:'🔥', name:'Ember Grove',
    text:'Trees that smoulder without burning. The air tastes of cinnamon and warning.',
    choices:[
      { label:'🔥 Warm your hands — heal 14, pests +1 Strength next fight', apply(run) {
        run.feastBuff = true; run.hp = Math.min(run.maxHp, run.hp + 14);
        return 'Warmth with a price tag. +14 HP.';
      } },
      { label:'🪙 Gather ember-fruit — +65 gold, take 6 damage', apply(run) {
        run.gold += 65; run.hp = Math.max(1, run.hp - 6);
        return 'Sweet, hot, profitable. +65 gold, -6 HP.';
      } },
    ] },
  { id:'patientstone', icon:'🪨', name:'Patient Stone',
    text:'A stone that has waited a thousand years. It can wait for your answer too.',
    choices:[
      { label:'🃏 Sit and learn — draft a card, lose 20 gold', apply(run, h) {
        if (run.gold < 20) return 'The stone accepts only paying students.';
        run.gold -= 20; return `The stone teaches: ${h.draftCard()}.`;
      } },
      { label:'🙏 Rest against it — heal 18 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 18);
        return 'A thousand years of patience, borrowed. +18 HP.';
      } },
    ] },
  { id:'novashrine2', icon:'💥', name:'Shrine of the Fifth Glow',
    text:'Five lanterns, four lit. The fifth waits for a keeper brave or foolish enough.',
    choices:[
      { label:'🏮 Light the fifth — gain a relic, take 8 damage', apply(run, h) {
        run.hp = Math.max(1, run.hp - 8); const r = h.gainRelic();
        return r ? `Nova-light! The shrine grants ${r}. -8 HP.` : 'The shrine is spent.';
      } },
      { label:'✦ Bask in it — heal 12, gain 40 gold', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 12); run.gold += 40;
        return 'Warm and richer. +12 HP, +40 gold.';
      } },
    ] },
];
