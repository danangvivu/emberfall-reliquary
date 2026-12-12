// Emberfall Reliquary — renderer + input. All rules live in engine.js; this file
// draws state, routes clicks/keys, plays synthesized sound, and stages the
// ?shot= states the entry screenshots are taken from (real engine states).
import { KEEPERS, ACTS, NODE_META, RELIC_BY_ID, POTIONS, CARD_BY_ID } from './data.js';
import {
  newRun, reachableNodes, startCombat, playCard, endTurn, usePotion, canPlay,
  cardDef, cardName, cardText, combatReward, claimReward, shopStock, rollEvent,
  applyEventChoice, randomRelic, gainRelic, flareThreshold, flareDamage, actName, intentDamage,
} from './engine.js';
import { icon, foeArt, keeperArt, lanternSvg } from './art.js';
import { sfx, startMusic, stopMusic, setMuted, isMuted } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const ui = {
  screen: 'title', run: null, selected: null, overlay: null, log: [],
  shop: null, event: null, eventNotes: null, restMode: null, seed: params.get('seed') || String(Math.floor(Math.random() * 900000) + 100000),
  floaters: [], flash: false, shakeEnemy: -1,
};
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${s})`;
  stage.style.marginTop = `${Math.max(0, (innerHeight - 720 * s) / 2)}px`;
}
addEventListener('resize', fitStage); fitStage();

function sceneBg(act = 0) {
  const [a, b, c] = ACTS[act].sky;
  return `background: linear-gradient(180deg, ${a} 0%, ${b} 46%, ${c} 100%)`;
}
function arches() {
  let paths = '';
  for (let i = 0; i < 7; i++) {
    const x = 40 + i * 185;
    paths += `<path d="M${x} 720 V300 Q${x + 62} 190 ${x + 124} 300 V720" fill="none" stroke="rgba(160,200,230,.16)" stroke-width="17"/>`;
  }
  let decor = '<circle cx="1052" cy="150" r="86" fill="rgba(255,217,138,.10)"/><circle cx="1052" cy="150" r="86" fill="none" stroke="rgba(255,217,138,.22)" stroke-width="3"/><path d="M1052 64 V236 M966 150 H1138" stroke="rgba(255,217,138,.16)" stroke-width="3"/>';
  for (const [x, len] of [[210, 120], [430, 84], [660, 140], [880, 96]]) {
    decor += `<path d="M${x} 0 V${len}" stroke="rgba(200,220,240,.35)" stroke-width="2"/><rect x="${x - 13}" y="${len}" width="26" height="34" rx="5" fill="rgba(20,28,44,.85)" stroke="rgba(255,180,84,.7)" stroke-width="2"/><circle cx="${x}" cy="${len + 17}" r="17" fill="rgba(255,180,84,.20)"/><circle cx="${x}" cy="${len + 17}" r="6" fill="#ffd98a"/>`;
  }
  decor += '<path d="M0 492 Q320 478 640 492 T1280 492" fill="none" stroke="rgba(127,212,193,.28)" stroke-width="3"/><path d="M0 508 Q320 496 640 508 T1280 508" fill="none" stroke="rgba(127,212,193,.15)" stroke-width="2"/>';
  return `<svg class="arches" width="1280" height="720" viewBox="0 0 1280 720">${paths}${decor}</svg>`;
}
function topbar() {
  const run = ui.run; if (!run) return '';
  const act = ACTS[actName(Math.max(1, run.floor))];
  const relics = run.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-chip" data-tip="${esc(r.name)} — ${esc(r.text)}">${icon(r.icon, 19)}</div>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find(x => x.id === id);
    return p
      ? `<button class="potion" data-act="potion" data-i="${i}" data-tip="${esc(p.name)} — ${esc(p.text)} (click to use)">${icon(p.icon, 18)}</button>`
      : `<div class="potion empty">${icon('vial', 16)}</div>`;
  }).join('');
  return `<div class="topbar">
    <div class="logo">EMBERFALL<small>RELIQUARY</small></div>
    <div class="hpwrap"><div class="hpbar"><div class="hpfill" style="width:${100 * run.hp / run.maxHp}%"></div>
      <div class="hptext">${icon('heart', 11, '#ffd9d2')} ${run.hp} / ${run.maxHp}</div></div></div>
    <div class="stat">${icon('coin', 18)} ${run.gold}</div>
    <div class="floorlabel">Floor ${Math.max(1, run.floor)} / 15 · ${act.name}</div>
    <div class="relics">${relics}</div>
    <div class="potions">${potions}</div>
    <button class="iconbtn" data-act="deck" title="View deck (D)">${run.deck.length}</button>
    <button class="iconbtn" data-act="help" title="Help (H)">?</button>
    <button class="iconbtn" data-act="mute" title="Sound (M)">${isMuted() ? '✕' : '♪'}</button>
  </div>`;
}
function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const rot = opts.rot || 0;
  return `<button class="card rarity-${def.rarity} ${opts.cls || ''}" style="transform: rotate(${rot}deg) translateY(${Math.abs(rot) * 2.2}px)"
    data-act="${opts.act || 'card'}" data-uid="${inst.uid}" ${opts.disabled ? 'disabled' : ''}>
    <div class="cost">${def.cost}</div>
    <h4>${esc(cardName(inst))}</h4>
    <div class="art">${icon(def.icon, 46)}</div>
    <div class="type">${def.type} · ${def.rarity}</div>
    <p>${esc(cardText(inst))}</p>
    ${opts.key ? `<div class="key">[${opts.key}]</div>` : ''}
  </button>`;
}
function badges(list) {
  return `<div class="badges">${list.filter(Boolean).map(b =>
    `<span class="badge ${b.cls || ''}">${icon(b.icon, 13)} ${esc(b.text)}</span>`).join('')}</div>`;
}

// ---------- screens ----------
function titleScreen() {
  const keepers = KEEPERS.map(k => `
    <button class="keeper-card" data-act="start" data-keeper="${k.id}">
      ${keeperArt(k.color, 118)}
      <h3 style="color:${k.color}">${esc(k.name)}</h3>
      <p>${esc(k.blurb)}</p>
      <div class="keeper-stats"><span>${icon('heart', 15, '#ff7a6b')} ${k.hp} HP</span>
      <span>${icon('coin', 15, '#ffb454')} ${k.gold} gold</span><span>10 cards</span></div>
      <span class="btn primary">Descend as ${esc(k.name.split(',')[0])}</span>
    </button>`).join('');
  return `<div class="scene" style="${sceneBg(0)}">${arches()}
    <div class="title-wrap">
      <div class="game-title">EMBERFALL<br>RELIQUARY</div>
      <div class="game-sub"><b>3 keepers · 44 cards · 18 relics · 15 floors · 1 lantern</b></div>
      <div class="howto">A roguelike deckbuilder in a drowned lighthouse. Every <b>Attack kindles 1 Ember</b> —
        at <b>5 Ember</b> your lantern <b>FLARES</b> for ${8} damage to all enemies and +8 Block.
        Read enemy intents, draft a deck, climb the branching map, and face <b>The First Keeper</b>. Death is permanent; the lantern is not.</div>
      <div class="keepers">${keepers}</div>
      <div class="seedrow">Run seed <input id="seed" value="${esc(ui.seed)}" maxlength="12">
        <span>same seed = same map &amp; foes · mouse + keys 1–9, Enter, D, H, M</span></div>
    </div></div>`;
}
function mapScreen() {
  const run = ui.run; const avail = new Set(reachableNodes(run).map(n => n.id));
  const pos = (n) => ({ x: 440 + (n.col - 0.5) * 580, y: 600 - n.row * 38 });
  let edges = '';
  for (const row of run.map.rows) for (const n of row) for (const id of n.next) {
    const a = pos(n), b = pos(run.map.byId[id]);
    const live = n.id === run.nodeId || (!run.nodeId && n.row === 0);
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${live ? 'rgba(255,180,84,.75)' : 'rgba(150,185,215,.28)'}" stroke-width="${live ? 3 : 2}" stroke-dasharray="1 7" stroke-linecap="round"/>`;
  }
  const nodes = run.map.rows.flat().map(n => {
    const p = pos(n); const meta = NODE_META[n.type];
    const cls = n.type === 'boss' ? 'boss' : n.id === run.nodeId ? 'current' : n.done ? 'done' : avail.has(n.id) ? 'avail' : '';
    return `<button class="node ${cls}" style="left:${p.x}px; top:${p.y}px" ${avail.has(n.id) ? `data-act="node" data-id="${n.id}"` : 'disabled'}
      title="${meta.label} — floor ${n.row + 1}">${icon(meta.icon, n.type === 'boss' ? 30 : 21)}
      ${n.id === run.nodeId ? '<span class="nl" style="color:var(--amber2)">▲ YOU</span>' : avail.has(n.id) || n.type === 'boss' ? `<span class="nl">${meta.label}</span>` : ''}</button>`;
  }).join('');
  const legend = Object.values(NODE_META).map(m =>
    `<span><span class="dot">${icon(m.icon, 15)}</span>${m.label}</span>`).join('');
  return `<div class="scene" style="${sceneBg(actName(Math.max(1, run.floor)))}">${arches()}${topbar()}
    <div class="map-wrap">
      <div class="map-board">
        <svg width="880" height="640" style="position:absolute;inset:0">${edges}</svg>
        <div class="act-band" style="top:24px;left:auto;right:18px">III · LANTERN CROWN</div>
        <div class="act-band" style="top:222px;left:auto;right:18px">II · BELL FOUNDRY</div>
        <div class="act-band" style="top:422px;left:auto;right:18px">I · SUNKEN NAVE</div>
        ${nodes}
      </div>
      <div class="map-side">
        <h2>Choose your path</h2>
        <p>${run.floor === 0 ? 'The reliquary floods from below. Pick a first room — every path ends at <b>The First Keeper</b> on floor 15.'
          : `Floor ${run.floor} cleared. The water is rising; the lantern burns on. Deck: <b>${run.deck.length} cards</b>, relics: <b>${run.relics.length}</b>.`}</p>
        <p style="margin-top:10px">Elites and the boss drop <b>relics</b>. Rest shrines heal or upgrade. The Eel Market sells cards and card removal.</p>
        <div class="legend">${legend}</div>
      </div>
    </div></div>`;
}
function intentHtml(run, e) {
  const m = e.intent; if (!m) return '';
  const map = {
    atk: ['blade', `${m.label} · ${intentDamage(run, e)}`, ''],
    multi: ['blade', `${m.label} · ${intentDamage(run, e)}×${m.hits}`, ''],
    def: ['shield', `${m.label} · +${m.v} Block`, 'def'],
    buff: ['flame', `${m.label} · +${m.v} Strength`, 'buff'],
    debuff: ['note', `${m.label} · ${m.v} Weak on you`, 'debuff'],
    poison: ['vial', `${m.label} · ${m.v} poison`, 'debuff'],
    charge: ['sun', `${m.label}…`, 'buff'],
  };
  const [ic, text, cls] = map[m.k] || map.atk;
  return `<div class="intent ${cls}">${icon(ic, 15)} ${esc(text)}</div>`;
}
function combatScreen() {
  const run = ui.run, c = run.combat;
  const sel = ui.selected ? c.hand.find(h => h.uid === ui.selected) : null;
  const targeting = sel && cardDef(sel).target === 'enemy';
  const enemies = c.enemies.map((e, i) => `
    <div class="enemy ${e.dead ? 'dead' : ''} ${targeting && !e.dead ? 'targetable' : ''} ${ui.shakeEnemy === i ? 'shake' : ''}"
      ${targeting && !e.dead ? `data-act="enemy" data-i="${i}"` : ''}>
      ${e.dead ? '' : intentHtml(run, e)}
      ${foeArt(e.def.art, e.def.hue, e.def.boss ? 206 : e.def.elite ? 172 : 148)}
      <div><span class="nameplate">${esc(e.def.name)}</span></div>
      <div class="ehp"><div class="hpbar"><div class="hpfill" style="width:${100 * e.hp / e.maxHp}%"></div>
        <div class="hptext">${e.hp} / ${e.maxHp}</div></div></div>
      ${badges([
        e.block ? { icon: 'shield', text: `${e.block} Block`, cls: 'block' } : null,
        e.vuln ? { icon: 'shard', text: `${e.vuln} Vulnerable`, cls: 'debuff' } : null,
        e.weak ? { icon: 'wind', text: `${e.weak} Weak`, cls: 'debuff' } : null,
        e.poison ? { icon: 'vial', text: `${e.poison} Poison`, cls: 'poison' } : null,
        e.str ? { icon: 'flame', text: `+${e.str} Strength`, cls: 'buff' } : null,
        e.def.boss ? { icon: 'crown', text: e.phase2 ? 'PHASE II — enraged' : 'Phase I', cls: e.phase2 ? 'debuff' : 'buff' } : null,
      ])}
    </div>`).join('');
  const hand = c.hand.map((inst, i) => {
    const mid = (c.hand.length - 1) / 2;
    return cardHtml(inst, {
      rot: (i - mid) * 3.2, key: i + 1,
      cls: `${ui.selected === inst.uid ? 'selected' : ''} ${canPlay(run, inst) ? 'playable' : 'unplayable'}`,
    });
  }).join('');
  const thr = flareThreshold(run);
  return `<div class="scene" style="${sceneBg(actName(run.floor))}">${arches()}${topbar()}
    <div class="arena">
      <div class="combat-log">${ui.log.slice(-4).map(l => `<div>${l}</div>`).join('')}</div>
      <div class="turn-banner"><div class="t">${c.nodeType === 'boss' ? 'THE FIRST KEEPER' : c.nodeType === 'elite' ? 'ELITE' : `Floor ${run.floor}`}</div>
        <div class="s">Turn ${c.turn} · ${ACTS[actName(run.floor)].name}</div></div>
      <div class="player-side">
        ${keeperArt(run.keeper.color, 168)}
        <div><span class="nameplate">${esc(run.keeper.name.split(',')[0])}</span></div>
        ${badges([
          c.block ? { icon: 'shield', text: `${c.block} Block`, cls: 'block' } : null,
          c.str ? { icon: 'flame', text: `+${c.str} Strength`, cls: 'buff' } : null,
          c.thorns ? { icon: 'shell', text: `${c.thorns} Thorns`, cls: 'buff' } : null,
          c.regen ? { icon: 'heart', text: `Regen ${c.regen}`, cls: 'buff' } : null,
          c.weak ? { icon: 'wind', text: `${c.weak} Weak`, cls: 'debuff' } : null,
        ])}
      </div>
      <div class="ember-box">
        <div class="cap">LANTERN EMBER</div>
        ${lanternSvg(c.ember, thr, 58)}
        <div class="pips">${Array.from({ length: thr }, (_, i) => `<div class="pip ${i < c.ember ? 'on' : ''}"></div>`).join('')}</div>
        <div class="desc">Attacks kindle Ember. At ${thr}: <b style="color:var(--amber2)">FLARE ${flareDamage(run)} to ALL + 8 Block</b></div>
      </div>
      ${[[470, 330], [520, 290], [430, 270], [700, 320], [760, 280], [380, 360]].map(([x, y], i) =>
        `<div class="ember-particle" style="left:${x}px;top:${y}px;animation-delay:${-i * 0.6}s"></div>`).join('')}
      <div class="enemies">${enemies}</div>
      ${targeting ? `<div class="hint">Choose a target for ${esc(cardName(sel))} — Esc to cancel</div>` : ''}
      <div class="energy-orb"><div><div class="n">${c.energy}/${c.maxEnergy}</div><div class="c">ENERGY</div></div></div>
      <button class="pile draw" data-act="pile" data-pile="draw"><div>${c.drawPile.length}<small>DRAW</small></div></button>
      <button class="pile discard" data-act="pile" data-pile="discard"><div>${c.discard.length}<small>DISCARD</small></div></button>
      <button class="pile exhaust" data-act="pile" data-pile="exhaust"><div>${c.exhaust.length}<small>EXHAUST</small></div></button>
      <button class="btn primary big end-turn" data-act="endturn">End Turn ⏎</button>
      <div class="hand">${hand || '<div class="hint" style="position:static;transform:none">Hand empty — End Turn</div>'}</div>
    </div></div>`;
}
function panelWrap(inner) {
  const run = ui.run;
  return `<div class="scene" style="${sceneBg(actName(Math.max(1, run.floor)))}">${arches()}${topbar()}
    <div class="panel-wrap"><div class="panel">${inner}</div></div></div>`;
}
function rewardScreen() {
  const run = ui.run, r = run.reward;
  const loot = [
    r.gold ? `<div class="loot">${icon('coin', 19)} +${r.gold} gold</div>` : '',
    r.relic ? `<div class="loot">${icon(RELIC_BY_ID[r.relic].icon, 19)} Relic: ${esc(RELIC_BY_ID[r.relic].name)} — ${esc(RELIC_BY_ID[r.relic].text)}</div>` : '',
    r.potion ? `<div class="loot">${icon('vial', 19)} Potion: ${esc(POTIONS.find(p => p.id === r.potion).name)}</div>` : '',
  ].join('');
  return panelWrap(`
    <h2>${run.combat?.nodeType === 'boss' ? 'The First Keeper falls' : 'Victory'}</h2>
    <div class="sub">The lantern steadies. Take the spoils, and draft <b>one card</b> into your deck (${run.deck.length} cards) — or skip to keep it lean.</div>
    <div class="loot-row">${loot}</div>
    <div class="reward-cards">${r.choices.map(inst => cardHtml(inst, { act: 'reward-card' })).join('')}</div>
    <button class="btn" data-act="reward-skip">Skip card</button>`);
}
function shopScreen() {
  const run = ui.run, s = ui.shop;
  const items = s.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">${cardHtml(item.inst, { act: 'shop-card' })}
      <div class="price">${icon('coin', 14)} ${item.price}</div>
      <button class="btn" data-act="buy-card" data-i="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>Buy</button></div>`).join('');
  const relic = s.relic ? `<div class="loot">${icon(RELIC_BY_ID[s.relic].icon, 19)} ${esc(RELIC_BY_ID[s.relic].name)} — ${esc(RELIC_BY_ID[s.relic].text)}
    <button class="btn" data-act="buy-relic" ${s.relicSold || run.gold < s.relicPrice ? 'disabled' : ''}>${s.relicPrice} gold</button></div>` : '';
  const potion = `<div class="loot">${icon('vial', 19)} ${esc(POTIONS.find(p => p.id === s.potion).name)}
    <button class="btn" data-act="buy-potion" ${s.potionSold || run.gold < s.potionPrice ? 'disabled' : ''}>${s.potionPrice} gold</button></div>`;
  return panelWrap(`
    <h2>The Eel Market</h2>
    <div class="sub">Eels in waistcoats. Prices in bubbles. You carry <b>${run.gold} gold</b>.</div>
    <div class="shop-grid">${items}</div>
    <div class="loot-row">${relic}${potion}
      <div class="loot">${icon('shard', 19)} Remove a card
        <button class="btn" data-act="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>${s.removePrice} gold</button></div></div>
    ${ui.restMode === 'remove' ? `<div class="sub">Choose a card to remove forever:</div>
      <div class="mini-grid">${run.deck.map(inst => `<button class="mini-card" data-act="remove-card" data-uid="${inst.uid}"><b>${esc(cardName(inst))}</b><span>${esc(cardText(inst))}</span></button>`).join('')}</div>` : ''}
    <button class="btn primary big" data-act="leave">Leave market</button>`);
}
function restScreen() {
  const run = ui.run;
  if (ui.restMode === 'upgrade') {
    return panelWrap(`<h2>Temper a card</h2><div class="sub">The shrine fire takes one card and returns it stronger, forever.</div>
      <div class="mini-grid">${run.deck.filter(x => !x.up).map(inst =>
        `<button class="mini-card" data-act="upgrade-card" data-uid="${inst.uid}"><b>${esc(cardName(inst))} → +</b><span>${esc(cardDef(inst).upText || cardText(inst))}</span></button>`).join('') || '<p>Every card is already upgraded.</p>'}</div>
      <button class="btn" data-act="rest-back">Back</button>`);
  }
  const heal = Math.round(run.maxHp * 0.3);
  return panelWrap(`<h2>Rest Shrine</h2>
    <div class="sub">Dry stone, low water, one candle that never drowns. HP ${run.hp}/${run.maxHp}.</div>
    <div class="choice-list">
      <button class="choice" data-act="rest-heal">Rest ${icon('heart', 16, '#ff7a6b')}<small>Heal ${heal} HP (30% of max)</small></button>
      <button class="choice" data-act="rest-upgrade">Temper ${icon('flame', 16, '#ffb454')}<small>Upgrade a card in your deck, permanently</small></button>
    </div>`);
}
function eventScreen() {
  const ev = ui.event;
  if (ui.eventNotes) {
    return panelWrap(`<h2>${esc(ev.name)}</h2>
      <div class="loot-row">${ui.eventNotes.map(n => `<div class="loot">${esc(n)}</div>`).join('') || '<div class="loot">Nothing happens. The water keeps its counsel.</div>'}</div>
      <button class="btn primary big" data-act="leave">Continue</button>`);
  }
  return panelWrap(`<h2>${esc(ev.name)}</h2><div class="sub">${esc(ev.text)}</div>
    <div class="choice-list">${ev.choices.map((ch, i) =>
      `<button class="choice" data-act="event-choice" data-i="${i}">${esc(ch.label)}</button>`).join('')}</div>`);
}
function treasureScreen() {
  const run = ui.run; const r = RELIC_BY_ID[ui.treasureRelic];
  return panelWrap(`<h2>A Reliquary</h2>
    <div class="sub">Inside, wrapped in oilcloth, still warm:</div>
    <div class="loot-row"><div class="loot" style="font-size:18px;padding:16px 24px">${icon(r.icon, 26)} ${esc(r.name)} — ${esc(r.text)}</div></div>
    <button class="btn primary big" data-act="leave">Take it and climb</button>`);
}
function endScreen(victory) {
  const run = ui.run, s = run.stats;
  return panelWrap(`
    <h2>${victory ? 'THE LANTERN HOLDS' : 'THE LIGHT GOES OUT'}</h2>
    <div class="sub">${victory
      ? `The First Keeper kneels, and hands you the wick. Fifteen floors, one flame, still burning. Seed ${run.seed}.`
      : `Floor ${run.floor} claims another keeper. The reliquary keeps your deck (${run.deck.length} cards) as a bookmark. Seed ${run.seed}.`}</div>
    <div class="stats-grid">
      <div><div class="v">${run.floor}/15</div><div class="k">FLOOR</div></div>
      <div><div class="v">${s.battles}</div><div class="k">BATTLES WON</div></div>
      <div><div class="v">${s.flares}</div><div class="k">LANTERN FLARES</div></div>
      <div><div class="v">${s.cardsPlayed}</div><div class="k">CARDS PLAYED</div></div>
      <div><div class="v">${s.damageDealt}</div><div class="k">DAMAGE DEALT</div></div>
      <div><div class="v">${run.relics.length}</div><div class="k">RELICS</div></div>
    </div>
    <button class="btn primary big" data-act="again">New run</button>`);
}
function overlayHtml() {
  if (!ui.overlay) return '';
  if (ui.overlay === 'help') {
    return `<div class="overlay"><div class="panel"><h2>How to play</h2>
      <ul>
        <li><b>Goal:</b> climb 15 floors of branching rooms and defeat <b>The First Keeper</b>. HP carries between fights; death ends the run.</li>
        <li><b>Combat:</b> 3 Energy, draw 5 each turn. Click a card (or press 1–9); Attacks then ask for a target. <b>Enter</b> ends the turn. Block resets each turn.</li>
        <li><b>Ember:</b> Attacks kindle +1 Ember. At ${flareThreshold(ui.run || { relics: [] })} the lantern <b>FLARES</b>: ${ui.run ? flareDamage(ui.run) : 8} damage to ALL enemies + 8 Block.</li>
        <li><b>Intents</b> above enemies show exactly what they will do. Vulnerable = +50% damage taken, Weak = −25% attack damage, Poison ticks each turn.</li>
        <li><b>Draft:</b> after battles add 1 of 3 cards (or skip — lean decks cycle faster). Elites/boss/treasure give relics. Rest = heal or upgrade. Shop sells cards, relics, potions, removal.</li>
        <li><b>Keys:</b> 1–9 select card · Enter end turn · D deck · H help · M mute · Esc cancel/close.</li>
      </ul>
      <div style="text-align:center;margin-top:14px"><button class="btn primary" data-act="close-overlay">Back to the climb</button></div>
      </div></div>`;
  }
  if (ui.overlay === 'deck' || ui.overlay.startsWith('pile:')) {
    const run = ui.run;
    let title = `Your deck (${run.deck.length})`, cards = run.deck;
    if (ui.overlay.startsWith('pile:') && run.combat) {
      const pile = ui.overlay.slice(5);
      cards = run.combat[pile + 'Pile'] || run.combat[pile] || [];
      title = `${pile[0].toUpperCase() + pile.slice(1)} pile (${cards.length})`;
    }
    const counts = {};
    for (const inst of cards) { const k = cardName(inst); counts[k] = counts[k] || { n: 0, inst }; counts[k].n++; }
    const rows = Object.values(counts).sort((a, b) => cardName(a.inst).localeCompare(cardName(b.inst)))
      .map(({ n, inst }) => `<div><b>${esc(cardName(inst))} ×${n}</b><span>${cardDef(inst).cost}⚡ ${esc(cardText(inst))}</span></div>`).join('');
    return `<div class="overlay"><div class="panel"><h2>${title}</h2>
      <div class="deck-list">${rows || '<p>Empty.</p>'}</div>
      <div style="text-align:center;margin-top:16px"><button class="btn primary" data-act="close-overlay">Close (Esc)</button></div>
      </div></div>`;
  }
  return '';
}
function render() {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    shop: shopScreen, rest: restScreen, event: eventScreen, treasure: treasureScreen,
    dead: () => endScreen(false), victory: () => endScreen(true),
  };
  stage.innerHTML = (screens[ui.screen] || titleScreen)() + overlayHtml()
    + (ui.flash ? '<div class="flash-overlay"></div>' : '');
  ui.flash = false;
  for (const f of ui.floaters) {
    const el = document.createElement('div');
    el.className = `floater ${f.cls}`; el.textContent = f.text;
    el.style.left = `${f.x}px`; el.style.top = `${f.y}px`;
    stage.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
  ui.floaters = [];
}
function logLine(html) { ui.log.push(html); if (ui.log.length > 8) ui.log.shift(); }

