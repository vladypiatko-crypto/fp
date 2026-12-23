'use strict';
/* QUACK ATTACK! — game data: cosmetics, weapons, enemies, bosses, upgrades, levels, story. */

// ================================================================ cosmetics (unlocks are shared by both players)
const COSMETICS = {
  skin: [
    { id: 'classic', name: 'CLASSIC', rarity: 'common' },
    { id: 'snowy', name: 'SNOWY', rarity: 'common' },
    { id: 'mint', name: 'MINTY', rarity: 'common' },
    { id: 'toasty', name: 'TOASTY', rarity: 'common' },
    { id: 'mallard', name: 'MALLARD', rarity: 'rare' },
    { id: 'bubblegum', name: 'BUBBLEGUM', rarity: 'rare' },
    { id: 'midnight', name: 'MIDNIGHT', rarity: 'epic' },
    { id: 'ghost', name: 'GHOST', rarity: 'epic' },
    { id: 'lava', name: 'MAGMA', rarity: 'epic' },
    { id: 'golden', name: 'GOLDEN', rarity: 'legendary' },
  ],
  hat: [
    { id: 'none', name: 'NO HAT', rarity: 'common' },
    { id: 'wizard', name: 'WIZARD HAT', rarity: 'admin', desc: 'SPARKLY AND MAGICAL', gift: true }, // only given by the admin, never in chests
    { id: 'bandana_r', name: 'RED BANDANA', rarity: 'common' },
    { id: 'bandana_b', name: 'BLUE BANDANA', rarity: 'common' },
    { id: 'beanie', name: 'BEANIE', rarity: 'common' },
    { id: 'party', name: 'PARTY HAT', rarity: 'common' },
    { id: 'cap', name: 'COOL CAP', rarity: 'common' },
    { id: 'flower', name: 'FLOWER', rarity: 'rare' },
    { id: 'bow', name: 'PINK BOW', rarity: 'rare' },
    { id: 'tophat', name: 'TOP HAT', rarity: 'rare' },
    { id: 'cowboy', name: 'COWBOY HAT', rarity: 'rare' },
    { id: 'pirate', name: 'PIRATE HAT', rarity: 'rare' },
    { id: 'chef', name: 'CHEF HAT', rarity: 'rare' },
    { id: 'catears', name: 'CAT EARS', rarity: 'rare' },
    { id: 'headphones', name: 'HEADPHONES', rarity: 'epic' },
    { id: 'viking', name: 'VIKING HELM', rarity: 'epic' },
    { id: 'propeller', name: 'PROPELLER CAP', rarity: 'epic' },
    { id: 'crown', name: 'ROYAL CROWN', rarity: 'legendary' },
  ],
  halo: [
    { id: 'none', name: 'NO HALO', rarity: 'common' },
    { id: 'gold', name: 'GOLD HALO', rarity: 'rare' },
    { id: 'angel', name: 'ANGEL HALO', rarity: 'rare' },
    { id: 'hearts', name: 'LOVE ORBIT', rarity: 'rare' },
    { id: 'stars', name: 'STAR ORBIT', rarity: 'epic' },
    { id: 'fire', name: 'FIRE RING', rarity: 'epic' },
    { id: 'lightning', name: 'STORM HALO', rarity: 'epic' },
    { id: 'void', name: 'VOID HALO', rarity: 'legendary' },
    { id: 'rainbow', name: 'RAINBOW HALO', rarity: 'legendary' },
  ],
  trail: [
    { id: 'none', name: 'NO TRAIL', rarity: 'common' },
    { id: 'sparkle', name: 'SPARKLES', rarity: 'common' },
    { id: 'bubbles', name: 'BUBBLES', rarity: 'common' },
    { id: 'leaves', name: 'LEAVES', rarity: 'rare' },
    { id: 'hearts', name: 'HEARTS', rarity: 'rare' },
    { id: 'notes', name: 'MUSIC', rarity: 'rare' },
    { id: 'fire', name: 'FIRE', rarity: 'epic' },
    { id: 'ghost', name: 'AFTERIMAGE', rarity: 'epic' },
    { id: 'rainbow', name: 'RAINBOW', rarity: 'legendary' },
  ],
  weapon: [
    { id: 'blaster', name: 'BLASTER', rarity: 'common', desc: 'RELIABLE AUTO-AIM PEW PEW' },
    { id: 'shotgun', name: 'QUACKSHOT', rarity: 'rare', desc: 'SHORT RANGE PELLET BLAST' },
    { id: 'bubble', name: 'BUBBLE GUN', rarity: 'rare', desc: 'BUBBLES THAT POP IN AN AREA' },
    { id: 'rang', name: 'FEATHER-RANG', rarity: 'epic', desc: 'FLIES OUT AND COMES BACK' },
    { id: 'laser', name: 'BEAK BEAM', rarity: 'epic', desc: 'LASER THAT PIERCES EVERYTHING' },
    { id: 'minigun', name: 'QUACKINATOR', rarity: 'legendary', desc: 'BRRRRRRT' },
    { id: 'corn', name: 'CORN CANNON', rarity: 'rare', desc: 'CORN THAT POPS INTO POPCORN' },
    { id: 'frost', name: 'FROST BLASTER', rarity: 'rare', desc: 'FREEZES ROBOTS, SLOWS THEM DOWN' },
    { id: 'rocket', name: 'FIREWORK LAUNCHER', rarity: 'epic', desc: 'ROCKETS THAT GO BOOM' },
    { id: 'tesla', name: 'TESLA COIL', rarity: 'epic', desc: 'LIGHTNING JUMPS ROBOT TO ROBOT' },
    { id: 'flame', name: 'DRAGON BREATH', rarity: 'legendary', desc: 'SHORT RANGE FIRE STORM' },
    { id: 'eggnade', name: 'EGG LAUNCHER', rarity: 'rare', desc: 'LOBS EGGS THAT EXPLODE' },
    { id: 'sawblade', name: 'SAW LAUNCHER', rarity: 'epic', desc: 'SAWS BOUNCE ROBOT TO ROBOT' },
    { id: 'sniper', name: 'DUCK SNIPER', rarity: 'epic', desc: 'ONE HUGE SHOT THROUGH EVERYTHING' },
    { id: 'vortex', name: 'BLACK HOLE', rarity: 'legendary', desc: 'SUCKS ROBOTS IN, THEN POPS' },
    { id: 'mine', name: 'MINE LAYER', rarity: 'rare', desc: 'DROPS MINES THAT GO BOOM' },
    { id: 'sword', name: 'QUACK SWORD', rarity: 'epic', desc: 'SLASH EVERYTHING AROUND YOU' },
    { id: 'prism', name: 'PRISM LASER', rarity: 'legendary', desc: 'SPLITS INTO RAINBOW BEAMS' },
    { id: 'banhammer', name: 'BAN HAMMER', rarity: 'admin', desc: 'SMASH! YOU ARE BANNED!', gift: true },
    { id: 'shuriken', name: 'NINJA STARS', rarity: 'rare', desc: 'THREE SPINNING STARS' },
    { id: 'bees', name: 'BEE HIVE', rarity: 'epic', desc: 'ANGRY BEES CHASE ROBOTS' },
    { id: 'harpoon', name: 'HARPOON GUN', rarity: 'epic', desc: 'HEAVY SPEAR THROUGH THREE ROBOTS' },
    { id: 'meteor', name: 'METEOR STAFF', rarity: 'legendary', desc: 'CALLS DOWN FLAMING METEORS' },
    { id: 'goldgun', name: 'GOLDEN QUACKER', rarity: 'admin', desc: 'SHINY SHOTS THAT PIERCE', gift: true }, // only given by the admin
  ],
};
const CATS = ['skin', 'hat', 'halo', 'trail', 'weapon'];
const CAT_NAME = { skin: 'SKIN', hat: 'HAT', halo: 'HALO', trail: 'TRAIL', weapon: 'WEAPON' };
const itemOf = (cat, id) => COSMETICS[cat].find(i => i.id === id);
const DEFAULT_UNLOCKS = ['skin:classic', 'skin:snowy', 'hat:none', 'hat:bandana_r', 'hat:bandana_b', 'halo:none', 'trail:none', 'weapon:blaster'];
function defaultSave() {
  return {
    v: 2, coins: 150, name: 'QUACKER', settings: { shake: true, flash: true, lang: 'en' }, unlocked: DEFAULT_UNLOCKS.slice(),
    loadout: [
      { skin: 'classic', hat: 'bandana_r', halo: 'none', trail: 'none', weapon: 'blaster', pet: 'none' },
      { skin: 'snowy', hat: 'bandana_b', halo: 'none', trail: 'none', weapon: 'blaster', pet: 'none' },
    ],
    train: {}, boosters: {}, armed: {}, deals: { day: -1, bought: [] }, // the shop (shop.js)
    story: { reached: 1, cleared: {} }, best: { e1: 0, e2: 0 }, muted: false, introSeen: false, wizardSeen: false, onlineNewsSeen: true, events: {},
    newItems: [], // unlocked cosmetics nobody has clicked in the locker yet
  };
}
// special events: switched on and off by the admin, read from the database (cloud.js).
// HOLIDAY events (halloween.js, christmas.js, holidays.js) bring a look and LIMITED items and can have:
//   level (played from the title screen), song, title(gy, T) and view(v, T) overlays, hat (a sprite robots wear), icon, chest
// BONUS events (holidays.js) change the rules for everyone while they run: double coins, double XP, chest sale, admin sale
const EVENT_STATE = {};
const eventOn = id => !!EVENT_STATE[id];
// An event can also have dates (EVENTS.x.dates = { from: [month, day], to: [month, day] }): then it starts and ends by itself.
// The admin's buttons still win: STOP inside the dates ends it for that year (saved as xStop: the year it began in).
function eventSeason(id, now = new Date()) { // the year this season began in, or 0 outside the dates
  const d = EVENTS[id] && EVENTS[id].dates; if (!d) return 0;
  const n = (now.getMonth() + 1) * 100 + now.getDate(), a = d.from[0] * 100 + d.from[1], b = d.to[0] * 100 + d.to[1], y = now.getFullYear();
  if (a <= b) return n >= a && n <= b ? y : 0;
  return n >= a ? y : n <= b ? y - 1 : 0; // over New Year
}
let EVENT_DOC = {}; // what the admin switched, as it stands in the database
function applyEvents(doc) {
  EVENT_DOC = doc && typeof doc === 'object' ? doc : {};
  for (const id of Object.keys(EVENTS)) { const s = eventSeason(id); EVENT_STATE[id] = !!EVENT_DOC[id] || (s > 0 && EVENT_DOC[id + 'Stop'] !== s); }
}
// how many days an event with dates still runs (0: no end date, or the admin keeps it on by hand)
function eventDaysLeft(id, now = new Date()) {
  const s = eventSeason(id, now); if (!s || EVENT_DOC[id]) return 0;
  const { from, to } = EVENTS[id].dates, over = from[0] * 100 + from[1] > to[0] * 100 + to[1];
  return Math.max(1, Math.ceil((new Date(over ? s + 1 : s, to[0] - 1, to[1] + 1) - now) / 86400000));
}
const EVENTS = { halloween: { name: 'HALLOWEEN', col: '#ff8c1a', kind: 'holiday' } };
const runningEvents = () => Object.keys(EVENTS).filter(eventOn);
// the first running holiday event that has this (e.g. eventHas('song'))
const eventHas = k => { const id = runningEvents().find(e => EVENTS[e][k]); return id ? EVENTS[id] : null; };
const CHESTS = {
  wood: { name: 'DUCK CHEST', price: 100, odds: { common: 55, rare: 32, epic: 11, legendary: 2 } },
  gold: { name: 'ROYAL CHEST', price: 300, odds: { rare: 50, epic: 36, legendary: 14 } },
  mega: { name: 'MEGA CHEST', price: 900, odds: { epic: 40, legendary: 60 } },
};

