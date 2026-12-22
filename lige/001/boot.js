import {WORLD} from './world.mjs';
import {tideModel,TIDE_TIMING} from './tide.mjs?v=10';
window.TideWorld=WORLD;
window.TideCycle=tideModel;
window.TideTiming=TIDE_TIMING;
try {
  const {createCoast}=await import('./scene3d.js?v=13');
  window.TideRenderer=createCoast(document.getElementById('scene'));
} catch(error) {
  console.warn('3D view unavailable; using the lightweight canvas view.',error);
  document.getElementById('scene').hidden=true;
}
await import('./game.js?v=13');
const start=document.getElementById('start');start.disabled=false;start.innerHTML='单人开始 <span>→</span>';
try{
  await import('./lobby.mjs?v=13');
  document.getElementById('room-host').disabled=false;document.getElementById('room-join').disabled=false;
}catch(error){console.warn('Multiplayer unavailable',error);document.getElementById('room-status').textContent='联机模块加载失败，请刷新。单人模式仍可玩。';}