// ---------- flow ----------
function processEvents() {
  const run = ui.run, c = run.combat; if (!c) return;
  const enemyX = (e) => { const i = c.enemies.indexOf(e); return 1280 - 40 - (c.enemies.length - i) * 222 + 70; };
  for (const e of c.events) {
    if (e.kind === 'hit' && e.dmg > 0) { ui.floaters.push({ text: `-${e.dmg}`, cls: 'dmg', x: enemyX(e.target), y: 300 }); ui.shakeEnemy = c.enemies.indexOf(e.target); sfx.hit(); }
    else if (e.kind === 'hit' && e.blocked > 0) ui.floaters.push({ text: `blocked ${e.blocked}`, cls: 'block', x: enemyX(e.target), y: 300 });
    else if (e.kind === 'playerHit' && e.dmg > 0) { ui.floaters.push({ text: `-${e.dmg}`, cls: 'hurt', x: 150, y: 300 }); sfx.hurt(); }
    else if (e.kind === 'flare') { ui.floaters.push({ text: `FLARE ${e.dmg}!`, cls: 'flare', x: 560, y: 250 }); ui.flash = true; sfx.flare(); logLine(`<b>FLARE!</b> ${e.dmg} to all, +8 Block`); }
    else if (e.kind === 'phase2') { ui.flash = true; sfx.flare(); logLine('<b>PHASE II</b> — the First Keeper enrages (+2 Strength, +12 Block)'); }
    else if (e.kind === 'kill') logLine(`<b>${esc(e.target.def.name)}</b> dissolves into the flood`);
    else if (e.kind === 'lastMatch') logLine(`<b>The Last Match</b> flares — you survive at 1 HP!`);
    else if (e.kind === 'play') logLine(`Played <b>${esc(cardName(e.card))}</b>`);
  }
  c.events = [];
  setTimeout(() => { ui.shakeEnemy = -1; }, 380);
}
function afterCombatCheck() {
  const run = ui.run, c = run.combat;
  if (run.phase === 'dead' || run.hp <= 0) { ui.screen = 'dead'; stopMusic(); sfx.death(); return true; }
  if (c && c.over && c.won) {
    run.stats.battles++;
    if (c.nodeType === 'boss') { ui.screen = 'victory'; stopMusic(); sfx.victory(); return true; }
    run.reward = combatReward(run); ui.screen = 'reward'; sfx.coin();
    return true;
  }
  return false;
}
function enterNode(node) {
  const run = ui.run;
  run.nodeId = node.id; run.floor = node.row + 1; node.done = true;
  ui.selected = null; ui.restMode = null; ui.eventNotes = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
    ui.screen = 'combat'; ui.log = [`<b>${node.type === 'boss' ? 'THE FIRST KEEPER' : node.type === 'elite' ? 'Elite encounter' : 'Battle'}</b> — floor ${run.floor}`];
    startMusic(true);
  } else if (node.type === 'shop') { ui.shop = shopStock(run); ui.screen = 'shop'; startMusic(false); }
  else if (node.type === 'rest') { ui.screen = 'rest'; startMusic(false); }
  else if (node.type === 'event') { ui.event = rollEvent(run); ui.screen = 'event'; startMusic(false); }
  else if (node.type === 'treasure') {
    ui.treasureRelic = randomRelic(run);
    if (ui.treasureRelic) gainRelic(run, ui.treasureRelic);
    ui.screen = 'treasure'; sfx.coin(); startMusic(false);
  }
  render();
}
function tryPlay(inst, targetIdx = null) {
  const run = ui.run;
  if (!canPlay(run, inst)) { logLine('Not enough Energy'); render(); return; }
  sfx.card();
  playCard(run, inst, targetIdx);
  ui.selected = null;
  processEvents();
  if (!afterCombatCheck()) ui.screen = 'combat';
  render();
}

