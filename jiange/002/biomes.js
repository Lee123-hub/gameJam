export const PALETTE = Object.freeze({
  slateDark: '#181E28', slateMid: '#263040', slateDeep: '#0F131A',
  yellow: '#F5C242', yellowShade: '#C9921E',
  red: '#E0483E', redShade: '#9E2825',
  cyan: '#3CD2C8', cyanShade: '#1E8A86',
  white: '#F2EFE9', metal: '#AEB8C4',
  D: '#181E28', Y: '#F5C242', R: '#E0483E', C: '#3CD2C8', W: '#F2EFE9',
  Dn: 0x181E28, Ym: 0xF5C242, Rs: 0xE0483E, Cn: 0x3CD2C8, Wn: 0xF2EFE9,
  slateDarkN: 0x181E28, slateMidN: 0x263040, slateDeepN: 0x0F131A,
  yellowShadeN: 0xC9921E, redShadeN: 0x9E2825, cyanShadeN: 0x1E8A86, metalN: 0xAEB8C4,
  SLATE_DARK: '#181E28', SLATE_MID: '#263040', SLATE_DEEP: '#0F131A',
  SUITCASE_YELLOW: '#F5C242', SUITCASE_YELLOW_SHADE: '#C9921E',
  HAZARD_RED: '#E0483E', HAZARD_RED_SHADE: '#9E2825',
  WORMHOLE_CYAN: '#3CD2C8', WORMHOLE_CYAN_SHADE: '#1E8A86',
  BONE_WHITE: '#F2EFE9', BONE_METAL: '#AEB8C4',
  SLATE_DARK_N: 0x181E28, SLATE_MID_N: 0x263040, SLATE_DEEP_N: 0x0F131A,
  SUITCASE_YELLOW_N: 0xF5C242, SUITCASE_YELLOW_SHADE_N: 0xC9921E,
  HAZARD_RED_N: 0xE0483E, HAZARD_RED_SHADE_N: 0x9E2825,
  WORMHOLE_CYAN_N: 0x3CD2C8, WORMHOLE_CYAN_SHADE_N: 0x1E8A86,
  BONE_WHITE_N: 0xF2EFE9, BONE_METAL_N: 0xAEB8C4,
});

export const STAGE_THRESHOLDS = [0, 3500, 9000, 15500, 23000, 32000, 42000, 53000, 65000, 78000, 92000, 107000, 122000, 136000, 150000];
export const CHAOS_START = 165000;
export const CHAOS_STEP = 8000;

const icon = (...rows) => rows.map((r) => r.padEnd(8, '.').slice(0, 8));
const motifs = ['grid', 'belt', 'rails', 'brick', 'slab', 'sand', 'rivets', 'crack', 'gothic', 'flagstone', 'plank', 'neon', 'hex', 'crater'];

