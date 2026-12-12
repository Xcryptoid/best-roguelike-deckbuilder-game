// Gloamwick: Lantern Descent — the game loop. Screens: title, branching map,
// turn-based card combat, card rewards, rest / peddler / treasure rooms, and
// the boss at the bottom of the Hollow Deep. Mouse and keyboard both play.
import { CARDS, REWARD_POOL } from './cards.js';
import { encounterFor, spawnEnemy } from './enemies.js';
import { moveToRoom } from './map.js';
import { beginPlayerTurn, canPlay, endPlayerTurn, living, playCard, startCombat } from './combat.js';
import { grantRandomRelic, hasRelic, heal, newRun } from './run.js';
import { combatHtml, deckOverlayHtml, endHtml, mapHtml, rewardHtml, simpleRoomHtml, titleHtml } from './render.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
let run = null;
let screen = 'title';
let combat = null;
let choices = [];
let roomButtons = [];
let roomKind = '';
let pendingElite = false;
let deckOpen = false;
let wonRun = false;

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function draw() {
  let html = '';
  if (screen === 'title') html = titleHtml();
  else if (screen === 'map') html = mapHtml(run);
  else if (screen === 'combat') html = combatHtml(run, combat);
  else if (screen === 'reward') html = rewardHtml(run, choices);
  else if (screen === 'room') html = simpleRoomHtml(run, roomButtons.title, roomButtons.body, roomButtons.buttons);
  else if (screen === 'end') html = endHtml(run, wonRun);
  stage.innerHTML = html + (deckOpen && run ? deckOverlayHtml(run) : '');
  status.textContent = screen === 'combat' && combat
    ? `Turn ${combat.turn}. Energy ${combat.energy}. ${combat.log}` : screen;
}

function startRun() {
  run = newRun();
  combat = null;
  screen = 'map';
  sfx.reward();
  draw();
}

function openCombat(enemies, elite = false) {
  pendingElite = elite;
  combat = startCombat(run, enemies);
  if (hasRelic(run, 'glassAegis')) combat.guard = 8;
  if (hasRelic(run, 'sootCharm')) for (const foe of enemies) foe.soot += 2;
  beginPlayerTurn(combat, run);
  if (hasRelic(run, 'brassWick')) combat.energy += 1;
  if (hasRelic(run, 'prismLens')) {
    const extra = combat.drawPile.pop();
    if (extra) combat.hand.push(extra);
  }
  combat.log = elite ? 'An elite blocks the way — a relic glints behind it.'
    : 'The dark stirs. Read the intents, then play your cards.';
  screen = 'combat';
  draw();
}

function finishCombat() {
  run.kills += 1;
  if (hasRelic(run, 'emberHeart')) heal(run, 4);
  const node = run.map.rows[run.map.row][run.map.index];
  if (node.type === 'boss') {
    wonRun = true;
    screen = 'end';
    sfx.victory();
    draw();
    return;
  }
  let reward = 18 + run.rng.int(14) + (pendingElite ? 25 : 0);
  if (hasRelic(run, 'cinderPurse')) reward = Math.round(reward * 1.25);
  run.cinders += reward;
  let sub = `You pocket ${reward} cinders. Add one card to your deck, or walk away.`;
  if (pendingElite) {
    const relic = grantRandomRelic(run);
    if (relic) sub = `Relic claimed: ${relic.icon} ${relic.name} — ${relic.text} Plus ${reward} cinders.`;
  }
  choices = run.rng.shuffle(REWARD_POOL).slice(0, 3);
  screen = 'reward';
  roomButtons = { sub };
  sfx.reward();
  drawReward(sub);
}

function drawReward(sub) {
  stage.innerHTML = rewardHtml(run, choices, 'VICTORY — CHOOSE A CARD', sub)
    + (deckOpen ? deckOverlayHtml(run) : '');
}

function afterCardPlayed() {
  draw();
  if (combat.over && combat.won) setTimeout(finishCombat, 650);
  else setTimeout(() => { if (combat) { combat.floaters = []; if (screen === 'combat') draw(); } }, 1250);
}

function tryPlayCard(index) {
  if (screen !== 'combat' || !combat || combat.over) return;
  const card = CARDS[combat.hand[index]];
  if (!card || !canPlay(combat, index)) { combat.log = 'Not enough energy for that card.'; draw(); return; }
  if (card.target === 'enemy' && living(combat).length > 1) {
    combat.selected = combat.selected === index ? -1 : index;
    sfx.card();
    draw();
    return;
  }
  const target = card.target === 'enemy' ? living(combat)[0] : null;
  if (playCard(combat, run, index, target)) {
    if (card.ignite) sfx.ignite(); else if (card.damage || card.damageAll) sfx.hit();
    else if (card.guard) sfx.guard(); else sfx.card();
    afterCardPlayed();
  }
}

function tryEndTurn() {
  if (screen !== 'combat' || !combat || combat.over) return;
  const hpBefore = run.hp;
  endPlayerTurn(combat, run);
  if (run.hp < hpBefore) sfx.hurt(); else sfx.turn();
  draw();
  if (combat.over && !combat.won) {
    wonRun = false;
    setTimeout(() => { screen = 'end'; draw(); }, 800);
  } else {
    setTimeout(() => { if (combat) { combat.floaters = []; if (screen === 'combat') draw(); } }, 1250);
  }
}