stage.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const act = el.dataset.act, run = ui.run;
  if (act === 'start') {
    const seedVal = document.getElementById('seed')?.value.trim();
    const seed = /^\d+$/.test(seedVal || '') ? Number(seedVal) : [...(seedVal || 'ember')].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7);
    ui.run = newRun(el.dataset.keeper, seed);
    ui.screen = 'map'; ui.log = [];
    sfx.click(); startMusic(false); render();
  }
  else if (act === 'again') { ui.run = null; ui.screen = 'title'; ui.seed = String(Math.floor(Math.random() * 900000) + 100000); render(); }
  else if (act === 'node') { sfx.click(); enterNode(run.map.byId[el.dataset.id]); }
  else if (act === 'card') {
    const inst = run.combat.hand.find(h => h.uid === Number(el.dataset.uid));
    if (!inst) return;
    if (cardDef(inst).target === 'enemy' && run.combat.enemies.filter(e => !e.dead).length > 1) {
      ui.selected = ui.selected === inst.uid ? null : inst.uid; sfx.click(); render();
    } else tryPlay(inst, run.combat.enemies.findIndex(e => !e.dead));
  }
  else if (act === 'enemy') {
    const inst = run.combat.hand.find(h => h.uid === ui.selected);
    if (inst) tryPlay(inst, Number(el.dataset.i));
  }
  else if (act === 'endturn') {
    ui.selected = null; sfx.turn(); endTurn(run); processEvents();
    if (!afterCombatCheck()) ui.screen = 'combat';
    render();
  }
  else if (act === 'potion') {
    if (ui.screen === 'combat' && usePotion(run, Number(el.dataset.i))) {
      processEvents(); if (!afterCombatCheck()) ui.screen = 'combat'; render();
    } else if (run.potions[Number(el.dataset.i)] === 'heal') {
      run.potions[Number(el.dataset.i)] = null;
      run.hp = Math.min(run.maxHp, run.hp + 12); sfx.heal(); render();
    }
  }
  else if (act === 'reward-card') {
    const inst = run.reward.choices.find(h => h.uid === Number(el.dataset.uid));
    claimReward(run, inst); sfx.coin(); ui.screen = 'map'; startMusic(false); render();
  }
  else if (act === 'reward-skip') { claimReward(run, null); ui.screen = 'map'; startMusic(false); render(); }
  else if (act === 'buy-card') {
    const item = ui.shop.cards[Number(el.dataset.i)];
    if (run.gold >= item.price && !item.sold) { run.gold -= item.price; item.sold = true; run.deck.push(item.inst); sfx.coin(); render(); }
  }
  else if (act === 'buy-relic') {
    if (run.gold >= ui.shop.relicPrice && !ui.shop.relicSold) { run.gold -= ui.shop.relicPrice; ui.shop.relicSold = true; gainRelic(run, ui.shop.relic); sfx.coin(); render(); }
  }
  else if (act === 'buy-potion') {
    const slot = run.potions.indexOf(null);
    if (slot >= 0 && run.gold >= ui.shop.potionPrice && !ui.shop.potionSold) {
      run.gold -= ui.shop.potionPrice; ui.shop.potionSold = true; run.potions[slot] = ui.shop.potion; sfx.coin(); render();
    }
  }
  else if (act === 'shop-remove') { ui.restMode = 'remove'; render(); }
  else if (act === 'remove-card') {
    const i = run.deck.findIndex(h => h.uid === Number(el.dataset.uid));
    if (i >= 0 && run.gold >= ui.shop.removePrice) { run.gold -= ui.shop.removePrice; run.deck.splice(i, 1); ui.shop.removed = true; ui.restMode = null; sfx.coin(); render(); }
  }
  else if (act === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); sfx.heal(); ui.screen = 'map'; render(); }
  else if (act === 'rest-upgrade') { ui.restMode = 'upgrade'; render(); }
  else if (act === 'rest-back') { ui.restMode = null; render(); }
  else if (act === 'upgrade-card') {
    const inst = run.deck.find(h => h.uid === Number(el.dataset.uid));
    if (inst) { inst.up = true; sfx.flare(); ui.restMode = null; ui.screen = 'map'; render(); }
  }
  else if (act === 'event-choice') {
    ui.eventNotes = applyEventChoice(run, ui.event.choices[Number(el.dataset.i)].fx);
    if (run.phase === 'dead') { ui.screen = 'dead'; stopMusic(); sfx.death(); }
    render();
  }
  else if (act === 'leave') { ui.screen = 'map'; ui.restMode = null; ui.eventNotes = null; render(); }
  else if (act === 'deck') { ui.overlay = 'deck'; render(); }
  else if (act === 'pile') { ui.overlay = `pile:${el.dataset.pile}`; render(); }
  else if (act === 'help') { ui.overlay = 'help'; render(); }
  else if (act === 'close-overlay') { ui.overlay = null; render(); }
  else if (act === 'mute') { setMuted(!isMuted()); if (!isMuted()) startMusic(ui.screen === 'combat'); render(); }
});
addEventListener('keydown', (ev) => {
  if (ev.target.tagName === 'INPUT') return;
  const run = ui.run;
  if (ev.key === 'Escape') { ui.overlay = null; ui.selected = null; render(); return; }
  if (ev.key.toLowerCase() === 'm') { setMuted(!isMuted()); if (!isMuted() && run) startMusic(ui.screen === 'combat'); render(); return; }
  if (!run) return;
  if (ev.key.toLowerCase() === 'h') { ui.overlay = ui.overlay === 'help' ? null : 'help'; render(); return; }
  if (ev.key.toLowerCase() === 'd') { ui.overlay = ui.overlay === 'deck' ? null : 'deck'; render(); return; }
  if (ui.screen !== 'combat' || ui.overlay) return;
  if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    ui.selected = null; sfx.turn(); endTurn(run); processEvents();
    if (!afterCombatCheck()) ui.screen = 'combat';
    render(); return;
  }
  const n = Number(ev.key);
  if (n >= 1 && n <= 9) {
    const inst = run.combat.hand[n - 1];
    if (!inst) return;
    if (cardDef(inst).target === 'enemy' && run.combat.enemies.filter(e => !e.dead).length > 1 && ui.selected !== inst.uid) {
      ui.selected = inst.uid; render();
    } else tryPlay(inst, run.combat.enemies.findIndex(e => !e.dead));
  }
});

