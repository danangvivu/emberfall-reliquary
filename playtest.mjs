// Greedy-bot playtest: full runs through the real engine. Not shipped in game/.
import { newRun, randomRelic, gainRelic, reachableNodes, startCombat, playCard, endTurn, cardDef, cardFx, combatReward, claimReward, applyEventChoice, rollEvent, shopStock } from './game/src/engine.js';

function botCombat(run) {
  const c = run.combat; let guard = 0;
  while (!c.over && run.phase !== 'dead' && guard++ < 300) {
    // drink heal potion when low
    const hs = run.potions.indexOf('heal');
    if (hs >= 0 && run.hp < 18) { run.potions[hs] = null; run.hp = Math.min(run.maxHp, run.hp + 12); }
    let played = true;
    while (played && !c.over) {
      played = false;
      const incoming = c.enemies.filter(e => !e.dead).reduce((s, e) => s + (e.intent && (e.intent.k === 'atk' || e.intent.k === 'multi') ? e.intent.v * (e.intent.hits || 1) + e.str : 0), 0);
      const playable = c.hand.filter(h => cardDef(h).cost <= c.energy);
      if (!playable.length) break;
      // score cards: lethal > damage > block when threatened > draw/energy > rest
      const score = (h) => {
        const fx = cardFx(h); const def = cardDef(h);
        let s = (fx.dmg || 0) * (fx.hits || 1) * (def.target === 'all' ? c.enemies.filter(e => !e.dead).length : 1);
        if (fx.dmgGold) s += 10;
        s += (fx.block || 0) * (incoming > c.block ? 0.9 : 0.25);
        s += (fx.draw || 0) * 3 + (fx.energy || 0) * 4 + (fx.ember || 0) * 1.6 + (fx.str || 0) * 6
          + (fx.poison || 0) * 1.2 + (fx.vuln || 0) * 3 + (fx.weak || 0) * 2 + (fx.heal || 0) * 0.8
          + (fx.thorns || 0) * 2 + (fx.regen || 0) * 4 + (fx.emberPerTurn || 0) * 5 + (fx.flareNow ? 12 : 0);
        if (def.type === 'Attack') s += 1.6; // kindle
        return s / (def.cost + 0.4);
      };
      playable.sort((a, b) => score(b) - score(a));
      const card = playable[0];
      const alive = c.enemies.map((e, i) => [e, i]).filter(([e]) => !e.dead);
      alive.sort((a, b) => a[0].hp - b[0].hp);
      if (playCard(run, card, alive[0]?.[1])) played = true; else break;
    }
    if (!c.over && run.phase !== 'dead') endTurn(run);
  }
  return c.won;
}

function botRun(seed, keeper = 'wren') {
  const run = newRun(keeper, seed);
  let firstHpLoss = null; let guard = 0;
  while (run.phase !== 'dead' && guard++ < 40) {
    const nodes = reachableNodes(run);
    if (!nodes.length) break;
    // prefer: rest when hurt, treasure, shop when rich, else battle; avoid elite when hurt
    const hpFrac = run.hp / run.maxHp;
    const pref = (n) => n.type === 'boss' ? 5
      : n.type === 'rest' ? (hpFrac < 0.55 ? 10 : 3)
      : n.type === 'treasure' ? 8
      : n.type === 'shop' ? (run.gold > 120 ? 7 : 2)
      : n.type === 'elite' ? (hpFrac > 0.7 ? 6 : 0)
      : n.type === 'event' ? 5 : 6;
    nodes.sort((a, b) => pref(b) - pref(a));
    const node = nodes[0];
    run.nodeId = node.id; run.floor = node.row + 1; node.done = true;
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      const hpBefore = run.hp;
      startCombat(run, node.type);
      const won = botCombat(run);
      if (firstHpLoss === null) firstHpLoss = hpBefore - run.hp;
      if (!won) break;
      run.stats.battles++;
      run.reward = combatReward(run);
      const best = [...run.reward.choices].sort((a, b) => (cardFx(b).dmg || 0) - (cardFx(a).dmg || 0))[0];
      claimReward(run, run.deck.length < 22 ? best : null);
      if (node.type === 'boss') { run.phase = 'victory'; break; }
    } else if (node.type === 'rest') {
      if (hpFrac < 0.7) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
      else { const pool = run.deck.filter(x => !x.up); if (pool.length) pool[0].up = true; }
    } else if (node.type === 'treasure') {
      gainRelic(run, randomRelic(run));
    } else if (node.type === 'shop') {
      const stock = shopStock(run);
      for (const item of stock.cards) if (run.gold >= item.price + 40 && (cardFx(item.inst).dmg || 0) >= 8) { run.gold -= item.price; run.deck.push(item.inst); }
    } else if (node.type === 'event') {
      const ev = rollEvent(run);
      applyEventChoice(run, ev.choices[0].fx);
    }
    run.phase = 'map';
  }
  return { won: run.phase === 'victory', floor: run.floor, hp: run.hp, firstHpLoss, flares: run.stats.flares, deck: run.deck.length, relics: run.relics.length };
}

for (const keeper of ['wren', 'marrow', 'vesper']) {
  const N = 300; let wins = 0, floors = 0, firstLoss = 0, firstDeaths = 0;
  const floorHist = {};
  for (let s = 1; s <= N; s++) {
    const r = botRun(s * 7919, keeper);
    if (r.won) wins++;
    floors += r.floor; firstLoss += r.firstHpLoss ?? 0;
    if (r.floor <= 1 && !r.won) firstDeaths++;
    floorHist[r.floor] = (floorHist[r.floor] || 0) + 1;
  }
  console.log(keeper, `win ${(100 * wins / N).toFixed(1)}%`, `avgFloor ${(floors / N).toFixed(1)}`,
    `firstFightHpLoss ${(firstLoss / N).toFixed(1)}`, `floorHist`, JSON.stringify(floorHist));
}
