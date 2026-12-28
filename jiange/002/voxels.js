import * as THREE from 'three';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { PALETTE, BIOMES } from './biomes.js';

const colorHex = (hex) => new THREE.Color(hex);

export const gradientMap = new THREE.DataTexture(new Uint8Array([90, 185, 255]), 3, 1, THREE.RedFormat);
gradientMap.unpackAlignment = 1;
gradientMap.minFilter = THREE.NearestFilter;
gradientMap.magFilter = THREE.NearestFilter;
gradientMap.generateMipmaps = false;
gradientMap.needsUpdate = true;

export const toonMaterial = (params = {}) => new THREE.MeshToonMaterial({ vertexColors: true, gradientMap, ...params });
export const basicMaterial = (params = {}) => new THREE.MeshBasicMaterial(params);

function colorAttribute(geometry, hex) {
  const c = colorHex(hex);
  const arr = new Float32Array(geometry.attributes.position.count * 3);
  for (let i = 0; i < arr.length; i += 3) { arr[i] = c.r; arr[i + 1] = c.g; arr[i + 2] = c.b; }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3));
}

export function coloredBox(w, h, d, hexColor, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const geometry = new THREE.BoxGeometry(w, h, d);
  if (geometry.getAttribute('uv')) geometry.deleteAttribute('uv');
  geometry.rotateX(rx); geometry.rotateY(ry); geometry.rotateZ(rz);
  geometry.translate(x, y, z);
  colorAttribute(geometry, hexColor);
  return mergeGeometries([geometry], false);
}

function mergeBoxes(specs) {
  const parts = specs.map((s) => {
    const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
    if (g.getAttribute('uv')) g.deleteAttribute('uv');
    g.rotateX(s[7] || 0); g.rotateY(s[8] || 0); g.rotateZ(s[9] || 0);
    g.translate(s[4] || 0, s[5] || 0, s[6] || 0);
    colorAttribute(g, s[3]);
    return g;
  });
  return mergeGeometries(parts, false);
}

function voxelMesh(specs, material = toonMaterial()) {
  return new THREE.Mesh(mergeBoxes(specs), material);
}

function matColor(hex, extra = {}) { return toonMaterial({ vertexColors: false, color: colorHex(hex), ...extra }); }

function canvasTexture(canvas, repeat = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.NearestFilter; tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; }
  tex.needsUpdate = true;
  return tex;
}

function drawPixel(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }

export function bakeSuitcaseTexture(unlockedStickerIds = []) {
  const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
  drawPixel(ctx, 0, 0, 64, 64, PALETTE.yellow);
  drawPixel(ctx, 3, 3, 58, 58, PALETTE.yellowShade);
  drawPixel(ctx, 6, 6, 52, 52, PALETTE.yellow);
  for (let x = 10; x < 58; x += 8) drawPixel(ctx, x, 7, 2, 50, PALETTE.yellowShade);
  drawPixel(ctx, 6, 30, 52, 2, PALETTE.slateDeep);
  drawPixel(ctx, 5, 5, 54, 2, PALETTE.white); drawPixel(ctx, 5, 57, 54, 2, PALETTE.slateDeep);
  drawPixel(ctx, 3, 3, 4, 8, PALETTE.metal); drawPixel(ctx, 57, 3, 4, 8, PALETTE.metal);
  drawPixel(ctx, 3, 53, 4, 8, PALETTE.metal); drawPixel(ctx, 57, 53, 4, 8, PALETTE.metal);
  const ids = Array.from(unlockedStickerIds).map((id) => typeof id === 'number' ? id : BIOMES.findIndex((b) => b.id === id));
  ids.filter((id) => id >= 0 && BIOMES[id]).slice(0, 15).forEach((id, n) => {
    const matrix = BIOMES[id].stickerMatrix; const gx = n % 5; const gy = Math.floor(n / 5);
    const ox = 8 + gx * 10; const oy = 8 + gy * 15;
    matrix.forEach((row, yy) => [...row].forEach((ch, xx) => {
      if (ch === '.') return;
      drawPixel(ctx, ox + xx, oy + yy, 1, 1, PALETTE[ch]);
    }));
  });
  return canvasTexture(canvas);
}