// ================================================================ weapons
// cd = seconds between shots; dmg per projectile; n = projectiles per shot
const WEAPONS = {
  blaster: { cd: 0.44, dmg: 10, n: 1, spread: 0.17, speed: 250, life: 0.75, r: 1, kb: 60, range: 150, col: null },
  shotgun: { cd: 0.85, dmg: 7, n: 5, spread: 0.16, speed: 260, life: 0.32, r: 1, kb: 120, range: 95, col: '#ffd23f' },
  bubble: { cd: 0.8, dmg: 14, n: 1, spread: 0.3, speed: 120, life: 0.9, r: 4, kb: 40, range: 120, aoe: 20, col: '#bde6ff' },
  rang: { cd: 1.05, dmg: 12, n: 1, spread: 0.5, speed: 210, life: 1.0, r: 3, kb: 70, range: 120, col: '#fff3dc' },
  laser: { cd: 0.85, dmg: 16, n: 1, spread: 0.12, range: 150, kb: 30, col: '#c06bff' },
  minigun: { cd: 0.085, dmg: 3.6, n: 1, spread: 0.12, speed: 300, life: 0.55, r: 1, kb: 25, range: 140, col: '#fff36b', jitter: 0.12 },
  // pops into `pop` popcorn shards when it hits or runs out
  corn: { cd: 0.72, dmg: 15, n: 1, spread: 0.22, speed: 190, life: 0.6, r: 2, kb: 60, range: 135, col: '#ffd23f', pop: 6 },
  // robots it hits move at 45% speed for `slow` seconds
  frost: { cd: 0.46, dmg: 10, n: 1, spread: 0.15, speed: 230, life: 0.7, r: 2, kb: 15, range: 145, col: '#9fdcff', slow: 1.6 },
  // starts slow, speeds up, steers a little and explodes
  rocket: { cd: 1.25, dmg: 30, n: 1, spread: 0.35, speed: 60, life: 1.2, r: 2, kb: 0, range: 165, aoe: 26, col: '#ff6fae' },
  // instant lightning that jumps to `chain` more robots
  tesla: { cd: 0.68, dmg: 14, n: 1, chain: 3, range: 135, kb: 20, col: '#7dfff5' },
  flame: { cd: 0.07, dmg: 3.3, n: 1, spread: 0.3, speed: 160, life: 0.42, r: 3, kb: 8, range: 92, col: '#ff8c1a', jitter: 0.2 },
  // lobbed eggs that explode where they land
  eggnade: { cd: 0.95, dmg: 24, n: 1, spread: 0.45, range: 140, aoe: 22, kb: 0, col: '#fff8e7' },
  // a spinning saw that bounces on to the next robot after every hit
  sawblade: { cd: 0.8, dmg: 16, n: 1, spread: 0.3, speed: 210, life: 1.4, r: 3, kb: 50, range: 140, col: '#d5dbe6', bounces: 3 },
  // one huge instant shot that goes through everything in a long line
  sniper: { cd: 1.35, dmg: 78, n: 1, spread: 0.06, range: 230, kb: 140, col: '#fff3b0' },
  // a slow orb that pulls robots in, hurts them, then pops
  vortex: { cd: 1.6, dmg: 40, n: 1, spread: 0.5, speed: 70, life: 1.6, r: 5, kb: 0, range: 150, col: '#9d5cff', pull: 48 },
  // drops a mine that explodes when a robot touches it (or when its timer runs out)
  mine: { cd: 0.9, dmg: 30, n: 1, spread: 0.6, range: 120, aoe: 26, life: 6, r: 4, kb: 0, col: '#e8343b' },
  // melee: slashes every robot in an arc in front of you (multi shot widens it)
  sword: { cd: 0.45, dmg: 24, n: 1, range: 48, reach: 34, arc: 2, kb: 170, col: '#bde6ff', melee: true },
  // Halloween (LIMITED): a wide purple slash that heals you a little for every robot it hits
  scythe: { cd: 0.6, dmg: 28, n: 1, range: 54, reach: 40, arc: 2.6, kb: 120, col: '#9d5cff', melee: true, heal: 0.6 },
  // Halloween (LIMITED): fast candy corn that goes through one robot
  candycorn: { cd: 0.3, dmg: 11, n: 1, spread: 0.16, speed: 240, life: 0.7, r: 2, kb: 40, range: 150, col: '#ff8c1a' },
  // like the beak beam, but always three rainbow beams
  prism: { cd: 0.7, dmg: 15, n: 3, spread: 0.28, range: 165, kb: 30, col: '#ffffff' },
  // admin only: a giant hammer smashes down on the target
  banhammer: { cd: 1.0, dmg: 130, n: 1, range: 130, aoe: 36, kb: 280, col: '#ff5ce1' },
  shuriken: { cd: 0.42, dmg: 9, n: 3, spread: 0.22, speed: 280, life: 0.55, r: 2, kb: 30, range: 140, col: '#d5dbe6' },
  // bees fly out wobbling, then home in on robots
  bees: { cd: 0.7, dmg: 8, n: 3, spread: 1.2, speed: 110, life: 2.2, r: 2, kb: 15, range: 150, col: '#ffd23f' },
  harpoon: { cd: 0.9, dmg: 34, n: 1, spread: 0.2, speed: 270, life: 0.75, r: 2, kb: 220, range: 160, col: '#d5dbe6' },
  // meteors fall from the sky onto the target and explode
  meteor: { cd: 1.3, dmg: 46, n: 1, range: 160, aoe: 30, kb: 0, col: '#ff8c1a' },
  goldgun: { cd: 0.3, dmg: 15, n: 1, spread: 0.14, speed: 320, life: 0.7, r: 1, kb: 80, range: 165, col: '#ffd23f' },
};

