// Deterministic screenshot scenes (?shot=combat|map|reward|boss). Each one
// builds a real run through the same constructors the game uses and plays it
// into a representative mid-descent state — nothing is faked or composited.
import { spawnEnemy } from './enemies.js';
import { beginPlayerTurn, startCombat } from './combat.js';
import { RELICS, newRun } from './run.js';

function midRun() {
  const run = newRun(20261212);
  run.hp = 54; run.cinders = 128;
  run.deck = [...run.deck, 'sootBomb', 'ignite', 'bellows', 'mirrorPane', 'twinFlares'];
  run.relics = [RELICS[0], RELICS[4], RELICS[1]];
  run.map.row = 3; run.map.index = 1;
  run.map.rows.forEach((list, r) => list.forEach((node) => { node.done = r <= 3; }));
  return run;
}

function stagedCombat(run, enemies, hand, tweak) {
  const combat = startCombat(run, enemies);
  combat.drawPile = run.deck.filter((id) => !hand.includes(id));
  beginPlayerTurn(combat, run);
  combat.hand = hand;
  combat.discardPile = ['glassGuard', 'sparkStrike'];
  combat.turn = 3;
  tweak(combat);
  return combat;
}

export function stageShot(name) {
  const run = midRun();
  if (name === 'map') return { screen: 'map', run };
  if (name === 'reward') {
    return { screen: 'reward', run, choices: ['ignite', 'secondWick', 'emberRain'] };
  }
  if (name === 'boss') {
    run.hp = 47; run.map.row = 7; run.map.index = 0;
    const boss = spawnEnemy('motherOfSoot', 7);
    boss.hp = 86; boss.soot = 5; boss.cracked = 1; boss.intentIndex = 3;
    const combat = stagedCombat(run, [boss],
      ['lanternSwing', 'ignite', 'glassGuard', 'kindle', 'twinFlares'], (c) => {
        c.energy = 3; c.guard = 8; c.strength = 2;
        c.log = 'FINAL ROOM — the Mother of Soot gathers a 24-damage blow.';
        c.floaters = [{ enemy: boss, text: '-18', kind: 'ignite' }];
      });
    return { screen: 'combat', run, combat };
  }
  const moth = spawnEnemy('sootMoth', 3);
  moth.hp = 19; moth.soot = 3; moth.intentIndex = 1;
  const hound = spawnEnemy('waxHound', 3);
  hound.hp = 27; hound.cracked = 1;
  const combat = stagedCombat(run, [moth, hound],
    ['cinderLash', 'ignite', 'glassGuard', 'sootBomb', 'lanternSwing'], (c) => {
      c.energy = 3; c.guard = 8;
      c.log = 'Soot coats the moth — Ignite! will deal 4 + 3×3 = 13.';
      c.floaters = [{ enemy: moth, text: '-7', kind: 'hit' }];
    });
  return { screen: 'combat', run, combat };
}
