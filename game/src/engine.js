// Emberfall Reliquary — pure game engine (no DOM). The renderer reads state and
// calls these functions; the Node playtest bot calls the same functions, so what
// is simulated is exactly what ships.
//
// Core hook: EMBER. Attack cards kindle +1 Ember. At 5 Ember the lantern FLARES:
// 8 damage to ALL enemies and +8 Block, then Ember resets. Build around it.
import { KEEPERS, CARDS, CARD_BY_ID, FOE_BY_ID, ENCOUNTERS, ELITES, RELICS, RELIC_BY_ID, POTIONS, EVENTS } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return {
    next() { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; },
    int(n) { return Math.floor(this.next() * n); },
    range(a, b) { return a + this.int(b - a + 1); },
    pick(arr) { return arr[this.int(arr.length)]; },
    shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = this.int(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
  };
}

let uid = 1;
export const cardInst = (id, up = false) => ({ uid: uid++, id, up });
export const cardDef = (inst) => CARD_BY_ID[inst.id];
export const cardFx = (inst) => (inst.up && cardDef(inst).fxUp) ? cardDef(inst).fxUp : cardDef(inst).fx;
export const cardName = (inst) => cardDef(inst).name + (inst.up ? '+' : '');
export const cardText = (inst) => (inst.up && cardDef(inst).upText) ? cardDef(inst).upText : cardDef(inst).text;

export function newRun(keeperId, seed) {
  const keeper = KEEPERS.find(k => k.id === keeperId) || KEEPERS[0];
  const rng = makeRng(seed);
  const run = {
    seed, rng, keeper, floor: 0, hp: keeper.hp, maxHp: keeper.hp, gold: keeper.gold,
    deck: keeper.deck.map(id => cardInst(id)), relics: [], potions: [null, null, null],
    map: genMap(rng), nodeId: null, phase: 'map', combat: null, reward: null,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, flares: 0, damageDealt: 0, goldEarned: 0 },
    usedLastMatch: false, log: [],
  };
  gainRelic(run, keeper.relic, true);
  return run;
}

export function hasRelic(run, id) { return run.relics.includes(id); }
export function gainRelic(run, id, silent = false) {
  if (!id || hasRelic(run, id)) return null;
  run.relics.push(id);
  if (id === 'saltcrown') { run.maxHp += 10; run.hp += 10; }
  if (id === 'misercoin') run.gold += 150;
  if (!silent) run.log.push(`Relic: ${RELIC_BY_ID[id].name}`);
  return id;
}
export function randomRelic(run) {
  const pool = RELICS.filter(r => !hasRelic(run, r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}

// ---- map: 12 rows, branching, boss on row 12 ----
export function genMap(rng) {
  const rows = [];
  for (let r = 0; r < 15; r++) {
    const count = r === 14 ? 1 : r === 0 ? 3 : rng.range(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      if (r === 14) type = 'boss';
      else if (r === 13) type = 'rest';
      else if (r === 7) type = ['rest', 'shop', 'treasure'][i % 3];
      else if (r >= 2) {
        const roll = rng.next();
        type = roll < 0.52 ? 'battle' : roll < 0.64 ? 'event' : roll < 0.74 ? 'elite'
          : roll < 0.84 ? 'rest' : roll < 0.93 ? 'shop' : 'treasure';
      }
      row.push({ id: `n${r}-${i}`, row: r, col: count === 1 ? 0.5 : (i + 0.5) / count, type, next: [], done: false });
    }
    rows.push(row);
  }
  for (let r = 0; r < 14; r++) {
    for (const node of rows[r]) {
      const sorted = [...rows[r + 1]].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.next() < 0.55) node.next.push(sorted[1].id);
    }
    // guarantee every next-row node is reachable
    for (const nxt of rows[r + 1]) {
      if (!rows[r].some(n => n.next.includes(nxt.id))) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.col - nxt.col) - Math.abs(b.col - nxt.col))[0];
        nearest.next.push(nxt.id);
      }
    }
  }
  return { rows, byId: Object.fromEntries(rows.flat().map(n => [n.id, n])) };
}
export function reachableNodes(run) {
  if (!run.nodeId) return run.map.rows[0];
  return run.map.byId[run.nodeId].next.map(id => run.map.byId[id]);
}