// ================================================================ upgrades offered on level-up
const UPGRADES = [
  { k: 'rapid', name: 'RAPID FIRE', max: 5, d: () => 'MAIN WEAPON FIRES 16% FASTER' },
  { k: 'power', name: 'MORE POWER', max: 5, d: () => '+35% MAIN WEAPON DAMAGE' },
  { k: 'spread', name: 'MULTI SHOT', max: 4, d: () => '+1 PROJECTILE PER SHOT' },
  { k: 'pierce', name: 'PIERCING', max: 3, d: () => 'SHOTS PASS THROUGH +1 ROBOT' },
  { k: 'egg', name: 'EGG ORBIT', max: 5, d: l => (l ? '+1 EGG, MORE DAMAGE' : 'EGGS BLOCK BULLETS, PUSH ROBOTS') },
  { k: 'bread', name: 'BREAD BOMB', max: 5, d: l => (l ? 'BIGGER, FASTER BOOMS' : 'LOB EXPLODING BREAD') },
  { k: 'zap', name: 'ZAP', max: 5, d: l => (l ? 'MORE CHAINS + DAMAGE' : 'CHAIN LIGHTNING') },
  { k: 'quack', name: 'MEGA QUACK', max: 5, d: l => (l ? 'BIGGER SHOCKWAVE' : 'QUACK KNOCKS ROBOTS BACK') },
  { k: 'speed', name: 'SWIFT FEET', max: 5, d: () => '+10% MOVE SPEED' },
  { k: 'heart', name: 'BIG HEART', max: 5, d: () => '+20 MAX HP AND HEAL' },
  { k: 'magnet', name: 'MAGNET', max: 4, d: () => 'GRAB XP AND COINS FROM FARTHER' },
  { k: 'regen', name: 'REGEN', max: 5, d: () => 'HEAL 0.6 HP PER SEC' },
  { k: 'dash', name: 'DASH ATTACK', max: 5, d: l => (l ? 'MORE DASH DAMAGE' : 'DASH HURTS ROBOTS') },
  { k: 'feather', name: 'FEATHER DARTS', max: 5, d: l => (l ? 'MORE DARTS, MORE DAMAGE' : 'HOMING FEATHERS HUNT ROBOTS') },
  { k: 'puddle', name: 'SPLASH PUDDLE', max: 5, d: l => (l ? 'BIGGER PUDDLES, MORE DAMAGE' : 'DROP PUDDLES THAT HURT ROBOTS') },
  { k: 'shield', name: 'BUBBLE SHIELD', max: 5, d: l => (l ? 'SHIELD COMES BACK FASTER' : 'BLOCKS A HIT, THEN RECHARGES') },
  // more gun cards
  { k: 'bigshot', name: 'BIG BULLETS', max: 3, d: () => 'BIGGER SHOTS, +12% DAMAGE' },
  { k: 'crit', name: 'LUCKY SHOT', max: 5, d: () => '+8% CHANCE FOR DOUBLE DAMAGE' },
  { k: 'reach', name: 'EAGLE EYE', max: 3, d: () => 'AIM AND SHOOT 15% FARTHER' },
  // more duck cards
  { k: 'armor', name: 'TOUGH FEATHERS', max: 5, d: () => 'TAKE 8% LESS DAMAGE' },
  { k: 'wisdom', name: 'BOOKWORM', max: 4, d: () => '+15% XP FROM GEMS' },
  { k: 'greed', name: 'LUCKY COINS', max: 4, d: () => 'ROBOTS DROP MORE COINS' },
  { k: 'vamp', name: 'VAMPIRE BITE', max: 3, d: () => 'HEAL A LITTLE FOR EVERY ROBOT' },
  { k: 'phoenix', name: 'SECOND WIND', max: 1, d: () => 'ONCE PER RUN: GET BACK UP WITH HALF HP' },
  // more power-ups
  { k: 'turret', name: 'DUCK TURRET', max: 5, d: l => (l ? 'TURRET SHOOTS FASTER, HITS HARDER' : 'A LITTLE TURRET FLIES WITH YOU') },
  { k: 'sunbeam', name: 'SUN BEAM', max: 5, d: l => (l ? 'BEAMS COME FASTER, HIT HARDER' : 'BEAMS FROM THE SKY ZAP ROBOTS') },
  { k: 'nova', name: 'FROST NOVA', max: 5, d: l => (l ? 'BIGGER, COLDER NOVA' : 'FREEZES ROBOTS AROUND YOU') },
];
// power-ups: you can carry 3 of them per run; after that only those 3 show up (plus gun and duck upgrades)
const SIDE_WEAPONS = ['egg', 'bread', 'zap', 'quack', 'feather', 'puddle', 'shield', 'turret', 'sunbeam', 'nova'];
const POWER_SLOTS = 3;
// a maxed power-up can (rarely) be OVERCHARGED: a red card that makes it much stronger
const OVER_CHANCE = 0.16;
const OVERCHARGE = {
  egg: ['GIANT EGGS', 'HUGE EGGS SPIN WAY FASTER'], bread: ['BREAD STORM', 'EVERY BOMB SPLITS INTO MORE'],
  zap: ['THUNDERSTORM', 'ZAPS JUMP TO EVERYTHING'], quack: ['SONIC QUACK', 'GIANT QUACK, TWICE AS OFTEN'],
  feather: ['FEATHER STORM', 'TWICE THE DARTS, THEY PIERCE'], puddle: ['LAVA LAKE', 'HUGE BURNING PUDDLES'],
  shield: ['MIRROR SHIELD', 'RECHARGES FAST, POPS BULLETS'],
  turret: ['TWIN TURRETS', 'A SECOND TURRET, BOTH SHOOT FASTER'], sunbeam: ['SOLAR FLARE', 'THREE GIANT BEAMS AT ONCE'],
  nova: ['BLIZZARD', 'HUGE NOVA, TWICE AS OFTEN, FREEZES LONGER'],
};
const overCard = k => ({ k: 'over:' + k, over: k, name: OVERCHARGE[k][0], max: 1, d: () => OVERCHARGE[k][1] });

