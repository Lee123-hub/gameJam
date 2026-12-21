// Moon Return Center — Pure 2D Dual-Grid Polyomino Packing & Reverse-Logistics Engine
(function (global) {
  'use strict';

  const D = global.GAME_DATA;
  const sfx = new global.SoundEngine();
  const SAVE_KEY = 'moon_return_center_v2';

  const $ = (id) => document.getElementById(id);

  const DOM = {
    viewStart: $('view-start'),
    viewPlay: $('view-play'),
    startPorthole: $('start-porthole'),
    btnStart: $('btn-start'),

    hudShift: $('hud-shift'),
    hudMoney: $('hud-money'),
    hudMoon: $('hud-moon'),
    hudQuota: $('hud-quota'),
    hudAudit: $('hud-audit'),
    hudEvent: $('hud-event'),
    btnOffline: $('btn-offline'),
    btnMute: $('btn-mute'),
    btnUpgrade: $('btn-upgrade'),
    btnShiftEnd: $('btn-shift-end'),

    scaleStatus: $('scale-status'),
    scaleReadout: $('scale-readout'),
    scaleDecl: $('scale-decl'),
    btnUnbox: $('btn-unbox'),
    unboxProg: $('unbox-prog'),
    btnCompress: $('btn-compress'),
    compressLabel: $('compress-label'),
    btnRotate: $('btn-rotate'),
    btnScrap: $('btn-scrap'),
    scrapLabel: $('scrap-label'),
    btnShield: $('btn-shield'),
    btnShip: $('btn-ship'),
    shipLabel: $('ship-label'),
    shipVal: $('ship-val'),

    boxTabs: $('box-tabs'),
    crateWeight: $('crate-weight'),
    weightFill: $('weight-fill'),
    crateMult: $('crate-mult'),
    crateGrade: $('crate-grade'),
    crateStage: $('crate-stage'),
    crateCanvas: $('crate-canvas'),
    crateToast: $('crate-toast'),
    crateTags: $('crate-tags'),

    mfCat: $('mf-cat'),
    mfName: $('mf-name'),
    mfMeta: $('mf-meta'),
    mfEarth: $('mf-earth'),
    mfDest: $('mf-dest'),
    mfRemarks: $('mf-remarks'),
    mfStory: $('mf-story'),

    intakeCount: $('intake-count'),
    intakeList: $('intake-list'),
    prepSpace: $('prep-space'),
    prepAlert: $('prep-alert'),
    prepStage: $('prep-stage'),
    prepCanvas: $('prep-canvas'),

    dragCanvas: $('drag-canvas'),

    dlgUpgrade: $('dlg-upgrade'),
    upgBal: $('upg-bal'),
    upgList: $('upg-list'),
    btnUpgClose: $('btn-upg-close'),

    dlgReceipt: $('dlg-receipt'),
    rcpTitle: $('rcp-title'),
    rcpShift: $('rcp-shift'),
    rcpBody: $('rcp-body'),
    btnRcpReplay: $('btn-rcp-replay'),
    btnRcpNext: $('btn-rcp-next')
  };

  // Baked Sprite Atlas
  const ATLAS = {
    img: null,
    meta: null,
    ready: false
  };

  const PREP_MAX_COLS = 8;
  const PREP_ROWS = 3;

  // Game State
  let uidSeq = 1;
  const state = {
    started: false,
    shift: 1,
    money: 80,
    moon: 0,
    upgrades: {
      prep_size: 0,
      crate_size: 0,
      scale_cap: 0,
      comp_disc: 0,
      scrap_val: 0,
      audit_cap: 0,
      shield_kit: 0,
      dual_box: 0,
      box_solo: 0,
      box_heavy: 0,
      box_cold: 0,
      box_iso: 0,
      auto_pipe: 0
    },
    event: D.EVENTS_DB[0],
    shiftQuota: 6,
    shiftShipped: 0,
    shiftPureBoxes: 0,
    shiftScrapped: 0,
    shiftEarned: 0,
    shiftSpent: 0,
    shiftSpecialNotes: [],
    auditUsed: 0,
    auditMax: 2,
    offlinePending: 0,

    // Dedicated sealed intake belt (4 slots) + Dual physical grids
    intakeItems: [],
    prepItems: [],
    boxes: [
      { id: 'A', label: '盒A', type: 'std', items: [] }
    ],
    activeBoxIdx: 0,

    // Selection & Interaction
    selectedUid: null,
    selectedZone: null, // 'intake' | 'prep' | 'crate'
    shieldMode: false,

    // Active animations
    unboxing: null, // { uid, start, dur, targetPos }
    shippingAnim: null, // { start, dur }
    crateToastTimer: 0,
    prepAlertTimer: 0,
    prepFlashRed: 0,

    // Layout metrics (computed dynamically)
    crateCellPx: 38,
    prepCellPx: 42,

    // Carry / Drag state (supports BOTH Hold-Drag and Click-Carry + Click-Empty-to-Drop)
    carry: null, // { item, fromZone, origRot, mode:'pending'|'hold'|'click', startX, startY, curX, curY, hoverZone, hoverGx, hoverGy, hoverValid }
    hoverCrate: null, // { gx, gy } when shieldMode is active
    lastTick: 0,
    spawnAccum: 0,
    pipeAccum: 0,
    clusterCat: null,
    clusterDest: null
  };

  // ===== START SCREEN PIXEL EARTH PORTHOLE =====
  function drawStartPorthole() {
    const c = DOM.startPorthole;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const S = 48;
    const off = document.createElement('canvas');
    off.width = S; off.height = S;
    const g = off.getContext('2d');

    // Deep indigo viewport
    g.fillStyle = '#090E1A';
    g.fillRect(0, 0, S, S);
    // Steel frame + corner rivets
    g.fillStyle = '#2B3A52';
    g.fillRect(2, 2, S - 4, S - 4);
    g.fillStyle = '#0E1525';
    g.fillRect(6, 6, S - 12, S - 12);

    // Rivets
    g.fillStyle = '#7A90AD';
    [[4, 4], [S - 6, 4], [4, S - 6], [S - 6, S - 6]].forEach(([rx, ry]) => g.fillRect(rx, ry, 2, 2));

    // Pixel stars
    g.fillStyle = '#EFECE3';
    [[11, 12], [35, 11], [38, 22], [10, 34], [34, 37]].forEach(([sx, sy]) => g.fillRect(sx, sy, 1, 1));

    // Pixel Earth (steel blue ocean + cream continents)
    const cx = 22, cy = 25, r = 11;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r) {
          const lit = (x + y < 5);
          g.fillStyle = lit ? '#4D607A' : '#2B3A52';
          g.fillRect(cx + x, cy + y, 1, 1);
        }
      }
    }
    // Landmass patches in Cryo Cream
    g.fillStyle = '#EFECE3';
    g.fillRect(17, 19, 6, 3);
    g.fillRect(19, 22, 4, 3);
    g.fillRect(24, 24, 5, 4);
    g.fillRect(16, 28, 4, 2);

    // Return orbit arc + golden express capsule arcing BACK from Earth!
    g.fillStyle = '#D9A441';
    [[30, 18], [33, 16], [36, 15]].forEach(([ax, ay]) => g.fillRect(ax, ay, 2, 1));
    g.fillStyle = '#D6453A';
    g.fillRect(36, 13, 4, 3);
    g.fillStyle = '#F5CA69';
    g.fillRect(37, 14, 2, 1);

    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(off, 0, 0, S, S, 0, 0, c.width, c.height);
  }

  // ===== LOAD BAKED PIXEL ATLAS =====
  function loadAtlas() {
    const pJson = fetch('assets/sprites.json').then(r => r.json());
    const pImg = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = 'assets/sprites.png';
    });
    return Promise.all([pJson, pImg]).then(([meta, img]) => {
      ATLAS.meta = meta;
      ATLAS.img = img;
      ATLAS.ready = true;
    }).catch(() => {
      ATLAS.ready = false;
    });
  }

  // ===== SAVE / LOAD =====
  function saveGame() {
    try {
      const payload = {
        shift: state.shift,
        money: state.money,
        moon: state.moon,
        upgrades: state.upgrades,
        ts: Date.now()
      };
      global.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadSave() {
    try {
      const raw = global.localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (typeof d.money === 'number') state.money = d.money;
      if (typeof d.moon === 'number') state.moon = d.moon;
      if (typeof d.shift === 'number' && d.shift >= 1) state.shift = d.shift;
      if (d.upgrades) Object.assign(state.upgrades, d.upgrades);
      if (state.upgrades.auto_pipe > 0 && d.ts) {
        const elapsedSec = Math.min(3600 * 6, Math.max(0, (Date.now() - d.ts) / 1000));
        const earned = Math.floor((elapsedSec / 10) * state.upgrades.auto_pipe * 5);
        if (earned >= 5) state.offlinePending = earned;
      }
    } catch (_) {}
  }

  // ===== HELPERS =====
  function getPrepOpenCols() {
    return Math.min(PREP_MAX_COLS, 5 + (state.upgrades.prep_size || 0));
  }

  function getActiveBox() {
    return state.boxes[state.activeBoxIdx] || state.boxes[0];
  }

  function getBoxDims(box) {
    const spec = D.BOX_TYPES[box.type] || D.BOX_TYPES.std;
    return spec.getDims(state.upgrades.crate_size || 0);
  }

  function getItemByUid(uid) {
    if (!uid) return null;
    for (const it of state.intakeItems) if (it.uid === uid) return { item: it, zone: 'intake' };
    for (const it of state.prepItems) if (it.uid === uid) return { item: it, zone: 'prep' };
    for (const box of state.boxes) {
      for (const it of box.items) if (it.uid === uid) return { item: it, zone: 'crate', box };
    }
    return null;
  }

  function getSelected() {
    return getItemByUid(state.selectedUid);
  }

  function getUnlockedBoxTypes() {
    const list = ['std'];
    if (state.upgrades.box_solo) list.push('solo_mini');
    if (state.upgrades.box_heavy) list.push('heavy_ore');
    if (state.upgrades.box_cold) list.push('cold_chain');
    if (state.upgrades.box_iso) list.push('iso_vault');
    return list;
  }

  function syncDualBoxes() {
    const want = state.upgrades.dual_box ? 2 : 1;
    while (state.boxes.length < want) {
      state.boxes.push({ id: 'B', label: '盒B', type: 'std', items: [] });
    }
    if (state.activeBoxIdx >= state.boxes.length) state.activeBoxIdx = 0;
  }

  function getCompressCost(item) {
    if (!item.compCost) return 0;
    const disc = 1 - (state.upgrades.comp_disc || 0) * 0.25;
    const evMult = state.event.compMult || 1.0;
    return Math.max(4, Math.round(item.compCost * disc * evMult));
  }

  function getScrapValue(item) {
    const extraRate = (state.upgrades.scrap_val || 0) * 0.12;
    if (D.hasTrait(item, 'empty_box')) {
      const mult = state.event.emptyBonusMult || 1.0;
      return Math.round((item.scrapBonus || 60) * mult);
    }
    if (item.damaged) {
      return Math.round(item.baseValue * (0.52 + extraRate));
    }
    const overAudit = state.auditUsed >= state.auditMax;
    if (overAudit) {
      return Math.max(5, Math.round(item.baseValue * 0.20) - 15);
    }
    return Math.round(item.baseValue * (0.40 + extraRate));
  }

  function isFreeScrap(item) {
    return !item.sealed && (item.damaged || D.hasTrait(item, 'empty_box'));
  }

  // ===== GRID COLLISION & PLACEMENT =====
  function canPlaceOnGrid(items, cols, rows, shapeName, rot, gx, gy, ignoreUid) {
    const cells = D.rotateCells(D.SHAPES[shapeName], rot);
    const occ = new Set();
    for (const other of items) {
      if (other.uid === ignoreUid) continue;
      for (const [cx, cy] of D.getPlacedCells(other)) occ.add(`${cx},${cy}`);
    }
    for (const [dc, dr] of cells) {
      const x = gx + dc;
      const y = gy + dr;
      if (x < 0 || y < 0 || x >= cols || y >= rows) return false;
      if (occ.has(`${x},${y}`)) return false;
    }
    return true;
  }

  // Find a valid spot on Prep Grid (used for incoming drops, unboxing space check, & crate->prep return)
  function findPrepSpot(shapeName, allowRotate, preferX, preferY, ignoreUid) {
    const cols = getPrepOpenCols();
    const rows = PREP_ROWS;
    const rots = allowRotate ? [0, 1, 2, 3] : [0];

    // 1. Exact preferred position first
    if (typeof preferX === 'number' && typeof preferY === 'number') {
      if (canPlaceOnGrid(state.prepItems, cols, rows, shapeName, 0, preferX, preferY, ignoreUid)) {
        return { gx: preferX, gy: preferY, rot: 0 };
      }
    }

    // 2. Search all positions & allowed rotations sorted by distance to preference
    const candidates = [];
    for (const r of rots) {
      const dims = D.getShapeDims(D.rotateCells(D.SHAPES[shapeName], r));
      for (let y = 0; y <= rows - dims.h; y++) {
        for (let x = 0; x <= cols - dims.w; x++) {
          if (canPlaceOnGrid(state.prepItems, cols, rows, shapeName, r, x, y, ignoreUid)) {
            const dist = (typeof preferX === 'number')
              ? Math.hypot(x - preferX, y - preferY) + (r === 0 ? 0 : 0.35)
              : (x * 0.2 + y * 0.1 + (r === 0 ? 0 : 0.5));
            candidates.push({ gx: x, gy: y, rot: r, dist });
          }
        }
      }
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0];
  }

  // ===== ITEM FACTORY & SPAWNER =====
  function createParcelInstance(template) {
    const city = D.EARTH_CITIES[Math.floor(Math.random() * D.EARTH_CITIES.length)];
    const sealed = !!template.startSealed;
    return {
      uid: 'P' + (uidSeq++),
      tplId: template.id,
      code: template.code,
      name: template.name,
      cat: template.cat,
      origin: template.origin,
      earthCity: city,
      dest: template.dest,
      sealed,
      compressed: false,
      damaged: false,
      curShape: sealed ? template.sealedShape : template.shape,
      curSprite: sealed ? template.sealedSprite : template.sprite,
      unboxShape: template.shape,
      unboxSprite: template.sprite,
      compShape: template.compShape || null,
      compSprite: template.compSprite || null,
      compCost: template.compCost || 0,
      declWeight: template.declWeight,
      realWeight: template.realWeight,
      baseValue: template.baseValue,
      scrapBonus: template.scrapBonus || 0,
      moonTicket: template.moonTicket || 0,
      remarks: template.remarks ? [...template.remarks] : [],
      traits: template.traits ? [...template.traits] : [],
      ttlMax: template.ttl || 0,
      ttlLeft: template.ttl || 0,
      story: template.story || '',
      returnCount: template.returnCount || 1,
      gx: 0,
      gy: 0,
      rot: 0,
      isShield: false
    };
  }

  function pickNextTemplate() {
    const pool = D.ITEMS_DB.filter(it => it.minShift <= state.shift);
    // Weighted pick encouraging same-category & same-planet combos
    const weights = pool.map(it => {
      let w = 1.0;
      if (state.clusterCat && it.cat === state.clusterCat) w *= 2.1;
      if (state.clusterDest && it.dest === state.clusterDest) w *= 1.6;
      if (state.event.marsBoost && it.dest === 'DEST_MARS') w *= state.event.marsBoost;
      if (state.event.forceOld && it.id === 'M02') w *= 3.5;
      return w;
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  const INTAKE_MAX = 4;

  function spawnToIntake(forcedId) {
    if (state.intakeItems.length >= INTAKE_MAX) return;
    let tpl = forcedId ? D.ITEMS_DB.find(x => x.id === forcedId) : null;
    if (!tpl) tpl = pickNextTemplate();
    state.intakeItems.push(createParcelInstance(tpl));
  }

  function ensureSelection() {
    if (getSelected()) return;
    if (state.prepItems.length > 0) {
      state.selectedUid = state.prepItems[0].uid;
      state.selectedZone = 'prep';
    } else if (state.intakeItems.length > 0) {
      state.selectedUid = state.intakeItems[0].uid;
      state.selectedZone = 'intake';
    } else {
      state.selectedUid = null;
      state.selectedZone = null;
    }
  }

  // ===== SHIFT SETUP =====
  function startShift(shiftNum) {
    state.shift = shiftNum;
    state.shiftQuota = D.getShiftQuota(shiftNum);
    state.shiftShipped = 0;
    state.shiftPureBoxes = 0;
    state.shiftScrapped = 0;
    state.shiftEarned = 0;
    state.shiftSpent = 0;
    state.shiftSpecialNotes = [];
    state.auditUsed = 0;
    state.intakeItems = [];
    state.prepItems = [];
    state.selectedUid = null;
    state.selectedZone = null;
    state.shieldMode = false;
    state.unboxing = null;
    state.carry = null;
    DOM.dragCanvas.hidden = true;

    // Pick micro-event (Shift 1 = steady onboarding, Shift 2+ = random fun event)
    if (shiftNum === 1) {
      state.event = D.EVENTS_DB[0];
    } else {
      const evs = D.EVENTS_DB.slice(1);
      state.event = evs[(shiftNum - 2 + Math.floor(Math.random() * evs.length)) % evs.length];
    }
    state.auditMax = Math.max(1, 2 + (state.upgrades.audit_cap || 0) + (state.event.auditDelta || 0));

    // Pick cluster focus for juicy pure-category combos
    const cats = ['gravity', 'phase', 'energy', 'replica', 'memory'];
    state.clusterCat = cats[Math.floor(Math.random() * cats.length)];
    state.clusterDest = ['DEST_MARS', 'DEST_EUROPA', 'DEST_SATURN', 'DEST_KUIPER'][Math.floor(Math.random() * 4)];

    syncDualBoxes();
    for (const box of state.boxes) box.items = [];
    state.activeBoxIdx = 0;

    // Sealed parcels arrive in dedicated Intake Belt; bottom 5x3 Prep Bench starts completely clean!
    if (shiftNum === 1) {
      spawnToIntake('G01'); // Mars Potato Sack (unboxes to 2x3)
      spawnToIntake('G02'); // Zero-G Sunset Jars (unboxes to S-4)
      spawnToIntake('R05'); // Lunar Miner Thermos (unboxes to 1x2)
      spawnToIntake('R04'); // "Hometown Wind" (unboxes to 1x1 empty slip)
    } else {
      spawnToIntake(state.event.forceOld ? 'M02' : null);
      spawnToIntake(null);
      spawnToIntake(null);
      spawnToIntake(null);
    }
    if (state.intakeItems.length > 0) {
      state.selectedUid = state.intakeItems[0].uid;
      state.selectedZone = 'intake';
    }
    saveGame();
    updateUI();
  }

  // ===== CORE ACTIONS =====
  function flashCrateToast(msg) {
    DOM.crateToast.textContent = msg;
    DOM.crateToast.hidden = false;
    state.crateToastTimer = 1.4;
  }

  function flashPrepAlert(msg) {
    DOM.prepAlert.textContent = msg;
    DOM.prepAlert.hidden = false;
    state.prepAlertTimer = 1.6;
    state.prepFlashRed = 0.5;
  }

  function actionUnbox() {
    if (state.unboxing) return;
    const sel = getSelected();
    if (!sel || sel.zone !== 'intake' || !sel.item.sealed) return;
    const it = sel.item;
    const allowRot = !D.hasRemark(it, 'no_rotate');

    // STRICT PREP BENCH REMAINING SPACE CHECK!
    const spot = findPrepSpot(it.unboxShape, allowRot, null, null, null);
    if (!spot) {
      sfx.playError();
      flashPrepAlert('台面满');
      return;
    }

    sfx.playTapeRip();
    if (state.carry) { state.carry = null; DOM.dragCanvas.hidden = true; }
    state.unboxing = {
      uid: it.uid,
      start: performance.now(),
      dur: 220,
      targetPos: spot
    };
    updateUI();
  }

  function finishUnbox() {
    if (!state.unboxing) return;
    const u = state.unboxing;
    state.unboxing = null;
    DOM.unboxProg.style.width = '0%';
    const found = getItemByUid(u.uid);
    if (!found || found.zone !== 'intake') return;
    const it = found.item;

    // Re-verify Prep Bench spot safety
    const allowRot = !D.hasRemark(it, 'no_rotate');
    const spot = canPlaceOnGrid(state.prepItems, getPrepOpenCols(), PREP_ROWS, it.unboxShape, u.targetPos.rot, u.targetPos.gx, u.targetPos.gy, null)
      ? u.targetPos
      : findPrepSpot(it.unboxShape, allowRot, null, null, null);

    if (!spot) {
      flashPrepAlert('台面满');
      updateUI();
      return;
    }

    // Move out of sealed Intake Belt -> land unboxed real item onto bottom Prep Bench!
    state.intakeItems = state.intakeItems.filter(x => x.uid !== it.uid);
    it.sealed = false;
    it.curShape = it.unboxShape;
    it.curSprite = it.unboxSprite;
    it.gx = spot.gx;
    it.gy = spot.gy;
    it.rot = spot.rot;
    state.prepItems.push(it);
    state.selectedUid = it.uid;
    state.selectedZone = 'prep';
    sfx.playScale();
    if (it.tplId === 'M02') {
      state.shiftSpecialNotes.push('「夜夜心」×11 再次折返');
    }
    if (state.intakeItems.length < 2) spawnToIntake(null);
    updateUI();
  }

  function actionCompress() {
    const sel = getSelected();
    if (!sel || sel.zone !== 'prep') return;
    const it = sel.item;
    if (it.sealed || it.compressed || !it.compShape) return;
    const cost = getCompressCost(it);
    if (state.money < cost) {
      sfx.playError();
      flashPrepAlert('余额不足');
      return;
    }

    const allowRot = !D.hasRemark(it, 'no_rotate');
    const spot = findPrepSpot(it.compShape, allowRot, it.gx, it.gy, it.uid);
    if (!spot) {
      sfx.playError();
      flashPrepAlert('台面满');
      return;
    }

    if (state.carry) { state.carry = null; DOM.dragCanvas.hidden = true; }
    state.money -= cost;
    state.shiftSpent += cost;
    it.compressed = true;
    it.curShape = it.compShape;
    it.curSprite = it.compSprite;
    it.gx = spot.gx;
    it.gy = spot.gy;
    it.rot = spot.rot;
    sfx.playCompress();
    saveGame();
    updateUI();
  }

  function actionRotate() {
    if (state.carry && (state.carry.mode === 'hold' || state.carry.mode === 'click') && !state.carry.item.isShield) {
      const it = state.carry.item;
      if (D.hasRemark(it, 'no_rotate')) { sfx.playError(); flashPrepAlert('禁转'); return; }
      it.rot = (it.rot + 1) % 4;
      updateCarryHover(state.carry, state.carry.curX, state.carry.curY);
      sfx.playRotate();
      return;
    }
    const sel = getSelected();
    if (!sel || sel.item.isShield) return;
    const it = sel.item;
    if (D.hasRemark(it, 'no_rotate')) {
      sfx.playError();
      if (sel.zone === 'crate') flashCrateToast('禁转');
      else flashPrepAlert('禁转');
      return;
    }
    const nextRot = (it.rot + 1) % 4;

    if (sel.zone === 'prep') {
      const cols = getPrepOpenCols();
      // Try rotating in place, or nudging up to 2 cells inside Prep Grid
      let placed = null;
      const offsets = [[0,0],[-1,0],[0,-1],[-1,-1],[1,0],[0,1],[-2,0],[0,-2]];
      for (const [dx, dy] of offsets) {
        if (canPlaceOnGrid(state.prepItems, cols, PREP_ROWS, it.curShape, nextRot, it.gx + dx, it.gy + dy, it.uid)) {
          placed = { gx: it.gx + dx, gy: it.gy + dy };
          break;
        }
      }
      if (!placed) {
        sfx.playError();
        flashPrepAlert('空间不足');
        return;
      }
      it.rot = nextRot;
      it.gx = placed.gx;
      it.gy = placed.gy;
      sfx.playRotate();
      updateUI();
    } else if (sel.zone === 'crate') {
      const box = sel.box;
      const [cols, rows] = getBoxDims(box);
      let placed = null;
      const offsets = [[0,0],[-1,0],[0,-1],[-1,-1],[1,0],[0,1]];
      for (const [dx, dy] of offsets) {
        if (canPlaceOnGrid(box.items, cols, rows, it.curShape, nextRot, it.gx + dx, it.gy + dy, it.uid)) {
          placed = { gx: it.gx + dx, gy: it.gy + dy };
          break;
        }
      }
      if (!placed) {
        sfx.playError();
        flashCrateToast('空间不足');
        return;
      }
      it.rot = nextRot;
      it.gx = placed.gx;
      it.gy = placed.gy;
      sfx.playRotate();
      updateUI();
    }
  }

  function actionScrap() {
    const sel = getSelected();
    if (!sel || (sel.zone !== 'prep' && sel.zone !== 'intake')) return;
    const it = sel.item;
    const free = isFreeScrap(it);
    const val = getScrapValue(it);

    if (!free) {
      state.auditUsed += 1;
      sfx.playScrap(state.auditUsed > state.auditMax);
    } else {
      sfx.playScrap(false);
    }

    if (state.carry) { state.carry = null; DOM.dragCanvas.hidden = true; }
    state.money += val;
    state.shiftEarned += val;
    state.shiftScrapped += 1;
    if (sel.zone === 'intake') {
      state.intakeItems = state.intakeItems.filter(x => x.uid !== it.uid);
    } else {
      state.prepItems = state.prepItems.filter(x => x.uid !== it.uid);
    }
    state.selectedUid = null;
    state.selectedZone = null;

    if (state.intakeItems.length < 3) spawnToIntake(null);
    ensureSelection();
    saveGame();
    updateUI();
  }

  function actionShip() {
    if (state.shippingAnim) return;
    const box = getActiveBox();
    const evalRes = D.evaluateCrate(box, state.upgrades);
    if (!evalRes.valid) {
      sfx.playError();
      flashCrateToast(evalRes.blockTags[0] || '禁发');
      return;
    }

    sfx.playShipSuccess();
    state.money += evalRes.payout;
    state.moon += evalRes.moonGain;
    state.shiftEarned += evalRes.payout;
    state.shiftShipped += 1;
    if (evalRes.isPure) state.shiftPureBoxes += 1;

    // Clear selection if inside shipped box
    if (state.selectedZone === 'crate') {
      const sel = getSelected();
      if (sel && sel.box === box) {
        state.selectedUid = null;
        state.selectedZone = null;
      }
    }

    state.shippingAnim = { start: performance.now(), dur: 280 };
    box.items = [];

    // Refill sealed intake belt so player always has choices
    spawnToIntake(null);
    spawnToIntake(null);
    ensureSelection();
    saveGame();
    updateUI();
  }

  function moveItemToCrate(item, fromZone, box, gx, gy, rot) {
    if (item.sealed) {
      sfx.playError();
      flashCrateToast('须先拆封');
      return false;
    }
    const [cols, rows] = getBoxDims(box);
    const ignoreUid = (fromZone === 'crate') ? item.uid : null;
    if (!canPlaceOnGrid(box.items, cols, rows, item.curShape, rot, gx, gy, ignoreUid)) {
      sfx.playError();
      flashCrateToast('无法放入');
      return false;
    }

    if (fromZone === 'prep') {
      state.prepItems = state.prepItems.filter(x => x.uid !== item.uid);
      box.items.push(item);
    }
    item.gx = gx;
    item.gy = gy;
    item.rot = rot;
    state.selectedUid = item.uid;
    state.selectedZone = 'crate';
    state.shieldMode = false;

    const evalRes = D.evaluateCrate(box, state.upgrades);
    sfx.playPlace(evalRes.synergies.length > 0 || evalRes.isPure);
    updateUI();
    return true;
  }

  function moveItemToPrep(item, fromZone, gx, gy, rot) {
    if (item.isShield) {
      // Removing a shield deletes it cleanly
      const box = getActiveBox();
      box.items = box.items.filter(x => x.uid !== item.uid);
      sfx.playPick();
      updateUI();
      return true;
    }
    const cols = getPrepOpenCols();
    const ignoreUid = (fromZone === 'prep') ? item.uid : null;
    if (!canPlaceOnGrid(state.prepItems, cols, PREP_ROWS, item.curShape, rot, gx, gy, ignoreUid)) {
      sfx.playError();
      flashPrepAlert('台面满');
      return false;
    }

    if (fromZone === 'crate') {
      const box = getActiveBox();
      box.items = box.items.filter(x => x.uid !== item.uid);
      state.prepItems.push(item);
    }
    item.gx = gx;
    item.gy = gy;
    item.rot = rot;
    state.selectedUid = item.uid;
    state.selectedZone = 'prep';
    sfx.playPlace(false);
    updateUI();
    return true;
  }

  function toggleShieldAt(box, gx, gy) {
    const existing = hitTestItems(box.items, gx, gy);
    if (existing && existing.isShield) {
      box.items = box.items.filter(x => x.uid !== existing.uid);
      sfx.playPick();
      updateUI();
      return;
    }
    const [cols, rows] = getBoxDims(box);
    if (!canPlaceOnGrid(box.items, cols, rows, '1x1', 0, gx, gy, null)) {
      sfx.playError();
      return;
    }
    box.items.push({
      uid: 'SH' + (uidSeq++),
      isShield: true,
      name: '复合隔板',
      curShape: '1x1',
      curSprite: 'shield_1x1',
      gx, gy, rot: 0,
      realWeight: 0, declWeight: 0
    });
    sfx.playPlace(true);
    updateUI();
  }

  // ===== HIT TESTING =====
  function hitTestItems(items, gx, gy) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      for (const [cx, cy] of D.getPlacedCells(it)) {
        if (cx === gx && cy === gy) return it;
      }
    }
    return null;
  }

  function clientToGrid(canvas, cols, rows, cellPx, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    const gx = Math.floor((x / rect.width) * cols);
    const gy = Math.floor((y / rect.height) * rows);
    if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) return null;
    return { gx, gy };
  }

  function clientToDropOrigin(canvas, totalCols, totalRows, item, clientX, clientY, clampCols) {
    const rect = canvas.getBoundingClientRect();
    if (clientX < rect.left - 18 || clientX > rect.right + 18 || clientY < rect.top - 18 || clientY > rect.bottom + 18) {
      return null;
    }
    const maxCols = clampCols || totalCols;
    const dims = D.getShapeDims(D.rotateCells(D.SHAPES[item.curShape], item.rot));
    const fx = ((clientX - rect.left) / rect.width) * totalCols - dims.w / 2;
    const fy = ((clientY - rect.top) / rect.height) * totalRows - dims.h / 2;
    const gx = Math.max(0, Math.min(maxCols - dims.w, Math.round(fx)));
    const gy = Math.max(0, Math.min(totalRows - dims.h, Math.round(fy)));
    return { gx, gy };
  }

  // ===== CANVAS RENDERING (Pure 2D, Zero WebGL, Pixel-Crisp) =====
  function resizeCanvases() {
    if (!state.started) return;
    const box = getActiveBox();
    const [bCols, bRows] = getBoxDims(box);

    // Fit crate canvas inside crate-stage
    const cRect = DOM.crateStage.getBoundingClientRect();
    const maxW = Math.max(120, Math.floor(cRect.width - 8));
    const maxH = Math.max(120, Math.floor(cRect.height - 8));
    const cCell = Math.max(24, Math.min(52, Math.floor(Math.min(maxW / bCols, maxH / bRows))));
    state.crateCellPx = cCell;
    const cw = bCols * cCell;
    const ch = bRows * cCell;
    if (DOM.crateCanvas.width !== cw || DOM.crateCanvas.height !== ch) {
      DOM.crateCanvas.width = cw;
      DOM.crateCanvas.height = ch;
    }

    // Fit prep canvas inside prep-stage (fixed 8x3 frame)
    const pRect = DOM.prepStage.getBoundingClientRect();
    const pMaxW = Math.max(220, Math.floor(pRect.width - 8));
    const pCell = Math.max(30, Math.min(48, Math.floor(pMaxW / PREP_MAX_COLS)));
    state.prepCellPx = pCell;
    const pw = PREP_MAX_COLS * pCell;
    const ph = PREP_ROWS * pCell;
    if (DOM.prepCanvas.width !== pw || DOM.prepCanvas.height !== ph) {
      DOM.prepCanvas.width = pw;
      DOM.prepCanvas.height = ph;
    }
  }

  function drawItemSprite(ctx, item, cellPx, alpha = 1.0, offsetX = 0, offsetY = 0) {
    const cells = D.rotateCells(D.SHAPES[item.curShape], item.rot);
    const dims = D.getShapeDims(cells);
    const gx = item.gx;
    const gy = item.gy;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = false;

    if (ATLAS.ready && ATLAS.meta && ATLAS.meta.sprites) {
      const key = D.getSpriteKey(item.curSprite, item.rot);
      const f = ATLAS.meta.sprites[key];
      if (f) {
        const scale = cellPx / (ATLAS.meta.tilePx || 20);
        const cx = offsetX + (gx + dims.w / 2) * cellPx;
        const cy = offsetY + (gy + dims.h / 2) * cellPx;
        const dx = Math.round(cx - f.cx * scale);
        const dy = Math.round(cy - f.cy * scale);
        const dw = Math.round(f.w * scale);
        const dh = Math.round(f.h * scale);
        ctx.drawImage(ATLAS.img, f.x, f.y, f.w, f.h, dx, dy, dw, dh);
      } else {
        drawFallbackPoly(ctx, cells, gx, gy, cellPx, offsetX, offsetY, item);
      }
    } else {
      drawFallbackPoly(ctx, cells, gx, gy, cellPx, offsetX, offsetY, item);
    }

    // Visual status signifiers (NO text needed!)
    if (!item.isShield) {
      const firstCell = cells[0];
      const fx = offsetX + (gx + firstCell[0]) * cellPx;
      const fy = offsetY + (gy + firstCell[1]) * cellPx;

      // Sealed indicator: crisp red/gold diagonal seal notch on top-right
      if (item.sealed) {
        ctx.fillStyle = '#090E1A';
        ctx.fillRect(fx + 2, fy + 2, 10, 10);
        ctx.fillStyle = '#D6453A';
        ctx.fillRect(fx + 3, fy + 3, 8, 8);
        ctx.fillStyle = '#F5CA69';
        ctx.fillRect(fx + 5, fy + 5, 4, 4);
      }

      // Damaged indicator: vermilion X crack
      if (item.damaged) {
        ctx.strokeStyle = '#D6453A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx + 4, fy + 4);
        ctx.lineTo(fx + cellPx - 4, fy + cellPx - 4);
        ctx.moveTo(fx + cellPx - 4, fy + 4);
        ctx.lineTo(fx + 4, fy + cellPx - 4);
        ctx.stroke();
      }

      // TTL countdown bar along bottom of bounding box
      if (item.ttlMax > 0 && !item.damaged) {
        const ratio = Math.max(0, Math.min(1, item.ttlLeft / item.ttlMax));
        const bx = offsetX + gx * cellPx + 3;
        const by = offsetY + (gy + dims.h) * cellPx - 6;
        const bw = dims.w * cellPx - 6;
        ctx.fillStyle = '#090E1A';
        ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = ratio < 0.30 ? '#D6453A' : '#D9A441';
        ctx.fillRect(bx + 1, by + 1, Math.max(1, Math.round((bw - 2) * ratio)), 2);
      }
    }

    ctx.restore();
  }

  function drawFallbackPoly(ctx, cells, gx, gy, cellPx, ox, oy, item) {
    ctx.fillStyle = item.sealed ? '#C6BEB0' : '#4D607A';
    ctx.strokeStyle = '#090E1A';
    ctx.lineWidth = 2;
    for (const [dc, dr] of cells) {
      const x = ox + (gx + dc) * cellPx + 2;
      const y = oy + (gy + dr) * cellPx + 2;
      ctx.fillRect(x, y, cellPx - 4, cellPx - 4);
      ctx.strokeRect(x, y, cellPx - 4, cellPx - 4);
    }
  }

  function drawSelectionOutline(ctx, item, cellPx) {
    const cells = D.getPlacedCells(item);
    ctx.save();
    ctx.strokeStyle = '#F5CA69';
    ctx.lineWidth = 2;
    for (const [cx, cy] of cells) {
      ctx.strokeRect(cx * cellPx + 1, cy * cellPx + 1, cellPx - 2, cellPx - 2);
    }
    ctx.restore();
  }

  function drawPlacementGhost(ctx, shapeName, rot, gx, gy, cellPx, isValid) {
    const cells = D.rotateCells(D.SHAPES[shapeName], rot);
    ctx.save();
    ctx.fillStyle = isValid ? 'rgba(217, 164, 65, 0.30)' : 'rgba(214, 69, 58, 0.36)';
    ctx.strokeStyle = isValid ? '#F5CA69' : '#D6453A';
    ctx.lineWidth = 2;
    for (const [dc, dr] of cells) {
      const x = (gx + dc) * cellPx + 2;
      const y = (gy + dr) * cellPx + 2;
      ctx.fillRect(x, y, cellPx - 4, cellPx - 4);
      ctx.strokeRect(x, y, cellPx - 4, cellPx - 4);
    }
    ctx.restore();
  }

  function renderCrate(now) {
    const canvas = DOM.crateCanvas;
    const ctx = canvas.getContext('2d');
    const box = getActiveBox();
    const [cols, rows] = getBoxDims(box);
    const cellPx = state.crateCellPx;
    const evalRes = D.evaluateCrate(box, state.upgrades);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Recessed grid tiles
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#101829' : '#131D31';
        ctx.fillRect(x * cellPx, y * cellPx, cellPx, cellPx);
        ctx.strokeStyle = '#223047';
        ctx.lineWidth = 1;
        ctx.strokeRect(x * cellPx + 0.5, y * cellPx + 0.5, cellPx - 1, cellPx - 1);
      }
    }

    // Bottom row subtle gravity rail (visual cue for 沉底!)
    ctx.fillStyle = 'rgba(217, 164, 65, 0.14)';
    ctx.fillRect(0, (rows - 1) * cellPx + cellPx - 3, cols * cellPx, 3);

    // Draw items in crate
    const carryUid = (state.carry && (state.carry.mode === 'hold' || (state.carry.mode === 'click' && state.carry.hoverZone !== null)))
      ? state.carry.item.uid : null;
    for (const it of box.items) {
      const alpha = (it.uid === carryUid) ? 0.30 : 1.0;
      drawItemSprite(ctx, it, cellPx, alpha);
      if (it.uid === state.selectedUid && !carryUid) {
        drawSelectionOutline(ctx, it, cellPx);
      }
    }

    // Draw carry ghost or shield preview on crate
    if (state.carry && (state.carry.mode === 'hold' || state.carry.mode === 'click') && state.carry.hoverZone === 'crate') {
      drawPlacementGhost(ctx, state.carry.item.curShape, state.carry.item.rot, state.carry.hoverGx, state.carry.hoverGy, cellPx, state.carry.hoverValid);
    } else if (state.shieldMode && state.hoverCrate) {
      const ok = canPlaceOnGrid(box.items, cols, rows, '1x1', 0, state.hoverCrate.gx, state.hoverCrate.gy, null);
      drawPlacementGhost(ctx, '1x1', 0, state.hoverCrate.gx, state.hoverCrate.gy, cellPx, ok);
    }

    // Draw synergy lines (gold) & conflict lines (vermilion)
    for (const syn of evalRes.synergies) {
      const x1 = syn.p1[0] * cellPx, y1 = syn.p1[1] * cellPx;
      const x2 = syn.p2[0] * cellPx, y2 = syn.p2[1] * cellPx;
      ctx.save();
      ctx.strokeStyle = '#F5CA69';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    for (const cf of evalRes.conflicts) {
      const x1 = cf.p1[0] * cellPx, y1 = cf.p1[1] * cellPx;
      const x2 = cf.p2[0] * cellPx, y2 = cf.p2[1] * cellPx;
      ctx.save();
      ctx.strokeStyle = '#D6453A';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 2]);
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.stroke();
      // Midpoint crisp badge
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      ctx.fillStyle = '#090E1A';
      ctx.fillRect(mx - 22, my - 7, 44, 14);
      ctx.strokeStyle = '#D6453A';
      ctx.setLineDash([]);
      ctx.strokeRect(mx - 22, my - 7, 44, 14);
      ctx.fillStyle = '#EFECE3';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cf.label, mx, my + 0.5);
      ctx.restore();
    }

    // Laser weld shipping flash
    if (state.shippingAnim) {
      const t = (now - state.shippingAnim.start) / state.shippingAnim.dur;
      if (t >= 1) {
        state.shippingAnim = null;
      } else {
        const y = t * canvas.height;
        ctx.fillStyle = 'rgba(245, 202, 105, 0.35)';
        ctx.fillRect(0, y - 6, canvas.width, 12);
        ctx.fillStyle = '#EFECE3';
        ctx.fillRect(0, y - 1, canvas.width, 2);
      }
    }
  }

  function renderPrep(now) {
    const canvas = DOM.prepCanvas;
    const ctx = canvas.getContext('2d');
    const openCols = getPrepOpenCols();
    const cellPx = state.prepCellPx;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw open cells (0..openCols-1) & locked steel shutter columns (openCols..7)
    for (let y = 0; y < PREP_ROWS; y++) {
      for (let x = 0; x < PREP_MAX_COLS; x++) {
        const px = x * cellPx;
        const py = y * cellPx;
        if (x < openCols) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#111A2B' : '#152035';
          ctx.fillRect(px, py, cellPx, cellPx);
          ctx.strokeStyle = '#25354E';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, cellPx - 1, cellPx - 1);
        } else {
          // Locked dark-steel shutter column
          ctx.fillStyle = '#0D1321';
          ctx.fillRect(px, py, cellPx, cellPx);
          ctx.strokeStyle = '#1E2A3F';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px + 4, py + cellPx - 4);
          ctx.lineTo(px + cellPx - 4, py + 4);
          ctx.stroke();
          ctx.strokeStyle = '#1B2639';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, cellPx - 1, cellPx - 1);
          // Tiny pixel padlock in middle row of first locked column
          if (y === 1 && x === openCols) {
            const cx = Math.floor(px + cellPx / 2);
            const cy = Math.floor(py + cellPx / 2);
            ctx.fillStyle = '#4D607A';
            ctx.fillRect(cx - 5, cy - 1, 10, 8);
            ctx.strokeStyle = '#7A90AD';
            ctx.lineWidth = 2;
            ctx.strokeRect(cx - 3, cy - 6, 6, 5);
          }
        }
      }
    }

    // Divider line between open prep area and locked steel shutters
    if (openCols < PREP_MAX_COLS) {
      ctx.fillStyle = '#4D607A';
      ctx.fillRect(openCols * cellPx - 1, 0, 2, PREP_ROWS * cellPx);
    }

    // Draw items on Prep Bench
    const carryUid = (state.carry && (state.carry.mode === 'hold' || (state.carry.mode === 'click' && state.carry.hoverZone !== null)))
      ? state.carry.item.uid : null;
    for (const it of state.prepItems) {
      const alpha = (it.uid === carryUid) ? 0.30 : 1.0;
      drawItemSprite(ctx, it, cellPx, alpha);
      if (it.uid === state.selectedUid && !carryUid) {
        drawSelectionOutline(ctx, it, cellPx);
      }
    }

    // Laser-cut unboxing progress animation (item lands onto Prep Bench when complete!)
    if (state.unboxing) {
      const t = Math.min(1, (now - state.unboxing.start) / state.unboxing.dur);
      DOM.unboxProg.style.width = `${Math.round(t * 100)}%`;
      const pos = state.unboxing.targetPos;
      const found = getItemByUid(state.unboxing.uid);
      if (found && pos) {
        const it = found.item;
        drawPlacementGhost(ctx, it.unboxShape, pos.rot, pos.gx, pos.gy, cellPx, true);
      }
      if (t >= 1) finishUnbox();
    }

    // Carry ghost preview over Prep Bench
    if (state.carry && (state.carry.mode === 'hold' || state.carry.mode === 'click') && state.carry.hoverZone === 'prep') {
      drawPlacementGhost(ctx, state.carry.item.curShape, state.carry.item.rot, state.carry.hoverGx, state.carry.hoverGy, cellPx, state.carry.hoverValid);
    }

    // Red flash pulse when Prep Bench is full
    if (state.prepFlashRed > 0) {
      ctx.strokeStyle = '#D6453A';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, openCols * cellPx - 3, PREP_ROWS * cellPx - 3);
    }
  }

  function renderDragGhost() {
    const dc = DOM.dragCanvas;
    const c = state.carry;
    const show = c && (c.mode === 'hold' || (c.mode === 'click' && c.hoverZone !== null));
    if (!show) {
      dc.hidden = true;
      return;
    }
    const it = c.item;
    const cellPx = (c.hoverZone === 'crate') ? state.crateCellPx : state.prepCellPx;
    const dims = D.getShapeDims(D.rotateCells(D.SHAPES[it.curShape], it.rot));
    const pad = 12;
    const w = dims.w * cellPx + pad * 2;
    const h = dims.h * cellPx + pad * 2;
    if (dc.width !== w || dc.height !== h) {
      dc.width = w;
      dc.height = h;
    }
    const ctx = dc.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    const ghostItem = { ...it, gx: 0, gy: 0 };
    drawItemSprite(ctx, ghostItem, cellPx, 0.90, pad, pad);
    dc.style.transform = `translate(${Math.round(c.curX - w / 2)}px, ${Math.round(c.curY - h / 2)}px)`;
    dc.hidden = false;
  }

  // ===== UI SYNCHRONIZATION =====
  function updateUI() {
    if (!state.started) return;
    resizeCanvases();

    // 1. Top HUD
    DOM.hudShift.textContent = `B-${String(state.shift).padStart(2, '0')}`;
    DOM.hudMoney.textContent = `¥${state.money}`;
    DOM.hudMoon.textContent = `☾${state.moon}`;
    DOM.hudQuota.textContent = `${state.shiftShipped}/${state.shiftQuota}`;

    // Audit pips
    DOM.hudAudit.innerHTML = '';
    for (let i = 0; i < state.auditMax; i++) {
      const pip = document.createElement('span');
      pip.className = 'audit-pip' + (i < state.auditUsed ? ' used' : '');
      DOM.hudAudit.appendChild(pip);
    }

    if (state.event && state.event.id !== 'EV_NONE') {
      DOM.hudEvent.textContent = state.event.tag;
      DOM.hudEvent.hidden = false;
    } else {
      DOM.hudEvent.hidden = true;
    }

    if (state.offlinePending > 0) {
      DOM.btnOffline.textContent = `+¥${state.offlinePending}`;
      DOM.btnOffline.hidden = false;
    } else {
      DOM.btnOffline.hidden = true;
    }

    DOM.btnShiftEnd.classList.toggle('is-ready', state.shiftShipped >= state.shiftQuota);

    // 2. Left Instrument Console + LCD Manifest
    const sel = getSelected();
    if (sel && !sel.item.isShield) {
      const it = sel.item;
      const inIntake = (sel.zone === 'intake');
      const inPrep = (sel.zone === 'prep');
      const mismatch = Math.abs(it.realWeight - it.declWeight) > 0.05;

      DOM.scaleReadout.textContent = `${it.realWeight.toFixed(1)}K`;
      DOM.scaleReadout.classList.toggle('is-mismatch', mismatch);
      DOM.scaleDecl.textContent = `报${it.declWeight.toFixed(1)}K`;
      DOM.scaleStatus.textContent = it.sealed ? '未拆' : (mismatch ? '异重' : '正常');
      DOM.scaleStatus.classList.toggle('is-warn', mismatch || it.sealed);

      DOM.btnUnbox.disabled = !(inIntake && it.sealed && !state.unboxing);

      const canComp = inPrep && !it.sealed && !it.compressed && !!it.compShape;
      DOM.btnCompress.disabled = !canComp;
      DOM.compressLabel.textContent = canComp ? `压缩¥${getCompressCost(it)}` : '压缩';

      DOM.btnRotate.disabled = inIntake || D.hasRemark(it, 'no_rotate');

      const canScrap = inPrep || inIntake;
      DOM.btnScrap.disabled = !canScrap;
      if (canScrap) {
        const sv = getScrapValue(it);
        DOM.scrapLabel.textContent = `报残 ¥${sv}`;
      } else {
        DOM.scrapLabel.textContent = '报残';
      }

      // LCD Manifest
      const cat = D.CATEGORIES[it.cat];
      const dest = D.DESTINATIONS[it.dest];
      const cellCount = D.SHAPES[it.curShape].length;
      DOM.mfCat.textContent = cat ? cat.name : '--';
      DOM.mfName.textContent = it.sealed ? `${it.code} 封箱退件` : it.name;
      DOM.mfMeta.textContent = `${cellCount}格 · ${it.realWeight.toFixed(1)}K · ¥${it.baseValue}`;
      DOM.mfEarth.textContent = `地球·${it.earthCity}`;
      DOM.mfDest.textContent = dest ? `→ ${dest.short.slice(0, 1)} ${dest.name}` : '';
      DOM.mfDest.className = 'mf-dest' + (dest && (dest.routeType === 'iso' || dest.routeType === 'burn') ? ' is-iso' : '');

      DOM.mfRemarks.innerHTML = '';
      if (it.sealed) {
        const s = document.createElement('span');
        s.className = 'rmk-pill rmk-gold';
        s.textContent = '须拆封';
        DOM.mfRemarks.appendChild(s);
      }
      if (it.damaged) {
        const s = document.createElement('span');
        s.className = 'rmk-pill rmk-red';
        s.textContent = '残次';
        DOM.mfRemarks.appendChild(s);
      }
      if (!it.sealed) {
        for (const rmk of it.remarks) {
          const s = document.createElement('span');
          s.className = 'rmk-pill' + (rmk === 'solo' || rmk === 'no_crush' ? ' rmk-red' : ' rmk-gold');
          s.textContent = D.REMARK_LABELS[rmk] || rmk;
          DOM.mfRemarks.appendChild(s);
        }
      }
      DOM.mfStory.textContent = it.sealed ? '' : (it.story ? `“${it.story}”` : '');
    } else {
      DOM.scaleReadout.textContent = '--.-K';
      DOM.scaleReadout.classList.remove('is-mismatch');
      DOM.scaleDecl.textContent = '报--.-';
      DOM.scaleStatus.textContent = '待机';
      DOM.scaleStatus.classList.remove('is-warn');
      DOM.btnUnbox.disabled = true;
      DOM.btnCompress.disabled = true;
      DOM.compressLabel.textContent = '压缩';
      DOM.btnRotate.disabled = true;
      DOM.btnScrap.disabled = true;
      DOM.scrapLabel.textContent = '报残';
      DOM.mfCat.textContent = '--';
      DOM.mfName.textContent = '待选退件';
      DOM.mfMeta.textContent = '--';
      DOM.mfEarth.textContent = '';
      DOM.mfDest.textContent = '';
      DOM.mfRemarks.innerHTML = '';
      DOM.mfStory.textContent = '';
    }

    // Shield button visibility
    if (state.upgrades.shield_kit) {
      DOM.btnShield.hidden = false;
      DOM.btnShield.classList.toggle('is-active', state.shieldMode);
    } else {
      DOM.btnShield.hidden = true;
    }

    // 3. Right Return Crate Header & Ship Button
    const box = getActiveBox();
    const evalRes = D.evaluateCrate(box, state.upgrades);

    // Box tabs (Box A/B + unlocked box types)
    DOM.boxTabs.innerHTML = '';
    if (state.boxes.length > 1) {
      state.boxes.forEach((b, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'box-tab' + (idx === state.activeBoxIdx ? ' active' : '');
        btn.textContent = `${b.label}·${D.BOX_TYPES[b.type].short}`;
        btn.onclick = () => {
          state.activeBoxIdx = idx;
          sfx.playPick();
          updateUI();
        };
        DOM.boxTabs.appendChild(btn);
      });
    }
    const unlockedTypes = getUnlockedBoxTypes();
    if (unlockedTypes.length > 1) {
      unlockedTypes.forEach(tId => {
        const spec = D.BOX_TYPES[tId];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'box-tab' + (box.type === tId ? ' active' : '');
        btn.textContent = spec.short;
        btn.onclick = () => {
          if (box.type === tId) return;
          if (box.items.length > 0) {
            sfx.playError();
            flashCrateToast('先清空盒');
            return;
          }
          box.type = tId;
          sfx.playPick();
          updateUI();
        };
        DOM.boxTabs.appendChild(btn);
      });
    } else if (state.boxes.length === 1) {
      const tag = document.createElement('span');
      tag.className = 'box-tab active';
      tag.textContent = `${D.BOX_TYPES[box.type].name} ${evalRes.cols}×${evalRes.rows}`;
      DOM.boxTabs.appendChild(tag);
    }

    const overW = evalRes.totalWeight > evalRes.maxWeight + 0.001;
    DOM.crateWeight.textContent = `${evalRes.totalWeight.toFixed(1)}/${evalRes.maxWeight}K`;
    DOM.crateWeight.classList.toggle('over', overW);
    const wPct = Math.max(0, Math.min(100, (evalRes.totalWeight / evalRes.maxWeight) * 100));
    DOM.weightFill.style.width = `${wPct}%`;
    DOM.weightFill.className = 'weight-fill' + (overW ? ' over' : (wPct > 78 ? ' warn' : ''));
    DOM.crateMult.textContent = `×${evalRes.mult.toFixed(2)}`;
    DOM.crateGrade.textContent = evalRes.grade;
    DOM.crateGrade.className = 'grade-chip' + (evalRes.grade !== '-' ? ` g-${evalRes.grade}` : '');

    // Tags strip
    DOM.crateTags.innerHTML = '';
    for (const bt of evalRes.blockTags) {
      const s = document.createElement('span');
      s.className = 'ctag ctag-bad';
      s.textContent = bt;
      DOM.crateTags.appendChild(s);
    }
    for (const t of evalRes.tags.slice(0, 4)) {
      const s = document.createElement('span');
      s.className = 'ctag ctag-syn';
      s.textContent = t;
      DOM.crateTags.appendChild(s);
    }

    // Ship button
    const hasItems = box.items.some(x => !x.isShield);
    DOM.btnShip.disabled = !hasItems || !evalRes.valid;
    DOM.btnShip.classList.toggle('is-blocked', hasItems && !evalRes.valid);
    if (hasItems && !evalRes.valid) {
      DOM.shipLabel.textContent = evalRes.blockTags[0] || '禁发';
      DOM.shipVal.textContent = '×';
    } else {
      DOM.shipLabel.textContent = '封箱';
      DOM.shipVal.textContent = hasItems ? `+¥${evalRes.payout}${evalRes.moonGain ? ` ☾${evalRes.moonGain}` : ''}` : '¥0';
    }

    // 4. Dedicated Sealed Intake Belt + Prep Bench Header
    renderIntakeList();
    const openTotal = getPrepOpenCols() * PREP_ROWS;
    let prepOcc = 0;
    for (const it of state.prepItems) prepOcc += D.SHAPES[it.curShape].length;
    DOM.prepSpace.textContent = `${prepOcc}/${openTotal}`;
  }

  function renderIntakeList() {
    DOM.intakeCount.textContent = `${state.intakeItems.length}/${INTAKE_MAX}`;
    DOM.intakeList.innerHTML = '';
    for (let i = 0; i < INTAKE_MAX; i++) {
      const it = state.intakeItems[i];
      if (!it) {
        const empty = document.createElement('div');
        empty.className = 'intake-slot is-empty';
        empty.textContent = '空';
        DOM.intakeList.appendChild(empty);
        continue;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'intake-slot' + (state.selectedUid === it.uid ? ' is-selected' : '');
      btn.onclick = () => {
        cancelCarry(true);
        state.shieldMode = false;
        state.selectedUid = it.uid;
        state.selectedZone = 'intake';
        sfx.playPick();
        updateUI();
      };

      const ico = document.createElement('canvas');
      ico.className = 'intake-ico';
      ico.width = 20;
      ico.height = 20;
      drawMiniSprite(ico, it.curSprite);

      const info = document.createElement('div');
      info.className = 'intake-info';
      const cat = D.CATEGORIES[it.cat];
      const dest = D.DESTINATIONS[it.dest];
      const top = document.createElement('div');
      top.className = 'intake-top';
      top.textContent = `${cat ? cat.name : ''}`;
      const bot = document.createElement('div');
      bot.className = 'intake-bot' + (dest && (dest.routeType === 'iso' || dest.routeType === 'burn') ? ' is-iso' : '');
      bot.textContent = `${dest ? dest.short : ''}`;
      info.appendChild(top);
      info.appendChild(bot);

      btn.appendChild(ico);
      btn.appendChild(info);
      DOM.intakeList.appendChild(btn);
    }
  }

  function drawMiniSprite(canvas, spriteId) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (ATLAS.ready && ATLAS.meta && ATLAS.meta.sprites) {
      const f = ATLAS.meta.sprites[`${spriteId}_r0`];
      if (f) {
        const scale = Math.min((canvas.width - 2) / f.w, (canvas.height - 2) / f.h);
        const dw = Math.max(4, Math.round(f.w * scale));
        const dh = Math.max(4, Math.round(f.h * scale));
        const dx = Math.floor((canvas.width - dw) / 2);
        const dy = Math.floor((canvas.height - dh) / 2);
        ctx.drawImage(ATLAS.img, f.x, f.y, f.w, f.h, dx, dy, dw, dh);
        return;
      }
    }
    ctx.fillStyle = '#C6BEB0';
    ctx.fillRect(4, 4, 18, 18);
    ctx.fillStyle = '#D9A441';
    ctx.fillRect(4, 11, 18, 4);
  }

  // ===== MODALS (Native <dialog> with strict single-entry & HUD isolation) =====
  function openUpgradeModal() {
    cancelCarry(true);
    renderUpgradeList();
    document.body.classList.add('modal-open');
    DOM.dlgUpgrade.returnValue = '';
    DOM.dlgUpgrade.showModal();
  }

  function closeUpgradeModal() {
    DOM.dlgUpgrade.close();
    DOM.dlgUpgrade.returnValue = '';
    document.body.classList.remove('modal-open');
    updateUI();
  }

  function renderUpgradeList() {
    DOM.upgBal.textContent = `¥${state.money} · ☾${state.moon}`;
    DOM.upgList.innerHTML = '';
    for (const upg of D.UPGRADES) {
      const lv = state.upgrades[upg.id] || 0;
      const isMax = lv >= upg.max;
      const cost = isMax ? 0 : upg.costs[lv];
      const canBuy = !isMax && (upg.cur === 'moon' ? state.moon >= cost : state.money >= cost);

      const card = document.createElement('div');
      card.className = 'upg-card' + (isMax ? ' is-max' : '');

      const top = document.createElement('div');
      top.className = 'upg-top';
      const nm = document.createElement('span');
      nm.className = 'upg-name';
      nm.textContent = upg.name;
      const pips = document.createElement('span');
      pips.className = 'upg-pips';
      for (let i = 0; i < upg.max; i++) {
        const p = document.createElement('span');
        p.className = 'upg-pip' + (i < lv ? ' on' : '');
        pips.appendChild(p);
      }
      top.appendChild(nm);
      top.appendChild(pips);

      const stat = document.createElement('div');
      stat.className = 'upg-stat';
      stat.textContent = isMax ? 'MAX' : upg.stat(lv);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-btn upg-buy' + (canBuy ? ' px-btn-gold' : '');
      btn.disabled = !canBuy;
      btn.textContent = isMax ? '已满' : (upg.cur === 'moon' ? `☾${cost}` : `¥${cost}`);
      btn.onclick = () => {
        if (!canBuy) return;
        if (upg.cur === 'moon') state.moon -= cost;
        else { state.money -= cost; state.shiftSpent += cost; }
        state.upgrades[upg.id] = lv + 1;
        if (upg.id === 'audit_cap') state.auditMax += 1;
        if (upg.id === 'dual_box') syncDualBoxes();
        sfx.playUpgrade();
        saveGame();
        renderUpgradeList();
        updateUI();
      };

      card.appendChild(top);
      card.appendChild(stat);
      card.appendChild(btn);
      DOM.upgList.appendChild(card);
    }
  }

  function openReceiptModal() {
    cancelCarry(true);
    const met = state.shiftShipped >= state.shiftQuota;
    DOM.rcpTitle.textContent = met ? '收班小票' : '提前收班';
    DOM.rcpShift.textContent = `B-${String(state.shift).padStart(2, '0')}`;
    const net = state.shiftEarned - state.shiftSpent;
    const rows = [
      ['发出退盒', `${state.shiftShipped} / ${state.shiftQuota}`],
      ['纯类精品盒', `${state.shiftPureBoxes}`],
      ['残次核销', `${state.shiftScrapped}`],
      ['抽检记录', `${state.auditUsed} / ${state.auditMax}`],
      ['本班净收', `${net >= 0 ? '+' : ''}¥${net}`, true],
      ['当前结余', `¥${state.money} · ☾${state.moon}`]
    ];
    DOM.rcpBody.innerHTML = '';
    for (const [k, v, isTotal] of rows) {
      const r = document.createElement('div');
      r.className = 'rcp-row' + (isTotal ? ' rcp-total' : '');
      const s1 = document.createElement('span'); s1.textContent = k;
      const s2 = document.createElement('span'); s2.textContent = v;
      r.appendChild(s1); r.appendChild(s2);
      DOM.rcpBody.appendChild(r);
    }
    if (state.shiftSpecialNotes.length > 0) {
      const tag = document.createElement('div');
      tag.className = 'rcp-tag';
      tag.textContent = state.shiftSpecialNotes[0];
      DOM.rcpBody.appendChild(tag);
    }
    DOM.btnRcpNext.textContent = met ? '下班' : '续班';

    document.body.classList.add('modal-open');
    DOM.dlgReceipt.returnValue = '';
    DOM.dlgReceipt.showModal();
  }

  function closeReceiptAndProceed(isReplay) {
    const met = state.shiftShipped >= state.shiftQuota;
    DOM.dlgReceipt.close();
    DOM.dlgReceipt.returnValue = '';
    document.body.classList.remove('modal-open');
    if (isReplay) {
      global.localStorage.removeItem(SAVE_KEY);
      state.money = 80;
      state.moon = 0;
      for (const k of Object.keys(state.upgrades)) state.upgrades[k] = 0;
      state.boxes = [{ id: 'A', label: '盒A', type: 'std', items: [] }];
      startShift(1);
    } else if (met) {
      startShift(state.shift + 1);
    } else {
      updateUI();
    }
  }

  // ===== POINTER INTERACTION (Hold-Drag + Click-Carry + Click-Empty-to-Drop) =====
  function updateCarryHover(c, clientX, clientY) {
    c.curX = clientX;
    c.curY = clientY;
    const box = getActiveBox();
    const [bCols, bRows] = getBoxDims(box);
    const dropC = clientToDropOrigin(DOM.crateCanvas, bCols, bRows, c.item, clientX, clientY, bCols);
    const dropP = clientToDropOrigin(DOM.prepCanvas, PREP_MAX_COLS, PREP_ROWS, c.item, clientX, clientY, getPrepOpenCols());

    if (dropC) {
      c.hoverZone = 'crate';
      c.hoverGx = dropC.gx;
      c.hoverGy = dropC.gy;
      const ign = (c.fromZone === 'crate') ? c.item.uid : null;
      c.hoverValid = !c.item.sealed &&
        canPlaceOnGrid(box.items, bCols, bRows, c.item.curShape, c.item.rot, dropC.gx, dropC.gy, ign);
    } else if (dropP) {
      c.hoverZone = 'prep';
      c.hoverGx = dropP.gx;
      c.hoverGy = dropP.gy;
      const ign = (c.fromZone === 'prep') ? c.item.uid : null;
      c.hoverValid = canPlaceOnGrid(state.prepItems, getPrepOpenCols(), PREP_ROWS, c.item.curShape, c.item.rot, dropP.gx, dropP.gy, ign);
    } else {
      c.hoverZone = null;
      c.hoverValid = false;
    }
  }

  function cancelCarry(keepSelection) {
    if (!state.carry) return;
    state.carry.item.rot = state.carry.origRot;
    state.carry = null;
    DOM.dragCanvas.hidden = true;
    if (!keepSelection) {
      state.selectedUid = null;
      state.selectedZone = null;
    }
    updateUI();
  }

  function commitCarryDrop() {
    if (!state.carry) return false;
    const c = state.carry;
    if (c.hoverZone === 'crate') {
      if (c.item.sealed) {
        sfx.playError();
        flashCrateToast('须先拆封');
        cancelCarry(true);
        return false;
      }
      if (c.hoverValid && moveItemToCrate(c.item, c.fromZone, getActiveBox(), c.hoverGx, c.hoverGy, c.item.rot)) {
        state.carry = null;
        DOM.dragCanvas.hidden = true;
        return true;
      }
      cancelCarry(true);
      return false;
    }
    if (c.hoverZone === 'prep') {
      if (c.hoverValid && moveItemToPrep(c.item, c.fromZone, c.hoverGx, c.hoverGy, c.item.rot)) {
        state.carry = null;
        DOM.dragCanvas.hidden = true;
        return true;
      }
      cancelCarry(true);
      return false;
    }
    // Dropped or clicked in blank area outside grids -> cleanly put down!
    cancelCarry(false);
    sfx.playPick();
    return false;
  }

  function startCarry(item, fromZone, e) {
    state.shieldMode = false;
    state.selectedUid = item.uid;
    state.selectedZone = fromZone;
    state.carry = {
      item, fromZone,
      origRot: item.rot,
      mode: 'pending',
      startX: e.clientX, startY: e.clientY,
      curX: e.clientX, curY: e.clientY,
      hoverZone: null, hoverGx: 0, hoverGy: 0, hoverValid: false
    };
    sfx.playPick();
    updateUI();
  }

  function handlePrepPointerDown(e) {
    if (e.button === 2) {
      if (state.carry) { cancelCarry(true); sfx.playPick(); }
      return;
    }
    const cell = clientToGrid(DOM.prepCanvas, PREP_MAX_COLS, PREP_ROWS, state.prepCellPx, e.clientX, e.clientY);
    if (!cell || cell.gx >= getPrepOpenCols()) {
      if (state.carry && state.carry.mode === 'click') { cancelCarry(false); sfx.playPick(); }
      return;
    }

    const hit = hitTestItems(state.prepItems, cell.gx, cell.gy);

    // If currently carrying an item via click-carry:
    if (state.carry && state.carry.mode === 'click') {
      updateCarryHover(state.carry, e.clientX, e.clientY);
      if (hit && hit.uid !== state.carry.item.uid) {
        // Clicked a different item -> put old item back and pick up new item
        cancelCarry(true);
        startCarry(hit, 'prep', e);
        return;
      }
      if (state.carry.hoverZone === 'prep' && state.carry.hoverValid) {
        commitCarryDrop();
        return;
      }
      cancelCarry(true);
      sfx.playPick();
      return;
    }

    if (hit) {
      startCarry(hit, 'prep', e);
      return;
    }

    // Clicked empty Prep cell when not carrying -> deselect cleanly
    state.selectedUid = null;
    state.selectedZone = null;
    updateUI();
  }

  function handleCratePointerDown(e) {
    const box = getActiveBox();
    const [cols, rows] = getBoxDims(box);
    const cell = clientToGrid(DOM.crateCanvas, cols, rows, state.crateCellPx, e.clientX, e.clientY);
    if (!cell) return;

    // Right-click: cancel carry OR pop crate item back to Prep Bench
    if (e.button === 2) {
      if (state.carry) { cancelCarry(true); sfx.playPick(); return; }
      const hit = hitTestItems(box.items, cell.gx, cell.gy);
      if (hit) {
        if (hit.isShield) {
          box.items = box.items.filter(x => x.uid !== hit.uid);
          sfx.playPick();
          updateUI();
        } else {
          const spot = findPrepSpot(hit.curShape, !D.hasRemark(hit, 'no_rotate'), null, null, null);
          if (spot) moveItemToPrep(hit, 'crate', spot.gx, spot.gy, spot.rot);
          else { sfx.playError(); flashPrepAlert('台面满'); }
        }
      }
      return;
    }

    if (state.shieldMode) {
      toggleShieldAt(box, cell.gx, cell.gy);
      return;
    }

    const hit = hitTestItems(box.items, cell.gx, cell.gy);

    // If currently carrying an item via click-carry:
    if (state.carry && state.carry.mode === 'click') {
      updateCarryHover(state.carry, e.clientX, e.clientY);
      if (hit && !hit.isShield && hit.uid !== state.carry.item.uid) {
        cancelCarry(true);
        startCarry(hit, 'crate', e);
        return;
      }
      if (state.carry.hoverZone === 'crate') {
        commitCarryDrop();
        return;
      }
      cancelCarry(true);
      sfx.playPick();
      return;
    }

    if (hit) {
      if (hit.isShield) {
        box.items = box.items.filter(x => x.uid !== hit.uid);
        sfx.playPick();
        updateUI();
        return;
      }
      startCarry(hit, 'crate', e);
      return;
    }

    // Clicked empty Crate cell when not carrying -> deselect cleanly
    state.selectedUid = null;
    state.selectedZone = null;
    updateUI();
  }

  function handleWindowPointerDown(e) {
    if (!state.started || document.body.classList.contains('modal-open')) return;
    if (e.target === DOM.prepCanvas || e.target === DOM.crateCanvas) return;
    if (e.target.closest && e.target.closest('button')) return;
    // Clicked any blank background outside canvases & buttons -> put down carried item cleanly!
    if (state.carry && state.carry.mode === 'click') {
      cancelCarry(false);
      sfx.playPick();
    }
  }

  function handleWindowPointerMove(e) {
    if (state.carry) {
      if (state.carry.mode === 'pending') {
        const dx = e.clientX - state.carry.startX;
        const dy = e.clientY - state.carry.startY;
        if (Math.hypot(dx, dy) > 6) {
          state.carry.mode = 'hold';
        }
      }
      if (state.carry.mode === 'hold' || state.carry.mode === 'click') {
        updateCarryHover(state.carry, e.clientX, e.clientY);
      }
      return;
    }

    if (state.shieldMode) {
      const box = getActiveBox();
      const [bCols, bRows] = getBoxDims(box);
      state.hoverCrate = clientToGrid(DOM.crateCanvas, bCols, bRows, state.crateCellPx, e.clientX, e.clientY);
    } else {
      state.hoverCrate = null;
    }
  }

  function handleWindowPointerUp(e) {
    if (!state.carry) return;
    if (state.carry.mode === 'pending') {
      // Quick click -> enter Click-Carry mode so moving mouse previews & clicking empty cell drops!
      state.carry.mode = 'click';
      updateCarryHover(state.carry, e.clientX, e.clientY);
      return;
    }
    if (state.carry.mode === 'hold') {
      updateCarryHover(state.carry, e.clientX, e.clientY);
      commitCarryDrop();
    }
  }

  // ===== MAIN LOOP =====
  function tick(now) {
    if (!state.lastTick) state.lastTick = now;
    const dt = Math.min(0.1, (now - state.lastTick) / 1000);
    state.lastTick = now;

    const modalOpen = document.body.classList.contains('modal-open');
    if (state.started && !modalOpen) {
      // Timed parcels TTL decay on Prep Bench
      let needUI = false;
      for (const it of state.prepItems) {
        if (it.ttlMax > 0 && !it.damaged) {
          it.ttlLeft = Math.max(0, it.ttlLeft - dt);
          if (it.ttlLeft <= 0) {
            it.damaged = true;
            sfx.playError();
            needUI = true;
          }
        }
      }

      // Gentle automatic parcel arrival into dedicated Sealed Intake Belt (never clogs Prep Bench!)
      state.spawnAccum += dt;
      if (state.spawnAccum >= 4.5) {
        state.spawnAccum = 0;
        if (state.intakeItems.length < INTAKE_MAX) {
          spawnToIntake(null);
          needUI = true;
        }
      }

      // Automatic pipeline passive income
      if (state.upgrades.auto_pipe > 0) {
        state.pipeAccum += dt;
        if (state.pipeAccum >= 10) {
          state.pipeAccum -= 10;
          const inc = state.upgrades.auto_pipe * 5;
          state.money += inc;
          state.shiftEarned += inc;
          needUI = true;
        }
      }

      if (state.crateToastTimer > 0) {
        state.crateToastTimer -= dt;
        if (state.crateToastTimer <= 0) DOM.crateToast.hidden = true;
      }
      if (state.prepAlertTimer > 0) {
        state.prepAlertTimer -= dt;
        if (state.prepAlertTimer <= 0) DOM.prepAlert.hidden = true;
      }
      if (state.prepFlashRed > 0) state.prepFlashRed = Math.max(0, state.prepFlashRed - dt);

      if (needUI) updateUI();
      renderCrate(now);
      renderPrep(now);
      renderDragGhost();
    }

    requestAnimationFrame(tick);
  }

  // ===== WIRE EVENTS =====
  function bindEvents() {
    DOM.btnStart.onclick = () => {
      sfx.playSwitch();
      state.started = true;
      DOM.viewStart.hidden = true;
      DOM.viewPlay.hidden = false;
      startShift(state.shift);
    };

    DOM.btnOffline.onclick = () => {
      if (state.offlinePending <= 0) return;
      state.money += state.offlinePending;
      state.offlinePending = 0;
      sfx.playUpgrade();
      saveGame();
      updateUI();
    };

    DOM.btnMute.onclick = () => {
      sfx.setMuted(!sfx.muted);
      DOM.btnMute.textContent = sfx.muted ? '静' : '音';
      DOM.btnMute.classList.toggle('is-active', sfx.muted);
    };

    DOM.btnUpgrade.onclick = () => { sfx.playPick(); openUpgradeModal(); };
    DOM.btnUpgClose.onclick = () => { sfx.playPick(); closeUpgradeModal(); };
    DOM.dlgUpgrade.addEventListener('cancel', (e) => { e.preventDefault(); closeUpgradeModal(); });

    DOM.btnShiftEnd.onclick = () => { sfx.playPick(); openReceiptModal(); };
    DOM.btnRcpNext.onclick = () => { sfx.playSwitch(); closeReceiptAndProceed(false); };
    DOM.btnRcpReplay.onclick = () => { sfx.playSwitch(); closeReceiptAndProceed(true); };
    DOM.dlgReceipt.addEventListener('cancel', (e) => { e.preventDefault(); closeReceiptAndProceed(false); });

    DOM.btnUnbox.onclick = actionUnbox;
    DOM.btnCompress.onclick = actionCompress;
    DOM.btnRotate.onclick = actionRotate;
    DOM.btnScrap.onclick = actionScrap;
    DOM.btnShip.onclick = actionShip;
    DOM.btnShield.onclick = () => {
      state.shieldMode = !state.shieldMode;
      sfx.playPick();
      updateUI();
    };

    DOM.prepCanvas.addEventListener('pointerdown', handlePrepPointerDown);
    DOM.crateCanvas.addEventListener('pointerdown', handleCratePointerDown);
    DOM.crateCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
    DOM.prepCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
    DOM.crateCanvas.addEventListener('mouseleave', () => { state.hoverCrate = null; });
    global.addEventListener('pointerdown', handleWindowPointerDown);
    global.addEventListener('pointermove', handleWindowPointerMove);
    global.addEventListener('pointerup', handleWindowPointerUp);
    global.addEventListener('resize', () => { if (state.started) resizeCanvases(); });

    // Mouse wheel rotate
    global.addEventListener('wheel', (e) => {
      if (!state.started || document.body.classList.contains('modal-open')) return;
      if (state.selectedUid) {
        e.preventDefault();
        actionRotate();
      }
    }, { passive: false });

    // Keyboard shortcuts (mapped strictly to unique visible actions)
    global.addEventListener('keydown', (e) => {
      if (!state.started || document.body.classList.contains('modal-open')) return;
      const k = e.key.toLowerCase();
      if (k === 'r') { e.preventDefault(); actionRotate(); }
      else if (k === 'u') { e.preventDefault(); actionUnbox(); }
      else if (k === 'c') { e.preventDefault(); actionCompress(); }
      else if (k === 'x') { e.preventDefault(); actionScrap(); }
      else if (k === ' ') { e.preventDefault(); actionShip(); }
      else if (k === 'm') { e.preventDefault(); DOM.btnMute.click(); }
      else if (k === 'tab' && state.boxes.length > 1) {
        e.preventDefault();
        state.activeBoxIdx = (state.activeBoxIdx + 1) % state.boxes.length;
        sfx.playPick();
        updateUI();
      }
    });
  }

  // ===== BOOT =====
  drawStartPorthole();
  loadSave();
  bindEvents();
  loadAtlas().then(() => {
    if (state.started) updateUI();
  });
  requestAnimationFrame(tick);
})(window);