export function createSuitcaseRig(unlockedStickerIds = []) {
  const root = new THREE.Group(); root.name = 'SuitcaseRig';
  const bodyGroup = new THREE.Group(); bodyGroup.name = 'Body'; root.add(bodyGroup);
  const shellTex = bakeSuitcaseTexture(unlockedStickerIds);
  const shellMat = toonMaterial({ map: shellTex, color: 0xffffff });
  const shellGeometry = new THREE.BoxGeometry(0.48, 0.54, 0.30); colorAttribute(shellGeometry, '#ffffff');
  const shellMesh = new THREE.Mesh(shellGeometry, shellMat);
  shellMesh.position.y = 0.36; bodyGroup.add(shellMesh);
  const lidMesh = new THREE.Mesh(mergeBoxes([[0.48, 0.05, 0.30, PALETTE.yellowShade, 0, 0.025, 0.15], [0.16, 0.035, 0.04, PALETTE.slateDeep, 0, 0.065, 0.15]]), toonMaterial());
  lidMesh.position.set(0, 0.63, -0.15); bodyGroup.add(lidMesh);
  const rodGroup = new THREE.Group(); rodGroup.name = 'Rod'; rodGroup.position.y = 0.42; root.add(rodGroup);
  rodGroup.add(new THREE.Mesh(mergeBoxes([[0.035, 0.38, 0.035, PALETTE.white, -0.13, 0.19, 0], [0.035, 0.38, 0.035, PALETTE.white, 0.13, 0.19, 0], [0.295, 0.035, 0.035, PALETTE.white, 0, 0.38, 0]]), toonMaterial()));
  const wheels = [];
  [-0.17, 0.17].forEach((x) => [-0.105, 0.105].forEach((z) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 8), matColor(PALETTE.slateDeep));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.07, z); root.add(wheel); wheels.push(wheel);
  }));
  const outlineMat = basicMaterial({ color: colorHex(PALETTE.cyan), side: THREE.BackSide, transparent: true, opacity: 0.42 });
  const outlineMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.34), outlineMat); outlineMesh.position.y = 0.36; outlineMesh.scale.setScalar(1.08); outlineMesh.visible = false; root.add(outlineMesh);
  const trolleyGroup = new THREE.Group(); trolleyGroup.name = 'Trolley';
  trolleyGroup.add(new THREE.Mesh(mergeBoxes([[0.58, 0.035, 0.38, PALETTE.cyan, 0, 0.12, 0], [0.58, 0.035, 0.035, PALETTE.cyan, 0, 0.18, -0.18], [0.58, 0.035, 0.035, PALETTE.cyan, 0, 0.18, 0.18]]), basicMaterial({ color: colorHex(PALETTE.cyan) })));
  [-0.23, 0.23].forEach((x) => [-0.14, 0.14].forEach((z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 8), matColor(PALETTE.slateDeep)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.07, z); trolleyGroup.add(w); }));
  trolleyGroup.visible = false; root.add(trolleyGroup);
  const magnetTagGroup = new THREE.Group(); magnetTagGroup.name = 'MagnetTag';
  magnetTagGroup.add(new THREE.Mesh(coloredBox(0.10, 0.07, 0.012, PALETTE.cyan, 0.18, 0.2, 0.02, 0, 0, -0.18), basicMaterial({ color: colorHex(PALETTE.cyan) })));
  magnetTagGroup.position.set(0, 0.78, 0); magnetTagGroup.visible = false; root.add(magnetTagGroup);
  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16), basicMaterial({ color: colorHex(PALETTE.slateDeep), transparent: true, opacity: 0.65, depthWrite: false })); shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.015; root.add(shadowDisc);
  root.userData.jumpOffset = 0;
  root.updateStickers = (ids) => { shellMat.map = bakeSuitcaseTexture(ids); shellMat.needsUpdate = true; };
  root.setClothes = (count) => {
    bodyGroup.scale.z = count >= 3 ? 1.18 : count === 2 ? 1.0 : 0.76;
    lidMesh.rotation.x = count <= 0 ? -0.95 : 0;
  };
  root.setFever = (active, t = 0) => { outlineMesh.visible = !!active; outlineMat.opacity = active ? 0.55 + Math.sin(t * 16) * 0.18 : 0.12; };
  root.setHitFlash = (active) => { shellMat.emissive = active ? colorHex(PALETTE.red) : colorHex(PALETTE.slateDeep); shellMat.emissiveIntensity = active ? 0.7 : 0; };
  root.userData.rodGroup = rodGroup; root.userData.lidMesh = lidMesh; root.userData.bodyGroup = bodyGroup;
  return { root, bodyGroup, shellMesh, lidMesh, rodGroup, wheels, outlineMesh, trolleyGroup, magnetTagGroup, shadowDisc, updateStickers: root.updateStickers, setClothes: root.setClothes, setFever: root.setFever, setHitFlash: root.setHitFlash };
}

export function bakeBiomeTrackTextures(biomeIndex) {
  const biome = BIOMES[biomeIndex] || BIOMES[0];
  const make = (mode) => { const c = document.createElement('canvas'); c.width = c.height = 64; biome.tile.draw(c.getContext('2d'), 64, mode); return canvasTexture(c, true); };
  return { normalTex: make('normal'), boostTex: make('boost'), slowTex: make('slow'), pitRimColor: biome.act >= 3 ? PALETTE.red : PALETTE.yellowShade };
}

const Y = PALETTE.yellow; const Ys = PALETTE.yellowShade; const R = PALETTE.red; const Rs = PALETTE.redShade; const C = PALETTE.cyan; const Cs = PALETTE.cyanShade; const W = PALETTE.white; const D = PALETTE.slateDark; const M = PALETTE.metal;

