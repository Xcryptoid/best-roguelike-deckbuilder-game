// The descent map: seven branching floors of rooms ending in the boss.
// Every floor offers a real choice — fight for cards, rest to heal, or risk
// an elite for a relic — and the paths between rooms are drawn as ropes.

export const ROOM_TYPES = {
  battle: { icon: '⚔', label: 'BATTLE', colour: '#e4572e' },
  elite: { icon: '♛', label: 'ELITE', colour: '#e879f9' },
  rest: { icon: '♨', label: 'REST', colour: '#34d399' },
  treasure: { icon: '◆', label: 'TREASURE', colour: '#f2b705' },
  shop: { icon: '◉', label: 'PEDDLER', colour: '#22d3ee' },
  boss: { icon: '☠', label: 'BOSS', colour: '#ef4444' },
  start: { icon: '☀', label: 'ENTRANCE', colour: '#fbbf24' },
};

const FLOOR_PLANS = [
  ['battle', 'battle', 'battle'],
  ['battle', 'rest', 'battle'],
  ['elite', 'battle', 'treasure'],
  ['battle', 'shop', 'battle', 'rest'],
  ['treasure', 'elite', 'battle'],
  ['rest', 'battle', 'rest'],
  ['boss'],
];

export function generateMap(rng) {
  const rows = [[{ type: 'start', col: 1, done: true, links: [] }]];
  FLOOR_PLANS.forEach((plan, floor) => {
    const width = plan.length;
    rows.push(plan.map((type, i) => ({
      type, floor: floor + 1, done: false, links: [],
      col: width === 1 ? 1 : i * (2 / (width - 1)),
    })));
  });
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const next = rows[r + 1];
      const sorted = [...next].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.links = sorted.slice(0, Math.min(2, next.length)).map((n) => next.indexOf(n));
    }
    // Guarantee every room below is reachable from somewhere above.
    rows[r + 1].forEach((node, i) => {
      if (!rows[r].some((n) => n.links.includes(i))) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col))[0];
        nearest.links.push(i);
      }
    });
  }
  return { rows, row: 0, index: 0 };
}

export function reachableRooms(map) {
  const here = map.rows[map.row][map.index];
  return here.links.map((i) => ({ row: map.row + 1, index: i, node: map.rows[map.row + 1][i] }));
}

export function moveToRoom(map, row, index) {
  map.rows[map.row][map.index].done = true;
  map.row = row; map.index = index;
  map.rows[row][index].done = true;
}