function tileSpec(base, accent, motif, flip = false) {
  return {
    base, accent, motif,
    draw(ctx, size = 64, mode = 'normal') {
      ctx.globalAlpha = 1;
      ctx.fillStyle = base; ctx.fillRect(0, 0, size, size);
      const a = mode === 'boost' ? PALETTE.cyan : mode === 'slow' ? PALETTE.red : accent;
      ctx.globalAlpha = mode === 'normal' ? 0.30 : 0.92;
      ctx.fillStyle = a;
      const s = Math.max(2, Math.floor(size / 16));
      if (motif === 'grid' || motif === 'neon' || motif === 'hex') {
        for (let p = 0; p <= size; p += size / 8) { ctx.fillRect(p, 0, 1, size); ctx.fillRect(0, p, size, 1); }
        if (motif === 'hex') for (let p = 0; p < size; p += size / 4) ctx.fillRect(p, p / 2, s, s);
      } else if (motif === 'rails') {
        ctx.fillRect(size * 0.19, 0, s, size); ctx.fillRect(size * 0.78, 0, s, size);
        for (let p = 0; p < size; p += size / 5) ctx.fillRect(0, p, size, s);
      } else if (motif === 'belt' || motif === 'plank' || motif === 'slab') {
        for (let p = 0; p < size; p += size / 4) ctx.fillRect(0, p, size, s);
        for (let p = 0; p < size; p += size / 8) ctx.fillRect(p, 0, s, size);
      } else if (motif === 'brick' || motif === 'gothic' || motif === 'flagstone') {
        for (let y = 0; y < size; y += size / 4) for (let x = 0; x < size; x += size / 4) {
          const off = ((y / (size / 4)) & 1) ? size / 8 : 0; ctx.fillRect(x + off, y, 1, size / 4);
        }
        for (let y = 0; y < size; y += size / 4) ctx.fillRect(0, y, size, 1);
      } else if (motif === 'sand' || motif === 'crater') {
        for (let p = 0; p < 28; p += 1) { const x = (p * 17) % size; const y = (p * 29) % size; ctx.fillRect(x, y, s, s); }
      } else if (motif === 'rivets' || motif === 'rock' || motif === 'crack') {
        for (let p = 0; p < size; p += size / 4) { ctx.fillRect(p, p * 0.35, s, s * 2); ctx.fillRect(size - p, p * 0.7, s, s); }
      }
      if (mode === 'boost') { ctx.fillRect(size * 0.23, size * 0.32, s * 2, s * 2); ctx.fillRect(size * 0.55, size * 0.58, s * 2, s * 2); }
      if (mode === 'slow') { ctx.fillRect(size * 0.2, size * 0.25, s, size * 0.5); ctx.fillRect(size * 0.65, size * 0.25, s, size * 0.5); }
      if (mode === 'boost' || mode === 'slow') {
        const down = mode === 'slow'; const ox = down ? 44 : 12;
        const tri = down ? [[0,0,10,2],[2,2,8,2],[4,4,6,2],[6,6,2,2]] : [[6,0,2,2],[4,2,6,2],[2,4,10,2],[0,6,14,2]];
        for (let k = 0; k < 2; k += 1) tri.forEach(([px, py, pw, ph]) => ctx.fillRect(ox + k * 16 + px, 14 + py, pw, ph));
      }
      ctx.globalAlpha = 1;
    },
  };
}

