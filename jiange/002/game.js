import * as THREE from 'three';
import { SoundEngine } from './audio.js';
import { BIOMES, STAGE_THRESHOLDS, CHAOS_START, CHAOS_STEP, createRunSchedule, pickNextChaosBiome } from './biomes.js';
import { createSuitcaseRig, createObstacleVisual, createPickupVisual, createStickerSprite, createWormholeArch, createChasingClaw, bakeBiomeTrackTextures } from './voxels.js';

const LANE_X = [-1.5, 0, 1.5];
const ROW_LEN = 3.2;
const ROW_COUNT = 26;
const SAVE_KEY = 'jiange_002_save_v1';
const STATES = Object.freeze({ START: 'START', PLAYING: 'PLAYING', PAUSED: 'PAUSED', OVER: 'OVER' });
const PALETTE = Object.freeze({ d: '#181E28', m: '#263040', y: '#F5C242', r: '#E0483E', c: '#3CD2C8', w: '#F2EFE9' });

const $ = (id) => document.getElementById(id);
const app = $('app');
const gameHost = $('game');
const viewStart = $('view-start');
const viewPlay = $('view-play');
const startBest = $('start-best');
const startStickers = $('start-stickers');
const hudScore = $('hud-score');
const hudMult = $('hud-mult');
const hpPips = $('hp-pips');
const feverFill = $('fever-fill');
const magnetWrap = $('magnet-wrap');
const magnetFill = $('magnet-fill');
const keyHint = $('key-hint');
const popupPool = [...document.querySelectorAll('.score-pop')];
const dlgPause = $('dlg-pause');
const dlgOver = $('dlg-over');
const overScore = $('over-score');
const overBest = $('over-best');
const overStickers = $('over-stickers');
const btnMute = $('btn-mute');
const btnPauseMute = $('btn-pause-mute');

let save = loadSave();
let unlocked = new Set(save.stickers);
let schedule = createRunSchedule();
let state = STATES.START;
let scene;
let camera;
let renderer;
let suitcase;
let sound;
let claw;
let wormhole;
let clock = new THREE.Clock();
let elapsed = 0;
let raf = 0;
let activePointer = null;
let popupCursor = 0;
let entityId = 0;

const run = {
  score: 0, distance: 0, stage: 0, biome: 0, lane: 1, prevLane: 1, playerX: 0,
  y: 0, vy: 0, inputQueue: [], inputBufferUntil: 0, jumpUsed: false, laneUsed: false,
  clothes: 3, feverCharge: 0, fever: 0, invuln: 0, hitFlash: 0, speed: 10,
  speedFactor: 1, trolley: false, trolleyTime: 0, magnet: 0, clawThreat: 0, clawTimer: 0,
  nextChunkZ: -18, chunkIndex: 0, nextWormholeScore: STAGE_THRESHOLDS[1], wormholePending: false,
  warpInvuln: 0, currentBeltKey: '', fixedIntro: true, overReason: '', stickerThisRun: false,
};

const entities = [];
const debris = [];
const rows = [];
const trackGroup = new THREE.Group();
const borderGroup = new THREE.Group();
let trackTextures = null;
let abyss;
let borderMesh;
let lastStageBiome = 0;

function loadSave() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return { best: Number.isFinite(parsed.best) ? parsed.best : 0, stickers: Array.isArray(parsed.stickers) ? parsed.stickers.filter((n) => Number.isInteger(n) && n >= 0 && n < 15) : [] };
  } catch (_) { return { best: 0, stickers: [] }; }
}

function persistSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ best: save.best, stickers: [...new Set(save.stickers)] })); } catch (_) { /* storage can be unavailable */ }
}

function syncStats() {
  startBest.textContent = String(save.best);
  startStickers.textContent = `${unlocked.size}/15`;
  overBest.textContent = String(save.best);
  overStickers.textContent = `${unlocked.size}/15`;
}

function setState(next) {
  state = next;
  viewStart.hidden = next !== STATES.START;
  viewPlay.hidden = next !== STATES.PLAYING;
}

function setSpeakerIcon(button, muted) {
  const use = button.querySelector('use');
  if (use) use.setAttribute('href', muted ? '#ico-sound-off' : '#ico-sound-on');
}

function syncMuteButtons() {
  setSpeakerIcon(btnMute, sound.muted);
  setSpeakerIcon(btnPauseMute, sound.muted);
}

function setupScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.d);
  scene.fog = new THREE.Fog(PALETTE.d, 38, 74);
  camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.05, 120);
  camera.position.set(1.05, 0.88, 1.85);
  camera.lookAt(0, 0.42, 0);
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(1);
  resizeRenderer();
  gameHost.appendChild(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', (event) => { event.preventDefault(); if (state === STATES.PLAYING) openPause(); });
  scene.add(new THREE.HemisphereLight(PALETTE.w, PALETTE.d, 1.2));
  const key = new THREE.DirectionalLight(PALETTE.w, 1.15); key.position.set(-3, 7, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(PALETTE.c, 0.55); rim.position.set(4, 4, -8); scene.add(rim);
  suitcase = createSuitcaseRig(unlocked);
  suitcase.root.position.set(0, 0, 0);
  suitcase.root.scale.setScalar(1.06);
  scene.add(suitcase.root);
  claw = createChasingClaw(); claw.position.set(0, -0.06, 4.2); claw.visible = false; scene.add(claw);
  scene.add(trackGroup); scene.add(borderGroup);
  createTrackRing();
  abyss = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 90), new THREE.MeshBasicMaterial({ color: new THREE.Color(PALETTE.d), side: THREE.DoubleSide }));
  abyss.rotation.x = -Math.PI / 2; abyss.position.set(0, -1.5, -35); scene.add(abyss);
  setupTextures(0);
  setShowcaseState();
}

function resizeRenderer() {
  if (!renderer) return;
  const bufW = Math.max(320, Math.round(innerWidth));
  const bufH = Math.min(420, Math.max(300, Math.round(innerHeight * 0.62)));
  renderer.setSize(bufW, bufH, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

function setupTextures(biomeIndex) {
  trackTextures = bakeBiomeTrackTextures(biomeIndex);
  lastStageBiome = biomeIndex;
  rows.forEach((row) => applyRowMode(row));
}

function createTrackRing() {
  const borderGeo = new THREE.BoxGeometry(0.12, 0.5, ROW_LEN);
  const borderMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(PALETTE.m) });
  const borders = new THREE.InstancedMesh(borderGeo, borderMat, ROW_COUNT * 2); borderMesh = borders;
  const borderMatrix = new THREE.Matrix4();
  for (let i = 0; i < ROW_COUNT; i += 1) {
    const z = 6 - i * ROW_LEN;
    borderMatrix.makeTranslation(-2.32, 0.12, z); borders.setMatrixAt(i * 2, borderMatrix);
    borderMatrix.makeTranslation(2.32, 0.12, z); borders.setMatrixAt(i * 2 + 1, borderMatrix);
  }
  borders.instanceMatrix.needsUpdate = true; borderGroup.add(borders);
  for (let i = 0; i < ROW_COUNT; i += 1) {
    const row = { z: 6 - i * ROW_LEN, modes: ['normal', 'normal', 'normal'], slabs: [] };
    for (let lane = 0; lane < 3; lane += 1) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.32, 3.16), new THREE.MeshToonMaterial({ color: new THREE.Color(PALETTE.w) }));
      slab.position.set(LANE_X[lane], -0.08, row.z); slab.userData.row = row; slab.userData.lane = lane; trackGroup.add(slab); row.slabs.push(slab);
    }
    rows.push(row);
  }
}

function applyRowMode(row) {
  row.slabs.forEach((slab, lane) => {
    const mode = row.modes[lane];
    slab.visible = mode !== 'pit';
    if (!trackTextures) return;
    const map = mode === 'boost' ? trackTextures.boostTex : mode === 'slow' ? trackTextures.slowTex : trackTextures.normalTex;
    slab.material.map = map; slab.material.needsUpdate = true; slab.material.color.set(PALETTE.w);
  });
}

function setRowModeNear(z, mode, laneMask = [0, 1, 2]) {
  let best = rows[0]; let dist = Infinity;
  rows.forEach((row) => { const d = Math.abs(row.z - z); if (d < dist) { best = row; dist = d; } });
  laneMask.forEach((lane) => { best.modes[lane] = mode; }); applyRowMode(best); return best;
}

function resetRows() {
  rows.forEach((row, i) => { row.z = 6 - i * ROW_LEN; row.modes.fill('normal'); row.slabs.forEach((slab) => { slab.position.z = row.z; }); applyRowMode(row); });
  if (borderMesh) { const matrix = new THREE.Matrix4(); rows.forEach((row, index) => { matrix.makeTranslation(-2.32, 0.12, row.z); borderMesh.setMatrixAt(index * 2, matrix); matrix.makeTranslation(2.32, 0.12, row.z); borderMesh.setMatrixAt(index * 2 + 1, matrix); }); borderMesh.instanceMatrix.needsUpdate = true; }
}

function moveTrack(dt) {
  const dz = run.speed * run.speedFactor * dt;
  rows.forEach((row) => {
    row.z += dz; if (row.z > 8.2) { row.z -= ROW_COUNT * ROW_LEN; row.modes.fill('normal'); applyRowMode(row); }
    row.slabs.forEach((slab) => { slab.position.z = row.z; });
  });
  if (borderMesh) { const matrix = new THREE.Matrix4(); rows.forEach((row, index) => { matrix.makeTranslation(-2.32, 0.12, row.z); borderMesh.setMatrixAt(index * 2, matrix); matrix.makeTranslation(2.32, 0.12, row.z); borderMesh.setMatrixAt(index * 2 + 1, matrix); }); borderMesh.instanceMatrix.needsUpdate = true; }
  trackTextures?.boostTex && (trackTextures.boostTex.offset.y = (trackTextures.boostTex.offset.y + dt * 0.55) % 1);
  trackTextures?.slowTex && (trackTextures.slowTex.offset.y = (trackTextures.slowTex.offset.y - dt * 0.35) % 1);
}

