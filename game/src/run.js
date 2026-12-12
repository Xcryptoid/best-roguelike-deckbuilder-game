// A single descent: health, deck, cinders, relics and the map being walked.
import { starterDeck } from './cards.js';
import { generateMap } from './map.js';
import { makeRng } from './random.js';

export const RELICS = [
  { id: 'brassWick', icon: '♨', name: 'Brass Wick', text: '+1 Energy on the first turn of each fight.' },
  { id: 'prismLens', icon: '◈', name: 'Prism Lens', text: 'Draw 1 extra card on the first turn.' },
  { id: 'emberHeart', icon: '♥', name: 'Ember Heart', text: 'Heal 4 HP after every victory.' },
  { id: 'cinderPurse', icon: '◉', name: 'Cinder Purse', text: 'Gain 25% more cinders from fights.' },
  { id: 'glassAegis', icon: '◆', name: 'Glass Aegis', text: 'Start each fight with 8 Guard.' },
  { id: 'sootCharm', icon: '●', name: 'Soot Charm', text: 'Enemies start each fight with 2 Soot.' },
];

export function newRun(seed = Date.now() % 100000) {
  const rng = makeRng(seed);
  return {
    rng, seed, hp: 72, maxHp: 72, cinders: 60,
    deck: starterDeck(), relics: [RELICS[0]],
    map: generateMap(rng), kills: 0,
  };
}

export function hasRelic(run, id) { return run.relics.some((r) => r.id === id); }

export function grantRandomRelic(run) {
  const pool = RELICS.filter((r) => !hasRelic(run, r.id));
  if (pool.length === 0) { run.cinders += 60; return null; }
  const relic = run.rng.pick(pool);
  run.relics.push(relic);
  return relic;
}

export function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}
