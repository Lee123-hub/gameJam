// Moon Return Officer v4 — 12-Angle 3D Parcels, Growing 3D Parcel Mountain, Mutating 3D Earth & Pulse Cannon
(function (global) {
  'use strict';

  const ITEM_SIZE = 64;
  const EARTH_SIZE = 96;
  const ANGLES = 12;
  const BOSS_W = 96;
  const BOSS_H = 64;
  const BOSS_ANGLES = 8;

  const ITEM_ROWS = {
    potato: 0, alien_egg: 1, roast_chicken: 2, empty_wind: 3, bebop_bento: 4, babel_fish: 5,
    worm_cans: 6, et_phone: 7, acid_vinegar: 8, panic_towel: 9, mib_flash: 10, dune_spice: 11,
    engine_spud: 12, monolith: 13, boot_sprout: 14, galaxy_collar: 15, snowman: 16,
    foil_card: 17, moon_watch: 18, love_letter: 19
  };

  const CORE_ROWS = {
    normal: 0,
    heavy_anvil: 1,
    alien_legs: 2,
    foil_2d: 3,
    empty_fly: 4,
    warm_heart: 5,
    fusion_core: 6,
    mini_galaxy: 7
  };

  const BOSS_ROWS = { mothership: 0, customs: 1, moonwave: 2 };

  // Deterministic stack slots for the growing 3D Parcel Mountain on left & right airlock flanks!
  // Each slot: { side: -1|1, xOff (0..1 from edge), tier (0..5), row (0..19), frame (0..11) }
  const MOUNTAIN_SLOTS = [];
  (function buildMountainSlots() {
    const pattern = [
      // Tier 0 (base)
      [-1, 22, 0], [1, 22, 0], [-1, 56, 0], [1, 56, 0], [-1, 86, 0], [1, 86, 0],
      // Tier 1
      [-1, 24, 1], [1, 24, 1], [-1, 54, 1], [1, 54, 1],
      // Tier 2 (crosses 50% busy line)
      [-1, 22, 2], [1, 22, 2], [-1, 50, 2], [1, 50, 2],
      // Tier 3 (approaching 75% warning line)
      [-1, 24, 3], [1, 24, 3], [-1, 48, 3], [1, 48, 3],
      // Tier 4 (above 75% red alert!)
      [-1, 22, 4], [1, 22, 4], [-1, 44, 4], [1, 44, 4],
      // Tier 5 (near 100% overflow roof!)
      [-1, 24, 5], [1, 24, 5]
    ];
    pattern.forEach(([side, xInset, tier], idx) => {
      MOUNTAIN_SLOTS.push({
        side,
        xInset,
        tier,
        row: (idx * 7 + 3) % 20,
        frame: (idx * 5 + 1) % 12
      });
    });
  })();

  const ASSETS = { normal: null, shellXray: null, cores: null, earth: null, enemies: null, ready: false };

  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function preload() {
    return Promise.all([
      loadImg('assets/items_normal.png'),
      loadImg('assets/items_shell_xray.png'),
      loadImg('assets/xray_cores.png'),
      loadImg('assets/earth_3d.png'),
      loadImg('assets/enemies.png')
    ]).then(([normal, shellXray, cores, earth, enemies]) => {
      ASSETS.normal = normal;
      ASSETS.shellXray = shellXray;
      ASSETS.cores = cores;
      ASSETS.earth = earth;
      ASSETS.enemies = enemies;
      ASSETS.ready = true;
    }).catch(() => { ASSETS.ready = false; });
  }

  function yawToFrame(yawRad, count) {
    const norm = ((yawRad / (Math.PI * 2)) % 1 + 1) % 1;
    return Math.floor(norm * count) % count;
  }

  // Draw the physically growing 3D Parcel Mountain on both flanks of the airlock!
  function drawParcelMountain(ctx, w, h, warehousePct, t) {
    if (!ASSETS.ready || !ASSETS.normal) return;
    const ratio = Math.max(0, Math.min(1, warehousePct / 100));
    const count = Math.round(ratio * MOUNTAIN_SLOTS.length);
    const baseY = h - 30;
    const tierH = Math.min(40, Math.floor((h - 90) / 5.5));
    const spriteSize = 46;
    const half = Math.round(spriteSize / 2);

    // Crisp 50% (gold) & 75% (red) physical side-wall gauges + dashed overflow line!
    const busyY = Math.round(baseY - tierH * 2.5);
    const warnY = Math.round(baseY - tierH * 3.75);
    ctx.save();

    // Side-wall 50% gold tick notches
    ctx.fillStyle = warehousePct >= 50 ? '#F5CA69' : 'rgba(217, 164, 65, 0.45)';
    ctx.fillRect(0, busyY - 1, 7, 3);
    ctx.fillRect(w - 7, busyY - 1, 7, 3);

    // Side-wall 75% crimson alert notches + clearer dashed overflow line
    ctx.fillStyle = warehousePct >= 75
      ? (Math.sin(t * 10) > 0 ? '#D6453A' : '#F5CA69')
      : 'rgba(214, 69, 58, 0.72)';
    ctx.fillRect(0, warnY - 2, 10, 4);
    ctx.fillRect(w - 10, warnY - 2, 10, 4);

    ctx.strokeStyle = warehousePct >= 75
      ? (Math.sin(t * 10) > 0 ? '#D6453A' : '#F5CA69')
      : 'rgba(214, 69, 58, 0.48)';
    ctx.lineWidth = warehousePct >= 75 ? 2 : 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(10, warnY); ctx.lineTo(86, warnY);
    ctx.moveTo(w - 86, warnY); ctx.lineTo(w - 10, warnY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw stacked 3D pixel parcels with low-contrast background dimming so foreground parcel pops!
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = warehousePct >= 75 ? 0.72 : 0.50;
    for (let i = 0; i < count; i++) {
      const s = MOUNTAIN_SLOTS[i];
      const cx = s.side < 0 ? s.xInset : (w - s.xInset);
      const jitter = (warehousePct >= 75 && s.tier >= 3) ? Math.round(Math.sin(t * 22 + i) * 1.5) : 0;
      const cy = baseY - s.tier * tierH + jitter;
      ctx.drawImage(
        ASSETS.normal,
        s.frame * ITEM_SIZE, s.row * ITEM_SIZE, ITEM_SIZE, ITEM_SIZE,
        Math.round(cx - half), Math.round(cy - half), spriteSize, spriteSize
      );
    }

    // Flashing red airlock roof beacons when warehouse crosses 75% danger threshold!
    if (warehousePct >= 75) {
      const blink = Math.sin(t * 12) > 0;
      ctx.globalAlpha = 1;
      ctx.fillStyle = blink ? '#D6453A' : '#8F2822';
      ctx.fillRect(6, 6, 14, 6);
      ctx.fillRect(w - 20, 6, 14, 6);
      if (blink) {
        ctx.fillStyle = 'rgba(214, 69, 58, 0.14)';
        ctx.fillRect(0, 0, w, 18);
      }
    }
    ctx.restore();
  }

  function drawSurfaceVfx(ctx, surfaceId, half, t) {
    if (!surfaceId || surfaceId === 'clean') return;
    if (surfaceId === 'spores') {
      for (let i = 0; i < 6; i++) {
        const a = t * 2.2 + i * 1.05;
        const r = half * (0.55 + 0.18 * Math.sin(t * 3 + i));
        ctx.fillStyle = (i % 2 === 0) ? '#D6453A' : '#F5CA69';
        ctx.fillRect(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r * 0.7), 4, 4);
      }
    } else if (surfaceId === 'hot_steam') {
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.9 + i * 0.25) % 1;
        const x = -22 + i * 15 + Math.sin(t * 6 + i) * 4;
        const y = -half * 0.25 - p * 42;
        ctx.fillStyle = p < 0.45 ? '#D6453A' : '#EFECE3';
        ctx.fillRect(Math.round(x), Math.round(y), 4, 6);
      }
    } else if (surfaceId === 'frost') {
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.7 + i * 0.2) % 1;
        const x = -28 + i * 14 + Math.cos(t * 4 + i) * 3;
        const y = -half * 0.55 + p * (half * 1.1);
        ctx.fillStyle = (i % 2 === 0) ? '#EFECE3' : '#7A90AD';
        ctx.fillRect(Math.round(x), Math.round(y), 3, 3);
      }
    } else if (surfaceId === 'old_stamps') {
      for (let i = 0; i < 3; i++) {
        const x = half * 0.48 + Math.sin(t * 4 + i) * 4;
        const y = -16 + i * 14;
        ctx.fillStyle = '#090E1A'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 12, 9);
        ctx.fillStyle = '#D6453A'; ctx.fillRect(Math.round(x), Math.round(y), 10, 7);
        ctx.fillStyle = '#F5CA69'; ctx.fillRect(Math.round(x) + 2, Math.round(y) + 2, 6, 3);
      }
    }
  }

  function drawParcel(ctx, artId, cx, cy, scale, yawRad, xrayProgress, coreId = 'normal', surfaceId = 'clean', t = 0, tiltRot = 0, xrayDanger = false) {
    const row = ITEM_ROWS[artId] ?? 0;
    const coreRow = CORE_ROWS[coreId] ?? 0;
    const frame = yawToFrame(yawRad, ANGLES);
    const size = Math.round(ITEM_SIZE * scale);
    const half = Math.round(size / 2);

    const dangerShake = (xrayProgress >= 0.72 && xrayDanger) ? Math.round(Math.sin(t * 46) * 2) : 0;
    const jitterX = ((surfaceId === 'shaking') ? Math.round(Math.sin(t * 28) * 3) : 0) + dangerShake;
    const jitterY = (surfaceId === 'shaking') ? Math.round(Math.cos(t * 32) * 2) : 0;

    ctx.save();
    ctx.translate(Math.round(cx + jitterX), Math.round(cy + jitterY));
    if (tiltRot) ctx.rotate(tiltRot);
    ctx.imageSmoothingEnabled = false;

    if (ASSETS.ready && ASSETS.normal) {
      const sx = frame * ITEM_SIZE;
      const sy = row * ITEM_SIZE;
      ctx.drawImage(ASSETS.normal, sx, sy, ITEM_SIZE, ITEM_SIZE, -half, -half, size, size);

      if (xrayProgress <= 0.1) {
        drawSurfaceVfx(ctx, surfaceId, half, t);
      }

      if (xrayProgress > 0 && ASSETS.shellXray && ASSETS.cores) {
        const alertRed = (xrayProgress >= 0.72 && xrayDanger);
        const frameCol = alertRed ? '#D6453A' : '#F5CA69';
        const bandH = Math.round(size * Math.min(1, xrayProgress));

        ctx.save();
        ctx.beginPath();
        ctx.rect(-half, -half, size, bandH);
        ctx.clip();
        ctx.drawImage(ASSETS.shellXray, sx, sy, ITEM_SIZE, ITEM_SIZE, -half, -half, size, size);
        const coreSize = Math.round(size * 0.80);
        const coreHalf = Math.round(coreSize / 2);
        ctx.drawImage(ASSETS.cores, sx, coreRow * ITEM_SIZE, ITEM_SIZE, ITEM_SIZE, -coreHalf, -coreHalf, coreSize, coreSize);
        ctx.restore();

        // Crisp 4-corner X-Ray scanner reticle brackets (snaps crimson on danger cores!)
        const pad = 6;
        const bx = -half - pad, by = -half - pad, bw = size + pad * 2, bh = size + pad * 2;
        const cl = 11;
        ctx.fillStyle = frameCol;
        // Top-left
        ctx.fillRect(bx, by, cl, 2); ctx.fillRect(bx, by, 2, cl);
        // Top-right
        ctx.fillRect(bx + bw - cl, by, cl, 2); ctx.fillRect(bx + bw - 2, by, 2, cl);
        // Bottom-left
        ctx.fillRect(bx, by + bh - 2, cl, 2); ctx.fillRect(bx, by + bh - cl, 2, cl);
        // Bottom-right
        ctx.fillRect(bx + bw - cl, by + bh - 2, cl, 2); ctx.fillRect(bx + bw - 2, by + bh - cl, 2, cl);

        // Sweeping X-Ray laser bar
        if (xrayProgress < 0.99) {
          const beamY = -half + bandH;
          ctx.fillStyle = frameCol;
          ctx.fillRect(-half - 6, beamY - 2, size + 12, 4);
          ctx.fillStyle = '#EFECE3';
          ctx.fillRect(-half - 4, beamY - 1, size + 8, 2);
        }
      }
    } else {
      ctx.fillStyle = '#D9A441';
      ctx.fillRect(-26, -26, 52, 52);
    }
    ctx.restore();
  }

  function drawMutatingEarth(ctx, cx, cy, scale, t, mutations, impactFlash, lowTrustAlert = false) {
    const frame = yawToFrame(t * 0.22, ANGLES);
    const size = Math.round(EARTH_SIZE * scale);
    const half = Math.round(size / 2);
    const r = Math.round(half * 0.86);

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.imageSmoothingEnabled = false;

    // Crimson orbital customs warning ring when Earth Trust <= 30%!
    if (lowTrustAlert) {
      ctx.strokeStyle = Math.sin(t * 10) > 0 ? '#D6453A' : '#8F2822';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (mutations.warmGlow > 0) {
      ctx.strokeStyle = 'rgba(245, 202, 105, 0.48)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6 + Math.sin(t * 3) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (mutations.galaxyRing) {
      ctx.strokeStyle = '#D9A441';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r + 24, Math.round(r * 0.34), -0.32, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    if (mutations.flattened) ctx.scale(1.18, 0.24);
    if (ASSETS.ready && ASSETS.earth) {
      ctx.drawImage(ASSETS.earth, frame * EARTH_SIZE, 0, EARTH_SIZE, EARTH_SIZE, -half, -half, size, size);
    } else {
      ctx.fillStyle = '#4D607A';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (mutations.flattened) {
      ctx.strokeStyle = '#D6453A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.round(r * 1.24), Math.round(r * 0.28), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (mutations.galaxyRing) {
      ctx.strokeStyle = '#F5CA69';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r + 24, Math.round(r * 0.34), -0.32, 0, Math.PI);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = t * 2.2 + i * 1.57;
        const rx = Math.cos(a) * (r + 24);
        const ry = Math.sin(a) * (r * 0.34);
        const gx = rx * Math.cos(-0.32) - ry * Math.sin(-0.32);
        const gy = rx * Math.sin(-0.32) + ry * Math.cos(-0.32);
        ctx.fillStyle = '#EFECE3';
        ctx.fillRect(Math.round(gx) - 2, Math.round(gy) - 2, 4, 4);
      }
    }

    if (mutations.smog > 0) {
      const n = Math.min(6, 2 + mutations.smog * 2);
      for (let i = 0; i < n; i++) {
        const a = t * 1.1 + i * (Math.PI * 2 / n);
        const ox = Math.cos(a) * (r * 0.72);
        const oy = Math.sin(a) * (mutations.flattened ? r * 0.18 : r * 0.52);
        ctx.fillStyle = (i % 2 === 0) ? 'rgba(217, 164, 65, 0.72)' : 'rgba(214, 69, 58, 0.58)';
        ctx.fillRect(Math.round(ox) - 8, Math.round(oy) - 4, 16, 8);
      }
    }

    if (mutations.bioAlert > 0) {
      if (Math.sin(t * 10) > 0) {
        ctx.strokeStyle = '#D6453A';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, r + 4, 0, Math.PI * 2); ctx.stroke();
      }
      const bugs = Math.min(7, 2 + mutations.bioAlert * 2);
      for (let i = 0; i < bugs; i++) {
        const a = t * 2.6 * (i % 2 ? 1 : -1) + i * 1.3;
        const bx = Math.cos(a) * (r * 0.58);
        const by = Math.sin(a * 1.3) * (mutations.flattened ? r * 0.14 : r * 0.50);
        ctx.fillStyle = '#D6453A';
        ctx.fillRect(Math.round(bx) - 2, Math.round(by) - 2, 5, 4);
        ctx.fillStyle = '#F5CA69';
        ctx.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 2, 2);
      }
    }

    if (mutations.heavyCrater > 0) {
      const rp = (t * 0.75) % 1;
      const rx = r * 0.65 + rp * 26;
      const ry = -r * 0.45 - rp * 20;
      ctx.fillStyle = '#EFECE3';
      ctx.fillRect(Math.round(rx), Math.round(ry), 4, 4);
      ctx.fillStyle = '#D6453A';
      ctx.fillRect(Math.round(rx) - 3, Math.round(ry) + 3, 3, 3);
    }

    if (mutations.warmGlow > 0) {
      const stars = Math.min(6, mutations.warmGlow * 2);
      for (let i = 0; i < stars; i++) {
        const a = t * 0.8 + i * (Math.PI * 2 / stars);
        const sx = Math.cos(a) * (r + 12);
        const sy = Math.sin(a) * (r + 10);
        ctx.fillStyle = (Math.sin(t * 7 + i) > 0) ? '#F5CA69' : '#EFECE3';
        ctx.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, 3, 3);
      }
    }

    if (impactFlash && impactFlash.t < impactFlash.dur) {
      const p = impactFlash.t / impactFlash.dur;
      ctx.strokeStyle = impactFlash.color || '#F5CA69';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, Math.round(r * (0.4 + p * 1.15)), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawDrone(ctx, cx, cy, scale, yawRad = 0) {
    const frame = yawToFrame(yawRad, ANGLES);
    const size = Math.round(ITEM_SIZE * scale);
    const half = Math.round(size / 2);
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.imageSmoothingEnabled = false;
    if (ASSETS.ready && ASSETS.enemies) {
      ctx.drawImage(ASSETS.enemies, frame * ITEM_SIZE, 0, ITEM_SIZE, ITEM_SIZE, -half, -half, size, size);
    }
    ctx.restore();
  }

  function drawBoss(ctx, bossType, cx, cy, scale, timeSec, hpRatio, hitFlash) {
    const row = BOSS_ROWS[bossType] ?? 0;
    const frame = yawToFrame(timeSec * 0.45, BOSS_ANGLES);
    const dw = Math.round(BOSS_W * scale);
    const dh = Math.round(BOSS_H * scale);
    const bob = Math.round(Math.sin(timeSec * 3.5) * 4);

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy + bob));
    ctx.imageSmoothingEnabled = false;

    if (ASSETS.ready && ASSETS.enemies) {
      ctx.drawImage(ASSETS.enemies, frame * BOSS_W, ITEM_SIZE + row * BOSS_H, BOSS_W, BOSS_H, -Math.round(dw / 2), -Math.round(dh / 2), dw, dh);
      if (hitFlash > 0) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(239, 236, 227, 0.72)';
        ctx.fillRect(-Math.round(dw / 2), -Math.round(dh / 2), dw, dh);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    const bw = Math.round(dw * 0.84);
    ctx.fillStyle = '#090E1A';
    ctx.fillRect(-Math.round(bw / 2), -Math.round(dh / 2) - 12, bw, 9);
    ctx.fillStyle = '#D6453A';
    ctx.fillRect(-Math.round(bw / 2) + 2, -Math.round(dh / 2) - 10, Math.max(0, Math.round((bw - 4) * hpRatio)), 5);
    ctx.restore();
  }

  // Lunar Pulse Beam visual (replaces courtroom hammer!)
  function drawPulseBeam(ctx, w, h, tx, ty, progress, wide) {
    const sx = Math.round(w * 0.5);
    const sy = h - 10;
    ctx.save();
    ctx.strokeStyle = '#D6453A';
    ctx.lineWidth = Math.max(2, Math.round((1 - progress) * (wide ? 12 : 7)));
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(tx, ty);
    ctx.stroke();

    ctx.strokeStyle = '#F5CA69';
    ctx.lineWidth = Math.max(1, Math.round((1 - progress) * 4));
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(tx, ty);
    ctx.stroke();

    const rad = 12 + progress * (wide ? 96 : 56);
    ctx.strokeStyle = '#F5CA69';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tx, ty, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  preload();

  global.LUNAR_ART = {
    preload,
    drawParcelMountain,
    drawParcel,
    drawMutatingEarth,
    drawBoss,
    drawDrone,
    drawPulseBeam
  };
})(window);
