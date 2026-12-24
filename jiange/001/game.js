// Moon Return Officer v4 — Real-Time Warehouse Pressure, Parcel Mountain, In-Run Equipment & 3 Main Story Branches
(function (global) {
  'use strict';

  const D = global.MOON_DATA;
  const ART = global.LUNAR_ART;
  const sfx = new global.SoundEngine();

  const STORAGE_KEY = 'moon_officer_v4_endings';
  function loadUnlockedEndings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }
  function unlockEnding(id) {
    const arr = loadUnlockedEndings();
    if (!arr.includes(id)) {
      arr.push(id);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); } catch {}
    }
    return arr;
  }

  const $ = (id) => document.getElementById(id);
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function makeSvgIcon(id, cls = 'px-ico') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `#${id}`);
    svg.appendChild(use);
    return svg;
  }

  const DOM = {
    viewStart: $('view-start'),
    viewPlay: $('view-play'),
    startPorthole: $('start-porthole'),
    startDex: $('start-dex'),
    btnStart: $('btn-start'),

    hudTopNormal: $('hud-top-normal'),
    hudTopAction: $('hud-top-action'),
    hudWhRow: $('hud-wh-row'),
    hudShieldRow: $('hud-shield-row'),
    hudMoney: $('hud-money'),
    hudMoneyVal: $('hud-money-val'),
    icoEarthWrap: $('ico-earth-wrap'),
    trackEarth: $('track-earth'),
    barEarth: $('bar-earth'),
    icoWhWrap: $('ico-wh-wrap'),
    trackWh: $('track-wh'),
    barWh: $('bar-wh'),
    whPct: $('wh-pct'),

    actTimer: $('act-timer'),
    actKo: $('act-ko'),
    actHpPips: $('act-hp-pips'),

    btnShop: $('btn-shop'),
    btnMute: $('btn-mute'),
    muteUse: $('mute-use'),

    decreeBar: $('decree-bar'),
    decreeText: $('decree-text'),

    airlockWrap: $('airlock-wrap'),
    airlockCanvas: $('airlock-canvas'),
    xrayChip: $('xray-chip'),
    xrayText: $('xray-text'),
    verdictToast: $('verdict-toast'),
    vtHead: $('vt-head'),
    vtQuote: $('vt-quote'),
    vtDeltas: $('vt-deltas'),

    intercomBar: $('intercom-bar'),
    icName: $('ic-name'),
    icSurf: $('ic-surf'),
    icRoute: $('ic-route'),
    icPlea: $('ic-plea'),
    btnBribe: $('btn-bribe'),
    bribeVal: $('bribe-val'),

    dispatchDeck: $('dispatch-deck'),
    btnXray: $('btn-xray'),
    btnPurge: $('btn-purge'),
    purgeCostWrap: $('purge-cost-wrap'),
    purgeCost: $('purge-cost'),
    gatePass: $('gate-pass'),
    gateBurn: $('gate-burn'),
    gateReturn: $('gate-return'),
    returnCost: $('return-cost'),

    raidDeck: $('raid-deck'),
    btnShock: $('btn-shock'),
    shockLbl: $('shock-lbl'),
    btnWhack: $('btn-whack'),

    dlgShop: $('dlg-shop'),
    shopMoney: $('shop-money'),
    shopList: $('shop-list'),
    btnShopClose: $('btn-shop-close'),

    dlgEnding: $('dlg-ending'),
    endDex: $('end-dex'),
    endBody: $('end-body'),
    btnReplay: $('btn-replay')
  };

  const state = {
    started: false,
    mode: 'title', // title | dispatch | verdict | purge | climax | ended
    nextParcelFn: null,
    curCase: null,

    // Core Iron-Triangle State (No shift or parcel-count progress!)
    money: 180,
    earthTrust: 65,     // 0..100 (<=30% red orbital alert, <=0% Earth Branch!)
    warehouse: 16,      // 0..100 real-time rising pressure (>=75% unlocks Purge, >=100% Burst Branch!)
    dutySec: 0,         // active sorting seconds (gently escalates warehouse inflow speed)
    branchTrigger: null,
    earth2dHandled: false,
    nextPurgeBossAt: 3,
    nextBribeBossAt: 2,
    nextBalancedAt: 18,

    // Purchased Equipment
    equip: new Set(),

    // Persistent Real-Time Earth Mutations
    earthMutations: {
      flattened: false, bioAlert: 0, smog: 0,
      galaxyRing: false, heavyCrater: 0, warmGlow: 0
    },
    earthImpact: null,
    earthFlights: [],
    flightTrails: [],
    flightLaneIdx: 0,

    // 3D Turntable & X-Ray
    turntableYaw: 0.4,
    spinVel: 0,
    spinDrag: null,
    xrayActive: false,
    xrayProg: 0,
    xrayRevealed: false,
    parcelAnim: null,
    hatchOpen: 0,
    cannonGlow: 0,
    passGlow: 0,
    parcelHiddenDuringVerdict: false,
    verdictTimer: 0,
    pendingBranch: null,

    // Pulse Purge / Branch Climax Wave
    actionTime: 0,
    shieldHp: 3,
    shieldMax: 3,
    shockCharge: 0,
    combo: 0,
    comboTimer: 0,
    spawnAcc: 0,
    projectiles: [],
    reflected: [],
    boss: null,

    // Visual Juice
    shake: 0,
    flashColor: null,
    flashAlpha: 0,
    particles: [],
    popups: [],
    pulseBeam: null,
    lastTick: 0,
    timeSec: 0,

    stats: {
      judged: 0, passed: 0, returned: 0, burned: 0,
      bribes: 0, warmPassed: 0, purgeCount: 0,
      earthFlattened: false, clearedKOs: 0, shipsDefeated: 0, balancedCleared: false
    }
  };

  function getReturnCost() {
    return state.equip.has('eco_launch') ? 15 : 40;
  }

  function getPurgeCost() {
    return state.equip.has('eco_launch') ? 0 : 30;
  }

  function drawStartPorthole() {
    const c = DOM.startPorthole;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const S = 48;
    const off = document.createElement('canvas');
    off.width = S; off.height = S;
    const g = off.getContext('2d');
    g.fillStyle = '#090E1A'; g.fillRect(0, 0, S, S);
    g.fillStyle = '#2B3A52'; g.fillRect(2, 2, S - 4, S - 4);
    g.fillStyle = '#0E1525'; g.fillRect(6, 6, S - 12, S - 12);
    g.fillStyle = '#7A90AD';
    [[4, 4], [S - 6, 4], [4, S - 6], [S - 6, S - 6]].forEach(([x, y]) => g.fillRect(x, y, 2, 2));
    for (let y = -11; y <= 11; y++) {
      for (let x = -11; x <= 11; x++) {
        if (x * x + y * y <= 121 && (x - 4) * (x - 4) + (y + 2) * (y + 2) > 78) {
          g.fillStyle = (x < 0) ? '#F5CA69' : '#D9A441';
          g.fillRect(23 + x, 24 + y, 1, 1);
        }
      }
    }
    g.fillStyle = '#D6453A';
    g.fillRect(26, 22, 10, 3); g.fillRect(33, 19, 3, 9); g.fillRect(36, 21, 2, 5);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(off, 0, 0, S, S, 0, 0, c.width, c.height);
  }

  function updateStartDex() {
    const u = loadUnlockedEndings();
    if (u.length > 0) {
      DOM.startDex.textContent = `${u.length}/${D.ENDINGS_DB.length}`;
      DOM.startDex.hidden = false;
    } else {
      DOM.startDex.hidden = true;
    }
  }

  function getEarthPos(w, h) { return { x: Math.floor(w * 0.5), y: Math.floor(h * 0.22) }; }
  function getAirlockPos(w, h) { return { x: Math.floor(w * 0.5), y: Math.floor(h * 0.67) }; }

  // ===== RUN LIFECYCLE =====
  function startNewRun() {
    state.nextParcelFn = D.createParcelStream();
    state.money = 180;
    state.earthTrust = 65;
    state.warehouse = 16;
    state.dutySec = 0;
    state.branchTrigger = null;
    state.earth2dHandled = false;
    state.nextPurgeBossAt = 3;
    state.nextBribeBossAt = 2;
    state.nextBalancedAt = 18;
    state.pendingBranch = null;
    state.equip = new Set();
    state.earthMutations = {
      flattened: false, bioAlert: 0, smog: 0,
      galaxyRing: false, heavyCrater: 0, warmGlow: 0
    };
    state.earthImpact = null;
    state.earthFlights = [];
    state.flightTrails = [];
    state.flightLaneIdx = 0;
    state.spinVel = 0;
    state.particles = [];
    state.popups = [];
    state.projectiles = [];
    state.reflected = [];
    state.boss = null;
    state.hatchOpen = 0;
    state.cannonGlow = 0;
    state.passGlow = 0;
    state.parcelHiddenDuringVerdict = false;
    state.shake = 0;
    state.stats = {
      judged: 0, passed: 0, returned: 0, burned: 0,
      bribes: 0, warmPassed: 0, purgeCount: 0,
      earthFlattened: false, clearedKOs: 0, shipsDefeated: 0, balancedCleared: false
    };
    enterDispatchView();
    loadNextParcel();
  }

  function enterDispatchView() {
    state.mode = 'dispatch';
    DOM.hudTopNormal.hidden = false;
    DOM.hudTopAction.hidden = true;
    DOM.hudWhRow.hidden = false;
    DOM.hudShieldRow.hidden = true;
    DOM.btnShop.hidden = false;
    DOM.intercomBar.hidden = false;
    DOM.dispatchDeck.hidden = false;
    DOM.raidDeck.hidden = true;
    DOM.verdictToast.hidden = true;
    updateUI();
  }

  function loadNextParcel() {
    state.curCase = state.nextParcelFn();
    state.mode = 'dispatch';
    state.parcelHiddenDuringVerdict = false;
    state.xrayActive = state.equip.has('auto_xray');
    state.xrayProg = 0;
    state.xrayRevealed = false;
    state.parcelAnim = {
      type: 'enter', t: 0, dur: 0.28,
      art: state.curCase.art, coreId: state.curCase.coreId, surfaceId: state.curCase.surfaceId
    };
    DOM.verdictToast.hidden = true;
    DOM.xrayChip.hidden = true;
    DOM.xrayChip.classList.remove('is-danger');
    // Snappy thermal-printer slip-in pulse on the inset manifest card
    DOM.intercomBar.classList.remove('is-slip');
    void DOM.intercomBar.offsetWidth;
    DOM.intercomBar.classList.add('is-slip');
    if (state.xrayActive) sfx.playXray();
    updateUI();
  }

  function launchToEarth(c, ap, ep, w, h, isHazard) {
    // Cycle across 3 distinct orbital trajectories (Left High, Center Direct, Right Slingshot)
    const lanes = [
      { cx: w * 0.10, cy: h * 0.42, ox: -16, oy: 4 },
      { cx: w * 0.42, cy: h * 0.44, ox: 0,   oy: 12 },
      { cx: w * 0.90, cy: h * 0.42, ox: 16,  oy: 4 }
    ];
    const lane = lanes[state.flightLaneIdx % lanes.length];
    state.flightLaneIdx += 1;
    const sx = ap.x, sy = ap.y - 6;
    const ex = ep.x + lane.ox, ey = ep.y + lane.oy;
    const color = isHazard ? '#D6453A' : (c.warm ? '#F5CA69' : '#7A90AD');
    state.earthFlights.push({
      art: c.art, sx, sy, cx: lane.cx, cy: lane.cy, ex, ey,
      t: 0, dur: 0.56, mut: c.earthMut, color
    });
    state.flightTrails.push({ sx, sy, cx: lane.cx, cy: lane.cy, ex, ey, life: 0.95, maxLife: 0.95, color });
    state.passGlow = 1.0;
    state.parcelHiddenDuringVerdict = true;
    spawnParticles(18, ap.y, 12, ['#EFECE3', '#7A90AD', color], 140);
  }

  function spawnParticles(x, y, count, colors, speed = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.85) * speed;
      state.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
        size: 3 + Math.floor(Math.random() * 4),
        color: colors[i % colors.length],
        life: 0.35 + Math.random() * 0.4
      });
    }
  }

  function spawnPopup(text, x, y, color = '#F5CA69') {
    state.popups.push({ text, x, y, vy: -50, life: 0.72, color });
  }

  function applyEarthMutation(mutKey, ex, ey) {
    if (!mutKey) {
      state.earthImpact = { t: 0, dur: 0.45, color: '#EFECE3' };
      spawnParticles(ex, ey, 14, ['#EFECE3', '#7A90AD'], 130);
      return;
    }
    let col = '#D6453A';
    if (mutKey === 'flattened') {
      state.earthMutations.flattened = true;
      state.stats.earthFlattened = true;
      state.shake = 18;
      col = '#D6453A';
      spawnPopup('2D!', ex, ey - 32, '#D6453A');
    } else if (mutKey === 'bioAlert') {
      state.earthMutations.bioAlert += 1;
      state.shake = 12;
      col = '#D6453A';
      spawnPopup('虫害!', ex, ey - 32, '#D6453A');
    } else if (mutKey === 'smog') {
      state.earthMutations.smog += 1;
      state.shake = 9;
      col = '#D9A441';
      spawnPopup('雾霾!', ex, ey - 32, '#D9A441');
    } else if (mutKey === 'galaxyRing') {
      state.earthMutations.galaxyRing = true;
      state.shake = 10;
      col = '#F5CA69';
      spawnPopup('银河环!', ex, ey - 32, '#F5CA69');
    } else if (mutKey === 'heavyCrater') {
      state.earthMutations.heavyCrater += 1;
      state.shake = 14;
      col = '#D6453A';
      spawnPopup('砸穿!', ex, ey - 32, '#F5CA69');
    } else if (mutKey === 'warmGlow') {
      state.earthMutations.warmGlow += 1;
      col = '#F5CA69';
      spawnPopup('♥', ex, ey - 32, '#F5CA69');
    }
    state.earthImpact = { t: 0, dur: 0.55, color: col };
    spawnParticles(ex, ey, 24, [col, '#F5CA69', '#EFECE3'], 190);
  }

  function checkStoryBranchTrigger() {
    if (state.stats.earthFlattened && !state.earth2dHandled) return 'earth_2d';
    if (state.earthTrust <= 0) return 'earth_fail';
    if (state.warehouse >= 100) return 'warehouse_burst';
    if (state.stats.purgeCount >= state.nextPurgeBossAt) return 'purge_overdose';
    if (state.money <= 0) return 'bankrupt';
    if (state.stats.bribes >= state.nextBribeBossAt && state.money >= 650) return 'bribe_tycoon';
    if (state.stats.judged >= state.nextBalancedAt && state.earthTrust >= 55 && state.money > 0 && state.warehouse < 95) {
      return 'balanced_win';
    }
    return null;
  }

  // ===== DISPATCH =====
  function toggleXray() {
    if (state.mode !== 'dispatch' || !state.curCase) return;
    state.xrayActive = !state.xrayActive;
    if (state.xrayActive) {
      state.xrayProg = 0;
      sfx.playXray();
    } else {
      sfx.playClick(340);
      DOM.xrayChip.hidden = true;
    }
    updateUI();
  }

  function calcPassEarthDelta(c) {
    if (c.traits.includes('hazard')) return -50;
    if (c.traits.includes('bio')) return -26;
    if (c.traits.includes('heavy') || c.traits.includes('hot') || c.traits.includes('smell') || c.traits.includes('tech')) return -18;
    if (c.traits.includes('empty')) return -6;
    if (c.warm) return 12;
    return 6;
  }

  function executeDispatch(action) {
    if (state.mode !== 'dispatch' || !state.curCase) return;
    const c = state.curCase;
    state.mode = 'verdict';
    state.xrayActive = false;
    DOM.xrayChip.hidden = true;
    state.stats.judged += 1;

    const w = DOM.airlockCanvas.width || 380;
    const h = DOM.airlockCanvas.height || 380;
    const ep = getEarthPos(w, h);
    const ap = getAirlockPos(w, h);
    const whDrop = state.equip.has('fast_lock') ? 24 : 15;

    let head = '', quote = '', isWarn = false;
    let dEarth = 0, dWh = -whDrop, dMoney = 0;

    if (action === 'bribe' && c.bribe) {
      state.stats.passed += 1;
      state.stats.bribes += 1;
      sfx.playBribe();
      launchToEarth(c, ap, ep, w, h, true);
      state.parcelAnim = null;
      head = '私放';
      quote = c.react.pass;
      dMoney = c.bribe;
      dEarth = Math.min(-18, calcPassEarthDelta(c));
      isWarn = true;
    } else if (action === 'pass') {
      state.stats.passed += 1;
      if (c.warm) state.stats.warmPassed += 1;
      sfx.playEarthTube();
      launchToEarth(c, ap, ep, w, h, c.ideal !== 'pass');
      state.parcelAnim = null;
      head = `放行 · ${c.city}`;
      quote = c.react.pass;
      dEarth = calcPassEarthDelta(c);
      if (c.ideal === 'pass') {
        dMoney = 90;
      } else {
        dMoney = c.traits.includes('empty') ? 20 : 30;
        isWarn = true;
      }
    } else if (action === 'return') {
      state.stats.returned += 1;
      const cost = getReturnCost();
      sfx.playCatapult();
      state.parcelAnim = { type: 'return', t: 0, dur: 0.38, art: c.art, coreId: c.coreId, surfaceId: c.surfaceId };
      state.cannonGlow = 0.7;
      state.shake = 7;
      spawnParticles(ap.x + 50, ap.y, 16, ['#D9A441', '#F5CA69', '#D6453A']);
      if (c.ideal === 'return') {
        dMoney = 55 - cost;
        dEarth = 0;
        head = '退货';
        quote = c.react.return_ok;
      } else if (c.ideal === 'burn') {
        // Safely kept hazard/bio/empty off Earth: pays fuel, zero Earth penalty!
        dMoney = -cost;
        dEarth = 0;
        head = '退回禁品';
        quote = '已挡在地球外';
      } else {
        // Unnecessary return of an innocent parcel burns fuel and disappoints Earth recipient
        dMoney = -cost;
        dEarth = -4;
        isWarn = true;
        head = '误退';
        quote = c.react.return_waste;
      }
    } else if (action === 'burn') {
      state.stats.burned += 1;
      sfx.playSolarDrop();
      state.parcelAnim = { type: 'burn', t: 0, dur: 0.42, art: c.art, coreId: c.coreId, surfaceId: c.surfaceId };
      state.hatchOpen = 1.0;
      state.shake = 12;
      state.flashColor = '#D6453A';
      state.flashAlpha = 0.25;
      spawnParticles(ap.x, h - 22, 24, ['#D6453A', '#F5CA69', '#EFECE3'], 220);
      if (c.ideal === 'burn') {
        dMoney = 75; dEarth = 3; dWh = -(whDrop + 2);
        head = '焚毁';
        quote = c.react.burn_ok;
      } else if (c.ideal === 'return') {
        // Safely incinerated a returnable contraband item: modest credit, zero Earth penalty!
        dMoney = 25; dEarth = 0;
        head = '销毁禁品';
        quote = '安全处理';
      } else {
        // Burned an innocent normal/warm parcel -> fine, Earth anger, angry re-shipment!
        dMoney = -60; dEarth = c.warm ? -12 : -10; dWh = 8;
        isWarn = true;
        head = '误烧';
        quote = c.react.burn_bad;
      }
    }

    state.money = Math.max(0, state.money + dMoney);
    state.earthTrust = Math.max(0, Math.min(100, state.earthTrust + dEarth));
    state.warehouse = Math.max(0, Math.min(100, state.warehouse + dWh));

    // If releasing foil_2d, flag flattened immediately for branch detection after flight lands
    const willFlatten = (action === 'pass' || action === 'bribe') && c.earthMut === 'flattened';
    if (willFlatten) state.stats.earthFlattened = true;

    DOM.vtHead.textContent = head;
    DOM.vtQuote.textContent = quote;
    DOM.vtDeltas.innerHTML = '';
    const deltaSpecs = [];
    if (dMoney) deltaSpecs.push({ ico: 'ico-coin', val: `${dMoney > 0 ? '+' : ''}${dMoney}`, good: dMoney > 0 });
    if (dEarth) deltaSpecs.push({ ico: 'ico-earth', val: `${dEarth > 0 ? '+' : ''}${dEarth}`, good: dEarth > 0 });
    if (dWh) deltaSpecs.push({ ico: 'ico-boxes', val: `${dWh > 0 ? '+' : ''}${Math.round(dWh)}%`, good: dWh < 0 });
    for (const ds of deltaSpecs) {
      const span = document.createElement('span');
      span.className = 'vt-delta-item ' + (ds.good ? 'is-pos' : 'is-neg');
      span.appendChild(makeSvgIcon(ds.ico, 'px-ico px-ico-xs'));
      const txt = document.createElement('span');
      txt.textContent = ds.val;
      span.appendChild(txt);
      DOM.vtDeltas.appendChild(span);
    }
    DOM.verdictToast.className = 'verdict-toast' + (isWarn ? ' is-red' : '');
    DOM.verdictToast.hidden = false;

    state.pendingBranch = checkStoryBranchTrigger();
    state.verdictTimer = 1.25;
    updateUI();
  }

  function advanceAfterVerdict() {
    if (state.mode !== 'verdict') return;
    state.verdictTimer = 0;
    DOM.verdictToast.hidden = true;
    const br = state.pendingBranch || checkStoryBranchTrigger();
    state.pendingBranch = null;
    if (br) {
      // Settle any in-flight parcels immediately before starting climax
      while (state.earthFlights.length > 0) {
        const f = state.earthFlights.shift();
        applyEarthMutation(f.mut, f.ex, f.ey);
      }
      triggerBranchClimax(br);
    } else {
      loadNextParcel();
    }
  }

  // ===== PULSE PURGE & BRANCH CLIMAX =====
  function triggerManualPurge() {
    if (state.mode !== 'dispatch' || state.warehouse < 75) return;
    const cost = getPurgeCost();
    state.money = Math.max(0, state.money - cost);
    state.stats.purgeCount += 1;
    startActionWave('purge', 10, '紧急清舱');
  }

  function triggerBranchClimax(trigger) {
    state.branchTrigger = trigger;
    const cfg = D.getClimaxConfig(trigger);
    const scaledHp = cfg.hp + state.stats.shipsDefeated * 3;
    startActionWave('climax', 22, cfg.banner);
    state.boss = { type: cfg.type, name: cfg.name, hp: scaledHp, maxHp: scaledHp, hitFlash: 0 };
  }

  function startActionWave(modeType, duration, bannerText) {
    state.mode = modeType;
    state.actionTime = duration;
    state.shieldMax = 3 + (state.equip.has('wide_pulse') ? 2 : 0);
    state.shieldHp = state.shieldMax;
    state.shockCharge = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.spawnAcc = 0;
    state.projectiles = [];
    state.reflected = [];
    state.boss = null;
    state.xrayActive = false;
    DOM.xrayChip.hidden = true;
    DOM.verdictToast.hidden = true;

    sfx.playSiren();
    state.shake = 15;
    state.flashColor = '#D6453A';
    state.flashAlpha = 0.38;

    DOM.hudTopNormal.hidden = true;
    DOM.hudTopAction.hidden = false;
    DOM.hudWhRow.hidden = true;
    DOM.hudShieldRow.hidden = false;
    DOM.btnShop.hidden = true;
    DOM.intercomBar.hidden = true;
    DOM.dispatchDeck.hidden = true;
    DOM.raidDeck.hidden = false;
    DOM.decreeBar.classList.add('is-alert');
    DOM.decreeText.textContent = bannerText;

    spawnWaveTarget();
    spawnWaveTarget();
    updateUI();
  }

  function spawnWaveTarget() {
    if (state.projectiles.length >= 6) return;
    const base = D.BASE_ITEMS[Math.floor(Math.random() * D.BASE_ITEMS.length)];
    const kind = (state.mode === 'purge' || Math.random() < 0.72) ? 'parcel' : 'drone';
    state.projectiles.push({
      kind, art: base.id,
      nx: 0.16 + Math.random() * 0.68,
      z: state.mode === 'climax' ? 0.22 : 0.08,
      speed: 0.29 + Math.random() * 0.15,
      wobble: Math.random() * Math.PI * 2
    });
  }

  function zapTargetAt(idx, sx, sy) {
    const t = state.projectiles[idx];
    state.projectiles.splice(idx, 1);
    state.stats.clearedKOs += 1;
    state.combo += 1;
    state.comboTimer = 1.6;
    state.shockCharge = Math.min(5, state.shockCharge + 1);
    state.money += 15;
    if (state.mode === 'purge') {
      state.warehouse = Math.max(8, state.warehouse - 5);
    }
    state.shake = 8;
    sfx.playWhack(state.combo);

    const w = DOM.airlockCanvas.width || 380;
    const h = DOM.airlockCanvas.height || 380;
    spawnParticles(sx, sy, 14, ['#F5CA69', '#D6453A', '#EFECE3'], 220);
    spawnPopup(state.combo >= 3 ? `×${state.combo}!` : '+¥15', sx, sy - 16, state.combo >= 3 ? '#D6453A' : '#F5CA69');

    if (state.mode === 'climax' && state.boss) {
      state.reflected.push({ x: sx, y: sy, tx: w * 0.5, ty: h * 0.24, t: 0, dur: 0.24, art: t.art, toBoss: true });
    } else {
      const dir = sx < w * 0.5 ? -1 : 1;
      state.reflected.push({ x: sx, y: sy, tx: sx + dir * 240, ty: sy - 180, t: 0, dur: 0.35, art: t.art, toBoss: false });
    }
    updateUI();
  }

  function damageBoss(dmg) {
    if (!state.boss || state.mode !== 'climax') return;
    state.boss.hp = Math.max(0, state.boss.hp - dmg);
    state.boss.hitFlash = 0.18;
    state.shake = 14;
    sfx.playBossHit();
    const w = DOM.airlockCanvas.width || 380, h = DOM.airlockCanvas.height || 380;
    spawnParticles(w * 0.5, h * 0.24, 18, ['#F5CA69', '#D6453A', '#EFECE3'], 240);
    spawnPopup(`-${dmg}`, w * 0.5 + (Math.random() * 40 - 20), h * 0.18, '#D6453A');

    if (state.boss.hp <= 0) {
      state.stats.shipsDefeated += 1;
      state.money += 220;
      sfx.playVictory();
      state.flashColor = '#F5CA69';
      state.flashAlpha = 0.55;
      spawnParticles(w * 0.5, h * 0.24, 46, ['#F5CA69', '#D6453A', '#EFECE3'], 320);
      finishActionWave(true);
    }
  }

  function actionPulse(clickX, clickY) {
    if (state.mode !== 'purge' && state.mode !== 'climax') return;
    const w = DOM.airlockCanvas.width || 380, h = DOM.airlockCanvas.height || 380;
    const radius = state.equip.has('wide_pulse') ? 132 : 80;

    if (typeof clickX === 'number' && typeof clickY === 'number') {
      state.pulseBeam = { x: clickX, y: clickY, t: 0, dur: 0.18 };
      let hitAny = false;
      for (let i = state.projectiles.length - 1; i >= 0; i--) {
        const t = state.projectiles[i];
        const tx = t.nx * w, ty = h * (0.24 + t.z * 0.58);
        if (Math.hypot(tx - clickX, ty - clickY) < radius) {
          zapTargetAt(i, tx, ty);
          hitAny = true;
          if (!state.equip.has('wide_pulse')) break;
        }
      }
      if (!hitAny && state.mode === 'climax' && state.boss && clickY < h * 0.42) { damageBoss(1); return; }
      if (!hitAny) { sfx.playClick(260); spawnParticles(clickX, clickY, 5, ['#7A90AD'], 90); }
      return;
    }

    if (state.projectiles.length > 0) {
      let best = 0;
      for (let i = 1; i < state.projectiles.length; i++) if (state.projectiles[i].z > state.projectiles[best].z) best = i;
      const t = state.projectiles[best];
      const tx = t.nx * w, ty = h * (0.24 + t.z * 0.58);
      state.pulseBeam = { x: tx, y: ty, t: 0, dur: 0.18 };
      zapTargetAt(best, tx, ty);
    } else if (state.mode === 'climax' && state.boss) {
      state.pulseBeam = { x: w * 0.5, y: h * 0.26, t: 0, dur: 0.18 };
      damageBoss(1);
    }
  }

  function actionGravityWave() {
    if ((state.mode !== 'purge' && state.mode !== 'climax') || state.shockCharge < 5) return;
    state.shockCharge = 0;
    sfx.playShockwave();
    state.shake = 20;
    state.flashColor = '#F5CA69';
    state.flashAlpha = 0.48;
    const w = DOM.airlockCanvas.width || 380, h = DOM.airlockCanvas.height || 380;
    spawnParticles(w * 0.5, h * 0.5, 36, ['#F5CA69', '#D6453A', '#EFECE3'], 300);
    while (state.projectiles.length > 0) {
      const t = state.projectiles[0];
      zapTargetAt(0, t.nx * w, h * (0.24 + t.z * 0.58));
    }
    state.shockCharge = 0;
    if (state.mode === 'climax' && state.boss) damageBoss(3);
    updateUI();
  }

  function finishActionWave(shipDefeated = false) {
    const finishedMode = state.mode;
    const defeatedBossName = state.boss ? state.boss.name : '';
    const trig = state.branchTrigger;
    state.projectiles = [];
    state.reflected = [];
    state.boss = null;

    if (finishedMode === 'purge') {
      state.warehouse = Math.max(10, state.warehouse - 48);
      const br = checkStoryBranchTrigger();
      if (br) {
        triggerBranchClimax(br);
      } else {
        enterDispatchView();
        loadNextParcel();
      }
      return;
    }

    // Defeating a Crisis Ship lets the player survive & re-enter the sorting loop;
    // beating the Ultimate Balanced Wave (or 3 ships total) naturally grants the Guardian Victory Ending!
    if (finishedMode === 'climax' && shipDefeated) {
      if (trig === 'balanced_win' || state.stats.shipsDefeated >= 3) {
        state.stats.balancedCleared = true;
        state.branchTrigger = 'balanced_win';
        openEndingModal();
        return;
      }

      if (trig === 'earth_2d') state.earth2dHandled = true;
      if (trig === 'earth_fail' || trig === 'earth_2d') state.earthTrust = Math.max(state.earthTrust, 45);
      if (trig === 'warehouse_burst') state.warehouse = 20;
      if (trig === 'purge_overdose') { state.warehouse = 20; state.nextPurgeBossAt += 3; }
      if (trig === 'bankrupt') state.money = Math.max(state.money, 180);
      if (trig === 'bribe_tycoon') state.nextBribeBossAt += 2;

      state.warehouse = Math.min(state.warehouse, 35);
      state.branchTrigger = null;
      enterDispatchView();
      loadNextParcel();

      const w = DOM.airlockCanvas.width || 380;
      spawnPopup(`击退${defeatedBossName}!`, w * 0.5, 110, '#F5CA69');
      return;
    }

    // Ship survived or shield broke -> Crisis Ending!
    openEndingModal();
  }

  // ===== EQUIPMENT SHOP MODAL (Pauses real-time warehouse rise cleanly!) =====
  function renderShopItems() {
    DOM.shopMoney.textContent = `${state.money}`;
    DOM.shopList.innerHTML = '';
    for (const item of D.EQUIPMENT_DB) {
      const owned = state.equip.has(item.id);
      const canBuy = !owned && state.money >= item.price;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shop-card' + (owned ? ' is-owned' : '');
      btn.disabled = !canBuy;

      const left = document.createElement('span');
      left.className = 'shop-left';
      left.appendChild(makeSvgIcon(item.icon || 'ico-wrench', 'px-ico px-ico-md'));
      const n = document.createElement('span'); n.className = 'shop-name'; n.textContent = item.name;
      const t = document.createElement('span'); t.className = 'shop-tag'; t.textContent = item.tag;
      left.appendChild(n); left.appendChild(t);

      const p = document.createElement('span');
      p.className = 'shop-price';
      if (owned) {
        p.textContent = '已装';
      } else {
        p.appendChild(makeSvgIcon('ico-coin', 'px-ico px-ico-xs'));
        const pv = document.createElement('span');
        pv.textContent = `${item.price}`;
        p.appendChild(pv);
      }

      btn.appendChild(left);
      btn.appendChild(p);
      btn.onclick = () => {
        if (state.money < item.price || state.equip.has(item.id)) return;
        state.money -= item.price;
        state.equip.add(item.id);
        sfx.playVictory();
        if (item.id === 'auto_xray' && state.mode === 'dispatch' && state.curCase) {
          state.xrayActive = true;
          state.xrayProg = 0;
        }
        renderShopItems();
        updateUI();
      };
      DOM.shopList.appendChild(btn);
    }
  }

  function openShopModal() {
    if (state.mode !== 'dispatch' && state.mode !== 'verdict') return;
    sfx.playSwitch();
    renderShopItems();
    document.body.classList.add('modal-open');
    DOM.dlgShop.returnValue = '';
    DOM.dlgShop.showModal();
  }

  function closeShopModal() {
    DOM.dlgShop.close();
    DOM.dlgShop.returnValue = '';
    document.body.classList.remove('modal-open');
    sfx.playClick(380);
    updateUI();
  }

  // ===== ENDING ARCHIVE MODAL =====
  function openEndingModal() {
    state.mode = 'ended';
    sfx.playVictory();
    const end = D.resolveEnding({
      trigger: state.branchTrigger,
      earthTrust: state.earthTrust,
      earthFlattened: state.stats.earthFlattened,
      warehouse: state.warehouse,
      purgeCount: state.stats.purgeCount,
      money: state.money,
      bribes: state.stats.bribes,
      judged: state.stats.judged,
      passed: state.stats.passed,
      returned: state.stats.returned,
      shipsDefeated: state.stats.shipsDefeated,
      balancedCleared: state.stats.balancedCleared,
      bossDefeated: state.stats.shipsDefeated > 0
    });
    const unlocked = unlockEnding(end.id);
    updateStartDex();

    DOM.endDex.textContent = `${unlocked.length}/${D.ENDINGS_DB.length}`;
    DOM.endBody.innerHTML = '';

    const hero = document.createElement('div');
    hero.className = 'end-hero';
    const num = document.createElement('div'); num.className = 'end-num'; num.textContent = `结局 ${end.num}/${D.ENDINGS_DB.length}`;
    const tit = document.createElement('div'); tit.className = 'end-title'; tit.textContent = end.title;
    const quo = document.createElement('div'); quo.className = 'end-quote'; quo.textContent = end.quote;
    hero.appendChild(num); hero.appendChild(tit); hero.appendChild(quo);
    DOM.endBody.appendChild(hero);

    const mutList = [];
    if (state.earthMutations.flattened) mutList.push('2D');
    if (state.earthMutations.bioAlert) mutList.push('虫害');
    if (state.earthMutations.smog) mutList.push('雾霾');
    if (state.earthMutations.galaxyRing) mutList.push('银河环');
    if (state.earthMutations.warmGlow) mutList.push('星光');

    const rows = [
      ['核验单数', `${state.stats.judged} 单`, null],
      ['放行 / 退货 / 焚毁', `${state.stats.passed} / ${state.stats.returned} / ${state.stats.burned}`, null],
      ['剩余经费', `${state.money}`, 'ico-coin'],
      ['已装设备', `${state.equip.size}/${D.EQUIPMENT_DB.length}`, null],
      ['地球状态', mutList.length ? mutList.join(' · ') : '完好', null],
      ['击退飞船', `${state.stats.shipsDefeated} 艘`, null]
    ];
    for (const [k, v, ico] of rows) {
      const r = document.createElement('div'); r.className = 'end-row';
      const s1 = document.createElement('span'); s1.textContent = k;
      const s2 = document.createElement('span');
      if (ico) {
        s2.className = 'end-val-ico';
        s2.appendChild(makeSvgIcon(ico, 'px-ico px-ico-xs'));
        const sv = document.createElement('span'); sv.textContent = v;
        s2.appendChild(sv);
      } else {
        s2.textContent = v;
      }
      r.appendChild(s1); r.appendChild(s2);
      DOM.endBody.appendChild(r);
    }

    document.body.classList.add('modal-open');
    DOM.dlgEnding.returnValue = '';
    DOM.dlgEnding.showModal();
  }

  function closeEndingAndReplay() {
    DOM.dlgEnding.close();
    DOM.dlgEnding.returnValue = '';
    document.body.classList.remove('modal-open');
    sfx.playSwitch();
    startNewRun();
  }

  // ===== UI SYNC =====
  function updateUI() {
    if (!state.started) return;

    DOM.hudMoneyVal.textContent = `${state.money}`;
    DOM.hudMoney.classList.toggle('stat-low', state.money <= 50);

    // Earth meter + 30% red alert
    DOM.barEarth.style.width = `${Math.round(state.earthTrust)}%`;
    DOM.barEarth.classList.toggle('is-low', state.earthTrust <= 30);
    DOM.trackEarth.classList.toggle('is-alert', state.earthTrust <= 30);
    DOM.icoEarthWrap.classList.toggle('is-alert', state.earthTrust <= 30);

    // Real-time segmented warehouse pressure bar (Safe -> 50% Gold Busy -> 75% Red Danger!)
    const wh = Math.round(state.warehouse);
    DOM.barWh.style.width = `${wh}%`;
    DOM.barWh.classList.toggle('is-busy', wh >= 50 && wh < 75);
    DOM.barWh.classList.toggle('is-danger', wh >= 75);
    DOM.trackWh.classList.toggle('is-alert', wh >= 75);
    DOM.icoWhWrap.classList.toggle('is-alert', wh >= 75);
    DOM.whPct.textContent = `${wh}%`;
    DOM.whPct.classList.toggle('is-busy', wh >= 50 && wh < 75);
    DOM.whPct.classList.toggle('is-danger', wh >= 75);

    // Highlight bottom Equipment button in gold whenever player can afford an unbought upgrade!
    const canAffordAny = D.EQUIPMENT_DB.some(e => !state.equip.has(e.id) && state.money >= e.price);
    DOM.btnShop.classList.toggle('is-ready-gold', canAffordAny);

    if (state.mode === 'dispatch' || state.mode === 'verdict') {
      if (state.warehouse >= 75) {
        DOM.decreeBar.classList.add('is-alert');
        DOM.decreeText.textContent = '爆仓预警';
      } else if (state.earthTrust <= 30) {
        DOM.decreeBar.classList.add('is-alert');
        DOM.decreeText.textContent = '地球警报';
      } else {
        DOM.decreeBar.classList.remove('is-alert');
        DOM.decreeText.textContent = D.BASE_DECREE;
      }
    }

    if (state.curCase) {
      const c = state.curCase;
      DOM.icName.textContent = c.name;
      DOM.icRoute.textContent = `${c.origin}→${c.city}`;
      DOM.icPlea.textContent = c.plea;

      // Inset Manifest Card left status bar + independent surface badge!
      const isSurfWarn = c.surfaceId === 'shaking' || c.surfaceId === 'hot_steam' || c.surfaceId === 'spores';
      const isSurfWarm = c.surfaceId === 'old_stamps';
      const isSurfFrost = c.surfaceId === 'frost';
      DOM.intercomBar.classList.toggle('is-warn', isSurfWarn);
      DOM.intercomBar.classList.toggle('is-warm', isSurfWarm);
      DOM.intercomBar.classList.toggle('is-frost', isSurfFrost);

      if (c.surfaceTag) {
        DOM.icSurf.textContent = c.surfaceTag;
        DOM.icSurf.className = 'ic-surf' + (isSurfWarn ? ' is-warn' : isSurfWarm ? ' is-warm' : isSurfFrost ? ' is-frost' : '');
        DOM.icSurf.hidden = false;
      } else {
        DOM.icSurf.hidden = true;
      }

      if (c.bribe && state.mode === 'dispatch') {
        DOM.bribeVal.textContent = `+${c.bribe}`;
        DOM.btnBribe.hidden = false;
      } else {
        DOM.btnBribe.hidden = true;
      }
      DOM.returnCost.textContent = `-${getReturnCost()}`;
      const pCost = getPurgeCost();
      DOM.purgeCostWrap.hidden = (pCost <= 0);
      DOM.purgeCost.textContent = `-${pCost}`;
    }

    DOM.btnXray.classList.toggle('is-on', state.xrayActive);

    // CONDITIONAL PURGE BUTTON: Strictly driven by Warehouse >= 75% Red Alert Line!
    const purgeUnlocked = (state.mode === 'dispatch') && (state.warehouse >= 75);
    DOM.btnPurge.hidden = !purgeUnlocked;

    if (state.mode === 'purge' || state.mode === 'climax') {
      DOM.actTimer.textContent = `${Math.ceil(state.actionTime)}s`;
      DOM.actKo.textContent = `${state.stats.clearedKOs}`;
      if (DOM.actHpPips.childElementCount !== state.shieldMax) {
        DOM.actHpPips.innerHTML = '';
        for (let i = 0; i < state.shieldMax; i++) {
          const pip = document.createElement('span');
          pip.className = 'shield-pip';
          DOM.actHpPips.appendChild(pip);
        }
      }
      for (let i = 0; i < state.shieldMax; i++) {
        DOM.actHpPips.children[i].classList.toggle('is-lost', i >= state.shieldHp);
      }
      const ready = state.shockCharge >= 5;
      DOM.btnShock.disabled = !ready;
      DOM.btnShock.classList.toggle('is-ready', ready);
      DOM.shockLbl.textContent = ready ? '引力波!' : `引力波 ${state.shockCharge}/5`;
    }
  }

  // ===== STAGE RENDERER =====
  function resizeCanvas() {
    if (!state.started) return;
    const r = DOM.airlockWrap.getBoundingClientRect();
    const w = Math.max(240, Math.floor(r.width));
    const h = Math.max(240, Math.floor(r.height));
    if (DOM.airlockCanvas.width !== w || DOM.airlockCanvas.height !== h) {
      DOM.airlockCanvas.width = w;
      DOM.airlockCanvas.height = h;
    }
  }

  function renderAirlock() {
    resizeCanvas();
    const canvas = DOM.airlockCanvas;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const t = state.timeSec;
    ctx.imageSmoothingEnabled = false;

    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate(Math.round((Math.random() * 2 - 1) * state.shake), Math.round((Math.random() * 2 - 1) * state.shake));
    }

    // 1. Deep lunar space backdrop + twinkling stars
    ctx.fillStyle = '#090E1A';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#EFECE3';
    for (let i = 0; i < 24; i++) {
      ctx.fillRect((i * 71 + 13) % w, (i * 43 + 11) % h, (i % 4 === 0) ? 2 : 1, (i % 4 === 0) ? 2 : 1);
    }

    const ep = getEarthPos(w, h);
    const ap = getAirlockPos(w, h);

    // 2. BIG ROTATING & MUTATING 3D PIXEL EARTH + ANIMATED FLOWING ORBIT GUIDE + MULTI-ARC TRAILS
    if (state.mode !== 'climax') {
      // Subtle animated flowing orbital guide dots moving upward toward Earth
      ctx.save();
      ctx.strokeStyle = state.passGlow > 0.1
        ? 'rgba(239, 236, 227, 0.36)'
        : 'rgba(122, 144, 173, 0.18)';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 8]);
      ctx.lineDashOffset = t * 18;
      ctx.beginPath();
      ctx.moveTo(ap.x, ap.y);
      ctx.quadraticCurveTo(w * 0.16, h * 0.44, ep.x, ep.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Fading glowing orbital trails from recent multi-lane launches!
      for (const tr of state.flightTrails) {
        const a = Math.max(0, tr.life / tr.maxLife);
        ctx.globalAlpha = a * 0.72;
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(tr.sx, tr.sy);
        ctx.quadraticCurveTo(tr.cx, tr.cy, tr.ex, tr.ey);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      ART.drawMutatingEarth(ctx, ep.x, ep.y, 1.32, t, state.earthMutations, state.earthImpact, state.earthTrust <= 30);
    }

    // 3. GROWING 3D PARCEL MOUNTAIN on left & right airlock flanks
    if (state.mode === 'dispatch' || state.mode === 'verdict') {
      ART.drawParcelMountain(ctx, w, h, state.warehouse, t);
    }

    // 4. Symmetrical 3-Way Airlock Hardware (Left Earth Emitter, Right Return Muzzle, Bottom Solar Hatch)
    const railY = ap.y + 44;
    // Left steel-blue Earth Launch Emitter (symmetrical to right return muzzle!)
    ctx.fillStyle = '#151F33';
    ctx.fillRect(0, ap.y - 36, 20, 72);
    ctx.fillStyle = state.passGlow > 0.08 ? '#EFECE3' : '#7A90AD';
    ctx.fillRect(18, ap.y - 32, 4, 64);

    // Right armored gold Return Catapult Muzzle
    ctx.fillStyle = '#151F33';
    ctx.fillRect(w - 20, ap.y - 36, 20, 72);
    ctx.fillStyle = state.cannonGlow > 0.08 ? '#F5CA69' : '#D9A441';
    ctx.fillRect(w - 22, ap.y - 32, 4, 64);

    ctx.fillStyle = '#1D2940';
    ctx.fillRect(24, railY, w - 48, 6);

    const hatchY = h - 18;
    const gap = Math.round(state.hatchOpen * 46);
    if (gap > 2) {
      ctx.fillStyle = '#D6453A';
      ctx.fillRect(ap.x - gap, hatchY - 4, gap * 2, 22);
      ctx.fillStyle = '#F5CA69';
      ctx.fillRect(ap.x - Math.floor(gap * 0.5), hatchY, gap, 18);
    }
    ctx.fillStyle = '#2B3A52';
    ctx.fillRect(ap.x - 64, hatchY, 64 - gap, 14);
    ctx.fillRect(ap.x + gap, hatchY, 64 - gap, 14);
    ctx.fillStyle = '#D6453A';
    ctx.fillRect(ap.x - 64, hatchY, 64 - gap, 3);
    ctx.fillRect(ap.x + gap, hatchY, 64 - gap, 3);

    // 5. Center 3D Elliptical Turntable (with mechanical rotating ticks!) & Active 12-Angle Parcel
    if (state.mode === 'dispatch' || state.mode === 'verdict') {
      ctx.fillStyle = '#0E1525';
      ctx.beginPath(); ctx.ellipse(ap.x, ap.y + 42, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B3A52';
      ctx.beginPath(); ctx.ellipse(ap.x, ap.y + 39, 58, 11, 0, 0, Math.PI * 2); ctx.fill();
      const rimColor = state.spinDrag ? '#EFECE3' : (state.xrayActive ? '#F5CA69' : '#4D607A');
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(ap.x, ap.y + 39, 58, 11, 0, 0, Math.PI * 2); ctx.stroke();

      // 8 rotating mechanical ticks around the turntable rim (hints drag-to-rotate without text!)
      for (let i = 0; i < 8; i++) {
        const a = state.turntableYaw + i * (Math.PI / 4);
        const rx = ap.x + Math.cos(a) * 51;
        const ry = (ap.y + 39) + Math.sin(a) * 8.5;
        ctx.fillStyle = (i === 0) ? '#F5CA69' : '#7A90AD';
        ctx.fillRect(Math.round(rx) - 1, Math.round(ry) - 1, (i === 0) ? 4 : 2, (i === 0) ? 3 : 2);
      }

      if (!state.parcelHiddenDuringVerdict) {
        let px = ap.x, py = ap.y - 8, sc = 2.45, tilt = 0, yaw = state.turntableYaw;
        let artId = state.curCase ? state.curCase.art : 'potato';
        let coreId = state.curCase ? state.curCase.coreId : 'normal';
        let surfId = state.curCase ? state.curCase.surfaceId : 'clean';
        let xDanger = state.curCase ? !!state.curCase.xrayDanger : false;

        if (state.parcelAnim) {
          const a = state.parcelAnim;
          const p = Math.min(1, a.t / a.dur);
          artId = a.art; coreId = a.coreId; surfId = a.surfaceId;
          if (a.type === 'enter') {
            const ease = 1 - Math.pow(1 - p, 3);
            px = ap.x + 120 * (1 - ease);
          } else if (a.type === 'return') {
            px = ap.x + p * p * (w * 0.65);
            yaw += p * Math.PI * 4.0;
            tilt = p * 0.45;
          } else if (a.type === 'burn') {
            py = (ap.y - 8) + p * p * (h * 0.45);
            sc = 2.45 * Math.max(0.2, 1 - p * 0.72);
            yaw += p * Math.PI * 3.0;
            tilt = p * 0.55;
          }
        }
        ART.drawParcel(ctx, artId, px, py, sc, yaw, state.xrayActive ? state.xrayProg : 0, coreId, surfId, t, tilt, xDanger);
      }
    }

    // 6. Concurrent Multi-Arc Orbital Re-Entry Flights Into Earth!
    for (const f of state.earthFlights) {
      const p = Math.min(1, f.t / f.dur);
      const q = 1 - p;
      const fx = q * q * f.sx + 2 * q * p * f.cx + p * p * f.ex;
      const fy = q * q * f.sy + 2 * q * p * f.cy + p * p * f.ey;
      const sc = 2.15 * (1 - p * 0.76);
      if (Math.random() < 0.85) {
        spawnParticles(fx, fy, 2, p > 0.6 ? ['#D6453A', '#F5CA69'] : ['#EFECE3', f.color], 55);
      }
      ART.drawParcel(ctx, f.art, fx, fy, sc, p * Math.PI * 3, 0, 'normal', 'clean', t, -p * 0.6);
    }

    // 7. Pulse Purge / Branch Climax Action Wave
    if (state.mode === 'purge' || state.mode === 'climax') {
      const pulse = 0.12 + 0.08 * Math.sin(t * 14);
      ctx.fillStyle = `rgba(214, 69, 58, ${pulse.toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);

      if (state.mode === 'climax' && state.boss) {
        ART.drawBoss(ctx, state.boss.type, Math.floor(w * 0.5), Math.floor(h * 0.24), 2.1, t, state.boss.hp / state.boss.maxHp, state.boss.hitFlash);
      }

      const sorted = [...state.projectiles].sort((a, b) => a.z - b.z);
      for (const pr of sorted) {
        const px = pr.nx * w + Math.sin(t * 9 + pr.wobble) * 5;
        const py = h * (0.24 + pr.z * 0.58);
        const sc = 0.85 + pr.z * 1.45;
        const pyaw = t * 4.2 + pr.wobble;
        if (pr.kind === 'parcel') ART.drawParcel(ctx, pr.art, px, py, sc, pyaw, 0, 'normal', 'clean', t, Math.sin(t * 6 + pr.wobble) * 0.12);
        else ART.drawDrone(ctx, px, py, sc * 1.15, pyaw);
        if (pr.z > 0.45) {
          ctx.strokeStyle = '#D6453A';
          ctx.lineWidth = 2;
          ctx.strokeRect(px - 24, py - 24, 48, 48);
        }
      }

      for (const rf of state.reflected) {
        const p = Math.min(1, rf.t / rf.dur);
        const rx = rf.x + (rf.tx - rf.x) * p;
        const ry = rf.y + (rf.ty - rf.y) * p;
        ART.drawParcel(ctx, rf.art, rx, ry, 1.4 * (1 - p * 0.4), p * Math.PI * 5, 0, 'normal', 'clean', t, p * 0.5);
      }

      if (state.pulseBeam) {
        const p = state.pulseBeam.t / state.pulseBeam.dur;
        ART.drawPulseBeam(ctx, w, h, state.pulseBeam.x, state.pulseBeam.y, p, state.equip.has('wide_pulse'));
      }
    }

    // 8. Particles & Popups
    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    for (const pop of state.popups) {
      ctx.fillStyle = '#090E1A';
      ctx.fillText(pop.text, pop.x + 2, pop.y + 2);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }

    if (state.flashAlpha > 0.01 && state.flashColor) {
      ctx.fillStyle = state.flashColor;
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  // ===== MAIN LOOP =====
  let uiSyncAcc = 0;

  function tick(now) {
    if (!state.lastTick) state.lastTick = now;
    const dt = Math.min(0.08, (now - state.lastTick) / 1000);
    state.lastTick = now;
    state.timeSec += dt;

    const modalOpen = document.body.classList.contains('modal-open');
    if (state.started && !modalOpen) {
      if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 40);
      if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.5);
      if (state.hatchOpen > 0) state.hatchOpen = Math.max(0, state.hatchOpen - dt * 1.8);
      if (state.cannonGlow > 0) state.cannonGlow = Math.max(0, state.cannonGlow - dt * 1.8);
      if (state.passGlow > 0) state.passGlow = Math.max(0, state.passGlow - dt * 2.2);

      // REAL-TIME RISING WAREHOUSE PRESSURE DURING DISPATCH!
      if (state.mode === 'dispatch') {
        state.dutySec += dt;
        // Starts at ~2.5%/s, ramps steadily up to ~7.0%/s so equipment upgrades matter!
        const rate = Math.min(7.0, 2.5 + state.dutySec * 0.045);
        const prevWh = state.warehouse;
        state.warehouse = Math.min(100, state.warehouse + rate * dt);

        // Audible warning chirp the moment warehouse crosses 75% Red Alert Line!
        if (prevWh < 75 && state.warehouse >= 75) {
          sfx.playSiren();
          state.shake = 10;
          updateUI();
        }

        // Warehouse hits 100% -> IMMEDIATE Warehouse Burst Branch!
        if (state.warehouse >= 100) {
          triggerBranchClimax('warehouse_burst');
        } else {
          uiSyncAcc += dt;
          if (uiSyncAcc >= 0.12) {
            uiSyncAcc = 0;
            updateUI();
          }
        }
      }

      if (state.mode === 'dispatch' && !state.spinDrag) {
        state.turntableYaw += (0.85 + state.spinVel) * dt;
        if (Math.abs(state.spinVel) > 0.02) {
          state.spinVel *= Math.pow(0.05, dt);
        } else {
          state.spinVel = 0;
        }
      }

      if (state.parcelAnim) {
        state.parcelAnim.t += dt;
        if (state.parcelAnim.t >= state.parcelAnim.dur && state.parcelAnim.type === 'enter') {
          state.parcelAnim = null;
        }
      }

      for (let i = state.earthFlights.length - 1; i >= 0; i--) {
        const f = state.earthFlights[i];
        f.t += dt;
        if (f.t >= f.dur) {
          state.earthFlights.splice(i, 1);
          applyEarthMutation(f.mut, f.ex, f.ey);
        }
      }
      for (let i = state.flightTrails.length - 1; i >= 0; i--) {
        state.flightTrails[i].life -= dt;
        if (state.flightTrails[i].life <= 0) state.flightTrails.splice(i, 1);
      }
      if (state.earthImpact) {
        state.earthImpact.t += dt;
        if (state.earthImpact.t >= state.earthImpact.dur) state.earthImpact = null;
      }

      if (state.mode === 'dispatch' && state.xrayActive && state.curCase) {
        if (state.xrayProg < 1) {
          state.xrayProg = Math.min(1, state.xrayProg + dt * 2.8);
          if (state.xrayProg >= 0.72 && !state.xrayRevealed) {
            state.xrayRevealed = true;
            DOM.xrayText.textContent = state.curCase.xrayTag;
            DOM.xrayChip.classList.toggle('is-danger', !!state.curCase.xrayDanger);
            DOM.xrayChip.hidden = false;
          }
        }
      }

      if (state.mode === 'verdict') {
        state.verdictTimer -= dt;
        if (state.verdictTimer <= 0) advanceAfterVerdict();
      }

      if (state.mode === 'purge' || state.mode === 'climax') {
        state.actionTime = Math.max(0, state.actionTime - dt);
        if (state.comboTimer > 0) { state.comboTimer -= dt; if (state.comboTimer <= 0) state.combo = 0; }
        if (state.boss && state.boss.hitFlash > 0) state.boss.hitFlash = Math.max(0, state.boss.hitFlash - dt);
        if (state.pulseBeam) { state.pulseBeam.t += dt; if (state.pulseBeam.t >= state.pulseBeam.dur) state.pulseBeam = null; }

        state.spawnAcc += dt;
        if (state.spawnAcc >= (state.mode === 'climax' ? 0.66 : 0.58)) {
          state.spawnAcc = 0;
          spawnWaveTarget();
        }

        for (let i = state.projectiles.length - 1; i >= 0; i--) {
          const p = state.projectiles[i];
          p.z += p.speed * dt;
          if (p.z >= 1.05) {
            state.projectiles.splice(i, 1);
            state.shieldHp = Math.max(0, state.shieldHp - 1);
            state.combo = 0;
            state.shake = 12;
            state.flashColor = '#D6453A';
            state.flashAlpha = 0.25;
            sfx.playClick(140);
          }
        }
        for (let i = state.reflected.length - 1; i >= 0; i--) {
          const rf = state.reflected[i];
          rf.t += dt;
          if (rf.t >= rf.dur) {
            state.reflected.splice(i, 1);
            if (rf.toBoss) damageBoss(1);
          }
        }
        updateUI();
        if (state.actionTime <= 0 || state.shieldHp <= 0) {
          if (state.mode === 'purge' || state.mode === 'climax') finishActionWave(false);
        }
      }

      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 380 * dt; p.life -= dt;
        if (p.life <= 0) state.particles.splice(i, 1);
      }
      for (let i = state.popups.length - 1; i >= 0; i--) {
        const p = state.popups[i];
        p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) state.popups.splice(i, 1);
      }

      renderAirlock();
    }

    requestAnimationFrame(tick);
  }

  // ===== EVENTS =====
  function bindEvents() {
    DOM.btnStart.onclick = () => {
      sfx.playSwitch();
      state.started = true;
      DOM.viewStart.hidden = true;
      DOM.viewPlay.hidden = false;
      startNewRun();
    };

    DOM.btnShop.onclick = openShopModal;
    DOM.btnShopClose.onclick = closeShopModal;
    DOM.dlgShop.addEventListener('cancel', (e) => { e.preventDefault(); closeShopModal(); });

    DOM.btnMute.onclick = () => {
      sfx.setMuted(!sfx.muted);
      DOM.muteUse.setAttribute('href', sfx.muted ? '#ico-sound-off' : '#ico-sound-on');
    };

    DOM.btnReplay.onclick = () => closeEndingAndReplay();
    DOM.dlgEnding.addEventListener('cancel', (e) => { e.preventDefault(); closeEndingAndReplay(); });

    DOM.btnXray.onclick = toggleXray;
    DOM.btnPurge.onclick = triggerManualPurge;

    DOM.gatePass.onclick = () => executeDispatch('pass');
    DOM.gateReturn.onclick = () => executeDispatch('return');
    DOM.gateBurn.onclick = () => executeDispatch('burn');
    DOM.btnBribe.onclick = () => executeDispatch('bribe');
    DOM.verdictToast.onclick = () => advanceAfterVerdict();

    DOM.btnWhack.onclick = () => actionPulse();
    DOM.btnShock.onclick = () => actionGravityWave();

    DOM.airlockCanvas.addEventListener('pointerdown', (e) => {
      const r = DOM.airlockCanvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (state.mode === 'dispatch') {
        state.spinDrag = { lastX: e.clientX };
      } else if (state.mode === 'verdict') {
        advanceAfterVerdict();
      } else if (state.mode === 'purge' || state.mode === 'climax') {
        actionPulse(x, y);
      }
    });

    global.addEventListener('pointermove', (e) => {
      if (!state.spinDrag || state.mode !== 'dispatch') return;
      const dx = e.clientX - state.spinDrag.lastX;
      state.spinDrag.lastX = e.clientX;
      state.turntableYaw += dx * 0.032;
      state.spinVel = Math.max(-14, Math.min(14, dx * 0.65));
    });

    global.addEventListener('pointerup', () => { state.spinDrag = null; });

    global.addEventListener('keydown', (e) => {
      if (!state.started) return;
      const modalOpen = document.body.classList.contains('modal-open');
      const k = e.key.toLowerCase();
      if (modalOpen) return;
      if (k === 'm') { DOM.btnMute.click(); return; }
      if (k === 'e' && !DOM.btnShop.hidden) { openShopModal(); return; }
      if (state.mode === 'dispatch') {
        if (k === 'x') toggleXray();
        else if (k === 'f' && !DOM.btnPurge.hidden) triggerManualPurge();
        else if (k === 'a' || k === 'arrowleft') executeDispatch('pass');
        else if (k === 's' || k === 'arrowdown') executeDispatch('burn');
        else if (k === 'd' || k === 'arrowright') executeDispatch('return');
      } else if (state.mode === 'verdict') {
        if (k === ' ' || k === 'enter') { e.preventDefault(); advanceAfterVerdict(); }
      } else if (state.mode === 'purge' || state.mode === 'climax') {
        if (k === ' ') { e.preventDefault(); actionPulse(); }
        else if (k === 'q') actionGravityWave();
      }
    });
  }

  drawStartPorthole();
  updateStartDex();
  bindEvents();
  requestAnimationFrame(tick);
})(window);
