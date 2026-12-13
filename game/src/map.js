// The branching orchard map: 8 floors, 34 rooms, paths drawn between
// them, and a boss room at the top that ends the run. Room kinds are
// named and iconned so the road ahead reads at a glance.

export const ROOM_KINDS = {
  battle:   { icon:'⚔', name:'Pest Battle', hint:'Fight. Win gold and draft a card.' },
  elite:    { icon:'👹', name:'Elite Pest', hint:'Harder fight. Win a relic.' },
  event:    { icon:'❓', name:'Strange Grove', hint:'A choice with teeth.' },
  shop:     { icon:'🏪', name:'Firefly Market', hint:'Buy cards, relics, tonics. Prune a card.' },
  rest:     { icon:'🔥', name:'Lantern Rest', hint:'Heal, or upgrade a card.' },
  treasure: { icon:'🎁', name:'Buried Cache', hint:'A free relic and gold.' },
  boss:     { icon:'👑', name:'Blightback Den', hint:'Old Blightback. The run ends here.' },
};

// Build a seeded map. Floor 0 is the entry row; the last floor is the
// single boss room. Every room links to 1-2 rooms on the next floor.
export function buildMap(rng) {
  const floors = [];
  const width = [4, 5, 6, 6, 5, 4, 3]; // 33 rooms + the boss den = 34
  const bag = ['battle','battle','battle','event','shop','rest','treasure','elite','battle','event','elite','battle'];
  for (let f = 0; f < width.length; f++) {
    const row = [];
    for (let i = 0; i < width[f]; i++) {
      let kind;
      if (f === 0) kind = 'battle';
      else if (f === 6 && i === 0) kind = 'rest'; // a breath before the boss
      else if (f === 3 && i === 3) kind = 'elite'; // the mid-grove gatekeeper
      else kind = bag[Math.floor(rng() * bag.length)];
      row.push({ id:`f${f}n${i}`, floor:f, col:i, kind, next:[], done:false });
    }
    floors.push(row);
  }
  floors.push([{ id:'boss', floor:7, col:1, kind:'boss', next:[], done:false }]);
  for (let f = 0; f < floors.length - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    for (const node of cur) {
      const span = nxt.length === 1 ? [0]
        : [Math.min(nxt.length - 1, Math.max(0, Math.round(node.col * (nxt.length - 1) / Math.max(1, cur.length - 1))))];
      if (nxt.length > 1 && rng() < 0.55) {
        const alt = span[0] + (rng() < 0.5 ? -1 : 1);
        if (alt >= 0 && alt < nxt.length && !span.includes(alt)) span.push(alt);
      }
      node.next = span.map((i) => nxt[i].id);
    }
    // Guarantee every next-floor room is reachable from somewhere.
    for (const node of nxt) {
      if (!cur.some((c) => c.next.includes(node.id))) {
        const nearest = cur[Math.min(cur.length - 1, node.col)];
        nearest.next.push(node.id);
      }
    }
  }
  return floors;
}

export const nodeById = (floors, id) => floors.flat().find((n) => n.id === id);

// Rooms the player may enter now: floor 0 at the start, then whatever
// the current room's paths lead to.
export function reachableRooms(run) {
  if (!run.at) return run.map[0].map((n) => n.id);
  const here = nodeById(run.map, run.at);
  return here ? here.next : [];
}