function gateVisual(leftSpecs, rightSpecs, lampColor = R) {
  const group = new THREE.Group();
  const leftLeaf = voxelMesh(leftSpecs); const rightLeaf = voxelMesh(rightSpecs);
  group.add(leftLeaf, rightLeaf);
  const lampMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), basicMaterial({ color: colorHex(lampColor) })); lampMesh.position.set(0, 1.05, 0); group.add(lampMesh);
  group.userData.leftLeaf = leftLeaf; group.userData.rightLeaf = rightLeaf; group.userData.lampMesh = lampMesh;
  group.userData.animateGate = (openRatio = 0) => { leftLeaf.rotation.y = openRatio * 1.1; rightLeaf.rotation.y = -openRatio * 1.1; lampMesh.material.color.set(openRatio > 0.6 ? C : R); };
  group.leftLeaf = leftLeaf; group.rightLeaf = rightLeaf; group.lampMesh = lampMesh; group.animateGate = group.userData.animateGate;
  return group;
}

const SPECIAL_SHAPES = [
  { low:[[0.84,.16,.34,R,0,.10,0],[.14,.30,.14,W,-.26,.25,0],[.14,.30,.14,W,.26,.25,0]], tall:[[.54,.92,.44,R,0,.48,0],[.62,.12,.50,W,0,.98,0],[.38,.32,.36,Rs,0,.72,0],[.08,.96,.08,M,-.26,.50,-.20],[.08,.96,.08,M,.26,.50,-.20]], mover:[[.82,.18,.38,R,0,.14,0],[.20,.26,.18,W,-.25,.35,0],[.20,.26,.18,Rs,0,.35,0],[.20,.26,.18,W,.25,.35,0]], stomp:[[.52,.28,.40,M,0,.15,0],[.38,.08,.30,C,0,.32,0]] },
  { low:[[.72,.14,.30,R,0,.09,0],[.50,.07,.10,W,0,.20,0],[.12,.22,.10,R,-.22,.22,0],[.12,.22,.10,R,.22,.22,0]], tall:[[.42,.74,.40,W,0,.38,0],[.30,.32,.30,C,0,.90,0],[.46,.12,.42,R,0,.76,0]], mover:[[.50,.14,.40,D,0,.12,0],[.26,.38,.24,R,0,.36,0],[.18,.16,.18,W,0,.62,0],[.32,.10,.22,M,0,.24,0]], stomp:[[.52,.26,.36,M,0,.14,0],[.38,.07,.26,C,0,.30,0]] },
  { low:[[.68,.20,.38,R,0,.11,0],[.20,.20,.20,Rs,-.20,.28,0],[.20,.20,.20,Rs,.20,.28,0],[.24,.08,.18,W,0,.30,0]], tall:[[.52,.24,.46,R,0,.16,0],[.40,.28,.38,W,0,.42,0],[.28,.26,.28,R,0,.68,0],[.16,.22,.16,W,0,.92,0]], mover:[[.62,.16,.34,R,0,.13,0],[.20,.36,.20,W,-.16,.38,0],[.20,.36,.20,W,.16,.38,0],[.38,.10,.22,Rs,0,.62,0]], stomp:[[.48,.26,.36,M,0,.14,0],[.32,.08,.26,C,0,.30,0]] },
  { low:[[.76,.16,.34,R,0,.09,0],[.12,.28,.12,W,-.22,.27,0],[.12,.28,.12,W,.22,.27,0]], tall:[[.46,1.12,.42,R,0,.56,0],[.34,.22,.34,W,0,1.16,0],[.20,.24,.12,C,0,.76,.20]], mover:[[.78,.22,.36,R,0,.15,0],[.28,.22,.20,W,-.18,.38,0],[.28,.22,.20,W,.18,.38,0],[.24,.18,.16,Rs,0,.58,0]], stomp:[[.50,.28,.38,M,0,.15,0],[.34,.08,.28,C,0,.32,0]] },
  { low:[[.68,.18,.36,Rs,0,.10,0],[.24,.20,.22,R,0,.26,0],[.12,.24,.12,W,-.22,.30,0],[.12,.24,.12,W,.22,.30,0]], tall:[[.48,.94,.44,Rs,0,.48,0],[.52,.14,.48,R,0,.98,0],[.22,.24,.22,W,0,1.14,0]], mover:[[.68,.18,.38,Rs,0,.13,0],[.26,.44,.24,R,0,.40,0],[.54,.08,.20,W,0,.64,0]], stomp:[[.50,.28,.38,M,0,.16,0],[.30,.10,.26,C,0,.34,0]] },
  { low:[[.70,.18,.38,R,0,.10,0],[.14,.28,.14,W,-.20,.28,0],[.14,.28,.14,W,.20,.28,0]], tall:[[.40,.96,.40,R,0,.50,0],[.60,.12,.52,W,0,1.02,0],[.22,.22,.22,Rs,0,1.18,0]], mover:[[.74,.16,.36,R,0,.13,0],[.30,.34,.26,Rs,0,.38,0],[.24,.20,.20,W,0,.60,0]], stomp:[[.48,.26,.38,M,0,.14,0],[.32,.10,.28,C,0,.32,0]] },
  { low:[[.62,.20,.34,M,0,.12,0],[.28,.08,.20,Ys,0,.28,0],[.18,.10,.18,W,0,.34,0]], tall:[[.28,.72,.28,M,0,.38,0],[.38,.70,.38,Y,0,.72,0],[.12,.24,.12,R,-.18,.86,0],[.12,.24,.12,R,.18,.86,0]], mover:[[.64,.14,.38,M,0,.12,0],[.24,.28,.24,R,0,.34,0],[.38,.10,.18,M,0,.56,0],[.12,.18,.12,Y,-.24,.30,0],[.12,.18,.12,Y,.24,.30,0]], stomp:[[.46,.28,.40,Ys,0,.15,0],[.28,.14,.26,W,0,.34,0]] },
  { low:[[.54,.20,.36,Ys,0,.11,0],[.18,.18,.18,R,-.20,.28,0],[.18,.18,.18,R,.20,.28,0],[.20,.08,.18,W,0,.30,0]], tall:[[.38,.80,.38,Ys,0,.42,0],[.48,.14,.42,M,0,.88,0],[.18,.16,.12,W,-.18,.68,0],[.18,.16,.12,W,.18,.68,0]], mover:[[.64,.16,.32,R,0,.12,0],[.20,.36,.18,Y,-.18,.36,0],[.20,.36,.18,Y,.18,.36,0],[.34,.10,.18,W,0,.64,0]], stomp:[[.42,.24,.34,W,0,.14,0],[.30,.08,.24,Ys,0,.30,0]] },
  { low:[[.66,.14,.34,C,0,.09,0],[.14,.26,.12,Y,-.20,.26,0],[.14,.26,.12,Y,.20,.26,0]], tall:[[.28,.74,.28,Ys,0,.40,0],[.34,.28,.34,M,0,.90,0],[.12,.12,.12,C,-.18,.72,0],[.12,.12,.12,C,.18,.72,0]], mover:[[.62,.16,.34,R,0,.12,0],[.16,.32,.16,Y,-.20,.38,0],[.16,.32,.16,Y,.20,.38,0],[.26,.10,.18,W,0,.64,0]], stomp:[[.42,.24,.34,D,0,.14,0],[.16,.16,.14,C,-.14,.34,0],[.16,.16,.14,C,.14,.34,0]] },
  { low:[[.58,.18,.36,R,0,.10,0],[.16,.22,.16,W,-.20,.28,0],[.16,.22,.16,W,.20,.28,0]], tall:[[.36,.86,.36,D,0,.46,0],[.44,.12,.40,R,0,.94,0],[.10,.24,.10,C,-.16,.70,0],[.10,.24,.10,C,.16,.70,0]], mover:[[.58,.14,.34,D,0,.12,0],[.20,.30,.20,R,-.18,.36,0],[.20,.30,.20,R,.18,.36,0],[.22,.12,.18,W,0,.58,0]], stomp:[[.44,.28,.34,R,0,.15,0],[.26,.10,.24,W,0,.34,0]] },
  { low:[[.60,.18,.34,R,0,.10,0],[.14,.24,.12,W,-.18,.27,0],[.14,.24,.12,W,.18,.27,0],[.20,.08,.18,C,0,.31,0]], tall:[[.32,.86,.32,D,0,.46,0],[.44,.14,.38,R,0,.94,0],[.14,.18,.12,W,-.18,.70,0],[.14,.18,.12,W,.18,.70,0]], mover:[[.62,.16,.34,M,0,.12,0],[.18,.30,.18,R,-.18,.36,0],[.18,.30,.18,R,.18,.36,0],[.28,.10,.18,C,0,.62,0]], stomp:[[.46,.26,.36,Ys,0,.15,0],[.28,.12,.26,W,0,.34,0]] },
  { low:[[.52,.18,.32,C,0,.10,0],[.12,.24,.12,R,-.18,.27,0],[.12,.24,.12,R,.18,.27,0]], tall:[[.32,.92,.32,C,0,.49,0],[.40,.10,.36,W,0,.98,0],[.12,.18,.12,R,-.18,.72,0],[.12,.18,.12,R,.18,.72,0]], mover:[[.66,.14,.32,C,0,.12,0],[.18,.26,.18,Y,-.20,.34,0],[.18,.26,.18,Y,.20,.34,0],[.34,.10,.16,W,0,.58,0]], stomp:[[.40,.24,.34,C,0,.14,0],[.24,.12,.24,Y,0,.32,0]] },
  { low:[[.54,.18,.34,W,0,.10,0],[.12,.26,.12,C,-.20,.28,0],[.12,.26,.12,C,.20,.28,0],[.20,.08,.18,Y,0,.30,0]], tall:[[.34,1.02,.34,W,0,.53,0],[.44,.12,.40,C,0,1.08,0],[.14,.18,.12,Y,-.18,.80,0],[.14,.18,.12,Y,.18,.80,0]], mover:[[.58,.14,.32,C,0,.12,0],[.18,.34,.18,W,-.20,.38,0],[.18,.34,.18,W,.20,.38,0],[.26,.10,.16,Y,0,.66,0]], stomp:[[.42,.26,.34,W,0,.14,0],[.24,.10,.24,C,0,.34,0]] },
  { low:[[.62,.16,.34,Y,0,.10,0],[.14,.24,.12,C,-.20,.27,0],[.14,.24,.12,C,.20,.27,0]], tall:[[.30,.98,.30,W,0,.51,0],[.46,.12,.42,Y,0,1.04,0],[.12,.18,.12,C,-.18,.76,0],[.12,.18,.12,C,.18,.76,0]], mover:[[.70,.14,.34,M,0,.12,0],[.18,.28,.18,C,-.20,.35,0],[.18,.28,.18,C,.20,.35,0],[.34,.10,.18,W,0,.60,0]], stomp:[[.44,.24,.36,Ys,0,.14,0],[.28,.10,.24,W,0,.32,0]] },
  { low:[[.60,.18,.36,W,0,.10,0],[.12,.22,.12,Y,-.20,.27,0],[.12,.22,.12,Y,.20,.27,0],[.30,.06,.24,C,0,.29,0]], tall:[[.34,.96,.34,M,0,.50,0],[.48,.12,.44,W,0,1.02,0],[.12,.18,.12,C,-.18,.74,0],[.12,.18,.12,C,.18,.74,0]], mover:[[.64,.14,.34,M,0,.12,0],[.18,.30,.18,W,-.18,.36,0],[.18,.30,.18,W,.18,.36,0],[.30,.10,.18,C,0,.62,0]], stomp:[[.46,.26,.36,W,0,.14,0],[.24,.10,.24,Ys,0,.32,0]] },
];