function addEntity(mesh, kind, lane, z, extra = {}) {
  const entity = { id: entityId += 1, mesh, kind, lane, z, active: true, ...extra };
  mesh.position.set(LANE_X[lane] ?? 0, extra.y ?? 0, z);
  mesh.userData.entity = entity;
  scene.add(mesh); entities.push(entity); return entity;
}

function addObstacle(kind, lane, z, extra = {}) {
  const mesh = createObstacleVisual(run.biome, kind);
  const entity = addEntity(mesh, kind, lane, z, { hit: false, ...extra });
  if (kind === 'stomp') entity.stompable = true;
  return entity;
}

function addPickup(type, lane, z, extra = {}) {
  const mesh = type === 'sticker' ? createStickerSprite(run.biome) : createPickupVisual(type);
  return addEntity(mesh, 'pickup', lane, z, { pickup: type, ...extra });
}

function addDot(lane, z, y = 0.64) { return addPickup('dot', lane, z, { y }); }

function clearEntities() {
  entities.splice(0).forEach((entity) => { scene.remove(entity.mesh); entity.active = false; });
  if (wormhole) { scene.remove(wormhole.mesh); wormhole = null; }
}

function chunkC01(z) {
  addObstacle('tall', 1, z);
  [0, 1, 2].forEach((lane, i) => { addDot(lane, z - 2.1 - i * 1.2, 0.54 + i * 0.15); });
  addDot(0, z - 5.8, 0.85); addDot(2, z - 7, 1.0);
}

function chunkC02(z) {
  [0, 1, 2].forEach((lane) => addObstacle('low', lane, z));
  [0, 1, 2, 1, 0].forEach((lane, i) => addDot(lane, z - 1.5 - i * 1.05, 0.55 + Math.sin((i / 4) * Math.PI) * 1.1));
}

function chunkC03(z) {
  addObstacle('low', 0, z); addObstacle('low', 2, z); addObstacle('stomp', 1, z - 3.2);
  addPickup('clothes', 1, z - 5.4, { y: 0.45 }); addDot(1, z - 7, 0.7); addDot(2, z - 7, 0.7);
}

function chunkC04(z) {
  [0, 1, 2, 1, 0].forEach((lane, i) => addObstacle(i % 2 ? 'tall' : 'low', lane, z - i * 2.5));
}

function chunkC05(z) {
  addObstacle('tall', 0, z); addObstacle('low', 1, z - 2.8); addObstacle('tall', 2, z - 5.6); addObstacle('low', 0, z - 8.4);
  addDot(1, z - 4.4, 0.7); addDot(1, z - 7.2, 0.7);
}

function chunkC06(z) {
  setRowModeNear(z, 'boost', [0, 1, 2]); setRowModeNear(z - 3.2, 'boost', [0, 1, 2]);
  addObstacle('stomp', 0, z - 2.6); addObstacle('stomp', 1, z - 5.1); addObstacle('stomp', 2, z - 7.6);
  addPickup('clothes', 1, z - 9, { y: 0.4 });
}

function chunkC07(z) {
  [0, 1, 2].forEach((lane) => {
    const gate = createObstacleVisual(run.biome, 'gate');
    addEntity(gate, 'gate', lane, z, { gatePhase: lane * 2.09, openRatio: 0 });
  });
  addDot(0, z - 3.4, 0.7); addDot(1, z - 3.4, 0.7); addDot(2, z - 3.4, 0.7);
}

function chunkC08(z) {
  addObstacle('mover', 0, z, { movePhase: 0 }); addObstacle('mover', 2, z - 3, { movePhase: Math.PI }); addObstacle('tall', 1, z - 6);
  addDot(0, z - 8.4, 0.8); addDot(2, z - 8.4, 0.8);
}

function chunkC09(z) {
  [0, 1, 2].forEach((lane) => setRowModeNear(z - lane * ROW_LEN, 'pit', [lane]));
  addObstacle('stomp', 1, z - 5.4); addDot(1, z - 7.2, 1.0); addPickup('clothes', 1, z - 9.4, { y: 0.42 });
}

function chunkC10(z) {
  setRowModeNear(z, 'slow', [0, 1, 2]); setRowModeNear(z - ROW_LEN, 'slow', [0, 1, 2]);
  addPickup('trolley', 1, z - 4.2, { y: 0.4 }); addPickup('magnet', 2, z - 6.5, { y: 0.45 });
  addDot(0, z - 8, 0.8); addDot(1, z - 8, 0.8); addDot(2, z - 8, 0.8);
}

function chunkC11(z) {
  addObstacle('tall', 1, z); addObstacle('low', 0, z - 3.4); addObstacle('low', 2, z - 3.4);
  const sticker = addPickup('sticker', run.lane, z - 6.5, { y: 0.9 }); sticker.rare = true;
  [0, 1, 2].forEach((lane, i) => addDot(lane, z - 8 - i * 1.1, 0.7));
}

