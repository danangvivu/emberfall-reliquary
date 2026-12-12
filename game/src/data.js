// Emberfall Reliquary — all content tables: 3 keepers, 36 cards, 14 foes, 18 relics,
// 6 events, 6 potions. Original names/art direction: a drowned lighthouse reliquary
// where a keeper burns tideglass cards to keep one lantern lit for 12 floors.

export const KEEPERS = [
  { id: 'wren', name: 'Wren, Lantern Keeper', hp: 72, gold: 99, color: '#ffb454',
    blurb: 'Balanced. Her lantern flares brighter: +4 flare damage.',
    relic: 'brasswick', deck: ['strike','strike','strike','strike','guard','guard','guard','guard','kindle','sweep'] },
  { id: 'marrow', name: 'Marrow, Bell Diver', hp: 84, gold: 70, color: '#7fd4c1',
    blurb: 'Tough. Starts with a dive suit: +6 block every combat.',
    relic: 'divesuit', deck: ['strike','strike','strike','guard','guard','guard','guard','guard','anchor','kindle'] },
  { id: 'vesper', name: 'Vesper, Ash Cartographer', hp: 64, gold: 130, color: '#c39bff',
    blurb: 'Fragile, rich. Draws +1 card on the first turn of each combat.',
    relic: 'ashmap', deck: ['strike','strike','strike','strike','guard','guard','guard','kindle','kindle','inkdart'] },
];

