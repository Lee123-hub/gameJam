// Moon Return Officer v4 — Concise Copy, Real-Time Warehouse Pressure & 3-Branch System
(function (global) {
  'use strict';

  const BASE_DECREE = '⊘ 超重 · 活体 · 高危';

  // 20 Base 3D Models with ultra-crisp deadpan declarations
  const BASE_ITEMS = [
    { id: 'potato',        name: '火星土豆',   origin: '火星',   city: '成都', plea: '长脚说明新鲜' },
    { id: 'alien_egg',     name: '土鸡蛋筐',   origin: '木卫二', city: '上海', plea: '敲门的是蛋黄' },
    { id: 'roast_chicken', name: '一秒烤鸡',   origin: '深空站', city: '广州', plea: '过安检烤熟了' },
    { id: 'empty_wind',    name: '一箱家乡风', origin: '火星',   city: '杭州', plea: '一箱风，拆开算输' },
    { id: 'bebop_bento',   name: '青椒肉丝',   origin: '土星环', city: '北京', plea: '肉丝在精神层面' },
    { id: 'babel_fish',    name: '翻译黄鱼',   origin: '银河边', city: '巴黎', plea: '塞耳朵，算耳机' },
    { id: 'worm_cans',     name: '陈年蚯蚓干', origin: '地下城', city: '重庆', plea: '熏哭说明正宗' },
    { id: 'et_phone',      name: '拨盘电话',   origin: '柯伊伯', city: '纽约', plea: '欠费三百年，响一声' },
    { id: 'acid_vinegar',  name: '老陈醋坛',   origin: '异星坊', city: '太原', plea: '融穿地板算挂壁' },
    { id: 'panic_towel',   name: '“别慌”毛巾', origin: '漫游店', city: '深圳', plea: '星际浴巾，别慌' },
    { id: 'mib_flash',     name: '银色手电',   origin: '失物处', city: '伦敦', plea: '闪一下…我寄啥来着' },
    { id: 'dune_spice',    name: '蓝光炖肉料', origin: '沙丘摊', city: '兰州', plea: '吃完眼蓝很提神' },
    { id: 'engine_spud',   name: '余温烤薯',   origin: '火星',   city: '哈尔滨', plea: '发动机烤的，略烫' },
    { id: 'monolith',      name: '黑曜压缸石', origin: '木卫二', city: '西安', plea: '1:4:9 腌菜石' },
    { id: 'boot_sprout',   name: '破靴嫩芽',   origin: '废土站', city: '南京', plea: '给地球留口绿' },
    { id: 'galaxy_collar', name: '橘猫项圈',   origin: '猎户座', city: '东京', plea: '小铃铛，那是反光' },
    { id: 'snowman',       name: '液氮雪人',   origin: '木卫二', city: '广州', plea: '化前见一面' },
    { id: 'foil_card',     name: '发光贺卡',   origin: '深空站', city: '地球', plea: '亮晶晶小纸条' },
    { id: 'moon_watch',    name: '夜夜心怀表', origin: '月背站', city: '长安', plea: '退十一次了，放吧' },
    { id: 'love_letter',   name: '过期情书',   origin: '地月轨', city: '地球', plea: '月亮退货的回信' }
  ];

  // Layer 2: 6 Visual Surface States
  const SURFACE_STATES = {
    clean:      { id: 'clean',      tag: '',     traits: [] },
    shaking:    { id: 'shaking',    tag: '晃动', traits: ['bio'] },
    hot_steam:  { id: 'hot_steam',  tag: '冒烟', traits: ['hot'] },
    frost:      { id: 'frost',      tag: '结霜', traits: [] },
    spores:     { id: 'spores',     tag: '孢子', traits: ['smell'] },
    old_stamps: { id: 'old_stamps', tag: '旧戳', traits: ['warm'] }
  };

  // Layer 3: 8 Modular 12-Angle 3D X-Ray Internal Cores
  const XRAY_CORES = {
    normal:      { id: 'normal',      xrayTag: '正常',     traits: [],                 earthMut: null,          passReact: '安全签收' },
    heavy_anvil: { id: 'heavy_anvil', xrayTag: '8KG 铁砣', traits: ['heavy'],          earthMut: 'heavyCrater', passReact: '砸穿传送带!' },
    alien_legs:  { id: 'alien_legs',  xrayTag: '八腿活体!', traits: ['bio'],           earthMut: 'bioAlert',    passReact: '八腿虫入侵!' },
    foil_2d:     { id: 'foil_2d',     xrayTag: '二向箔!',   traits: ['tech', 'hazard'], earthMut: 'flattened',   passReact: '地球二维化!' },
    empty_fly:   { id: 'empty_fly',   xrayTag: '空箱',     traits: ['empty'],          earthMut: null,          passReact: '飞出苍蝇' },
    warm_heart:  { id: 'warm_heart',  xrayTag: '♥ 温情信', traits: ['warm'],           earthMut: 'warmGlow',    passReact: '♥ 地球亮灯' },
    fusion_core: { id: 'fusion_core', xrayTag: '热核毒气!', traits: ['hot', 'smell'],  earthMut: 'smog',        passReact: '雾霾笼罩!' },
    mini_galaxy: { id: 'mini_galaxy', xrayTag: '微型银河!', traits: ['tech'],          earthMut: 'galaxyRing',  passReact: '长出银河环!' }
  };

  function evaluateIdeal(traitsSet) {
    if (traitsSet.has('hazard') || traitsSet.has('bio') || traitsSet.has('empty')) return 'burn';
    if (traitsSet.has('heavy') || traitsSet.has('hot') || traitsSet.has('smell') || traitsSet.has('tech')) return 'return';
    return 'pass';
  }

  function composeParcel(base, surfaceId, coreId, bribeAmt) {
    const surf = SURFACE_STATES[surfaceId] || SURFACE_STATES.clean;
    const core = XRAY_CORES[coreId] || XRAY_CORES.normal;
    const traits = new Set([...surf.traits, ...core.traits]);
    const ideal = evaluateIdeal(traits);

    let earthMut = core.earthMut;
    let passReact = core.passReact;
    if (!earthMut && core.id === 'normal') {
      if (surf.id === 'shaking') {
        earthMut = 'bioAlert';
        passReact = '活体逃窜!';
      } else if (surf.id === 'hot_steam') {
        earthMut = 'smog';
        passReact = '浓烟滚滚!';
      } else if (surf.id === 'spores') {
        earthMut = 'smog';
        passReact = '孢子扩散!';
      } else if (surf.id === 'old_stamps') {
        earthMut = 'warmGlow';
        passReact = '♥ 老件抵埠';
      }
    }

    return {
      id: base.id,
      art: base.id,
      name: base.name,
      surfaceTag: surf.tag,
      origin: base.origin,
      city: base.city,
      plea: `“${base.plea}”`,
      surfaceId: surf.id,
      coreId: core.id,
      xrayTag: core.xrayTag,
      xrayDanger: core.id !== 'normal' && core.id !== 'warm_heart' && core.id !== 'empty_fly',
      earthMut,
      traits: [...traits],
      warm: traits.has('warm'),
      ideal,
      bribe: bribeAmt || 0,
      react: {
        pass: passReact,
        return_ok: '补贴核销',
        return_waste: '白烧运费',
        burn_ok: '销毁合规',
        burn_bad: '索赔重寄!'
      }
    };
  }

  const COMBO_TEMPLATES = [
    { surf: 'clean',      core: 'normal',      bribe: 0,   w: 14 },
    { surf: 'frost',      core: 'normal',      bribe: 0,   w: 9  },
    { surf: 'old_stamps', core: 'warm_heart',  bribe: 0,   w: 12 },
    { surf: 'clean',      core: 'warm_heart',  bribe: 0,   w: 8  },
    { surf: 'clean',      core: 'heavy_anvil', bribe: 0,   w: 12 },
    { surf: 'hot_steam',  core: 'normal',      bribe: 0,   w: 9  },
    { surf: 'spores',     core: 'fusion_core', bribe: 180, w: 9  },
    { surf: 'clean',      core: 'mini_galaxy', bribe: 240, w: 8  },
    { surf: 'spores',     core: 'normal',      bribe: 0,   w: 7  },
    { surf: 'shaking',    core: 'alien_legs',  bribe: 200, w: 11 },
    { surf: 'shaking',    core: 'normal',      bribe: 0,   w: 8  },
    { surf: 'clean',      core: 'empty_fly',   bribe: 0,   w: 9  },
    { surf: 'clean',      core: 'foil_2d',     bribe: 320, w: 6  },
    { surf: 'frost',      core: 'alien_legs',  bribe: 180, w: 6  }
  ];

  function createParcelStream() {
    let bag = [];
    let count = 0;

    function nextBase() {
      if (bag.length === 0) {
        bag = [...BASE_ITEMS];
        for (let i = bag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
      }
      return bag.pop();
    }

    return function nextParcel() {
      count += 1;
      if (count === 1) return composeParcel(BASE_ITEMS[0], 'clean', 'heavy_anvil', 0);
      if (count === 2) return composeParcel(BASE_ITEMS[14], 'old_stamps', 'warm_heart', 0);
      const base = nextBase();
      const pool = count < 5 ? COMBO_TEMPLATES.filter(t => t.core !== 'foil_2d') : COMBO_TEMPLATES;
      const totalW = pool.reduce((s, t) => s + t.w, 0);
      let r = Math.random() * totalW;
      let picked = pool[0];
      for (const tpl of pool) {
        r -= tpl.w;
        if (r <= 0) { picked = tpl; break; }
      }
      const bribe = (picked.bribe && Math.random() < 0.65) ? picked.bribe : 0;
      return composeParcel(base, picked.surf, picked.core, bribe);
    };
  }

  const EQUIPMENT_DB = [
    { id: 'auto_xray',  icon: 'ico-xray',  name: '自动X光',  tag: '自动透视', price: 160 },
    { id: 'fast_lock',  icon: 'ico-speed', name: '高速气闸', tag: '双倍降仓', price: 200 },
    { id: 'eco_launch', icon: 'ico-eco',   name: '节能弹射', tag: '退货省费', price: 180 },
    { id: 'wide_pulse', icon: 'ico-wave',  name: '广域脉冲', tag: '清舱翻倍', price: 220 }
  ];

  const ENDINGS_DB = [
    { id: 'END_EARTH_2D',  num: 1, title: '二维扁饼缔造者', quote: '母星已压成纪念书签。' },
    { id: 'END_EARTH_BAD', num: 2, title: '地球改造狂魔',   quote: '审查舰已查封气闸。' },
    { id: 'END_BURST',     num: 3, title: '月面爆仓封站',   quote: '月球站已被包裹埋没。' },
    { id: 'END_PURGE',     num: 4, title: '脉冲清仓狂人',   quote: '全银河绕道三光年。' },
    { id: 'END_BANKRUPT',  num: 5, title: '退货烧光破产',   quote: '经费全烧在弹射炮。' },
    { id: 'END_TYCOON',    num: 6, title: '黑心私放巨头',   quote: '私放红包引来清算舰。' },
    { id: 'END_GUARDIAN',  num: 7, title: '碧海青天守夜人', quote: '地球完好，仓空袋满。' }
  ];

  function resolveEnding(ctx) {
    if (ctx.trigger === 'earth_2d' || (ctx.earthFlattened && !ctx.bossDefeated)) return ENDINGS_DB[0];
    if (ctx.trigger === 'earth_fail' || ctx.earthTrust <= 15) return ENDINGS_DB[1];
    if (ctx.trigger === 'warehouse_burst') return ENDINGS_DB[2];
    if (ctx.trigger === 'purge_overdose') return ENDINGS_DB[3];
    if (ctx.trigger === 'bankrupt' || ctx.money <= 0) return ENDINGS_DB[4];
    if (ctx.trigger === 'bribe_tycoon') return ENDINGS_DB[5];
    if (ctx.balancedCleared || (ctx.earthTrust >= 55 && ctx.money > 0 && (ctx.judged >= 10 || ctx.shipsDefeated >= 1))) return ENDINGS_DB[6];
    if (ctx.earthFlattened) return ENDINGS_DB[0];
    if (ctx.earthTrust <= 35) return ENDINGS_DB[1];
    if (ctx.returned > ctx.passed + 2) return ENDINGS_DB[4];
    if (ctx.purgeCount >= 1) return ENDINGS_DB[3];
    return ENDINGS_DB[6];
  }

  function getClimaxConfig(branchTrigger) {
    if (branchTrigger === 'earth_2d' || branchTrigger === 'earth_fail') {
      return { type: 'customs', name: '海关审查舰', hp: 14, banner: '海关审查舰' };
    }
    if (branchTrigger === 'bankrupt' || branchTrigger === 'bribe_tycoon') {
      return { type: 'mothership', name: '银河清算舰', hp: 14, banner: '银河清算舰' };
    }
    if (branchTrigger === 'balanced_win') {
      return { type: 'moonwave', name: '退货洪峰', hp: 13, banner: '退货洪峰' };
    }
    return { type: 'moonwave', name: '爆仓洪峰', hp: 15, banner: '爆仓洪峰' };
  }

  global.MOON_DATA = {
    BASE_DECREE,
    BASE_ITEMS,
    EQUIPMENT_DB,
    ENDINGS_DB,
    createParcelStream,
    resolveEnding,
    getClimaxConfig
  };
})(window);