function chunkC12(z) {
  entities.forEach((e) => { if (e.active && e.kind !== 'pickup' && Math.abs(e.z - z) < 9) { e.active = false; scene.remove(e.mesh); } });
  const arch = createWormholeArch(); arch.position.set(0, 0, z); scene.add(arch); wormhole = { mesh: arch, z, active: true };
  [0, 1, 2].forEach((lane) => { addDot(lane, z - 1.8, 0.6); addDot(lane, z - 3.2, 0.82); });
  for (let i = -2; i <= 3; i += 1) setRowModeNear(z + i * ROW_LEN, 'normal', [0, 1, 2]);
}

function chooseChunk() {
  if (run.chunkIndex < 3) return run.chunkIndex + 1;
  if (run.wormholePending) return 12;
  if (!unlocked.has(run.biome) && Math.random() < 0.34) return 11;
  const actWeights = run.stage < 4 ? [4, 5, 6, 7] : run.stage < 8 ? [4, 5, 6, 7, 8, 9] : run.stage < 12 ? [6, 7, 8, 9, 10, 11] : [7, 8, 9, 10, 11];
  return actWeights[Math.floor(Math.random() * actWeights.length)];
}

function spawnChunk() {
  const z = run.nextChunkZ; const chunk = chooseChunk();
  if (chunk === 1) chunkC01(z); else if (chunk === 2) chunkC02(z); else if (chunk === 3) chunkC03(z); else if (chunk === 4) chunkC04(z); else if (chunk === 5) chunkC05(z); else if (chunk === 6) chunkC06(z); else if (chunk === 7) chunkC07(z); else if (chunk === 8) chunkC08(z); else if (chunk === 9) chunkC09(z); else if (chunk === 10) chunkC10(z); else if (chunk === 11) chunkC11(z); else chunkC12(z);
  run.chunkIndex += 1; run.nextChunkZ -= 18 + Math.random() * 7; if (chunk === 12) run.wormholePending = false;
}

function resetRun() {
  clearEntities(); resetRows(); schedule = createRunSchedule();
  Object.assign(run, { score: 0, distance: 0, stage: 0, biome: schedule[0], lane: 1, prevLane: 1, playerX: 0, y: 0, vy: 0, inputQueue: [], inputBufferUntil: 0, jumpUsed: false, laneUsed: false, clothes: 3, feverCharge: 0, fever: 0, invuln: 0, hitFlash: 0, speed: 10, speedFactor: 1, trolley: false, trolleyTime: 0, magnet: 0, clawThreat: 0, clawTimer: 0, nextChunkZ: -18, chunkIndex: 0, nextWormholeScore: STAGE_THRESHOLDS[1], wormholePending: false, warpInvuln: 0, currentBeltKey: '', fixedIntro: true, overReason: '', stickerThisRun: false });
  suitcase.root.position.set(0, 0, 0); suitcase.root.rotation.set(0, 0, 0); suitcase.rodGroup.position.y = 0.42; suitcase.setClothes(3); suitcase.setFever(false); suitcase.setHitFlash(false); suitcase.trolleyGroup.visible = false; suitcase.magnetTagGroup.visible = false;
  claw.position.set(0, -0.06, 4.2); claw.visible = false;
  wormhole = null;
  popupPool.forEach((span) => { span.classList.remove('show'); span.textContent = ''; });
  setupTextures(run.biome); updateHud();
}

function startRun() {
  resetRun(); run.fixedIntro = true; state = STATES.PLAYING; setState(state); sound.unlock(); keyHint.hidden = false; spawnChunk();
}

function setShowcaseState() {
  state = STATES.START; setState(state); syncStats();
  suitcase.root.position.set(0, 0, 0); suitcase.setClothes(3); suitcase.magnetTagGroup.visible = false; suitcase.trolleyGroup.visible = false;
}

function openPause() {
  if (state !== STATES.PLAYING || dlgPause.open || dlgOver.open) return;
  state = STATES.PAUSED; setState(state); dlgPause.showModal(); sound.setPaused(true);
}

function resumeRun() {
  if (!dlgPause.open) return;
  dlgPause.close(); state = STATES.PLAYING; setState(state); sound.setPaused(false); clock.getDelta();
}

function endRun(reason = 'hit') {
  if (state === STATES.OVER) return;
  run.overReason = reason; state = STATES.OVER; setState(state); sound.setPaused(false); suitcase.setHitFlash(true); suitcase.setClothes(0); sound.playZipperHit(reason === 'trolley');
  if (Math.floor(run.score) > save.best) { save.best = Math.floor(run.score); overBest.classList.add('record'); } else overBest.classList.remove('record');
  persistSave(); overScore.textContent = String(Math.floor(run.score)).padStart(6, '0'); syncStats(); dlgOver.showModal();
}

function restartFromPause() { if (dlgPause.open) dlgPause.close(); startRun(); }

function queueInput(action) {
  if (state !== STATES.PLAYING) return;
  run.inputQueue.push({ action, expires: performance.now() + 120 });
}