const defs = [
  ['airport', '01 机场分拣带', 1, 'rubber belt', 'warning barrier bar', 'belt maintenance trench', 'loaded luggage cart', 'red/cyan security flap gate', 'baggage tow cart', 'gray parcel box', icon('Y.Y.Y.Y.', 'Y.Y.Y.Y.', 'Y.Y.Y.Y.', 'Y.Y.Y.Y.', 'Y.Y.Y.Y.', 'Y.Y.Y.Y.', 'Y.Y.Y.Y.', 'Y.Y.Y.Y.'), tileSpec(PALETTE.slateDark, PALETTE.slateMid, 'belt')],
  ['office', '02 写字楼工位走廊', 1, 'carpet grid', 'power-strip cable ramp', 'open floor wiring duct', 'watercooler dispenser', 'elevator steel double-doors', 'programmer on rolling office chair', 'flat courier box', icon('.R.R.R..', 'RRRRRRR.', 'R..RR..R', '.RRRRRR.', '.R.WW.R.', '.R....R.', '..RRRR..', '........'), tileSpec(PALETTE.slateMid, PALETTE.cyanShade, 'grid')],
  ['wedding', '03 婚礼红毯串超市', 1, 'center red-trimmed runner', 'rolling voxel watermelons / crate', 'sunken stage trap', '3-tier champagne tower cart', 'floral arch double-gate', 'waiter cart with soup dome', 'promo carton', icon('RRRRRRRR', 'RYY..YYR', 'RYR..RYR', 'RRRRRRRR', 'RYY..YYR', 'RYR..RYR', 'RRRRRRRR', '........'), tileSpec(PALETTE.slateDark, PALETTE.redShade, 'belt')],
  ['subway', '04 地铁铁轨隧道', 1, 'wooden sleepers + twin rails', 'signal lamp bar', 'sleeper inspection pit', 'ticket kiosk pillar', 'flood blast doors', 'passing metro nose/maintenance bogie', 'tool crate', icon('...C....', '..CC....', '.CCC....', 'CCCCCCCC', '...CCC..', '...CC...', '..C.....', '.C......'), tileSpec(PALETTE.slateDeep, PALETTE.metal, 'rails')],
  ['qin', '05 秦皇陵兵马俑坑道', 2, 'stamped Qin brick pattern', 'bronze brazier', 'tomb trap trench', '1.8m terracotta warrior statue', 'descending dragon-stone gate', 'bladed bronze chariot', 'clay amphora crate', icon('...Y....', '..YYY...', '...Y....', '...Y....', '...Y....', '..YYY...', '..Y.Y...', '.Y...Y..'), tileSpec(PALETTE.slateMid, PALETTE.yellowShade, 'brick')],
  ['palace', '06 紫禁城早朝御道', 2, 'carved white-jade/slate slab', 'dropped court table', 'drainage moat channel', 'gilded crane censer', 'studded vermilion palace doors', 'imperial banquet palanquin cart', 'robe chest', icon('WWWWWWWW', 'W......W', 'W..RR..W', 'W..YY..W', 'W..RR..W', 'W......W', 'WWWWWWWW', '........'), tileSpec(PALETTE.slateDark, PALETTE.white, 'slab')],
  ['rome', '07 古罗马角斗场沙道', 2, 'arena sand grain', 'overturned round shield / low spike board', 'beast lift shaft', 'iron beast cage cart', 'portcullis iron grate', 'Roman war chariot', 'wooden shield crate', icon('..YYYY..', '.YYYYYY.', 'YYYYYYYY', 'YY.YY.YY', '.YYYYYY.', '..YYYY..', '..Y..Y..', '.Y....Y.'), tileSpec(PALETTE.slateMid, PALETTE.yellowShade, 'sand')],
  ['west', '08 狂野西部蒸汽火车顶', 2, 'riveted steel roof plates', 'dynamite plunger crate', 'gap between train cars', 'stacked whiskey barrels', 'swinging saloon batwing doors', 'dueling cowboy cart/barrel', 'saddlebag trunk', icon('...Y....', '..YYY...', '.YYYYY..', 'YYYYYYYY', '..YYY...', '..Y.Y...', '.Y...Y..', '........'), tileSpec(PALETTE.slateDark, PALETTE.metal, 'rivets')],
  ['dino', '09 白垩纪火山兽道', 3, 'cracked volcanic rock', 'dino egg nest', 'glowing lava fissure', 'triceratops skull rock', 'snapping giant flytrap jaws', 'lunging voxel velociraptor', 'fossil block', icon('Y......Y', 'YY....YY', '.Y....Y.', '.Y....Y.', 'Y.Y..Y.Y', 'Y.Y..Y.Y', '.Y.YY.Y.', 'Y..YY..Y'), tileSpec(PALETTE.slateDeep, PALETTE.redShade, 'crack')],
  ['dungeon', '10 勇者魔王城长廊', 3, 'gothic stone tiles', 'short floor spikes', 'dungeon abyss pit', '1.3m giant toothy mimic chest', 'swinging pendulum battle-axes', 'patrolling skeleton shield-knight', '40cm cyan/dark slime', icon('..CCCC..', '.CCCCCC.', 'CC.CC.CC', 'C..CC..C', 'C.C..C.C', 'C..CC..C', '.C....C.', '........'), tileSpec(PALETTE.slateDark, PALETTE.cyanShade, 'gothic')],
  ['underworld', '11 阴曹地府奈何桥', 3, 'dark flagstone bridge', 'spirit brazier / overturned soup stove', 'ghost-fire chasm', 'Judge Life-Book high lectern', 'Ghost-Gate Yin-Yang iron doors', 'hopping imp queue', 'paper tribute box', icon('..RWWR..', '..RWWR..', '..RWWR..', '..RWWR..', '..RWWR..', '..RWWR..', '..RWWR..', '..RWWR..'), tileSpec(PALETTE.slateDeep, PALETTE.redShade, 'flagstone')],
  ['pirate', '12 暴风雨海盗船甲板', 3, 'wet deck planks', 'coiled rope & cannonballs', 'smashed deck hole', 'black gunpowder keg stack', 'cabin iron bulkhead doors', 'sliding cast-iron deck cannon', 'supply chest', icon('.W....W.', 'W.W..W.W', '.WWWWWW.', 'WW.WW.WW', 'W.W..W.W', '.W....W.', '..W..W..', '........'), tileSpec(PALETTE.slateMid, PALETTE.metal, 'plank')],
  ['cyber', '13 2099 赛博磁悬浮道', 4, 'neon cyan grid', 'patrol sweeper drone', 'open energy conduit', 'hologram server monolith', 'red laser cutter grid gate', 'strafe hoverbike', 'battery pod', icon('..CCCC..', '.CCCCCC.', 'C.C..C.C', 'CCCCCCCC', 'C.C..C.C', 'C.C..C.C', '.CCCCCC.', '..CCCC..'), tileSpec(PALETTE.slateDark, PALETTE.cyan, 'neon')],
  ['alien', '14 外星母舰培养走廊', 4, 'hex metal deck', 'cracked alien egg pod', 'plasma vent trench', 'tall bio-specimen tank', 'iris airlock doors', 'hovering saucer probe', 'sample canister', icon('..WWWW..', '.WWWWWW.', 'WWCCCCWW', 'W..CC..W', 'W..CC..W', '.WWWWWW.', '..W..W..', '........'), tileSpec(PALETTE.slateMid, PALETTE.cyanShade, 'hex')],
  ['moon', '15 月球环形山退货站', 4, 'cratered regolith belt', 'lunar warning beacon bar', 'moon rift crack', 'lunar customs pillar', 'airlock pulse laser gate', 'lunar rover', 'moon return parcel', icon('..WWWW..', '.WWWWWW.', 'WWWWWW..', 'WWW.....', 'WW......', 'W.......', 'W.......', '........'), tileSpec(PALETTE.slateDark, PALETTE.white, 'crater')],
];

