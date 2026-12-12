// The things that live in the Hollow Deep. Each enemy cycles a fixed intent
// pattern so the player can plan around the telegraphed move above its head:
// attack (with the exact number), multi-hit, guard, buff, or a hex.

export const ENEMIES = {
  sootMoth: { name: 'Soot Moth', hp: 26, hue: '#c084fc', shape: 'moth',
    pattern: [{ kind: 'attack', value: 7 }, { kind: 'attack', value: 10 }, { kind: 'guard', value: 8 }] },
  waxHound: { name: 'Wax Hound', hp: 34, hue: '#fb923c', shape: 'hound',
    pattern: [{ kind: 'multi', value: 4, hits: 2 }, { kind: 'attack', value: 11 }, { kind: 'buff', value: 2 }] },
  glassEel: { name: 'Glass Eel', hp: 30, hue: '#22d3ee', shape: 'eel',
    pattern: [{ kind: 'attack', value: 8 }, { kind: 'hex', value: 1 }, { kind: 'multi', value: 3, hits: 3 }] },
  bellWraith: { name: 'Bell Wraith', hp: 44, hue: '#f472b6', shape: 'wraith',
    pattern: [{ kind: 'attack', value: 13 }, { kind: 'guard', value: 12 }, { kind: 'attack', value: 16 }] },
  cinderImp: { name: 'Cinder Imp', hp: 22, hue: '#f87171', shape: 'imp',
    pattern: [{ kind: 'attack', value: 6 }, { kind: 'buff', value: 2 }, { kind: 'multi', value: 5, hits: 2 }] },
  vaultSentinel: { name: 'Vault Sentinel', hp: 62, hue: '#a3e635', shape: 'sentinel',
    pattern: [{ kind: 'guard', value: 14 }, { kind: 'attack', value: 15 }, { kind: 'attack', value: 19 }] },
  motherOfSoot: { name: 'MOTHER OF SOOT', hp: 118, hue: '#e879f9', shape: 'boss', boss: true,
    pattern: [{ kind: 'multi', value: 5, hits: 3 }, { kind: 'attack', value: 20 },
      { kind: 'buff', value: 3 }, { kind: 'attack', value: 24 }, { kind: 'guard', value: 18 }] },
};

export function spawnEnemy(id, floor = 1) {
  const base = ENEMIES[id];
  const bonus = Math.floor((floor - 1) * 2.5);
  return { id, name: base.name, shape: base.shape, hue: base.hue, boss: !!base.boss,
    hp: base.hp + bonus, maxHp: base.hp + bonus, guard: 0, soot: 0, cracked: 0,
    weak: 0, strength: 0, intentIndex: 0, pattern: base.pattern, flash: 0 };
}

export function currentIntent(enemy) {
  return enemy.pattern[enemy.intentIndex % enemy.pattern.length];
}

export function intentText(enemy) {
  const move = currentIntent(enemy);
  if (move.kind === 'attack') return { icon: '⚔', label: 'ATTACK', value: String(move.value + enemy.strength) };
  if (move.kind === 'multi') return { icon: '⚔', label: 'ATTACK', value: `${move.value + enemy.strength}×${move.hits}` };
  if (move.kind === 'guard') return { icon: '◆', label: 'GUARD', value: String(move.value) };
  if (move.kind === 'buff') return { icon: '▲', label: 'STRENGTH', value: `+${move.value}` };
  return { icon: '☾', label: 'HEX', value: '−1⚡' };
}

export function encounterFor(floor, elite, rng) {
  if (elite) return [spawnEnemy(rng.pick(['bellWraith', 'vaultSentinel']), floor)];
  if (floor <= 2) return [spawnEnemy(rng.pick(['sootMoth', 'cinderImp']), floor),
    spawnEnemy(rng.pick(['waxHound', 'glassEel']), floor)];
  return [spawnEnemy(rng.pick(['waxHound', 'bellWraith', 'glassEel']), floor),
    spawnEnemy(rng.pick(['sootMoth', 'cinderImp', 'glassEel']), floor),
    ...(rng.next() < 0.45 ? [spawnEnemy('cinderImp', floor)] : [])];
}