function processInputs() {
  const now = performance.now(); run.inputQueue = run.inputQueue.filter((item) => item.expires >= now);
  const item = run.inputQueue.shift(); if (!item) return;
  if (item.action === 'left') laneSwitch(-1); else if (item.action === 'right') laneSwitch(1); else if (item.action === 'jump') jump(); else if (item.action === 'drop') fastDrop();
}

function laneSwitch(direction) {
  if (state !== STATES.PLAYING) return;
  const next = THREE.MathUtils.clamp(run.lane + direction, 0, 2); if (next === run.lane) return;
  run.prevLane = run.lane; run.lane = next; run.laneUsed = true; sound.playLaneSwitch();
}

function jump() {
  if (state !== STATES.PLAYING || run.y > 0.05) return;
  run.vy = 8.8; run.jumpUsed = true; sound.playRodJump();
}

function fastDrop() { if (run.y > 0.1) { run.vy = -14; sound.playFastDrop(); } }

function updatePlayer(dt) {
  processInputs();
  run.playerX = THREE.MathUtils.damp(run.playerX, LANE_X[run.lane], 16, dt);
  run.vy -= 24 * dt; run.y += run.vy * dt;
  if (run.y <= 0) { run.y = 0; run.vy = 0; }
  suitcase.root.position.x = run.playerX; suitcase.root.position.y = run.y;
  suitcase.rodGroup.position.y = THREE.MathUtils.damp(suitcase.rodGroup.position.y, run.y > 0.04 ? 0.72 : 0.42, 24, dt);
  const s = Math.max(0.42, 1 - run.y * 0.35); suitcase.shadowDisc.scale.set(s, s, 1); suitcase.shadowDisc.position.y = 0.015 - run.y;
  suitcase.root.rotation.z = THREE.MathUtils.damp(suitcase.root.rotation.z, (LANE_X[run.lane] - run.playerX) * -0.05, 12, dt);
  suitcase.wheels.forEach((wheel) => { wheel.rotation.x -= dt * run.speed * run.speedFactor * 1.7; });
}

function triggerFever() {
  run.fever = 5; run.feverCharge = 0; suitcase.setFever(true); sound.playFeverStart();
}

function collectPickup(entity) {
  const type = entity.pickup; entity.active = false; scene.remove(entity.mesh);
  if (type === 'dot') { run.score += 100; run.feverCharge += 1; sound.playPickupDot(run.feverCharge); showPopup('+100', entity.mesh.position); if (run.feverCharge >= 20 && run.fever <= 0) triggerFever(); }
  if (type === 'clothes') { run.clothes = Math.min(3, run.clothes + 1); run.score += 400; run.feverCharge = Math.min(19, run.feverCharge + 5); suitcase.setClothes(run.clothes); sound.playPowerEquip(); showPopup('+400', entity.mesh.position); }
  if (type === 'trolley') { run.trolley = true; suitcase.trolleyGroup.visible = true; sound.playPowerEquip(); showPopup('+400', entity.mesh.position); run.score += 400; }
  if (type === 'magnet') { run.magnet = 8; suitcase.magnetTagGroup.visible = true; sound.playPowerEquip(); showPopup('+100', entity.mesh.position); }
  if (type === 'sticker') { run.score += 2500; unlocked.add(run.biome); if (!save.stickers.includes(run.biome)) save.stickers.push(run.biome); save.stickers = [...new Set(save.stickers)]; persistSave(); suitcase.updateStickers(unlocked); run.stickerThisRun = true; sound.playStickerRare(); showPopup('+2500', entity.mesh.position); syncStats(); }
}

function spawnDebris(position, count = 10, colors = [PALETTE.w, PALETTE.y]) {
  const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(colors[Math.floor(Math.random() * colors.length)]) });
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), material, count);
  const matrix = new THREE.Matrix4(); const data = [];
  for (let i = 0; i < count; i += 1) { matrix.makeTranslation(position.x, position.y, position.z); mesh.setMatrixAt(i, matrix); data.push({ vx: (Math.random() - .5) * 2.8, vy: Math.random() * 3 + 1, vz: (Math.random() - .5) * 2.8 }); }
  mesh.instanceMatrix.needsUpdate = true; mesh.userData.debris = data; mesh.userData.life = 0.8; scene.add(mesh); debris.push(mesh);
}

function updateDebris(dt) {
  debris.splice(0).forEach((mesh) => {
    mesh.userData.life -= dt; const data = mesh.userData.debris; const matrix = new THREE.Matrix4(); const pos = new THREE.Vector3();
    for (let i = 0; i < data.length; i += 1) { mesh.getMatrixAt(i, matrix); pos.setFromMatrixPosition(matrix); data[i].vy -= 8 * dt; pos.x += data[i].vx * dt; pos.y += data[i].vy * dt; pos.z += data[i].vz * dt; matrix.makeTranslation(pos.x, pos.y, pos.z); mesh.setMatrixAt(i, matrix); }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.userData.life > 0) debris.push(mesh); else scene.remove(mesh);
  });
}