export function createObstacleVisual(biomeIndex, kind) {
  const b = Math.max(0, Math.min(14, biomeIndex));
  let specs;
  if (kind === 'gate') {
    const gateData = [
      [[0.10, 1.1, 0.18, C, -0.76, 0.55, 0], [0.44, 0.10, 0.18, R, -0.55, 1.05, 0]], [[0.10, 1.1, 0.18, C, 0.76, 0.55, 0], [0.44, 0.10, 0.18, R, 0.55, 1.05, 0]],
      [[0.20, 1.15, 0.16, M, -0.72, 0.58, 0], [0.30, 0.22, 0.18, D, -0.56, 1.05, 0]], [[0.20, 1.15, 0.16, M, 0.72, 0.58, 0], [0.30, 0.22, 0.18, D, 0.56, 1.05, 0]],
      [[0.22, 1.25, 0.18, R, -0.62, 0.62, 0], [0.34, 0.18, 0.18, W, -0.45, 1.12, 0]], [[0.22, 1.25, 0.18, R, 0.62, 0.62, 0], [0.34, 0.18, 0.18, W, 0.45, 1.12, 0]],
      [[0.14, 1.35, 0.20, M, -0.8, 0.67, 0], [0.14, 1.35, 0.20, M, -0.55, 0.67, 0], [0.14, 1.35, 0.20, M, -0.3, 0.67, 0]], [[0.14, 1.35, 0.20, M, 0.8, 0.67, 0], [0.14, 1.35, 0.20, M, 0.55, 0.67, 0], [0.14, 1.35, 0.20, M, 0.3, 0.67, 0]],
      [[0.15, 1.2, 0.22, Ys, -0.7, 0.6, 0], [0.32, 0.12, 0.22, Ys, -0.53, 1.08, 0]], [[0.15, 1.2, 0.22, Ys, 0.7, 0.6, 0], [0.32, 0.12, 0.22, Ys, 0.53, 1.08, 0]],
      [[0.18, 1.25, 0.2, W, -0.72, 0.62, 0], [0.44, 0.1, 0.2, R, -0.50, 1.08, 0]], [[0.18, 1.25, 0.2, W, 0.72, 0.62, 0], [0.44, 0.1, 0.2, R, 0.50, 1.08, 0]],
      [[0.22, 1.2, 0.18, M, -0.7, 0.6, 0], [0.22, 1.2, 0.18, M, -0.48, 0.6, 0]], [[0.22, 1.2, 0.18, M, 0.7, 0.6, 0], [0.22, 1.2, 0.18, M, 0.48, 0.6, 0]],
      [[0.12, 1.3, 0.16, Ys, -0.66, 0.65, 0], [0.12, 1.3, 0.16, Ys, -0.44, 0.65, 0]], [[0.12, 1.3, 0.16, Ys, 0.66, 0.65, 0], [0.12, 1.3, 0.16, Ys, 0.44, 0.65, 0]],
      [[0.16, 1.15, 0.22, R, -0.68, 0.58, 0], [0.36, 0.12, 0.22, R, -0.50, 1.03, 0]], [[0.16, 1.15, 0.22, R, 0.68, 0.58, 0], [0.36, 0.12, 0.22, R, 0.50, 1.03, 0]],
      [[0.16, 1.2, 0.18, C, -0.68, 0.6, 0], [0.16, 1.2, 0.18, C, -0.48, 0.6, 0], [0.16, 1.2, 0.18, C, -0.28, 0.6, 0]], [[0.16, 1.2, 0.18, C, 0.68, 0.6, 0], [0.16, 1.2, 0.18, C, 0.48, 0.6, 0], [0.16, 1.2, 0.18, C, 0.28, 0.6, 0]],
      [[0.20, 1.3, 0.18, W, -0.68, 0.65, 0], [0.20, 1.3, 0.18, W, -0.42, 0.65, 0]], [[0.20, 1.3, 0.18, W, 0.68, 0.65, 0], [0.20, 1.3, 0.18, W, 0.42, 0.65, 0]],
      [[0.20, 1.2, 0.22, C, -0.70, 0.60, 0], [0.34, 0.10, 0.22, W, -0.52, 1.04, 0]], [[0.20, 1.2, 0.22, C, 0.70, 0.60, 0], [0.34, 0.10, 0.22, W, 0.52, 1.04, 0]],
      [[0.12, 1.28, 0.16, R, -0.70, 0.64, 0], [0.12, 1.28, 0.16, R, -0.46, 0.64, 0], [0.12, 1.28, 0.16, R, -0.22, 0.64, 0]], [[0.12, 1.28, 0.16, R, 0.70, 0.64, 0], [0.12, 1.28, 0.16, R, 0.46, 0.64, 0], [0.12, 1.28, 0.16, R, 0.22, 0.64, 0]],
      [[0.18, 1.25, 0.20, M, -0.70, 0.62, 0], [0.18, 1.25, 0.20, M, -0.46, 0.62, 0], [0.28, 0.12, 0.20, C, -0.58, 1.12, 0]], [[0.18, 1.25, 0.20, M, 0.70, 0.62, 0], [0.18, 1.25, 0.20, M, 0.46, 0.62, 0], [0.28, 0.12, 0.20, C, 0.58, 1.12, 0]],
      [[0.16, 1.22, 0.18, W, -0.68, 0.61, 0], [0.16, 1.22, 0.18, W, -0.44, 0.61, 0], [0.16, 1.22, 0.18, W, -0.20, 0.61, 0]], [[0.16, 1.22, 0.18, W, 0.68, 0.61, 0], [0.16, 1.22, 0.18, W, 0.44, 0.61, 0], [0.16, 1.22, 0.18, W, 0.20, 0.61, 0]],
    ];
    const pair = gateData[b * 2] && gateData[b * 2 + 1] ? [gateData[b * 2], gateData[b * 2 + 1]] : [gateData[0], gateData[1]];
    return gateVisual(pair[0], pair[1], b >= 12 ? R : C);
  }
  const variants = [
    { low: [[0.75, 0.18, 0.42, R, 0, 0.10, 0], [0.18, 0.18, 0.18, C, 0, 0.26, 0]], tall: [[0.42, 1.05, 0.42, Y, 0, 0.53, 0], [0.58, 0.10, 0.48, M, 0, 1.08, 0]], mover: [[0.72, 0.22, 0.35, M, 0, 0.16, 0], [0.32, 0.24, 0.22, C, 0, 0.42, 0], [0.14, 0.28, 0.14, Y, -0.22, 0.37, 0]], stomp: [[0.42, 0.28, 0.35, D, 0, 0.16, 0], [0.32, 0.12, 0.28, W, 0, 0.35, 0]] },
    { low: [[0.62, 0.16, 0.30, D, 0, 0.09, 0], [0.48, 0.06, 0.08, C, 0, 0.20, 0]], tall: [[0.32, 0.72, 0.32, W, 0, 0.40, 0], [0.22, 0.24, 0.22, C, 0, 0.86, 0]], mover: [[0.46, 0.12, 0.40, D, 0, 0.12, 0], [0.24, 0.42, 0.24, Y, 0, 0.38, 0], [0.10, 0.10, 0.10, C, 0, 0.66, 0]], stomp: [[0.50, 0.26, 0.35, Ys, 0, 0.15, 0], [0.38, 0.08, 0.26, R, 0, 0.32, 0]] },
    { low: [[0.55, 0.20, 0.38, R, 0, 0.11, 0], [0.18, 0.18, 0.18, Y, -0.18, 0.28, 0], [0.18, 0.18, 0.18, Y, 0.18, 0.28, 0]], tall: [[0.28, 0.22, 0.28, M, 0, 0.16, 0], [0.22, 0.25, 0.22, W, 0, 0.38, 0], [0.16, 0.22, 0.16, Y, 0, 0.63, 0], [0.10, 0.18, 0.10, W, 0, 0.83, 0]], mover: [[0.56, 0.14, 0.30, M, 0, 0.13, 0], [0.18, 0.35, 0.18, Y, 0, 0.38, 0], [0.35, 0.08, 0.18, R, 0, 0.62, 0]], stomp: [[0.40, 0.24, 0.34, Y, 0, 0.14, 0], [0.28, 0.08, 0.26, R, 0, 0.30, 0]] },
    { low: [[0.68, 0.16, 0.34, M, 0, 0.09, 0], [0.10, 0.24, 0.10, R, 0, 0.28, 0]], tall: [[0.34, 1.15, 0.34, Ys, 0, 0.58, 0], [0.24, 0.20, 0.30, M, 0, 1.18, 0]], mover: [[0.74, 0.20, 0.30, M, 0, 0.14, 0], [0.38, 0.18, 0.20, R, 0, 0.36, 0], [0.20, 0.20, 0.14, W, 0, 0.56, 0]], stomp: [[0.44, 0.30, 0.36, D, 0, 0.16, 0], [0.16, 0.24, 0.16, R, -0.15, 0.40, 0], [0.16, 0.24, 0.16, R, 0.15, 0.40, 0]] },
    { low: [[0.58, 0.18, 0.36, Y, 0, 0.1, 0], [0.20, 0.18, 0.20, R, 0, 0.26, 0]], tall: [[0.46, 0.90, 0.46, Y, 0, 0.48, 0], [0.50, 0.12, 0.50, W, 0, 0.98, 0]], mover: [[0.60, 0.16, 0.36, Y, 0, 0.12, 0], [0.22, 0.42, 0.22, R, 0, 0.38, 0], [0.46, 0.08, 0.18, M, 0, 0.64, 0]], stomp: [[0.48, 0.28, 0.38, Ys, 0, 0.16, 0], [0.22, 0.20, 0.20, W, 0, 0.40, 0]] },
    { low: [[0.62, 0.18, 0.38, W, 0, 0.10, 0], [0.12, 0.30, 0.12, Y, -0.18, 0.28, 0], [0.12, 0.30, 0.12, Y, 0.18, 0.28, 0]], tall: [[0.30, 0.95, 0.30, M, 0, 0.50, 0], [0.56, 0.10, 0.50, Y, 0, 1.00, 0]], mover: [[0.72, 0.14, 0.34, Y, 0, 0.12, 0], [0.26, 0.30, 0.22, R, 0, 0.36, 0], [0.20, 0.20, 0.18, W, 0, 0.56, 0]], stomp: [[0.44, 0.26, 0.38, M, 0, 0.14, 0], [0.26, 0.10, 0.26, Y, 0, 0.32, 0]] },
    { low: [[0.62, 0.20, 0.34, M, 0, 0.12, 0], [0.28, 0.08, 0.20, Ys, 0, 0.28, 0]], tall: [[0.28, 0.72, 0.28, M, 0, 0.38, 0], [0.38, 0.70, 0.38, Y, 0, 0.72, 0]], mover: [[0.64, 0.14, 0.38, M, 0, 0.12, 0], [0.24, 0.28, 0.24, R, 0, 0.34, 0], [0.38, 0.10, 0.18, M, 0, 0.56, 0]], stomp: [[0.46, 0.28, 0.40, Ys, 0, 0.15, 0], [0.28, 0.14, 0.26, W, 0, 0.34, 0]] },
  ];
  const v = variants[b % variants.length];
  specs = v[kind] || v.low;
  if (kind === 'tall' && b === 8) specs = [[0.28, 0.72, 0.28, Ys, 0, 0.38, 0], [0.16, 0.32, 0.16, R, -0.2, 0.83, 0], [0.16, 0.32, 0.16, R, 0.2, 0.83, 0], [0.34, 0.12, 0.20, W, 0, 1.08, 0]];
  if (kind === 'mover' && b === 8) specs = [[0.62, 0.18, 0.30, R, 0, 0.14, 0], [0.18, 0.30, 0.18, Y, -0.2, 0.42, 0], [0.18, 0.30, 0.18, Y, 0.2, 0.42, 0], [0.32, 0.10, 0.16, W, 0.25, 0.74, 0]];
  if (kind === 'tall' && b === 9) specs = [[0.50, 0.36, 0.42, Ys, 0, 0.22, 0], [0.44, 0.10, 0.34, R, 0, 0.45, 0], [0.12, 0.14, 0.12, W, -0.15, 0.50, -0.18], [0.12, 0.14, 0.12, W, 0.15, 0.50, -0.18]];
  if (kind === 'gate' && b === 9) return gateVisual([[0.12, 1.25, 0.12, M, -0.6, 0.62, 0], [0.08, 0.72, 0.08, R, -0.6, 0.70, 0, 0, 0, -0.65]], [[0.12, 1.25, 0.12, M, 0.6, 0.62, 0], [0.08, 0.72, 0.08, R, 0.6, 0.70, 0, 0, 0, 0.65]], R);
  if (SPECIAL_SHAPES[b] && SPECIAL_SHAPES[b][kind]) specs = SPECIAL_SHAPES[b][kind];
  return new THREE.Group().add(voxelMesh(specs)) || new THREE.Group();
}