// fx keys: dmg, hits, block, draw, energy, ember, vuln, weak, poison, str, heal,
// exhaust (self), flareNow, gold, maxhp, thorns, regen, vulnerableSelf
export const CARDS = [
  // starter / common attacks
  { id:'strike', name:'Tideglass Strike', cost:1, type:'Attack', rarity:'Starter', target:'enemy', icon:'blade',
    text:'Deal 6 damage. Kindle 1 Ember.', fx:{dmg:6}, upText:'Deal 9 damage. Kindle 1 Ember.', fxUp:{dmg:9} },
  { id:'guard', name:'Salt Guard', cost:1, type:'Skill', rarity:'Starter', target:'self', icon:'shield',
    text:'Gain 5 Block.', fx:{block:5}, upText:'Gain 8 Block.', fxUp:{block:8} },
  { id:'kindle', name:'Kindle', cost:0, type:'Skill', rarity:'Starter', target:'self', icon:'flame',
    text:'Gain 2 Ember. Draw 1 card.', fx:{ember:2,draw:1}, upText:'Gain 3 Ember. Draw 1 card.', fxUp:{ember:3,draw:1} },
  { id:'sweep', name:'Lantern Sweep', cost:1, type:'Attack', rarity:'Common', target:'all', icon:'arc',
    text:'Deal 4 damage to ALL enemies. Kindle 1 Ember.', fx:{dmg:4}, upText:'Deal 6 damage to ALL enemies. Kindle 1 Ember.', fxUp:{dmg:6} },
  { id:'anchor', name:'Drop Anchor', cost:2, type:'Attack', rarity:'Common', target:'enemy', icon:'anchor',
    text:'Deal 12 damage. Kindle 1 Ember.', fx:{dmg:12}, upText:'Deal 16 damage. Kindle 1 Ember.', fxUp:{dmg:16} },
  { id:'inkdart', name:'Ink Dart', cost:0, type:'Attack', rarity:'Common', target:'enemy', icon:'dart',
    text:'Deal 3 damage. Apply 2 Poison. Kindle 1 Ember.', fx:{dmg:3,poison:2}, upText:'Deal 4 damage. Apply 3 Poison. Kindle 1 Ember.', fxUp:{dmg:4,poison:3} },
  { id:'harpoon', name:'Whalebone Harpoon', cost:1, type:'Attack', rarity:'Common', target:'enemy', icon:'spear',
    text:'Deal 7 damage. Apply 1 Vulnerable. Kindle 1 Ember.', fx:{dmg:7,vuln:1}, upText:'Deal 9 damage. Apply 2 Vulnerable. Kindle 1 Ember.', fxUp:{dmg:9,vuln:2} },
  { id:'twinbells', name:'Twin Bells', cost:1, type:'Attack', rarity:'Common', target:'enemy', icon:'bell',
    text:'Deal 3 damage twice. Kindle 1 Ember.', fx:{dmg:3,hits:2}, upText:'Deal 4 damage twice. Kindle 1 Ember.', fxUp:{dmg:4,hits:2} },
  { id:'kelpwhip', name:'Kelp Whip', cost:1, type:'Attack', rarity:'Common', target:'enemy', icon:'wave',
    text:'Deal 5 damage. Apply 1 Weak. Kindle 1 Ember.', fx:{dmg:5,weak:1}, upText:'Deal 7 damage. Apply 2 Weak. Kindle 1 Ember.', fxUp:{dmg:7,weak:2} },
  { id:'embertoss', name:'Ember Toss', cost:1, type:'Attack', rarity:'Common', target:'enemy', icon:'flame',
    text:'Deal 5 damage. Gain 2 Ember.', fx:{dmg:5,ember:1}, upText:'Deal 7 damage. Gain 3 Ember.', fxUp:{dmg:7,ember:2} },
  // common skills
  { id:'bulwark', name:'Reef Bulwark', cost:2, type:'Skill', rarity:'Common', target:'self', icon:'shield',
    text:'Gain 11 Block.', fx:{block:11}, upText:'Gain 15 Block.', fxUp:{block:15} },
  { id:'chart', name:'Chart the Deep', cost:1, type:'Skill', rarity:'Common', target:'self', icon:'map',
    text:'Draw 2 cards.', fx:{draw:2}, upText:'Draw 3 cards.', fxUp:{draw:3} },
  { id:'oilskin', name:'Oilskin Coat', cost:1, type:'Skill', rarity:'Common', target:'self', icon:'coat',
    text:'Gain 4 Block. Gain 1 Ember.', fx:{block:4,ember:1}, upText:'Gain 6 Block. Gain 2 Ember.', fxUp:{block:6,ember:2} },
  { id:'secondwind', name:'Second Wind', cost:1, type:'Skill', rarity:'Common', target:'self', icon:'wind',
    text:'Gain 1 Energy. Draw 1 card. Exhaust.', fx:{energy:1,draw:1,exhaust:1}, upText:'Gain 2 Energy. Draw 1 card. Exhaust.', fxUp:{energy:2,draw:1,exhaust:1} },
  { id:'shatter', name:'Shatter the Glass', cost:0, type:'Skill', rarity:'Common', target:'self', icon:'shard',
    text:'Apply 2 Vulnerable to ALL enemies. Exhaust.', fx:{vulnAll:2,exhaust:1}, upText:'Apply 3 Vulnerable to ALL enemies. Exhaust.', fxUp:{vulnAll:3,exhaust:1} },
  { id:'bandage', name:'Tarred Bandage', cost:1, type:'Skill', rarity:'Common', target:'self', icon:'cross',
    text:'Heal 4 HP. Exhaust.', fx:{heal:4,exhaust:1}, upText:'Heal 7 HP. Exhaust.', fxUp:{heal:7,exhaust:1} },
  // uncommon
  { id:'flareline', name:'Flare Line', cost:2, type:'Attack', rarity:'Uncommon', target:'all', icon:'arc',
    text:'Deal 8 damage to ALL enemies. Kindle 1 Ember.', fx:{dmg:8}, upText:'Deal 11 damage to ALL enemies. Kindle 1 Ember.', fxUp:{dmg:11} },
  { id:'riptide', name:'Riptide', cost:1, type:'Attack', rarity:'Uncommon', target:'enemy', icon:'wave',
    text:'Deal 4 damage. Draw 1 card. Kindle 1 Ember.', fx:{dmg:4,draw:1}, upText:'Deal 6 damage. Draw 1 card. Kindle 1 Ember.', fxUp:{dmg:6,draw:1} },
  { id:'gildedhook', name:'Gilded Hook', cost:1, type:'Attack', rarity:'Uncommon', target:'enemy', icon:'hook',
    text:'Deal 6 damage. Gain 12 gold. Kindle 1 Ember.', fx:{dmg:6,gold:12}, upText:'Deal 8 damage. Gain 18 gold. Kindle 1 Ember.', fxUp:{dmg:8,gold:18} },
  { id:'venomvial', name:'Venom Vial', cost:1, type:'Skill', rarity:'Uncommon', target:'enemy', icon:'vial',
    text:'Apply 6 Poison.', fx:{poison:6}, upText:'Apply 9 Poison.', fxUp:{poison:9} },
  { id:'ironlung', name:'Iron Lung', cost:1, type:'Power', rarity:'Uncommon', target:'self', icon:'lung',
    text:'Gain 1 Strength. Gain 4 Block.', fx:{str:1,block:4}, upText:'Gain 2 Strength. Gain 4 Block.', fxUp:{str:2,block:4} },
  { id:'barnacles', name:'Barnacle Skin', cost:1, type:'Power', rarity:'Uncommon', target:'self', icon:'shell',
    text:'Gain 3 Thorns (attackers take 3).', fx:{thorns:3}, upText:'Gain 5 Thorns (attackers take 5).', fxUp:{thorns:5} },
  { id:'tideclock', name:'Tide Clock', cost:1, type:'Power', rarity:'Uncommon', target:'self', icon:'clock',
    text:'At the start of each turn, gain 1 Ember.', fx:{emberPerTurn:1}, upText:'At the start of each turn, gain 2 Ember.', fxUp:{emberPerTurn:2} },
  { id:'glassarmor', name:'Glass Armor', cost:2, type:'Skill', rarity:'Uncommon', target:'self', icon:'shield',
    text:'Gain 14 Block. Gain 2 Ember.', fx:{block:14,ember:2}, upText:'Gain 18 Block. Gain 3 Ember.', fxUp:{block:18,ember:3} },
  { id:'undertow', name:'Undertow', cost:2, type:'Attack', rarity:'Uncommon', target:'enemy', icon:'wave',
    text:'Deal 10 damage. Apply 2 Weak. Kindle 1 Ember.', fx:{dmg:10,weak:2}, upText:'Deal 13 damage. Apply 3 Weak. Kindle 1 Ember.', fxUp:{dmg:13,weak:3} },
  { id:'lanternoil', name:'Lantern Oil', cost:0, type:'Skill', rarity:'Uncommon', target:'self', icon:'flame',
    text:'Gain 4 Ember. Exhaust.', fx:{ember:4,exhaust:1}, upText:'Gain 6 Ember. Exhaust.', fxUp:{ember:6,exhaust:1} },
  { id:'deepbreath', name:'Deep Breath', cost:0, type:'Skill', rarity:'Uncommon', target:'self', icon:'wind',
    text:'Gain 2 Energy. Exhaust.', fx:{energy:2,exhaust:1}, upText:'Gain 3 Energy. Exhaust.', fxUp:{energy:3,exhaust:1} },
  { id:'sirenverse', name:'Siren Verse', cost:1, type:'Skill', rarity:'Uncommon', target:'all', icon:'note',
    text:'Apply 2 Weak to ALL enemies. Draw 1 card.', fx:{weakAll:2,draw:1}, upText:'Apply 3 Weak to ALL enemies. Draw 1 card.', fxUp:{weakAll:3,draw:1} },
  // rare
  { id:'supernova', name:'Reliquary Supernova', cost:3, type:'Attack', rarity:'Rare', target:'all', icon:'sun',
    text:'Deal 16 damage to ALL enemies. The lantern flares now.', fx:{dmg:16,flareNow:1}, upText:'Deal 20 damage to ALL enemies. The lantern flares now.', fxUp:{dmg:20,flareNow:1} },
  { id:'leviathan', name:'Leviathan Tooth', cost:2, type:'Attack', rarity:'Rare', target:'enemy', icon:'tooth',
    text:'Deal 18 damage. Kindle 1 Ember.', fx:{dmg:18}, upText:'Deal 24 damage. Kindle 1 Ember.', fxUp:{dmg:24} },
  { id:'phoenixwick', name:'Phoenix Wick', cost:2, type:'Power', rarity:'Rare', target:'self', icon:'flame',
    text:'Regenerate 3 HP each turn. Gain 2 Ember.', fx:{regen:3,ember:2}, upText:'Regenerate 4 HP each turn. Gain 3 Ember.', fxUp:{regen:4,ember:3} },
  { id:'crownofbells', name:'Crown of Bells', cost:2, type:'Power', rarity:'Rare', target:'self', icon:'crown',
    text:'Gain 2 Strength. Gain 8 Block.', fx:{str:2,block:8}, upText:'Gain 3 Strength. Gain 10 Block.', fxUp:{str:3,block:10} },
  { id:'floodgate', name:'Open the Floodgate', cost:3, type:'Attack', rarity:'Rare', target:'all', icon:'wave',
    text:'Deal 12 damage to ALL enemies. Apply 2 Vulnerable to ALL. Kindle 1 Ember.', fx:{dmg:12,vulnAll:2}, upText:'Deal 15 damage to ALL enemies. Apply 3 Vulnerable to ALL. Kindle 1 Ember.', fxUp:{dmg:15,vulnAll:3} },
  { id:'miser', name:'Miser of the Deep', cost:1, type:'Attack', rarity:'Rare', target:'enemy', icon:'coin',
    text:'Deal damage equal to gold/10 (min 6). Kindle 1 Ember.', fx:{dmgGold:1}, upText:'Deal damage equal to gold/8 (min 9). Kindle 1 Ember.', fxUp:{dmgGold:2} },
  { id:'stillwater', name:'Still Water', cost:2, type:'Skill', rarity:'Rare', target:'self', icon:'drop',
    text:'Gain 10 Block. Heal 6 HP. Draw 1 card.', fx:{block:10,heal:6,draw:1}, upText:'Gain 13 Block. Heal 9 HP. Draw 1 card.', fxUp:{block:13,heal:9,draw:1} },
  { id:'lastlight', name:'The Last Light', cost:1, type:'Skill', rarity:'Rare', target:'self', icon:'sun',
    text:'Gain 5 Ember. Draw 2 cards. Exhaust.', fx:{ember:5,draw:2,exhaust:1}, upText:'Gain 5 Ember. Draw 3 cards. Exhaust.', fxUp:{ember:5,draw:3,exhaust:1} },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// moves: {k:'atk'|'multi'|'def'|'buff'|'debuff'|'poison'|'charge', v, hits, label}
export const FOES = [
  { id:'gull', name:'Drowned Gull', hp:[22,26], art:'gull', hue:'#9fd8e8',
    moves:[{k:'atk',v:6,label:'Peck'},{k:'atk',v:8,label:'Dive'},{k:'def',v:6,label:'Preen'}] },
  { id:'crab', name:'Censer Crab', hp:[30,36], art:'crab', hue:'#ff9d7a',
    moves:[{k:'atk',v:7,label:'Clamp'},{k:'def',v:9,label:'Shell Up'},{k:'atk',v:9,label:'Crush'}] },
  { id:'acolyte', name:'Salt Acolyte', hp:[26,32], art:'hood', hue:'#c9e7d4',
    moves:[{k:'atk',v:6,label:'Salt Lash'},{k:'buff',v:2,label:'Chant'},{k:'atk',v:8,label:'Brine Bolt'}] },
  { id:'eel', name:'Lantern Eel', hp:[24,30], art:'eel', hue:'#ffe08a',
    moves:[{k:'multi',v:3,hits:2,label:'Static Bites'},{k:'atk',v:9,label:'Arc Surge'},{k:'debuff',v:1,label:'Dim'}] },
  { id:'knight', name:'Rust Knight', hp:[42,50], art:'knight', hue:'#b8c4d8',
    moves:[{k:'atk',v:10,label:'Rust Blade'},{k:'def',v:12,label:'Raise Shield'},{k:'atk',v:13,label:'Overhead'}] },
  { id:'siren', name:'Bell Siren', hp:[34,42], art:'siren', hue:'#d8a7ff',
    moves:[{k:'debuff',v:2,label:'Lullaby'},{k:'atk',v:9,label:'Shatter Note'},{k:'multi',v:4,hits:2,label:'Twin Peals'}] },
  { id:'golem', name:'Kelp Golem', hp:[52,62], art:'golem', hue:'#8fd49a',
    moves:[{k:'atk',v:11,label:'Slam'},{k:'charge',v:0,label:'Gather Kelp'},{k:'atk',v:18,label:'Tidal Slam'}] },
  { id:'wraith', name:'Wick Wraith', hp:[30,38], art:'wraith', hue:'#a7c8ff',
    moves:[{k:'poison',v:3,label:'Smoke'},{k:'atk',v:8,label:'Cold Touch'},{k:'atk',v:11,label:'Snuff'}] },
  { id:'mimic', name:'Reliquary Mimic', hp:[46,54], art:'chest', hue:'#ffcf7a', elite:true,
    moves:[{k:'atk',v:12,label:'Bite'},{k:'multi',v:5,hits:2,label:'Snap Snap'},{k:'def',v:14,label:'Lid Slam Shut'}] },
  { id:'abbot', name:'Abbot of Bells', hp:[58,68], art:'abbot', hue:'#ffd9a7', elite:true,
    moves:[{k:'buff',v:3,label:'Toll the Deep'},{k:'atk',v:13,label:'Verdict'},{k:'multi',v:6,hits:2,label:'Double Toll'}] },
  { id:'leviathan', name:'Young Leviathan', hp:[66,76], art:'leviathan', hue:'#7ab8ff', elite:true,
    moves:[{k:'atk',v:14,label:'Tail Sweep'},{k:'charge',v:0,label:'Inhale the Sea'},{k:'atk',v:22,label:'Deluge'}] },
  { id:'keeper', name:'THE FIRST KEEPER', hp:[150,150], art:'keeper', hue:'#9a7bff', boss:true,
    moves:[{k:'atk',v:13,label:'First Light'},{k:'multi',v:6,hits:2,label:'Twin Lanterns'},{k:'buff',v:2,label:'Rekindle'},{k:'atk',v:17,label:'Judgement Beam'},{k:'def',v:16,label:'Glass Aegis'}] },
];
export const FOE_BY_ID = Object.fromEntries(FOES.map(f => [f.id, f]));

// encounter pools by floor band (rows 1-4, 5-8, 9-11)
export const ENCOUNTERS = [
  [['gull'],['crab'],['gull','gull'],['acolyte'],['eel'],['crab','gull']],
  [['knight'],['siren'],['golem'],['wraith','gull'],['acolyte','eel'],['knight','acolyte']],
  [['golem','siren'],['wraith','wraith'],['knight','siren'],['leviathan'],['golem','wraith'],['knight','knight']],
];
export const ELITES = ['mimic','abbot','leviathan'];

export const RELICS = [
  { id:'brasswick', name:'Brass Wick', icon:'flame', text:'Lantern flare deals +4 damage.' },
  { id:'divesuit', name:'Canvas Dive Suit', icon:'coat', text:'Start each combat with 6 Block.' },
  { id:'ashmap', name:'Ash Map', icon:'map', text:'Draw +1 card on turn 1 of each combat.' },
  { id:'tidepearl', name:'Tide Pearl', icon:'drop', text:'Gain 1 Energy on turn 1 of each combat.' },
  { id:'ironbell', name:'Iron Bell', icon:'bell', text:'Gain 4 Block at the start of each turn.' },
  { id:'emberheart', name:'Ember Heart', icon:'flame', text:'Start each combat with 3 Ember.' },
  { id:'gildednet', name:'Gilded Net', icon:'coin', text:'Gain 25% more gold from battles.' },
  { id:'saltcrown', name:'Salt Crown', icon:'crown', text:'+10 Max HP (heal 10 now).' },
  { id:'glassfin', name:'Glass Fin', icon:'blade', text:'Attacks deal +1 damage.' },
  { id:'barnaclecharm', name:'Barnacle Charm', icon:'shell', text:'Gain 2 Thorns in every combat.' },
  { id:'oilflask', name:'Everfull Oil Flask', icon:'vial', text:'Heal 3 HP after each battle.' },
  { id:'deepcompass', name:'Deep Compass', icon:'map', text:'Card rewards offer 4 choices instead of 3.' },
  { id:'wicktrimmer', name:'Wick Trimmer', icon:'shard', text:'Lantern flares at 4 Ember instead of 5.' },
  { id:'stormlantern', name:'Storm Lantern', icon:'sun', text:'Lantern flare also grants +6 Block.' },
  { id:'misercoin', name:"Miser's Coin", icon:'coin', text:'Gain 150 gold now.' },
  { id:'anchorchain', name:'Anchor Chain', icon:'anchor', text:'Gain 8 Block whenever you play a Power.' },
  { id:'sirenear', name:'Siren Ear', icon:'note', text:'Enemies start combat with 1 Weak.' },
  { id:'lastmatch', name:'The Last Match', icon:'flame', text:'Once per run: survive lethal damage at 1 HP.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));

export const POTIONS = [
  { id:'heal', name:'Brine Tonic', icon:'vial', text:'Heal 12 HP.' },
  { id:'fire', name:'Bottled Flare', icon:'flame', text:'Deal 14 damage to ALL enemies.' },
  { id:'block', name:'Stonewater', icon:'shield', text:'Gain 14 Block.' },
  { id:'energy', name:'Kelp Espresso', icon:'wind', text:'Gain 2 Energy.' },
  { id:'ember', name:'Liquid Ember', icon:'sun', text:'Gain 5 Ember.' },
  { id:'draw', name:'Ink of Foresight', icon:'map', text:'Draw 3 cards.' },
];

export const EVENTS = [
  { id:'shrine', name:'The Shrine of Low Water', art:'shrine',
    text:'A shrine stands dry at low tide. Coins glint in its basin, and something glints back.',
    choices:[
      { label:'Take the coins (+60 gold)', fx:{gold:60} },
      { label:'Pray (−8 HP, gain a relic)', fx:{hp:-8,relic:1} },
      { label:'Leave it be', fx:{} } ] },
  { id:'diver', name:'The Drowned Diver', art:'diver',
    text:'A diver in a brass helmet sits perfectly still, holding a card out to you. The card is dry.',
    choices:[
      { label:'Take the card (gain a rare card)', fx:{rareCard:1} },
      { label:'Take his purse (+45 gold)', fx:{gold:45} },
      { label:'Close his visor (heal 10 HP)', fx:{heal:10} } ] },
  { id:'forge', name:'The Sunken Forge', art:'forge',
    text:'The forge still burns under the water. Your cards could be tempered here — for a price in blood.',
    choices:[
      { label:'Temper a card (upgrade a random card, −6 HP)', fx:{hp:-6,upgradeRandom:1} },
      { label:'Melt a card down (remove a random card)', fx:{removeRandom:1} },
      { label:'Warm your hands (heal 8 HP)', fx:{heal:8} } ] },
  { id:'choir', name:'The Choir of Bells', art:'choir',
    text:'Nine bells hang in the dark, humming a chord that makes your lantern lean toward them.',
    choices:[
      { label:'Ring the ninth bell (gain a relic, −10 HP)', fx:{hp:-10,relic:1} },
      { label:'Listen (gain 2 Max HP)', fx:{maxhp:2} },
      { label:'Cover your ears (gain 30 gold)', fx:{gold:30} } ] },
  { id:'market', name:'The Eel Market', art:'market',
    text:'Eels in waistcoats run a stall of bottled weather. Prices are written in bubbles.',
    choices:[
      { label:'Buy bottled weather (−50 gold, gain 2 potions)', fx:{gold:-50,potions:2} },
      { label:'Sell a memory (−5 Max HP, +90 gold)', fx:{maxhp:-5,gold:90} },
      { label:'Browse and leave', fx:{} } ] },
  { id:'well', name:'The Ember Well', art:'well',
    text:'A well of slow fire. Drop something in, and the fire gives something back. Usually.',
    choices:[
      { label:'Drop in a card (remove a random card, gain a relic)', fx:{removeRandom:1,relic:1} },
      { label:'Drink the fire (heal 14 HP)', fx:{heal:14} },
      { label:'Drop in 40 gold (gain a rare card)', fx:{gold:-40,rareCard:1} } ] },
];

export const ACTS = [
  { name:'I · The Sunken Nave', sky:['#0b2a3f','#123f57','#0a1e2e'], accent:'#7fd4c1' },
  { name:'II · The Bell Foundry', sky:['#2e1a2e','#4a2440','#1c1020'], accent:'#d8a7ff' },
  { name:'III · The Lantern Crown', sky:['#33190b','#57300f','#201005'], accent:'#ffb454' },
];
export const NODE_META = {
  battle:{ label:'Battle', icon:'blade' }, elite:{ label:'Elite', icon:'crown' },
  rest:{ label:'Rest Shrine', icon:'flame' }, shop:{ label:'Eel Market', icon:'coin' },
  event:{ label:'Mystery', icon:'note' }, treasure:{ label:'Reliquary', icon:'chest' },
  boss:{ label:'THE FIRST KEEPER', icon:'sun' },
};