function advanceClaw() {
  if (run.clawThreat === 0) { run.clawThreat = 1; claw.visible = true; claw.position.z = 1.45; } else { run.clawThreat = 2; claw.visible = true; claw.position.z = 0.65; }
  run.clawTimer = 0;
}

function retreatClaw() { run.clawThreat = Math.max(0, run.clawThreat - 1); if (run.clawThreat === 0) claw.visible = false; else claw.position.z = 1.45; run.clawTimer = 0; }

function clearAhead() { entities.forEach((entity) => { if (entity.active && entity.z < 12 && entity.z > -12) { entity.active = false; scene.remove(entity.mesh); } }); }

function hardHit(reason = 'hit') {
  if (run.invuln > 0 || run.warpInvuln > 0 || run.fever > 0) return;
  if (run.trolley) { run.trolley = false; run.trolleyTime = 0; suitcase.trolleyGroup.visible = false; spawnDebris(suitcase.root.position, 18, [PALETTE.c, PALETTE.w]); clearAhead(); sound.playZipperHit(true); run.warpInvuln = 0.9; return; }
  if (run.clothes > 1) { run.clothes -= 1; suitcase.setClothes(run.clothes); run.invuln = 1; run.hitFlash = 0.3; spawnDebris(suitcase.root.position, 12, [PALETTE.w, PALETTE.y]); sound.playZipperHit(false); advanceClaw(); return; }
  spawnDebris(suitcase.root.position, 18, [PALETTE.w, PALETTE.r]); suitcase.setClothes(0); endRun(reason);
}

function obstacleCollisions() {
  const playerBox = new THREE.Box3().setFromObject(suitcase.shellMesh);
  const prevLaneClear = () => !entities.some((candidate) => candidate.active && candidate.kind !== 'pickup' && candidate.lane === run.prevLane && Math.abs(candidate.z) < 2.8);
  for (const entity of entities) {
    if (!entity.active || entity.kind === 'pickup' || entity.z > 3.4 || entity.z < -1.9) continue;
    if (entity.kind === 'gate' && (entity.openRatio ?? 0) > 0.58) continue;
    const box = new THREE.Box3().setFromObject(entity.mesh);
    if (!playerBox.intersectsBox(box)) continue;
    if (run.fever > 0) { entity.active = false; scene.remove(entity.mesh); spawnDebris(entity.mesh.position, 14, [PALETTE.c, PALETTE.y, PALETTE.w]); run.score += 1000; showPopup('+1000', entity.mesh.position); continue; }
    if (entity.kind === 'stomp' && run.y >= 0.28 && run.vy <= 0.5) { entity.mesh.scale.y = 0.22; entity.active = false; run.vy = 8.4; run.score += 600; sound.playStompBounce(); showPopup('+600', entity.mesh.position); continue; }
    const transitioning = Math.abs(run.playerX - LANE_X[run.lane]) > 0.34 && (entity.kind === 'tall' || entity.kind === 'gate') && run.prevLane !== run.lane && prevLaneClear();
    if (transitioning) { run.lane = run.prevLane; run.playerX = LANE_X[run.prevLane]; sound.playLaneSwitch(); advanceClaw(); run.invuln = 0.35; continue; }
    hardHit('obstacle');
    break;
  }
}

function pickupCollisions() {
  const playerBox = new THREE.Box3().setFromObject(suitcase.shellMesh);
  entities.forEach((entity) => {
    if (!entity.active || entity.kind !== 'pickup' || entity.z > 3.2 || entity.z < -1.8) return;
    if (run.fever > 0 && entity.pickup === 'dot') entity.mesh.position.x = THREE.MathUtils.damp(entity.mesh.position.x, run.playerX, 12, 1 / 60);
    const box = new THREE.Box3().setFromObject(entity.mesh);
    if (playerBox.intersectsBox(box) || (run.magnet > 0 && entity.pickup === 'dot' && Math.abs(entity.mesh.position.x - run.playerX) < 0.6)) collectPickup(entity);
  });
}

function pitCollisions() {
  if (run.y > 0.25 || run.invuln > 0 || run.warpInvuln > 0 || run.fever > 0) return;
  const row = rows.find((candidate) => Math.abs(candidate.z) < 1.25);
  if (row && row.modes[run.lane] === 'pit') hardHit('pit');
}

function beltEffects(dt) {
  const row = rows.find((candidate) => Math.abs(candidate.z) < 1.45); if (!row) return;
  const mode = row.modes[run.lane]; const key = `${rows.indexOf(row)}:${run.lane}:${mode}`;
  if (mode === 'boost') { run.speedFactor = 1.35; if (run.currentBeltKey !== key) { retreatClaw(); sound.playPowerEquip(); } }
  else if (mode === 'slow') { run.speedFactor = 0.68; if (run.currentBeltKey !== key) { advanceClaw(); sound.playFastDrop(); } }
  else run.speedFactor = THREE.MathUtils.damp(run.speedFactor, 1, 8, dt);
  run.currentBeltKey = key;
}