// ---------- screenshot staging: real engine states, seeded ----------
// Deal a named hand out of the run's own deck (the rest stays in the draw pile).
function setHand(run, ids) {
  const c = run.combat; const all = [...c.drawPile, ...c.hand];
  c.hand = ids.map(id => {
    const i = all.findIndex(x => x.id === id);
    return i >= 0 ? all.splice(i, 1)[0] : { uid: 9200 + ids.indexOf(id), id, up: id === 'harpoon' };
  });
  c.drawPile = all; c.discard = [];
}
function stageShot(kind, seed) {
  if (kind === 'title') { ui.screen = 'title'; render(); return; }
  const run = newRun('wren', seed);
  ui.run = run;
  const playById = (id) => {
    const inst = run.combat.hand.find(h => h.id === id && canPlay(run, h));
    if (inst) playCard(run, inst, run.combat.enemies.findIndex(e => !e.dead));
  };
  if (kind === 'map') {
    // walk three floors so the map shows progress + a live choice
    let node = reachableNodes(run)[1] || reachableNodes(run)[0];
    for (let i = 0; i < 3; i++) {
      run.nodeId = node.id; run.floor = node.row + 1; node.done = true;
      node = reachableNodes(run)[0];
    }
    gainRelic(run, 'tidepearl'); gainRelic(run, 'ironbell');
    run.gold = 164; run.hp = 58;
    ui.screen = 'map';
  } else if (kind === 'reward') {
    run.floor = 8; run.nodeId = run.map.rows[7][0].id; run.map.rows[7][0].done = true;
    startCombat(run, 'elite');
    run.combat.enemies.forEach(e => { e.dead = true; e.hp = 0; });
    run.combat.over = true; run.combat.won = true;
    run.reward = combatReward(run);
    ui.screen = 'reward';
  } else if (kind === 'boss') {
    run.floor = 15; run.nodeId = run.map.rows[14][0].id;
    run.deck.push({ uid: 9001, id: 'supernova', up: false }, { uid: 9002, id: 'flareline', up: true },
      { uid: 9003, id: 'glassarmor', up: false }, { uid: 9004, id: 'tideclock', up: false });
    gainRelic(run, 'emberheart'); gainRelic(run, 'stormlantern'); gainRelic(run, 'glassfin');
    run.hp = 49; run.gold = 212; run.potions = ['fire', 'heal', null];
    startCombat(run, 'boss');
    setHand(run, ['supernova', 'flareline', 'glassarmor', 'strike', 'kindle']);
    run.combat.ember = 4; run.combat.block = 8;
    run.combat.enemies[0].hp -= 82; run.combat.enemies[0].vuln = 2; run.combat.enemies[0].phase2 = true; run.combat.enemies[0].str = 2; run.combat.enemies[0].block = 12;
    ui.log = ['<b>THE FIRST KEEPER</b> — floor 15 · PHASE II', 'Ember 4/5 — one Attack from a <b>FLARE</b>', 'Boss intent: <b>Judgement Beam</b> — block or flare first'];
    ui.screen = 'combat';
  } else { // combat cover: floor 5, two foes, ember charged, block up
    run.floor = 6; run.nodeId = run.map.rows[5][0].id;
    run.deck.push({ uid: 9101, id: 'flareline', up: false }, { uid: 9102, id: 'harpoon', up: true },
      { uid: 9103, id: 'lanternoil', up: false });
    gainRelic(run, 'tidepearl');
    run.hp = 61; run.gold = 137; run.potions = ['ember', null, 'block'];
    startCombat(run, 'battle');
    setHand(run, ['flareline', 'harpoon', 'lanternoil', 'strike', 'guard']);
    run.combat.ember = 3; run.combat.block = 5;
    if (run.combat.enemies[0]) { run.combat.enemies[0].hp -= 9; run.combat.enemies[0].vuln = 2; run.combat.enemies[0].str = 2; }
    if (run.combat.enemies[1]) { run.combat.enemies[1].weak = 2; run.combat.enemies[1].block = 6; run.combat.enemies[1].poison = 3; }
    ui.log = ['<b>Battle</b> — floor 6', 'Ember 3/5 — Attacks kindle the lantern', 'Intent read: block or burn them first'];
    ui.screen = 'combat';
  }
  if (run.combat) run.combat.events = [];
  render();
}
const shot = params.get('shot');
if (shot) stageShot(shot, Number(params.get('seed')) || 424242);
else render();