export const BIOMES = defs.map((d, index) => Object.freeze({
  index, id: d[0], label: d[1], act: d[2], track: d[3],
  low: d[4], pit: d[5], tall: d[6], gate: d[7], mover: d[8], stomp: d[9],
  sticker: `${d[0]} sticker`, stickerMatrix: d[10], tile: d[11],
  obstacleKinds: ['low', 'tall', 'gate', 'mover', 'stomp'],
}));

const shuffle = (arr, rng) => {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};

export function createRunSchedule(rng = Math.random) {
  return [0, ...shuffle([1, 2], rng), 3, ...shuffle([4, 5, 6, 7], rng), ...shuffle([8, 9, 10, 11], rng), ...shuffle([12, 13], rng), 14];
}

export function pickNextChaosBiome(prevBiomeIndex, unlockedStickersSet = new Set(), rng = Math.random) {
  const candidates = BIOMES.filter((b) => b.index !== prevBiomeIndex);
  const weights = candidates.map((b) => unlockedStickersSet.has(b.index) || unlockedStickersSet.has(b.id) ? 1 : 2.5);
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < candidates.length; i += 1) { roll -= weights[i]; if (roll <= 0) return candidates[i].index; }
  return candidates[candidates.length - 1].index;
}

export default BIOMES;