function moveEntities(dt) {
  const dz = run.speed * run.speedFactor * dt;
  entities.forEach((entity) => {
    if (!entity.active) return;
    entity.z += dz; entity.mesh.position.z = entity.z;
    if (entity.kind === 'mover') { entity.movePhase = (entity.movePhase || 0) + dt * 2.1; entity.mesh.position.x = Math.sin(entity.movePhase) * 1.35; entity.lane = 1; }
    if (entity.kind === 'gate' && entity.mesh.animateGate) { entity.openRatio = 0.5 + 0.5 * Math.sin(elapsed * 2.5 + (entity.gatePhase || 0)); entity.mesh.animateGate(entity.openRatio); }
    if (entity.kind === 'pickup') entity.mesh.rotation.y += dt * 2.6;
    if (entity.z > 7) { entity.active = false; scene.remove(entity.mesh); }
  });
  if (wormhole?.active) { wormhole.z += dz; wormhole.mesh.position.z = wormhole.z; wormhole.mesh.userData.animate?.(elapsed); if (wormhole.z >= -0.1) { warpThroughWormhole(); } }
  run.nextChunkZ += dz;
  while (run.nextChunkZ > -72) spawnChunk();
}

function warpThroughWormhole() {
  if (!wormhole?.active) return;
  wormhole.active = false; scene.remove(wormhole.mesh); sound.playWormhole(); showPopup('+3000', new THREE.Vector3(0, 1.2, 0)); run.score += 3000; run.warpInvuln = 0.9; retreatClaw();
  if (run.score >= CHAOS_START && run.stage >= 14) run.biome = pickNextChaosBiome(run.biome, unlocked); else { run.stage = Math.min(14, run.stage + 1); run.biome = schedule[run.stage] ?? 14; }
  setupTextures(run.biome); run.nextWormholeScore = run.stage < 14 ? STAGE_THRESHOLDS[run.stage + 1] : Math.max(CHAOS_START, run.score + CHAOS_STEP); run.wormholePending = false;
}

function maybeQueueWormhole() {
  if (!wormhole && !run.wormholePending && run.score >= run.nextWormholeScore) {
    chunkC12(-30);
    run.wormholePending = false;
  }
}

function updateClaw(dt) {
  claw.position.x = THREE.MathUtils.damp(claw.position.x, run.playerX, 9, dt);
  if (run.clawThreat > 0) { run.clawTimer += dt; if (run.clawTimer > 3.2 && run.clawThreat === 1) retreatClaw(); }
  claw.animateClaw(elapsed, run.clawThreat);
  if (run.clawThreat >= 2 && claw.position.z < 1.2) endRun('claw');
}

function updateHud() {
  hudScore.textContent = String(Math.floor(run.score)).padStart(6, '0');
  hudMult.textContent = `×${Math.max(1, Math.min(3, run.clothes))}`;
  [...hpPips.children].forEach((pip, index) => pip.classList.toggle('lost', index >= run.clothes));
  hpPips.classList.toggle('trolley', run.trolley);
  feverFill.style.width = `${Math.min(100, run.fever > 0 ? run.fever * 20 : run.feverCharge * 5)}%`;
  magnetWrap.hidden = run.magnet <= 0; magnetFill.style.width = `${Math.min(100, run.magnet * 12.5)}%`;
}

function showPopup(text, worldPosition) {
  const span = popupPool[popupCursor]; popupCursor = (popupCursor + 1) % popupPool.length;
  const p = worldPosition.clone().project(camera); const rect = renderer.domElement.getBoundingClientRect();
  span.textContent = text; span.style.left = `${(p.x * .5 + .5) * rect.width}px`; span.style.top = `${(-p.y * .5 + .5) * rect.height}px`; span.classList.remove('show'); void span.offsetWidth; span.classList.add('show');
}

function updateCamera(dt) {
  if (state === STATES.START) {
    const orbit = elapsed * 0.45; camera.position.x = THREE.MathUtils.damp(camera.position.x, Math.cos(orbit) * 1.15, 4, dt); camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.85 + Math.sin(orbit * .7) * .10, 4, dt); camera.position.z = THREE.MathUtils.damp(camera.position.z, 1.95 + Math.sin(orbit) * .18, 4, dt); camera.lookAt(0, 0.42, 0); suitcase.root.rotation.y = elapsed * .38;
  } else {
    const portrait = camera.aspect < 0.8;
    const chaseY = portrait ? 4.65 : 4.15;
    const chaseZ = portrait ? 7.6 : 6.4;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, run.playerX * 0.44, 7, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, chaseY, 6, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, chaseZ, 6, dt);
    camera.lookAt(run.playerX * 0.2, 0.52, -5.4);
    camera.fov = THREE.MathUtils.damp(camera.fov, run.fever > 0 || wormhole ? 51 : 45, 5, dt);
    camera.updateProjectionMatrix();
  }
}