function enterRoom(row, index) {
  moveToRoom(run.map, row, index);
  const node = run.map.rows[row][index];
  roomKind = node.type;
  if (node.type === 'battle') openCombat(encounterFor(row, false, run.rng));
  else if (node.type === 'elite') openCombat(encounterFor(row, true, run.rng), true);
  else if (node.type === 'boss') openCombat([spawnEnemy('motherOfSoot', 7)], true);
  else if (node.type === 'rest') {
    roomButtons = { title: '♨ A QUIET LEDGE', body:
      'Wick trims the wick and breathes. Rest to heal, or stoke the flame and grow hardier.',
      buttons: [
        { action: 'room-choice', label: `♥ REST — heal ${Math.round(run.maxHp * 0.3)} HP` },
        { action: 'room-choice', label: '✦ STOKE — +8 max HP and heal 8' },
      ] };
    screen = 'room'; draw();
  } else if (node.type === 'treasure') {
    roomButtons = { title: '◆ A SUNKEN CACHE', body:
      'A brass coffer, still warm. Something inside hums with stored light.',
      buttons: [
        { action: 'room-choice', label: '✦ OPEN IT — claim a relic' },
        { action: 'room-choice', label: '◉ MELT IT DOWN — gain 70 cinders' },
      ] };
    screen = 'room'; draw();
  } else if (node.type === 'shop') {
    choices = run.rng.shuffle(REWARD_POOL).slice(0, 2);
    roomButtons = { title: '◉ THE CINDER PEDDLER', body:
      `"Cards for cinders, keeper. You hold <b>${run.cinders} ◉</b>."`,
      buttons: [
        { action: 'room-choice', label: `Buy ${CARDS[choices[0]].name} — 45 ◉` },
        { action: 'room-choice', label: `Buy ${CARDS[choices[1]].name} — 45 ◉` },
        { action: 'room-choice', label: '♥ Lantern oil — heal 22 HP for 35 ◉' },
        { action: 'room-choice', label: 'Leave the peddler' },
      ] };
    screen = 'room'; draw();
  }
}

function roomChoice(index) {
  if (roomKind === 'rest') {
    if (index === 0) heal(run, Math.round(run.maxHp * 0.3));
    else { run.maxHp += 8; heal(run, 8); }
  } else if (roomKind === 'treasure') {
    if (index === 0) grantRandomRelic(run); else run.cinders += 70;
  } else if (roomKind === 'shop') {
    if (index < 2 && run.cinders >= 45) { run.cinders -= 45; run.deck.push(choices[index]); }
    else if (index === 2 && run.cinders >= 35) { run.cinders -= 35; heal(run, 22); }
    else if (index < 3) { roomButtons.body = '"Not enough cinders, keeper."'; draw(); return; }
  }
  sfx.reward();
  screen = 'map';
  draw();
}

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const index = Number(el.dataset.index || 0);
  if (action === 'start' || action === 'restart') startRun();
  else if (action === 'card') tryPlayCard(index);
  else if (action === 'enemy') {
    if (combat && combat.selected >= 0) {
      const cardIndex = combat.selected;
      const card = CARDS[combat.hand[cardIndex]];
      if (playCard(combat, run, cardIndex, combat.enemies[index])) {
        if (card.ignite) sfx.ignite(); else sfx.hit();
        afterCardPlayed();
      }
    }
  } else if (action === 'end-turn') tryEndTurn();
  else if (action === 'room') enterRoom(Number(el.dataset.row), index);
  else if (action === 'reward') { run.deck.push(choices[index]); sfx.reward(); screen = 'map'; draw(); }
  else if (action === 'skip-reward') { run.cinders += 12; screen = 'map'; draw(); }
  else if (action === 'room-choice') roomChoice(index);
  else if (action === 'deck') { deckOpen = true; draw(); }
  else if (action === 'close-deck') { deckOpen = false; draw(); }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'd' || event.key === 'D' || event.key === 'Escape') {
    if (run) { deckOpen = event.key === 'Escape' ? false : !deckOpen; draw(); }
    return;
  }
  if (deckOpen) return;
  if (screen === 'title' && (event.key === 'Enter' || event.key === ' ')) startRun();
  else if (screen === 'combat' && /^[1-9]$/.test(event.key)) tryPlayCard(Number(event.key) - 1);
  else if (screen === 'combat' && event.key === 'Enter') tryEndTurn();
  else if (screen === 'reward' && /^[1-3]$/.test(event.key)) {
    run.deck.push(choices[Number(event.key) - 1]); screen = 'map'; draw();
  } else if (screen === 'end' && event.key === 'Enter') startRun();
});

// Screenshot staging: ?shot=combat|map|reward|boss builds a real mid-run state.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const staged = stageShot(shot);
  run = staged.run;
  combat = staged.combat || null;
  choices = staged.choices || [];
  screen = staged.screen;
  if (screen === 'reward') drawReward('You pocket 31 cinders. Add one card to your deck, or walk away.');
  else draw();
} else {
  draw();
}