// ================================================================ enemies: Dr. Honk's robot army
const ENEMIES = {
  bolt: { name: 'BOLT BOT', hp: 10, spd: 46, dmg: 7, r: 4, xp: 1, ai: 'walk', fx: 'metal' },
  boom: { name: 'BOOM BOT', hp: 14, spd: 38, dmg: 16, r: 5, xp: 1, ai: 'bomber', fx: 'metal' },
  goo: { name: 'GOO BLOB', hp: 24, spd: 30, dmg: 8, r: 5, xp: 2, ai: 'walk', fx: 'goo', split: 'minigoo' },
  minigoo: { name: 'MINI GOO', hp: 4, spd: 62, dmg: 4, r: 3, xp: 0, ai: 'walk', fx: 'goo' },
  tank: { name: 'TANK BOT', hp: 66, spd: 21, dmg: 12, r: 7, xp: 4, ai: 'walk', fx: 'metal', heavy: 0.3 },
  drone: { name: 'ZAP DRONE', hp: 22, spd: 32, dmg: 8, r: 5, xp: 3, ai: 'shooter', fx: 'metal', fly: true },
  saw: { name: 'SAW BOT', hp: 28, spd: 30, dmg: 14, r: 5, xp: 3, ai: 'charger', fx: 'metal' },
};
const BOSSES = {
  crab: { name: 'THE BREAKER', hp: 1100, spd: 30, dmg: 18, r: 15, sc: 2, attacks: ['charge', 'summon', 'ring'], summon: ['bolt', 'boom'], col: '#e8343b' },
  gooking: { name: 'THE ROT KING', hp: 1500, spd: 22, dmg: 18, r: 15, sc: 2, attacks: ['jump', 'summon', 'ring'], summon: ['goo', 'minigoo'], col: '#7ee04a', fx: 'goo' },
  yeti: { name: 'THE PALE BEAST', hp: 1900, spd: 26, dmg: 20, r: 14, sc: 2, attacks: ['volley', 'ring', 'charge'], summon: ['bolt', 'saw'], col: '#bde6ff' },
  sawtank: { name: 'THE GRINDER', hp: 2400, spd: 20, dmg: 22, r: 16, sc: 2, attacks: ['missiles', 'charge', 'summon', 'volley'], summon: ['tank', 'boom'], col: '#c97b4a' },
  honk: { name: "HONK'S COLOSSUS", hp: 3400, spd: 24, dmg: 24, r: 17, sc: 2, attacks: ['ring', 'missiles', 'charge', 'summon', 'volley', 'jump'], summon: ['bolt', 'drone', 'saw', 'boom'], col: '#a07ad6', final: true },
};

