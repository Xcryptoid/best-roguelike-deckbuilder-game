// The card library: every card the lantern-keeper can draft, grouped by the
// three colours of the descent — ember attacks, glass guards, violet tricks.
// A card is pure data; combat.js interprets its effect fields.

export const CARD_TYPES = {
  attack: { label: 'ATTACK', colour: '#e4572e', deep: '#7c2410' },
  guard: { label: 'GUARD', colour: '#1b9aaa', deep: '#0b4f57' },
  trick: { label: 'TRICK', colour: '#8b5cf6', deep: '#3b1d7a' },
  power: { label: 'POWER', colour: '#f2b705', deep: '#7a5800' },
};

export const CARDS = {
  sparkStrike: { name: 'Spark Strike', cost: 1, type: 'attack', icon: '✦', text: 'Deal 7 damage.', damage: 7, target: 'enemy' },
  cinderLash: { name: 'Cinder Lash', cost: 1, type: 'attack', icon: '☄', text: 'Deal 5 damage. Apply 2 Soot.', damage: 5, soot: 2, target: 'enemy' },
  glassGuard: { name: 'Glass Guard', cost: 1, type: 'guard', icon: '◆', text: 'Gain 8 Guard.', guard: 8, target: 'self' },
  waxWall: { name: 'Wax Wall', cost: 2, type: 'guard', icon: '▦', text: 'Gain 14 Guard.', guard: 14, target: 'self' },
  kindle: { name: 'Kindle', cost: 0, type: 'trick', icon: '♨', text: 'Gain 1 Energy. Draw 1 card.', energy: 1, draw: 1, target: 'self', exhaust: true },
  sootBomb: { name: 'Soot Bomb', cost: 1, type: 'trick', icon: '●', text: 'Apply 4 Soot to ALL enemies.', sootAll: 4, target: 'all' },
  ignite: { name: 'Ignite!', cost: 1, type: 'attack', icon: '✺', text: 'Deal 4 damage, +3 per Soot. Consume Soot.', damage: 4, ignite: 3, target: 'enemy' },
  bellows: { name: 'Bellows', cost: 1, type: 'power', icon: '♜', text: 'POWER: your attacks deal +2 damage.', strength: 2, target: 'self' },
  mirrorPane: { name: 'Mirror Pane', cost: 1, type: 'guard', icon: '◈', text: 'Gain 6 Guard. Draw 1 card.', guard: 6, draw: 1, target: 'self' },
  twinFlares: { name: 'Twin Flares', cost: 1, type: 'attack', icon: '✦✦', text: 'Deal 4 damage twice.', damage: 4, hits: 2, target: 'enemy' },
  oilSlick: { name: 'Oil Slick', cost: 1, type: 'trick', icon: '≈', text: 'Enemy is Cracked: takes +50% damage for 2 turns.', cracked: 2, target: 'enemy' },
  lanternSwing: { name: 'Lantern Swing', cost: 2, type: 'attack', icon: '☀', text: 'Deal 13 damage.', damage: 13, target: 'enemy' },
  emberRain: { name: 'Ember Rain', cost: 2, type: 'attack', icon: '☂', text: 'Deal 8 damage to ALL enemies.', damageAll: 8, target: 'all' },
  secondWick: { name: 'Second Wick', cost: 1, type: 'power', icon: '♨♨', text: 'POWER: gain 1 extra Energy every turn.', maxEnergy: 1, target: 'self' },
  smokeStep: { name: 'Smoke Step', cost: 0, type: 'trick', icon: '☁', text: 'Gain 4 Guard. Draw 1 card.', guard: 4, draw: 1, target: 'self' },
  furnaceHeart: { name: 'Furnace Heart', cost: 2, type: 'power', icon: '♥', text: 'POWER: at turn start, ALL enemies Burn for 3.', burnAura: 3, target: 'self' },
  shatter: { name: 'Shatter', cost: 2, type: 'attack', icon: '✕', text: 'Deal 10 damage. Double if enemy is Cracked.', damage: 10, shatter: true, target: 'enemy' },
  brightFlare: { name: 'Bright Flare', cost: 1, type: 'trick', icon: '✹', text: 'ALL enemies are Weakened: -3 attack for 2 turns.', weakAll: 2, target: 'all' },
  waxGolem: { name: 'Wax Golem', cost: 2, type: 'guard', icon: '♟', text: 'Gain 10 Guard and 1 Strength.', guard: 10, strength: 1, target: 'self' },
  finalBell: { name: 'Final Bell', cost: 3, type: 'attack', icon: '♫', text: 'Deal 24 damage. Exhaust.', damage: 24, target: 'enemy', exhaust: true },
  phoenixFlask: { name: 'Phoenix Flask', cost: 1, type: 'trick', icon: '♱', text: 'Heal 9 HP. Draw 1 card. Exhaust.', heal: 9, draw: 1, target: 'self', exhaust: true },
  stormLantern: { name: 'Storm Lantern', cost: 2, type: 'attack', icon: '⚡', text: 'Deal 6 damage to ALL enemies. Apply 2 Soot to ALL.', damageAll: 6, sootAll: 2, target: 'all' },
};

export function starterDeck() {
  return ['sparkStrike', 'sparkStrike', 'sparkStrike', 'sparkStrike', 'cinderLash',
    'glassGuard', 'glassGuard', 'glassGuard', 'waxWall', 'kindle'];
}

export const REWARD_POOL = ['sootBomb', 'ignite', 'bellows', 'mirrorPane', 'twinFlares',
  'oilSlick', 'lanternSwing', 'emberRain', 'secondWick', 'smokeStep', 'furnaceHeart',
  'shatter', 'brightFlare', 'waxGolem', 'finalBell', 'cinderLash', 'kindle',
  'phoenixFlask', 'stormLantern'];

export function cardDef(id) { return CARDS[id]; }