// ---- combat ----
export function startCombat(run, nodeType) {
  const band = run.floor <= 5 ? 0 : run.floor <= 10 ? 1 : 2;
  let foeIds;
  if (nodeType === 'boss') foeIds = ['keeper'];
  else if (nodeType === 'elite') foeIds = [run.rng.pick(ELITES)];
  else foeIds = [...run.rng.pick(ENCOUNTERS[band])];
  const scale = 1 + Math.max(0, run.floor - 1) * 0.05;
  const enemies = foeIds.map(id => {
    const def = FOE_BY_ID[id];
    const hp = Math.round(run.rng.range(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
    return { def, hp, maxHp: hp, block: 0, vuln: 0, weak: hasRelic(run, 'sirenear') ? 1 : 0,
      poison: 0, str: 0, moveIdx: run.rng.int(def.moves.length), intent: null, dead: false, flash: 0 };
  });
  const c = {
    enemies, turn: 0, energy: 3, maxEnergy: 3, block: hasRelic(run, 'divesuit') ? 6 : 0,
    ember: hasRelic(run, 'emberheart') ? 3 : 0, str: 0, thorns: hasRelic(run, 'barnaclecharm') ? 2 : 0,
    regen: 0, emberPerTurn: 0, weak: 0, vuln: 0,
    drawPile: run.rng.shuffle(run.deck.map(inst => ({ ...inst }))),
    hand: [], discard: [], exhaust: [], nodeType, over: false, won: false, events: [],
  };
  run.combat = c; run.phase = 'combat';
  startTurn(run, true);
  return c;
}
export function flareThreshold(run) { return hasRelic(run, 'wicktrimmer') ? 4 : 5; }
export function flareDamage(run) { return 8 + (hasRelic(run, 'brasswick') ? 4 : 0); }

function ev(run, e) { run.combat?.events.push(e); }
export function startTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.block = first ? c.block : 0;
  c.maxEnergy = 3 + (first && hasRelic(run, 'tidepearl') ? 1 : 0);
  c.energy = c.maxEnergy;
  if (hasRelic(run, 'ironbell') && !first) c.block += 4;
  if (c.regen) run.hp = Math.min(run.maxHp, run.hp + c.regen);
  if (c.emberPerTurn) gainEmber(run, c.emberPerTurn);
  for (const e of c.enemies) if (!e.dead) { e.intent = e.def.moves[e.moveIdx % e.def.moves.length]; }
  drawCards(run, 5 + (first && hasRelic(run, 'ashmap') ? 1 : 0));
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard); c.discard = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}
export function gainEmber(run, n) {
  const c = run.combat; if (!c || c.over) return;
  c.ember += n;
  while (c.ember >= flareThreshold(run)) { c.ember -= flareThreshold(run); flare(run); if (c.over) return; }
}
export function flare(run) {
  const c = run.combat; run.stats.flares++;
  const dmg = flareDamage(run);
  ev(run, { kind: 'flare', dmg });
  for (const e of c.enemies) if (!e.dead) damageEnemy(run, e, dmg, true);
  c.block += 8 + (hasRelic(run, 'stormlantern') ? 6 : 0);
  checkCombatEnd(run);
}
export function damageEnemy(run, e, raw, ignoreStr = false) {
  const c = run.combat;
  let dmg = raw + (ignoreStr ? 0 : c.str + (hasRelic(run, 'glassfin') ? 1 : 0));
  if (c.weak > 0 && !ignoreStr) dmg = Math.floor(dmg * 0.75);
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(e.block, dmg); e.block -= blocked;
  const dealt = dmg - blocked; e.hp -= dealt; e.flash = 1;
  run.stats.damageDealt += dealt;
  ev(run, { kind: 'hit', target: e, dmg: dealt, blocked });
  if (e.def.boss && !e.phase2 && e.hp > 0 && e.hp <= e.maxHp / 2) {
    e.phase2 = true; e.str += 2; e.block += 12;
    ev(run, { kind: 'phase2', target: e });
  }
  if (e.hp <= 0 && !e.dead) { e.dead = true; e.hp = 0; ev(run, { kind: 'kill', target: e }); }
  return dealt;
}
export function damagePlayer(run, raw, source = null) {
  const c = run.combat;
  let dmg = raw;
  if (source && source.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c && c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (c) { const blocked = Math.min(c.block, dmg); c.block -= blocked; dmg -= blocked; }
  run.hp -= dmg;
  ev(run, { kind: 'playerHit', dmg });
  if (source && c && c.thorns > 0 && !source.dead) damageEnemy(run, source, c.thorns, true);
  if (run.hp <= 0) {
    if (hasRelic(run, 'lastmatch') && !run.usedLastMatch) {
      run.usedLastMatch = true; run.hp = 1; ev(run, { kind: 'lastMatch' });
    } else { run.hp = 0; if (c) { c.over = true; c.won = false; } run.phase = 'dead'; }
  }
  return dmg;
}
export function canPlay(run, inst) {
  const c = run.combat;
  return c && !c.over && cardDef(inst).cost <= c.energy;
}
export function playCard(run, inst, targetIdx = null) {
  const c = run.combat; const def = cardDef(inst); const fx = cardFx(inst);
  if (!canPlay(run, inst)) return false;
  const handIdx = c.hand.findIndex(h => h.uid === inst.uid);
  if (handIdx < 0) return false;
  c.hand.splice(handIdx, 1);
  c.energy -= def.cost; run.stats.cardsPlayed++;
  ev(run, { kind: 'play', card: inst });
  const alive = () => c.enemies.filter(e => !e.dead);
  let target = targetIdx != null ? c.enemies[targetIdx] : alive()[0];
  if (target && target.dead) target = alive()[0];
  if (fx.dmg || fx.dmgGold) {
    let dmg = fx.dmg || 0;
    if (fx.dmgGold) dmg = Math.max(fx.dmgGold === 2 ? 9 : 6, Math.floor(run.gold / (fx.dmgGold === 2 ? 8 : 10)));
    const targets = def.target === 'all' ? alive() : (target ? [target] : []);
    for (const t of targets) for (let h = 0; h < (fx.hits || 1); h++) if (!t.dead) damageEnemy(run, t, dmg);
  }
  if (fx.block) c.block += fx.block;
  if (fx.str) c.str += fx.str;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.emberPerTurn) c.emberPerTurn += fx.emberPerTurn;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; }
  if (fx.energy) c.energy += fx.energy;
  if (target && !target.dead) {
    if (fx.vuln) target.vuln += fx.vuln;
    if (fx.weak) target.weak += fx.weak;
    if (fx.poison) target.poison += fx.poison;
  }
  if (fx.vulnAll) alive().forEach(e => e.vuln += fx.vulnAll);
  if (fx.weakAll) alive().forEach(e => e.weak += fx.weakAll);
  if (def.type === 'Power' && hasRelic(run, 'anchorchain')) c.block += 8;
  if (fx.draw) drawCards(run, fx.draw);
  // Ember: attacks kindle 1; explicit ember adds on top (embertoss text counts both)
  if (def.type === 'Attack') gainEmber(run, 1);
  if (fx.ember) gainEmber(run, fx.ember);
  if (fx.flareNow && !c.over) flare(run);
  (fx.exhaust || def.type === 'Power' ? c.exhaust : c.discard).push(inst);
  checkCombatEnd(run);
  return true;
}
export function usePotion(run, slot) {
  const c = run.combat; const id = run.potions[slot];
  if (!id || !c || c.over) return false;
  run.potions[slot] = null;
  if (id === 'heal') run.hp = Math.min(run.maxHp, run.hp + 12);
  if (id === 'fire') c.enemies.filter(e => !e.dead).forEach(e => damageEnemy(run, e, 14, true));
  if (id === 'block') c.block += 14;
  if (id === 'energy') c.energy += 2;
  if (id === 'ember') gainEmber(run, 5);
  if (id === 'draw') drawCards(run, 3);
  ev(run, { kind: 'potion', id });
  checkCombatEnd(run);
  return true;
}
export function endTurn(run) {
  const c = run.combat; if (!c || c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  for (const e of c.enemies) {
    if (e.dead || run.phase === 'dead') continue;
    if (e.poison > 0) { e.hp -= e.poison; ev(run, { kind: 'poison', target: e, dmg: e.poison }); e.poison--; if (e.hp <= 0) { e.dead = true; e.hp = 0; continue; } }
    e.block = 0;
    const m = e.intent || e.def.moves[0];
    ev(run, { kind: 'enemyAct', target: e, move: m });
    if (m.k === 'atk') damagePlayer(run, m.v + e.str + Math.floor(run.floor / 3), e);
    else if (m.k === 'multi') for (let h = 0; h < (m.hits || 2); h++) damagePlayer(run, m.v + e.str + Math.floor(run.floor / 4), e);
    else if (m.k === 'def') e.block += m.v;
    else if (m.k === 'buff') e.str += m.v;
    else if (m.k === 'debuff') c.weak += m.v;
    else if (m.k === 'poison') { run.hp -= m.v; ev(run, { kind: 'playerHit', dmg: m.v }); if (run.hp <= 0) damagePlayer(run, 0); }
    e.moveIdx++;
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
  }
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  checkCombatEnd(run);
  if (!c.over && run.phase !== 'dead') startTurn(run);
}
export function checkCombatEnd(run) {
  const c = run.combat; if (!c || c.over) return;
  if (c.enemies.every(e => e.dead)) { c.over = true; c.won = true; }
}

// ---- rewards / nodes ----
export function combatReward(run) {
  const c = run.combat; const rng = run.rng;
  let gold = c.nodeType === 'boss' ? 0 : c.nodeType === 'elite' ? rng.range(45, 65) : rng.range(18, 32);
  if (hasRelic(run, 'gildednet')) gold = Math.round(gold * 1.25);
  const choices = [];
  const n = hasRelic(run, 'deepcompass') ? 4 : 3;
  const pool = CARDS.filter(x => x.rarity !== 'Starter');
  for (let i = 0; i < n; i++) {
    const roll = rng.next();
    const rarity = c.nodeType === 'elite' && roll < 0.35 ? 'Rare' : roll < 0.12 ? 'Rare' : roll < 0.45 ? 'Uncommon' : 'Common';
    let card = rng.pick(pool.filter(x => x.rarity === rarity));
    let guard = 0;
    while (choices.some(x => x.id === card.id) && guard++ < 9) card = rng.pick(pool.filter(x => x.rarity === rarity));
    choices.push(cardInst(card.id, rng.next() < 0.12));
  }
  return {
    gold, choices,
    relic: (c.nodeType === 'elite' || c.nodeType === 'boss') ? randomRelic(run) : null,
    potion: rng.next() < 0.4 ? rng.pick(POTIONS).id : null,
  };
}
export function claimReward(run, choice /* cardInst | null */) {
  const r = run.reward; if (!r) return;
  run.gold += r.gold; run.stats.goldEarned += r.gold;
  if (choice) run.deck.push(choice);
  if (r.relic) gainRelic(run, r.relic);
  if (r.potion) { const slot = run.potions.indexOf(null); if (slot >= 0) run.potions[slot] = r.potion; }
  if (hasRelic(run, 'oilflask')) run.hp = Math.min(run.maxHp, run.hp + 3);
  run.reward = null;
}
export function shopStock(run) {
  const rng = run.rng; const pool = CARDS.filter(x => x.rarity !== 'Starter');
  const cards = [];
  for (let i = 0; i < 5; i++) {
    const card = rng.pick(pool);
    const base = card.rarity === 'Rare' ? 150 : card.rarity === 'Uncommon' ? 95 : 55;
    cards.push({ inst: cardInst(card.id), price: Math.round(base * (0.9 + rng.next() * 0.25)), sold: false });
  }
  return { cards, relic: randomRelic(run), relicPrice: 160, relicSold: false,
    potion: rng.pick(POTIONS).id, potionPrice: 45, potionSold: false, removePrice: 75, removed: false };
}
export function rollEvent(run) { return run.rng.pick(EVENTS); }
export function applyEventChoice(run, fx) {
  const rng = run.rng; const notes = [];
  if (fx.gold) { run.gold = Math.max(0, run.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.hp) { run.hp += fx.hp; notes.push(`${fx.hp} HP`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`+${fx.heal} HP`); }
  if (fx.maxhp) { run.maxHp += fx.maxhp; run.hp = Math.min(run.hp, run.maxHp); if (fx.maxhp > 0) run.hp += fx.maxhp; notes.push(`${fx.maxhp > 0 ? '+' : ''}${fx.maxhp} Max HP`); }
  if (fx.relic) { const id = randomRelic(run); if (id) { gainRelic(run, id); notes.push(`Relic: ${RELIC_BY_ID[id].name}`); } }
  if (fx.rareCard) { const card = rng.pick(CARDS.filter(x => x.rarity === 'Rare')); run.deck.push(cardInst(card.id)); notes.push(`Card: ${card.name}`); }
  if (fx.upgradeRandom) { const pool = run.deck.filter(x => !x.up); if (pool.length) { const c = rng.pick(pool); c.up = true; notes.push(`Upgraded ${cardName(c)}`); } }
  if (fx.removeRandom && run.deck.length > 5) { const i = rng.int(run.deck.length); notes.push(`Removed ${cardName(run.deck[i])}`); run.deck.splice(i, 1); }
  if (fx.potions) for (let i = 0; i < fx.potions; i++) { const s = run.potions.indexOf(null); if (s >= 0) run.potions[s] = rng.pick(POTIONS).id; }
  if (run.hp <= 0) { run.hp = 0; run.phase = 'dead'; }
  return notes;
}
export function actName(floor) { return floor <= 5 ? 0 : floor <= 10 ? 1 : 2; }
export function intentDamage(run, e) {
  const m = e.intent; if (!m) return 0;
  if (m.k === 'atk') return m.v + e.str + Math.floor(run.floor / 3);
  if (m.k === 'multi') return m.v + e.str + Math.floor(run.floor / 4);
  return 0;
}