export function createWormholeArch() {
  const group = new THREE.Group(); group.name = 'WormholeArch';
  const outerRing = new THREE.Group();
  const innerRing = new THREE.Group(); innerRing.position.set(0, 1.35, 0.04);
  const ringMat = basicMaterial({ color: colorHex(C) });
  const whiteMat = basicMaterial({ color: colorHex(W) });
  for (let i = 0; i <= 16; i += 1) {
    const a = Math.PI * (i / 16); const x = Math.cos(a) * 2.28; const y = 0.2 + Math.sin(a) * 2.15;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.22), i % 2 === 0 ? ringMat : whiteMat);
    seg.position.set(x, y, 0); seg.rotation.z = a - Math.PI / 2; outerRing.add(seg);
  }
  for (let i = 0; i < 12; i += 1) {
    const a = (Math.PI * 2 * i) / 12;
    const spark = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.14), i % 2 === 0 ? whiteMat : ringMat);
    spark.position.set(Math.cos(a) * 1.65, Math.sin(a) * 1.05, 0); innerRing.add(spark);
  }
  group.add(outerRing, innerRing);
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.3), basicMaterial({ color: colorHex(C), transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
  curtain.position.set(0, 1.25, -0.02); group.add(curtain);
  group.userData.curtain = curtain;
  group.userData.animate = (t) => { innerRing.rotation.z = t * 2.2; curtain.material.opacity = 0.24 + Math.sin(t * 9) * 0.10; };
  return group;
}

export function createChasingClaw() {
  const group = new THREE.Group(); group.name = 'ChasingClaw';
  const palm = voxelMesh([[0.68, 0.24, 0.30, R, 0, 0.12, 0]], matColor(R)); group.add(palm);
  const fingers = [];
  [-0.24, 0, 0.24].forEach((x, i) => { const pivot = new THREE.Group(); const finger = voxelMesh([[0.11, 0.50, 0.14, Rs, x, 0.42, 0], [0.15, 0.11, 0.16, R, x, 0.68, 0]]); pivot.add(finger); group.add(pivot); fingers.push(pivot); });
  group.userData.animateClaw = (t, threatLevel = 0) => { fingers.forEach((f, i) => { f.rotation.z = Math.sin(t * 4 + i) * 0.18 + threatLevel * (i - 1) * 0.25; }); group.position.y = -0.05 + Math.sin(t * 3) * 0.03; };
  group.animateClaw = group.userData.animateClaw;
  return group;
}

export function createPickupVisual(type) {
  const group = new THREE.Group();
  if (type === 'dot') {
    group.add(voxelMesh([[0.18, 0.18, 0.06, Y, 0, 0, 0], [0.10, 0.10, 0.08, W, 0, 0, 0]]));
  } else if (type === 'clothes') {
    group.add(voxelMesh([[0.28, 0.24, 0.12, Y, 0, 0.18, 0], [0.12, 0.20, 0.10, W, -0.12, 0.34, 0], [0.12, 0.20, 0.10, W, 0.12, 0.34, 0]]));
  } else if (type === 'trolley') {
    group.add(voxelMesh([[0.46, 0.10, 0.28, C, 0, 0.16, 0], [0.08, 0.40, 0.08, W, -0.18, 0.34, 0], [0.08, 0.40, 0.08, W, 0.18, 0.34, 0]]));
  } else {
    group.add(voxelMesh([[0.20, 0.20, 0.08, C, 0, 0.24, 0], [0.08, 0.22, 0.08, W, -0.06, 0.40, 0], [0.08, 0.22, 0.08, R, 0.06, 0.40, 0]]));
  }
  group.userData.type = type; return group;
}

export function createStickerSprite(biomeIndex) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  drawPixel(ctx, 0, 0, 32, 32, PALETTE.cyan); drawPixel(ctx, 3, 3, 26, 26, PALETTE.slateDeep);
  const matrix = BIOMES[biomeIndex]?.stickerMatrix || BIOMES[0].stickerMatrix;
  matrix.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') drawPixel(ctx, 8 + x * 2, 8 + y * 2, 2, 2, PALETTE[ch]); }));
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(c), transparent: true, color: colorHex(PALETTE.white) })); sprite.scale.set(0.42, 0.42, 1); return sprite;
}

export default { gradientMap, coloredBox, bakeSuitcaseTexture, createSuitcaseRig, bakeBiomeTrackTextures, createObstacleVisual, createWormholeArch, createChasingClaw, createPickupVisual, createStickerSprite };
