// Moon Return Center — 100% Data-Driven Catalog & Declarative Rule Engine
(function (global) {
  'use strict';

  const SHAPES = {
    '1x1': [[0, 0]],
    '1x2': [[0, 0], [0, 1]],
    '1x3': [[0, 0], [0, 1], [0, 2]],
    '1x4': [[0, 0], [0, 1], [0, 2], [0, 3]],
    '2x2': [[0, 0], [1, 0], [0, 1], [1, 1]],
    '2x3': [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]],
    'L3':  [[0, 0], [0, 1], [1, 1]],
    'L4':  [[0, 0], [0, 1], [0, 2], [1, 2]],
    'J4':  [[1, 0], [1, 1], [1, 2], [0, 2]],
    'T4':  [[0, 0], [1, 0], [2, 0], [1, 1]],
    'S4':  [[1, 0], [2, 0], [0, 1], [1, 1]],
    'Z4':  [[0, 0], [1, 0], [1, 1], [2, 1]],
    'U5':  [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
    'P5':  [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]]
  };

  // Number of distinct baked 90 deg CW rotations per sprite ID (matches master_baker.html)
  const SPRITE_ROT_MOD = {
    sealed_1x2: 2, sealed_2x2: 1, sealed_2x3: 2, shield_1x1: 1,
    G01_potato: 2, G01_comp: 1, G02_sunset: 2, G02_comp: 2, G03_monolith: 2, G04_walle_brick: 1,
    B01_alien_eggs: 4, B02_babel_fish: 4, B03_boot_sprout: 1, B04_et_plant: 4,
    P01_saturn_wine: 4, P01_comp: 2, P02_foam_box: 1, P02_comp: 2, P03_snowman: 1, P04_acid_vinegar: 4,
    E01_chili_crate: 1, E02_engine_spud: 4, E03_dune_spice: 4, E04_bebop_bento: 1, E04_comp: 2,
    M01_blackhole_watch: 2, M02_moon_watch: 1, M03_et_phone: 4, M04_arrival_cups: 4,
    R01_worm_cans: 2, R01_comp: 2, R02_panic_towel: 2, R02_comp: 2, R03_dehydrated_veg: 2, R03_comp: 2,
    R04_wind_empty: 1, R05_miner_thermos: 2,
    X01_tesseract: 4, X01_comp: 4, X02_roast_chicken: 2, X03_mib_flash: 2, X04_foil_card: 1, X05_galaxy_collar: 1
  };

  function getShapeDims(cells) {
    let maxC = 0, maxR = 0;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i][0] > maxC) maxC = cells[i][0];
      if (cells[i][1] > maxR) maxR = cells[i][1];
    }
    return { w: maxC + 1, h: maxR + 1 };
  }

  // Exact 90 deg clockwise rotation matching Three.js rotation.y = -rot * PI/2
  function rotateCells(baseCells, rot) {
    let cur = baseCells.map(([c, r]) => [c, r]);
    const steps = ((rot % 4) + 4) % 4;
    for (let s = 0; s < steps; s++) {
      const { h } = getShapeDims(cur);
      cur = cur.map(([c, r]) => [h - 1 - r, c]);
    }
    return cur;
  }

  function getSpriteKey(spriteId, rot) {
    const mod = SPRITE_ROT_MOD[spriteId] || 1;
    const r = ((rot % mod) + mod) % mod;
    return `${spriteId}_r${r}`;
  }

  const CATEGORIES = {
    gravity: { id: 'gravity', name: '重力', purityBase: 1.60, color: '#D9A441' },
    bio:     { id: 'bio',     name: '生鲜', purityBase: 1.70, color: '#7A90AD' },
    phase:   { id: 'phase',   name: '冷链', purityBase: 1.60, color: '#EFECE3' },
    energy:  { id: 'energy',  name: '热辣', purityBase: 1.65, color: '#D6453A' },
    memory:  { id: 'memory',  name: '家书', purityBase: 1.70, color: '#D9A441' },
    replica: { id: 'replica', name: '日用', purityBase: 1.55, color: '#EFECE3' },
    paradox: { id: 'paradox', name: '奇货', purityBase: 1.85, color: '#D6453A' }
  };

  const DESTINATIONS = {
    DEST_MARS:     { id: 'DEST_MARS',     name: '火星港',   short: '↩火', bonus: 0.25, routeType: 'planet', color: '#D9A441' },
    DEST_EUROPA:   { id: 'DEST_EUROPA',   name: '木卫二',   short: '↩木', bonus: 0.25, routeType: 'planet', color: '#7A90AD' },
    DEST_SATURN:   { id: 'DEST_SATURN',   name: '土星环',   short: '↩土', bonus: 0.25, routeType: 'planet', color: '#EFECE3' },
    DEST_KUIPER:   { id: 'DEST_KUIPER',   name: '柯伊伯带', short: '↩柯', bonus: 0.30, routeType: 'planet', color: '#D9A441' },
    DEST_BELT_ISO: { id: 'DEST_BELT_ISO', name: '隔离星',   short: '☣隔', bonus: 0.35, routeType: 'iso',    color: '#D6453A' },
    DEST_L4_LOST:  { id: 'DEST_L4_LOST',  name: '无主站',   short: '⚠L4', bonus: 0.20, routeType: 'lost',   color: '#D9A441' },
    DEST_SUN_BURN: { id: 'DEST_SUN_BURN', name: '焚毁站',   short: '✕焚', bonus: 0.00, routeType: 'burn',   color: '#D6453A' }
  };

  const EARTH_CITIES = ['成都', '上海', '北京', '广州', '西安', '东京', '巴黎', '开罗', '纽约', '奥斯陆'];

  const REMARK_LABELS = {
    solo:        '独发',
    no_rotate:   '禁转',
    no_crush:    '禁压',
    bottom_only: '沉底',
    urgent:      '急退'
  };

  // 30 Sci-Fi Movie Cosmic Specialty Express Parcels (Tetris + Diablo/Backpack Battles Polyominoes)
  const ITEMS_DB = [
    // 1. GRAVITY
    {
      id: 'G01', code: 'G-01', name: '火星自种土豆大麻袋', cat: 'gravity',
      origin: '火星', dest: 'DEST_MARS',
      startSealed: true, sealedShape: '2x3', sealedSprite: 'sealed_2x3',
      shape: '2x3', sprite: 'G01_potato',
      compShape: '2x2', compSprite: 'G01_comp', compCost: 22,
      declWeight: 2.0, realWeight: 8.0, baseValue: 92, moonTicket: 0,
      remarks: ['bottom_only'], traits: ['heavy'], ttl: 0, minShift: 1,
      story: '老妈寄的两斤火星土豆，进地球重力变八公斤。'
    },
    {
      id: 'G02', code: 'G-02', name: '失重火星夕阳错位罐', cat: 'gravity',
      origin: '火星', dest: 'DEST_MARS',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: 'S4', sprite: 'G02_sunset',
      compShape: '1x2', compSprite: 'G02_comp', compCost: 18,
      declWeight: 0.5, realWeight: -3.0, baseValue: 74, moonTicket: 0,
      remarks: [], traits: ['neg_weight'], ttl: 0, minShift: 1,
      story: '装了一罐火星傍晚，进地球引力就不肯落下来。'
    },
    {
      id: 'G03', code: 'G-03', name: '1:4:9 黑曜石压缸石', cat: 'gravity',
      origin: '木卫二', dest: 'DEST_KUIPER',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '1x4', sprite: 'G03_monolith',
      declWeight: 7.5, realWeight: 7.5, baseValue: 86, moonTicket: 0,
      remarks: ['bottom_only'], traits: ['heavy'], ttl: 0, minShift: 1,
      story: '海关怕放回地球触发猿人进化，原路退回。'
    },
    {
      id: 'G04', code: 'G-04', name: '前任杂物液压方砖', cat: 'gravity',
      origin: 'L4', dest: 'DEST_KUIPER',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: '2x2', sprite: 'G04_walle_brick',
      declWeight: 3.0, realWeight: 6.5, baseValue: 78, moonTicket: 0,
      remarks: ['bottom_only'], traits: ['heavy'], ttl: 0, minShift: 1,
      story: '分手杂物被机器人压成实心方砖，超重拒收。'
    },

    // 2. INTERSTELLAR BIO FRESH
    {
      id: 'B01', code: 'B-01', name: '散养八腿土鸡蛋筐', cat: 'bio',
      origin: '木卫二', dest: 'DEST_BELT_ISO',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: 'L4', sprite: 'B01_alien_eggs',
      declWeight: 3.5, realWeight: 3.5, baseValue: 112, moonTicket: 1,
      remarks: ['solo', 'urgent'], traits: ['bio_live', 'cold_lover'], ttl: 58, minShift: 2,
      story: '安检 X 光照出八条腿朝扫描仪招手，紧急退回。'
    },
    {
      id: 'B02', code: 'B-02', name: '活体翻译小黄鱼水袋', cat: 'bio',
      origin: '木卫二', dest: 'DEST_EUROPA',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: 'J4', sprite: 'B02_babel_fish',
      declWeight: 2.5, realWeight: 2.5, baseValue: 78, moonTicket: 0,
      remarks: [], traits: ['bio_live', 'cold_lover', 'wet'], ttl: 56, minShift: 2,
      story: '小黄鱼在安检口连珠炮吐槽快递员半小时。'
    },
    {
      id: 'B03', code: 'B-03', name: '破靴子嫩芽盆栽', cat: 'bio',
      origin: '火星', dest: 'DEST_MARS',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: 'L4', sprite: 'B03_boot_sprout',
      declWeight: 2.0, realWeight: 2.0, baseValue: 84, moonTicket: 0,
      remarks: ['no_crush', 'no_rotate'], traits: ['bio_live', 'fragile'], ttl: 0, minShift: 2,
      story: '旧靴子里带的未检疫太空土禁入大气层。'
    },
    {
      id: 'B04', code: 'B-04', name: '想家蓝光盆栽花架', cat: 'bio',
      origin: '木卫二', dest: 'DEST_EUROPA',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: 'L3', sprite: 'B04_et_plant',
      declWeight: 1.8, realWeight: 1.8, baseValue: 68, moonTicket: 0,
      remarks: ['no_crush'], traits: ['bio_live', 'fragile'], ttl: 52, minShift: 1,
      story: '夜里一想家就亮成探照灯，干扰民航降落。'
    },

    // 3. COLD CHAIN
    {
      id: 'P01', code: 'P-01', name: '土星环冰酿双瓶提篮', cat: 'phase',
      origin: '土星环', dest: 'DEST_SATURN',
      startSealed: true, sealedShape: '2x3', sealedSprite: 'sealed_2x3',
      shape: 'U5', sprite: 'P01_saturn_wine',
      compShape: '1x3', compSprite: 'P01_comp', compCost: 24,
      declWeight: 4.5, realWeight: 4.5, baseValue: 96, moonTicket: 0,
      remarks: ['no_crush'], traits: ['cold', 'fragile'], ttl: 60, minShift: 1,
      story: '四十亿年老冰酿的两瓶酒，过大气层瓶塞先飞了。'
    },
    {
      id: 'P02', code: 'P-02', name: '木卫二冰鲜泡沫大箱', cat: 'phase',
      origin: '木卫二', dest: 'DEST_EUROPA',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: '2x2', sprite: 'P02_foam_box',
      compShape: '1x2', compSprite: 'P02_comp', compCost: 20,
      declWeight: 4.0, realWeight: 4.0, baseValue: 74, moonTicket: 0,
      remarks: [], traits: ['cold'], ttl: 62, minShift: 1,
      story: '顺风星际冷链，忘了地球现在已经不下雪了。'
    },
    {
      id: 'P03', code: 'P-03', name: '液氮童年雪人冷链盒', cat: 'phase',
      origin: '木卫二', dest: 'DEST_EUROPA',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: 'L3', sprite: 'P03_snowman',
      declWeight: 3.0, realWeight: 3.0, baseValue: 82, moonTicket: 0,
      remarks: ['no_rotate'], traits: ['cold'], ttl: 65, minShift: 2,
      story: '搬去木卫二那年堆的小雪人，想给妹妹看一眼。'
    },
    {
      id: 'P04', code: 'P-04', name: '浓缩强酸老陈醋双坛', cat: 'phase',
      origin: '土星环', dest: 'DEST_BELT_ISO',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: 'J4', sprite: 'P04_acid_vinegar',
      declWeight: 5.5, realWeight: 5.5, baseValue: 116, moonTicket: 1,
      remarks: ['solo'], traits: ['corrosive', 'wet'], ttl: 62, minShift: 3,
      story: '滴了一滴连穿三层快递柜，连夜退回隔离星。'
    },

    // 4. THERMAL & SPICY
    {
      id: 'E01', code: 'E-01', name: '火星火山辣酱四坛箱', cat: 'energy',
      origin: '火星', dest: 'DEST_MARS',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: '2x2', sprite: 'E01_chili_crate',
      declWeight: 4.0, realWeight: 4.5, baseValue: 76, moonTicket: 0,
      remarks: [], traits: ['hot', 'spicy'], ttl: 0, minShift: 1,
      story: '奥林匹斯山晒的辣椒，开坛自带三百度余温。'
    },
    {
      id: 'E02', code: 'E-02', name: '重聚变余温烤薯大桶', cat: 'energy',
      origin: '火星', dest: 'DEST_MARS',
      startSealed: true, sealedShape: '2x3', sealedSprite: 'sealed_2x3',
      shape: 'P5', sprite: 'E02_engine_spud',
      declWeight: 7.0, realWeight: 7.0, baseValue: 98, moonTicket: 0,
      remarks: ['bottom_only'], traits: ['hot', 'heavy'], ttl: 0, minShift: 2,
      story: '拿行星发动机余温烤的红薯，差点烧穿分拣台。'
    },
    {
      id: 'E03', code: 'E-03', name: '厄拉科斯蓝光炖肉料', cat: 'energy',
      origin: '柯伊伯带', dest: 'DEST_KUIPER',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: 'L3', sprite: 'E03_dune_spice',
      declWeight: 1.5, realWeight: 1.5, baseValue: 82, moonTicket: 0,
      remarks: [], traits: ['spicy'], ttl: 0, minShift: 2,
      story: '闻一口眼睛变蓝，地球食品安检直接拦停。'
    },
    {
      id: 'E04', code: 'E-04', name: '纯青椒肉丝双层饭盒', cat: 'energy',
      origin: '土星环', dest: 'DEST_SATURN',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: '2x2', sprite: 'E04_bebop_bento',
      compShape: '1x2', compSprite: 'E04_comp', compCost: 16,
      declWeight: 2.5, realWeight: 2.5, baseValue: 72, moonTicket: 0,
      remarks: ['urgent'], traits: ['hot'], ttl: 50, minShift: 1,
      story: '赏金没结清没放牛肉，收件人当场怒气拒签。'
    },

    // 5. MEMORY LETTERS
    {
      id: 'M01', code: 'M-01', name: '黑洞边晚点怀表礼盒', cat: 'memory',
      origin: '深空站', dest: 'DEST_L4_LOST',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '1x2', sprite: 'M01_blackhole_watch',
      declWeight: 1.0, realWeight: 1.0, baseValue: 64, moonTicket: 0,
      remarks: [], traits: ['memory_core'], ttl: 0, minShift: 1,
      story: '打包耽误了一小时，寄到地球已迟到七年。'
    },
    {
      id: 'M02', code: 'M-02', name: '旧怀表「夜夜心」×11', cat: 'memory',
      origin: '火星', dest: 'DEST_L4_LOST',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '1x1', sprite: 'M02_moon_watch',
      declWeight: 1.0, realWeight: 0.8, baseValue: 125, moonTicket: 1,
      remarks: [], traits: ['memory_core'], ttl: 0, minShift: 2,
      story: '碧海青天夜夜心。第十一次无人签收。', returnCount: 11
    },
    {
      id: 'M03', code: 'M-03', name: '三百年欠费拨盘电话', cat: 'memory',
      origin: '柯伊伯带', dest: 'DEST_KUIPER',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: 'T4', sprite: 'M03_et_phone',
      declWeight: 3.0, realWeight: 3.0, baseValue: 82, moonTicket: 0,
      remarks: [], traits: ['memory_core'], ttl: 0, minShift: 1,
      story: '想打电话回家，星际漫游费欠了三百年。'
    },
    {
      id: 'M04', code: 'M-04', name: '环形墨渍咖啡杯套组', cat: 'memory',
      origin: '土星环', dest: 'DEST_SATURN',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: 'T4', sprite: 'M04_arrival_cups',
      declWeight: 2.0, realWeight: 2.0, baseValue: 88, moonTicket: 0,
      remarks: ['no_crush'], traits: ['memory_core', 'fragile'], ttl: 0, minShift: 2,
      story: '盯着杯底墨环看两秒就会想起明天的事。'
    },

    // 6. HOMETOWN SNACKS & DAILY
    {
      id: 'R01', code: 'R-01', name: '陈年榴莲味蚯蚓干罐', cat: 'replica',
      origin: '火星', dest: 'DEST_MARS',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '1x3', sprite: 'R01_worm_cans',
      compShape: '1x2', compSprite: 'R01_comp', compCost: 16,
      declWeight: 2.2, realWeight: 2.2, baseValue: 68, moonTicket: 0,
      remarks: [], traits: ['spicy'], ttl: 0, minShift: 1,
      story: '百年陈年风味太冲，开盖熏晕三名海关。'
    },
    {
      id: 'R02', code: 'R-02', name: '“别慌”蓬松大毛巾捆', cat: 'replica',
      origin: '柯伊伯带', dest: 'DEST_KUIPER',
      startSealed: true, sealedShape: '2x3', sealedSprite: 'sealed_2x3',
      shape: '2x3', sprite: 'R02_panic_towel',
      compShape: '1x3', compSprite: 'R02_comp', compCost: 22,
      declWeight: 2.0, realWeight: 2.0, baseValue: 88, moonTicket: 0,
      remarks: [], traits: ['pastry'], ttl: 0, minShift: 1,
      story: '绣着“别慌”的超大毛巾，被当成逃生装备拦截。'
    },
    {
      id: 'R03', code: 'R-03', name: '乱纪元脱水干菜蛇卷', cat: 'replica',
      origin: '柯伊伯带', dest: 'DEST_KUIPER',
      startSealed: true, sealedShape: '2x2', sealedSprite: 'sealed_2x2',
      shape: 'Z4', sprite: 'R03_dehydrated_veg',
      compShape: '1x3', compSprite: 'R03_comp', compCost: 18,
      declWeight: 1.2, realWeight: 1.2, baseValue: 74, moonTicket: 0,
      remarks: [], traits: ['paper', 'pastry'], ttl: 0, minShift: 2,
      story: '写着切勿沾水，一碰冰水就会展开占满整屋。'
    },
    {
      id: 'R04', code: 'R-04', name: '一箱“家乡的风”', cat: 'replica',
      origin: '火星', dest: 'DEST_SUN_BURN',
      startSealed: true, sealedShape: '2x3', sealedSprite: 'sealed_2x3',
      shape: '1x1', sprite: 'R04_wind_empty',
      declWeight: 3.0, realWeight: 0.1, baseValue: 55, scrapBonus: 62, moonTicket: 0,
      remarks: [], traits: ['empty_box', 'paper'], ttl: 0, minShift: 1,
      story: '想寄一阵软风回地球，拆开后只剩空箱。'
    },
    {
      id: 'R05', code: 'R-05', name: '三年值班贴纸保温杯', cat: 'replica',
      origin: '月球背', dest: 'DEST_MARS',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '1x2', sprite: 'R05_miner_thermos',
      declWeight: 1.2, realWeight: 1.2, baseValue: 58, moonTicket: 0,
      remarks: [], traits: ['pastry'], ttl: 0, minShift: 1,
      story: '贴满三年夜班贴纸，收件地址早已迁居。'
    },

    // 7. HIGH-DIM PARADOX
    {
      id: 'X01', code: 'X-01', name: '折叠五维书架袋', cat: 'paradox',
      origin: '深空站', dest: 'DEST_BELT_ISO',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: 'L4', sprite: 'X01_tesseract',
      compShape: 'L3', compSprite: 'X01_comp', compCost: 22,
      declWeight: 1.0, realWeight: 2.5, baseValue: 132, moonTicket: 1,
      remarks: [], traits: ['spatial'], ttl: 0, minShift: 2,
      story: '拆开瞬间弹出整面五维书架，背面一直掉灰。'
    },
    {
      id: 'X02', code: 'X-02', name: '一秒整鸡微波丸', cat: 'paradox',
      origin: '深空站', dest: 'DEST_SATURN',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '2x3', sprite: 'X02_roast_chicken',
      declWeight: 0.2, realWeight: 3.5, baseValue: 118, moonTicket: 1,
      remarks: [], traits: ['hot', 'spatial'], ttl: 0, minShift: 2,
      story: '过月面微波仪瞬间弹成一整盘滚烫烤鸡！'
    },
    {
      id: 'X03', code: 'X-03', name: '闪光健忘长棍手电', cat: 'paradox',
      origin: '柯伊伯带', dest: 'DEST_KUIPER',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '1x3', sprite: 'X03_mib_flash',
      declWeight: 1.5, realWeight: 1.5, baseValue: 96, moonTicket: 0,
      remarks: [], traits: ['magnetic'], ttl: 0, minShift: 3,
      story: '拆箱按了一下闪光键，全家忘了为啥寄的。'
    },
    {
      id: 'X04', code: 'X-04', name: '发光降维贺卡纸片', cat: 'paradox',
      origin: '深空站', dest: 'DEST_BELT_ISO',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '1x1', sprite: 'X04_foil_card',
      declWeight: 0.1, realWeight: 0.1, baseValue: 135, moonTicket: 2,
      remarks: ['solo'], traits: ['paradox'], ttl: 0, minShift: 3,
      story: '海关严禁拆封，怕打开顺手把地球压扁。'
    },
    {
      id: 'X05', code: 'X-05', name: '藏着银河的猫项圈珠', cat: 'paradox',
      origin: '深空站', dest: 'DEST_KUIPER',
      startSealed: true, sealedShape: '1x2', sealedSprite: 'sealed_1x2',
      shape: '1x1', sprite: 'X05_galaxy_collar',
      declWeight: 0.5, realWeight: 0.5, baseValue: 128, moonTicket: 1,
      remarks: ['no_crush'], traits: ['fragile'], ttl: 0, minShift: 2,
      story: '小珠子里装着整条星系，算不清关税直接退回。'
    }
  ];

  const BOX_TYPES = {
    std: {
      id: 'std', name: '标准箱', short: '标箱',
      getDims: (lvl) => [[5, 5], [6, 5], [6, 6], [7, 6]][Math.min(3, lvl || 0)],
      baseMaxWeight: 18, maxCats: 2, soloOnly: false,
      allowIsoMulti: false, coldOnly: false, noCrush: false, noWet: false
    },
    solo_mini: {
      id: 'solo_mini', name: '专送盒', short: '专送',
      getDims: () => [3, 4],
      baseMaxWeight: 14, maxCats: 1, soloOnly: true, soloBonus: 0.25,
      allowIsoMulti: true, coldOnly: false, noCrush: false, noWet: false
    },
    heavy_ore: {
      id: 'heavy_ore', name: '矿运箱', short: '矿运',
      getDims: () => [6, 4],
      baseMaxWeight: 32, maxCats: 3, soloOnly: false,
      allowIsoMulti: false, coldOnly: false, noCrush: true, noWet: false
    },
    cold_chain: {
      id: 'cold_chain', name: '冷链箱', short: '冷链',
      getDims: () => [5, 5],
      baseMaxWeight: 20, maxCats: 2, soloOnly: false,
      allowIsoMulti: false, coldOnly: true, purityExtra: 0.35, noCrush: false, noWet: true
    },
    iso_vault: {
      id: 'iso_vault', name: '隔离箱', short: '隔离',
      getDims: () => [4, 4],
      baseMaxWeight: 22, maxCats: 3, soloOnly: false,
      allowIsoMulti: true, isoOnly: true, moonExtra: 1, coldOnly: false, noCrush: false, noWet: false
    }
  };

  const EVENTS_DB = [
    { id: 'EV_NONE',      tag: '常态值班', weightMod: {} },
    { id: 'EV_MARS_RUSH', tag: '火星特产潮', marsBoost: 2.6 },
    { id: 'EV_COMP_HALF', tag: '压缩半价', compMult: 0.5 },
    { id: 'EV_STRICT',    tag: '海关严查', auditDelta: -1, emptyBonusMult: 2.0 },
    { id: 'EV_OLD_RET',   tag: '旧件回流', forceOld: true }
  ];

  const UPGRADES = [
    {
      id: 'prep_size', name: '整备台扩格', max: 3, costs: [110, 220, 380], cur: 'money',
      stat: (lv) => `${5 + lv}×3 → ${5 + lv + 1}×3`
    },
    {
      id: 'crate_size', name: '货盒扩格', max: 3, costs: [160, 320, 520], cur: 'money',
      stat: (lv) => {
        const s = ['5×5', '6×5', '6×6', '7×6'];
        return `${s[lv]} → ${s[lv + 1]}`;
      }
    },
    {
      id: 'scale_cap', name: '底盘承重', max: 4, costs: [100, 190, 310, 460], cur: 'money',
      stat: (lv) => `+${(lv + 1) * 6}KG`
    },
    {
      id: 'comp_disc', name: '真空降费', max: 3, costs: [120, 230, 380], cur: 'money',
      stat: (lv) => `-${(lv + 1) * 25}%`
    },
    {
      id: 'scrap_val', name: '二手清仓', max: 3, costs: [130, 250, 420], cur: 'money',
      stat: (lv) => `+${(lv + 1) * 12}%`
    },
    {
      id: 'audit_cap', name: '抽检宽容', max: 2, costs: [150, 320], cur: 'money',
      stat: (lv) => `${2 + lv + 1} 格`
    },
    {
      id: 'shield_kit', name: '复合隔板', max: 1, costs: [150], cur: 'money',
      stat: () => '1×1 隔断'
    },
    {
      id: 'dual_box', name: '双盒并行', max: 1, costs: [300], cur: 'money',
      stat: () => '盒A + 盒B'
    },
    {
      id: 'box_solo', name: '专送盒', max: 1, costs: [180], cur: 'money',
      stat: () => '3×4 · +25%'
    },
    {
      id: 'box_heavy', name: '矿运箱', max: 1, costs: [260], cur: 'money',
      stat: () => '6×4 · 减震'
    },
    {
      id: 'box_cold', name: '冷链箱', max: 1, costs: [2], cur: 'moon',
      stat: () => '5×5 · +0.35'
    },
    {
      id: 'box_iso', name: '隔离箱', max: 1, costs: [3], cur: 'moon',
      stat: () => '4×4 · ☾+1'
    },
    {
      id: 'auto_pipe', name: '自动管道', max: 3, costs: [200, 380, 620], cur: 'money',
      stat: (lv) => `+¥${(lv + 1) * 5}/10s`
    }
  ];

  // Declarative Pairwise Rules (evaluated on Crate grid)
  const PAIR_CONFLICTS = [
    { id: 'CF_CRUSH',   rel: 'above', a: 'heavy',       b: 'fragile',     label: '重压碎裂', pen: 0.40, block: false },
    { id: 'CF_MELT',    rel: 'adj',   a: 'cold',        b: 'hot',         label: '冷热化冻', pen: 0.45, block: false },
    { id: 'CF_DEMAG',   rel: 'adj',   a: 'magnetic',    b: 'memory_core', label: '消磁抹除', pen: 0.50, block: false },
    { id: 'CF_EAT',     rel: 'adj',   a: 'bio_live',    b: 'paper',       label: '活体啃噬', pen: 0.50, block: true  },
    { id: 'CF_SPICY',   rel: 'adj',   a: 'spicy',       b: 'pastry',      label: '串味降级', pen: 0.30, block: false },
    { id: 'CF_CORRODE', rel: 'adj',   a: 'corrosive',   b: 'paper',       label: '强酸腐蚀', pen: 0.45, block: true  },
    { id: 'CF_SOAK',    rel: 'adj',   a: 'wet',         b: 'paper',       label: '受潮泡涨', pen: 0.35, block: false }
  ];

  const PAIR_SYNERGIES = [
    { id: 'SY_ANCHOR', rel: 'above', a: 'heavy', b: 'neg_weight', label: '重力锚定', bonus: 0.30 },
    { id: 'SY_FRESH',  rel: 'adj',   a: 'cold',  b: 'cold_lover', label: '冷链保鲜', bonus: 0.40 }
  ];

  function getPlacedCells(item) {
    const base = SHAPES[item.curShape] || SHAPES['1x1'];
    const rotated = rotateCells(base, item.rot || 0);
    return rotated.map(([dc, dr]) => [item.gx + dc, item.gy + dr]);
  }

  function hasTrait(item, trait) {
    return !!(item.traits && item.traits.indexOf(trait) !== -1);
  }

  function hasRemark(item, remark) {
    return !!(item.remarks && item.remarks.indexOf(remark) !== -1);
  }

  function evaluateCrate(box, upgrades) {
    const spec = BOX_TYPES[box.type] || BOX_TYPES.std;
    const [cols, rows] = spec.getDims(upgrades.crate_size || 0);
    const totalCells = cols * rows;
    const extraW = (upgrades.scale_cap || 0) * 6;
    const maxWeight = spec.baseMaxWeight + (box.type === 'heavy_ore' ? Math.round(extraW * 1.5) : extraW);

    const items = box.items.filter(it => !it.isShield);
    const shields = box.items.filter(it => it.isShield);

    if (items.length === 0) {
      return {
        cols, rows, maxWeight, totalWeight: 0, fillRatio: 0, occupiedCells: 0,
        valid: false, blockTags: [], conflicts: [], synergies: [],
        grade: '-', mult: 1, payout: 0, moonGain: 0, tags: []
      };
    }

    // Build cell owner map
    const cellMap = new Map();
    let occupiedCells = 0;
    let totalWeight = 0;
    const itemCenter = new Map();

    for (const it of box.items) {
      const cells = getPlacedCells(it);
      let sx = 0, sy = 0;
      for (const [cx, cy] of cells) {
        cellMap.set(`${cx},${cy}`, it);
        sx += cx + 0.5;
        sy += cy + 0.5;
      }
      itemCenter.set(it.uid, [sx / cells.length, sy / cells.length]);
      occupiedCells += cells.length;
      if (!it.isShield) totalWeight += it.realWeight;
    }

    const fillRatio = occupiedCells / totalCells;
    const blockTags = [];
    const conflicts = [];
    const synergies = [];
    const tags = [];

    if (totalWeight > maxWeight + 0.001) blockTags.push('超重');

    // Check categories & routes
    const cats = new Set();
    const dests = new Set();
    let hasIso = false;
    let hasBurn = false;
    let hasSoloRemark = false;
    let bottomViol = false;

    for (const it of items) {
      cats.add(it.cat);
      dests.add(it.dest);
      const d = DESTINATIONS[it.dest];
      if (d && d.routeType === 'iso') hasIso = true;
      if (d && d.routeType === 'burn') hasBurn = true;
      if (hasRemark(it, 'solo')) hasSoloRemark = true;
      if (spec.coldOnly && it.cat !== 'phase' && it.cat !== 'bio') blockTags.push('限冷鲜');
      if (spec.isoOnly && (!d || d.routeType !== 'iso')) blockTags.push('限隔离');
      if (hasRemark(it, 'bottom_only')) {
        const cells = getPlacedCells(it);
        const touchesBottom = cells.some(([, cy]) => cy === rows - 1);
        if (!touchesBottom) bottomViol = true;
      }
    }

    if (hasBurn) blockTags.push('禁发空废');
    if (bottomViol) blockTags.push('须沉底');
    if (spec.soloOnly && items.length > 1) blockTags.push('限单件');
    if (hasSoloRemark && items.length > 1) blockTags.push('须独发');
    if (hasIso && items.length > 1 && !spec.allowIsoMulti) blockTags.push('隔离禁混');
    if (cats.size > spec.maxCats) blockTags.push(`限${spec.maxCats}类`);

    // Adjacency & vertical stack relations (shields sit in cells so they naturally break adjacency!)
    const adjPairs = new Set();
    const abovePairs = new Set();
    const pairKey = (u1, u2) => (u1 < u2 ? `${u1}|${u2}` : `${u2}|${u1}`);

    for (const it of items) {
      const cells = getPlacedCells(it);
      for (const [cx, cy] of cells) {
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dx, dy] of dirs) {
          const nb = cellMap.get(`${cx + dx},${cy + dy}`);
          if (nb && !nb.isShield && nb.uid !== it.uid) {
            adjPairs.add(pairKey(it.uid, nb.uid));
            if (dy === 1) abovePairs.add(`${it.uid}>${nb.uid}`); // it is directly above nb
          }
        }
      }
    }

    const byUid = new Map(items.map(it => [it.uid, it]));
    let penaltyMult = 1.0;
    let synergyBonus = 0.0;

    // Evaluate conflicts
    for (const rule of PAIR_CONFLICTS) {
      if (rule.id === 'CF_CRUSH' && spec.noCrush) continue;
      if (rule.id === 'CF_SOAK' && spec.noWet) continue;

      if (rule.rel === 'above') {
        for (const k of abovePairs) {
          const [uA, uB] = k.split('>');
          const A = byUid.get(uA), B = byUid.get(uB);
          if (hasTrait(A, rule.a) && (hasTrait(B, rule.b) || (rule.b === 'fragile' && hasRemark(B, 'no_crush')))) {
            conflicts.push({
              id: rule.id, label: rule.label, block: rule.block,
              a: uA, b: uB, p1: itemCenter.get(uA), p2: itemCenter.get(uB)
            });
            penaltyMult *= (1 - rule.pen);
            if (rule.block) blockTags.push(rule.label);
          }
        }
      } else {
        for (const k of adjPairs) {
          const [u1, u2] = k.split('|');
          const A = byUid.get(u1), B = byUid.get(u2);
          const match = (hasTrait(A, rule.a) && hasTrait(B, rule.b)) ||
                        (hasTrait(B, rule.a) && hasTrait(A, rule.b));
          if (match) {
            conflicts.push({
              id: rule.id, label: rule.label, block: rule.block,
              a: u1, b: u2, p1: itemCenter.get(u1), p2: itemCenter.get(u2)
            });
            penaltyMult *= (1 - rule.pen);
            if (rule.block) blockTags.push(rule.label);
          }
        }
      }
    }

    // Evaluate pairwise synergies
    for (const rule of PAIR_SYNERGIES) {
      if (rule.rel === 'above') {
        for (const k of abovePairs) {
          const [uA, uB] = k.split('>');
          const A = byUid.get(uA), B = byUid.get(uB);
          if (hasTrait(A, rule.a) && hasTrait(B, rule.b)) {
            synergies.push({ id: rule.id, label: rule.label, p1: itemCenter.get(uA), p2: itemCenter.get(uB) });
            synergyBonus += rule.bonus;
            tags.push(rule.label);
          }
        }
      } else {
        for (const k of adjPairs) {
          const [u1, u2] = k.split('|');
          const A = byUid.get(u1), B = byUid.get(u2);
          const match = (hasTrait(A, rule.a) && hasTrait(B, rule.b)) ||
                        (hasTrait(B, rule.a) && hasTrait(A, rule.b));
          if (match) {
            synergies.push({ id: rule.id, label: rule.label, p1: itemCenter.get(u1), p2: itemCenter.get(u2) });
            synergyBonus += rule.bonus;
            tags.push(rule.label);
          }
        }
      }
    }

    // Box-level multipliers
    let mult = 1.0;
    let isPure = false;
    let isSamePlanet = false;

    if (items.length === 1 && hasSoloRemark) {
      mult *= 1.50 + (spec.soloBonus || 0);
      tags.push('专送');
    } else if (items.length >= 2 && cats.size === 1) {
      const catObj = CATEGORIES[[...cats][0]];
      const purity = (catObj ? catObj.purityBase : 1.5) + (items.length - 2) * 0.22 + (spec.purityExtra || 0);
      mult *= purity;
      isPure = true;
      tags.push(`纯${catObj.name}`);
    } else if (items.length === 1 && !hasSoloRemark) {
      mult *= 0.88;
    }

    if (items.length >= 2 && dests.size === 1) {
      const dObj = DESTINATIONS[[...dests][0]];
      if (dObj && dObj.bonus > 0) {
        mult *= (1 + dObj.bonus);
        isSamePlanet = true;
        tags.push(`同星${dObj.short}`);
      }
    }

    if (fillRatio >= 0.999) {
      mult *= 1.45;
      tags.push('满格+45%');
    } else if (fillRatio >= 0.72) {
      mult *= 1.20;
      tags.push('紧凑+20%');
    }

    mult = mult * (1 + synergyBonus) * Math.max(0.25, penaltyMult);

    let baseSum = 0;
    let moonGain = spec.moonExtra && items.length > 0 ? spec.moonExtra : 0;
    for (const it of items) {
      const condMult = it.damaged ? 0.55 : 1.0;
      baseSum += it.baseValue * condMult;
      moonGain += (it.moonTicket || 0);
    }
    if (isPure && fillRatio >= 0.72 && conflicts.length === 0) moonGain += 1;

    const payout = Math.max(10, Math.round(baseSum * mult));
    let grade = 'C';
    if (conflicts.length === 0 && (mult >= 2.1 || (isPure && fillRatio >= 0.72))) grade = 'S';
    else if (conflicts.length === 0 && mult >= 1.5) grade = 'A';
    else if (mult >= 1.05) grade = 'B';

    const uniqBlocks = [...new Set(blockTags)];
    return {
      cols, rows, maxWeight, totalWeight: Math.round(totalWeight * 10) / 10,
      fillRatio, occupiedCells,
      valid: uniqBlocks.length === 0,
      blockTags: uniqBlocks,
      conflicts, synergies,
      grade, mult: Math.round(mult * 100) / 100,
      payout, moonGain,
      isPure, isSamePlanet,
      tags: [...new Set(tags)]
    };
  }

  function getShiftQuota(shift) {
    if (shift <= 1) return 6;
    if (shift === 2) return 8;
    if (shift === 3) return 10;
    return Math.min(20, 10 + (shift - 3) * 2);
  }

  global.GAME_DATA = {
    SHAPES,
    SPRITE_ROT_MOD,
    getShapeDims,
    rotateCells,
    getSpriteKey,
    CATEGORIES,
    DESTINATIONS,
    EARTH_CITIES,
    REMARK_LABELS,
    ITEMS_DB,
    BOX_TYPES,
    EVENTS_DB,
    UPGRADES,
    getPlacedCells,
    hasTrait,
    hasRemark,
    evaluateCrate,
    getShiftQuota
  };
})(window);
