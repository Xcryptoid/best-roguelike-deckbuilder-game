// Combat rules: energy, drawing, playing cards, statuses (Soot, Cracked,
// Weak, Guard) and the enemy turn that executes each telegraphed intent.
import { cardDef } from './cards.js';
import { currentIntent } from './enemies.js';

export function startCombat(run, enemies) {
  return {
    enemies, turn: 1, energy: 3, maxEnergy: 3, guard: 0, strength: 0,
    burnAura: 0, hexed: 0, selected: -1, log: 'The dark stirs…',
    drawPile: run.rng.shuffle(run.deck), hand: [], discardPile: [], exhaustPile: [],
    floaters: [], over: false, won: false,
  };
}

export function drawCards(combat, run, count) {
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    if (combat.drawPile.length === 0) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(combat, run) {
  combat.guard = 0;
  combat.energy = combat.maxEnergy - (combat.hexed > 0 ? 1 : 0);
  combat.hexed = Math.max(0, combat.hexed - 1);
  if (combat.burnAura > 0) {
    for (const enemy of living(combat)) damageEnemy(combat, enemy, combat.burnAura, 'burn');
  }
  drawCards(combat, run, 5);
  combat.log = `Turn ${combat.turn} — spend your light wisely.`;
}

export const living = (combat) => combat.enemies.filter((e) => e.hp > 0);

export function damageEnemy(combat, enemy, amount, flavour = 'hit') {
  let dealt = amount;
  if (enemy.cracked > 0 && flavour === 'hit') dealt = Math.floor(dealt * 1.5);
  const blocked = Math.min(enemy.guard, dealt);
  enemy.guard -= blocked;
  enemy.hp -= dealt - blocked;
  enemy.flash = 1;
  combat.floaters.push({ enemy, text: `-${dealt}`, kind: flavour });
  return dealt;
}

export function canPlay(combat, handIndex) {
  const card = cardDef(combat.hand[handIndex]);
  return !!card && card.cost <= combat.energy && !combat.over;
}

export function playCard(combat, run, handIndex, target = null) {
  if (!canPlay(combat, handIndex)) return false;
  const id = combat.hand[handIndex];
  const card = cardDef(id);
  if (card.target === 'enemy' && !target) return false;
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  combat.selected = -1;
  const foes = living(combat);
  if (card.damage && target) {
    let amount = card.damage + combat.strength;
    if (card.ignite) { amount += card.ignite * target.soot; target.soot = 0; }
    if (card.shatter && target.cracked > 0) amount *= 2;
    for (let h = 0; h < (card.hits || 1); h++) damageEnemy(combat, target, amount, card.ignite ? 'ignite' : 'hit');
  }
  if (card.damageAll) for (const foe of foes) damageEnemy(combat, foe, card.damageAll + combat.strength);
  if (card.soot && target) target.soot += card.soot;
  if (card.sootAll) for (const foe of foes) foe.soot += card.sootAll;
  if (card.cracked && target) target.cracked = Math.max(target.cracked, card.cracked);
  if (card.weakAll) for (const foe of foes) foe.weak = Math.max(foe.weak, card.weakAll);
  if (card.guard) combat.guard += card.guard;
  if (card.energy) combat.energy += card.energy;
  if (card.strength) combat.strength += card.strength;
  if (card.maxEnergy) { combat.maxEnergy += card.maxEnergy; combat.energy += card.maxEnergy; }
  if (card.burnAura) combat.burnAura += card.burnAura;
  if (card.heal) {
    run.hp = Math.min(run.maxHp, run.hp + card.heal);
    combat.floaters.push({ enemy: null, text: `+${card.heal}♥`, kind: 'heal' });
  }
  if (card.draw) drawCards(combat, run, card.draw);
  (card.exhaust ? combat.exhaustPile : combat.discardPile).push(id);
  combat.log = `You play ${card.name}.`;
  checkCombatEnd(combat);
  return true;
}

export function checkCombatEnd(combat) {
  if (living(combat).length === 0) { combat.over = true; combat.won = true; }
}

export function endPlayerTurn(combat, run) {
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  combat.selected = -1;
  for (const enemy of living(combat)) {
    const move = currentIntent(enemy);
    enemy.guard = 0;
    if (move.kind === 'attack' || move.kind === 'multi') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let amount = move.value + enemy.strength - (enemy.weak > 0 ? 3 : 0);
        amount = Math.max(0, amount);
        const blocked = Math.min(combat.guard, amount);
        combat.guard -= blocked;
        run.hp -= amount - blocked;
        combat.floaters.push({ enemy: null, text: `-${amount - blocked}`, kind: 'hurt' });
      }
    } else if (move.kind === 'guard') enemy.guard += move.value;
    else if (move.kind === 'buff') enemy.strength += move.value;
    else if (move.kind === 'hex') combat.hexed += 1;
    enemy.intentIndex += 1;
    enemy.cracked = Math.max(0, enemy.cracked - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
    if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; return; }
  }
  combat.turn += 1;
  beginPlayerTurn(combat, run);
}