function update(dt) {
  elapsed += dt; updateCamera(dt);
  if (state !== STATES.PLAYING) { if (state === STATES.START) { suitcase.setFever(false); } return; }
  const trolleyBoost = run.trolley ? 1.08 : 1;
  run.distance += run.speed * run.speedFactor * trolleyBoost * dt; run.speed = Math.min(17, 10 + run.distance * 0.012); run.score += dt * (420 + Math.min(500, run.speed * 32)) * Math.max(1, Math.min(3, run.clothes));
  run.invuln = Math.max(0, run.invuln - dt); run.warpInvuln = Math.max(0, run.warpInvuln - dt); run.hitFlash = Math.max(0, run.hitFlash - dt);
  run.magnet = Math.max(0, run.magnet - dt); if (run.magnet <= 0) suitcase.magnetTagGroup.visible = false;
  if (run.fever > 0) { run.fever = Math.max(0, run.fever - dt); if (run.fever <= 0) suitcase.setFever(false); else suitcase.setFever(true, elapsed); }
  updatePlayer(dt); moveTrack(dt); beltEffects(dt); moveEntities(dt); scene.updateMatrixWorld(true); pickupCollisions(); obstacleCollisions(); pitCollisions(); updateClaw(dt); updateDebris(dt); maybeQueueWormhole();
  if (run.wormholePending && run.nextChunkZ > -74) spawnChunk();
  if (run.laneUsed && run.jumpUsed) keyHint.hidden = true;
  sound.updateMusic(dt, { playing: true, act: BIOMES[run.biome]?.act || 1, speedRatio: run.speed / 10, fever: run.fever > 0 });
  suitcase.setHitFlash(run.hitFlash > 0); updateHud();
}

function animate() {
  raf = requestAnimationFrame(animate); const dt = Math.min(0.05, clock.getDelta()); update(dt); renderer.render(scene, camera);
}

function bindInput() {
  $('btn-start').addEventListener('click', startRun);
  $('btn-pause').addEventListener('click', openPause);
  $('btn-resume').addEventListener('click', resumeRun);
  $('btn-restart').addEventListener('click', restartFromPause);
  $('btn-replay').addEventListener('click', () => { if (dlgOver.open) dlgOver.close(); startRun(); });
  const toggleMute = () => { sound.setMuted(!sound.muted); syncMuteButtons(); };
  btnMute.addEventListener('click', toggleMute); btnPauseMute.addEventListener('click', toggleMute);
  dlgPause.addEventListener('cancel', (event) => { event.preventDefault(); resumeRun(); });
  dlgOver.addEventListener('cancel', (event) => event.preventDefault());
  addEventListener('keydown', (event) => {
    if (state === STATES.START && (event.key === ' ' || event.key === 'Enter')) { event.preventDefault(); startRun(); return; }
    if (state === STATES.OVER && (event.key === ' ' || event.key === 'Enter' || event.key.toLowerCase() === 'r')) { event.preventDefault(); if (dlgOver.open) dlgOver.close(); startRun(); return; }
    if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') { event.preventDefault(); queueInput('left'); }
    else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') { event.preventDefault(); queueInput('right'); }
    else if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w' || event.key === ' ') { event.preventDefault(); queueInput('jump'); }
    else if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') { event.preventDefault(); queueInput('drop'); }
    else if (event.key === 'Escape' || event.key.toLowerCase() === 'p') { if (state === STATES.PLAYING) openPause(); else if (state === STATES.PAUSED) resumeRun(); }
    else if (event.key.toLowerCase() === 'm') toggleMute();
  });
  renderer.domElement.addEventListener('pointerdown', (event) => { activePointer = { x: event.clientX, y: event.clientY, moved: false, lane: false }; renderer.domElement.setPointerCapture?.(event.pointerId); });
  renderer.domElement.addEventListener('pointermove', (event) => { if (!activePointer || activePointer.lane) return; const dx = event.clientX - activePointer.x; const dy = event.clientY - activePointer.y; if (Math.abs(dx) >= 22) { laneSwitch(dx > 0 ? 1 : -1); activePointer.lane = true; activePointer.moved = true; } else if (dy >= 22 && !activePointer.moved) { fastDrop(); activePointer.moved = true; } else if (dy <= -22 && !activePointer.moved) { jump(); activePointer.moved = true; } });
  renderer.domElement.addEventListener('pointerup', (event) => { if (activePointer && !activePointer.moved) jump(); activePointer = null; renderer.domElement.releasePointerCapture?.(event.pointerId); });
  addEventListener('resize', resizeRenderer);
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === STATES.PLAYING) openPause(); });
}

syncStats();
popupPool.forEach((span) => span.addEventListener('animationend', () => { span.classList.remove('show'); span.textContent = ''; }));
sound = new SoundEngine();
setupScene();
bindInput();
Object.defineProperty(window, '__GAME_DEBUG__', { configurable: false, enumerable: false, get: () => Object.freeze({ state, score: Math.floor(run.score), clothes: run.clothes, stage: run.stage, biome: run.biome, fever: run.fever > 0, trolley: run.trolley, magnet: run.magnet > 0, clawThreat: run.clawThreat, entityCount: entities.filter((entity) => entity.active).length, stickers: [...unlocked] }) });
animate();