// ================================================================ story levels
const LEVELS = [
  { n: 1, name: 'PUDDLE POND', world: 'pond', time: 85, boss: 'crab', reward: 'shotgun',
    pool: { bolt: 10, boom: 3, goo: 2 } },
  { n: 2, name: 'WHISPER WOODS', world: 'woods', time: 95, boss: 'gooking', reward: 'bubble',
    pool: { bolt: 7, goo: 5, drone: 3, boom: 3 } },
  { n: 3, name: 'THE WHITE PASS', world: 'peaks', time: 105, boss: 'yeti', reward: 'rang',
    pool: { bolt: 7, saw: 4, drone: 3, tank: 2, boom: 2 } },
  { n: 4, name: 'THE FOUNDRY', world: 'factory', time: 115, boss: 'sawtank', reward: 'laser',
    pool: { bolt: 6, boom: 5, tank: 4, saw: 4, drone: 3 } },
  { n: 5, name: 'THE IRON TOWER', world: 'tower', time: 125, boss: 'honk', reward: 'minigun',
    pool: { bolt: 6, boom: 4, goo: 3, tank: 3, saw: 4, drone: 4 } },
];
const ENDLESS_POOL_STEPS = [[0, 'bolt', 10], [25, 'boom', 4], [55, 'goo', 3], [85, 'drone', 2.5], [110, 'tank', 2.5], [140, 'saw', 2.5]];
const BOSS_ORDER = ['crab', 'gooking', 'yeti', 'sawtank', 'honk'];
const SPEAKERS = { honk: { name: 'DR. HONK', col: '#c06bff' }, daisy: { name: 'PRINCESS DAISY', col: '#ff9ccb' }, duck: { name: 'DUCKS', col: '#ffd23f' }, narr: { name: '', col: '#fff8e7' } };

// ================================================================ more cosmetics (chests), plus the admin set (gifts only)
COSMETICS.skin.push({ id: 'robin', name: 'ROBIN', rarity: 'common' }, { id: 'penguin', name: 'PENGUIN', rarity: 'rare' }, { id: 'zombie', name: 'ZOMBIE', rarity: 'epic' },
  { id: 'diamond', name: 'DIAMOND', rarity: 'legendary' }, { id: 'galaxy', name: 'GALAXY', rarity: 'admin', gift: true });
COSMETICS.hat.push({ id: 'santa', name: 'SANTA HAT', rarity: 'rare' }, { id: 'ninja', name: 'NINJA BAND', rarity: 'rare' }, { id: 'unicorn', name: 'UNICORN HORN', rarity: 'epic' },
  { id: 'mohawk', name: 'PUNK MOHAWK', rarity: 'epic' });
COSMETICS.halo.push({ id: 'snow', name: 'SNOW ORBIT', rarity: 'rare' }, { id: 'saturn', name: 'SATURN RING', rarity: 'legendary' }, { id: 'adminhalo', name: 'ADMIN HALO', rarity: 'admin', gift: true });
COSMETICS.trail.push({ id: 'snow', name: 'SNOWFLAKES', rarity: 'common' }, { id: 'coins', name: 'MONEY RAIN', rarity: 'epic' }, { id: 'glitch', name: 'GLITCH', rarity: 'legendary' },
  { id: 'admintrail', name: 'ADMIN SPARKS', rarity: 'admin', gift: true });
COSMETICS.skin.push({ id: 'frog', name: 'FROGGY', rarity: 'common' }, { id: 'frosty', name: 'FROSTY', rarity: 'rare' });
COSMETICS.hat.push({ id: 'beret', name: 'BERET', rarity: 'common' }, { id: 'gradcap', name: 'GRAD CAP', rarity: 'rare' }, { id: 'antlers', name: 'ANTLERS', rarity: 'epic' });
COSMETICS.halo.push({ id: 'flowers', name: 'FLOWER RING', rarity: 'rare' });
COSMETICS.trail.push({ id: 'stardust', name: 'STARDUST', rarity: 'rare' }, { id: 'zap', name: 'ZAP TRAIL', rarity: 'epic' });
