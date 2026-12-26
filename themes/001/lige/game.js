/* Host-authoritative solo / two-player coast defense. All visual resources are local. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('world'),ctx=canvas.getContext('2d');
const WORLD=window.TideWorld,{cols:COLS,minRow:MIN_ROW,maxRow:MAX_ROW}=WORLD;
const AX=82,AY=4,BX=-8,BY=39,tideModel=window.TideCycle,TIDE_TIMING=window.TideTiming;
const WASH_PENALTY=20,GOLD_PER_CHEST=10;
const NAMES={wood:'木板',metal:'铁皮',ring:'救生圈',wall:'挡浪板',raft:'浮台',gold:'金币箱'};
const RECIPES={'metal,wood':'wall','ring,wood':'raft'},DIRS=[[0,-1],[1,0],[0,1],[-1,0]],keys=new Set();
let width=1280,height=760,scale=1,ox=0,oy=0,last=0,clock=0,toastTime=0,compact=false,portraitRotation=false;
let labelTarget=null,labelUntil=0,state,player,entities,particles=[],joystick={x:0,y:0,id:null},audio,muted=false;
let players=[],netRole='solo',netConnected=false,sendNet=()=>false,remoteInput={x:0,y:0},remoteSeq=-1,inputSeq=0,snapshotSeq=0,lastSnapshot=-1,netElapsed=0,remoteAt=0,remoteAway=false,localAway=false,entityId=0;
function withPlayer(p,fn){const previous=player;player=p;try{return fn();}finally{player=previous;}}
function isLocal(){return player===players[netRole==='guest'?1:0];}
function makePlayer(slot){return {slot,x:6,y:slot===1?3.2:2.2,dir:3,held:null,walk:0,respawnTime:0,washAge:0,aboard:null};}
function shipParts(){return entities.filter(e=>e.kind==='ship');}
function boatReady(){const parts=shipParts();return parts.length===3&&parts.every(e=>e.hp>0);}
function aboardPart(){return shipParts().find(e=>e.id===player.aboard);}
function reset(){
  players=[makePlayer(0),...(netRole==='solo'?[]:[makePlayer(1)])];player=players[netRole==='guest'?1:0];remoteInput={x:0,y:0};
  entities=[{kind:'bench',x:7,y:2,parts:[],job:0,output:null},
    ...['船头','船舱','船尾'].map((name,i)=>({kind:'ship',id:i+1,name,x:4,y:i*2,hp:4,maxHp:4,gold:0,flash:0}))];
  state={mode:'title',round:1,phase:'low',time:TIDE_TIMING.day,swept:false,saved:0,washed:0,timesSwept:0,builtWall:false,builtRaft:false,won:false,goldLost:0,escapedGold:0,stars:0};
  particles=[];labelTarget=null;spawnLoot();updateHUD();
}
function item(type,x,y,dir=1){return {kind:'item',type,x,y,dir,placed:false,...(type==='gold'?{value:GOLD_PER_CHEST}:{})};}
function occupied(x,y){return entities.find(e=>Math.round(e.x)===x&&Math.round(e.y)===y);}
function inBounds(x,y){return x>=0&&y>=MIN_ROW&&x<COLS&&y<=MAX_ROW;}
// Bounds already include the character's radius. A barrier is a thin panel,
// not a full square; its solid footprint rotates with the visible model.
function solidBounds(e){
  if(e.type==='wall')return e.dir%2?[.30,.72]:[.72,.30];
  return e.kind==='bench'||e.kind==='ship'?[.65,.65]:null;
}
function overlaps(e,x,y){const b=solidBounds(e);return !!b&&Math.abs(x-e.x)<b[0]&&Math.abs(y-e.y)<b[1];}
function blocks(x,y){return entities.some(e=>overlaps(e,x,y));}
function canStep(x,y,fromX,fromY){
  if(x<WORLD.minX||x>WORLD.maxX||y<WORLD.minY||y>WORLD.maxY)return false;
  return entities.every(e=>{
    if(!overlaps(e,x,y))return true;
    if(!overlaps(e,fromX,fromY))return false;
    // Recover from an existing overlap by walking outward, never deeper in.
    const [rx,ry]=solidBounds(e),depth=(px,py)=>Math.min(rx-Math.abs(px-e.x),ry-Math.abs(py-e.y));
    return depth(x,y)<=depth(fromX,fromY)+1e-8&&Math.hypot(x-e.x,y-e.y)>Math.hypot(fromX-e.x,fromY-e.y)+1e-8;
  });
}
function movePlayer(dx,dy){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.1));
  for(let i=0;i<steps;i++){
    if(canStep(player.x+dx/steps,player.y,player.x,player.y))player.x+=dx/steps;
    if(canStep(player.x,player.y+dy/steps,player.x,player.y))player.y+=dy/steps;
  }
}
function placementCheck(x,y){
  if(!inBounds(x,y)||occupied(x,y))return {ok:false,reason:'这里放不下，换个空位。'};
  if(player.held?.type==='wall'){
    const wall={...player.held,x,y};
    if(players.some(p=>!p.aboard&&p.respawnTime<=0&&overlaps(wall,p.x,p.y)))return {ok:false,reason:'挡板会压住人，退开一点再放。'};
  }
  return {ok:true,reason:'蓝色是保护范围'};
}
function findOpen(x,y,r=2){
  for(let d=0;d<=r;d++)for(let yy=y-d;yy<=y+d;yy++)for(let xx=x-d;xx<=x+d;xx++)
    if(Math.abs(xx-x)+Math.abs(yy-y)===d&&inBounds(xx,yy)&&!occupied(xx,yy)&&Math.hypot(player.x-xx,player.y-yy)>.6)return [xx,yy];
  return null;
}
function spawnLoot(){
  const supplies=[['wood',6,0],['wood',6,4],['wood',5,5],['wood',5,-2],['metal',6,1],['metal',3,-2],['metal',2,5],['ring',6,3],['ring',3,6],['ring',2,-1],['wood',1,-3],['wood',2,8],['metal',1,-6],['ring',3,11],['wood',2,-7],['wood',5,8]];
  const offset=state.round-1;supplies.push(['gold',2,-1-offset],['gold',1,3+offset],['gold',2,6+offset]);
  for(const [type,x,y]of supplies){const cell=findOpen(x,y,3);if(cell){entities.push(item(type,...cell));burst(...cell,'#fff3b4',5);}}
}
function protectedAt(x,y,forShip=false){
  return entities.some(e=>{
    if(e.kind!=='item'||!e.placed)return false;
    if(e.type==='raft')return !forShip&&e.x===x&&e.y===y;
    return e.type==='wall'&&e.dir===1&&y===e.y&&x>e.x&&x<=e.x+3;
  });
}
function floodedAt(x,y){return state.phase==='high'&&x<tideModel(state).edge&&!protectedAt(Math.round(x),Math.round(y));}
function canReceive(t,h){
  if(!t||!h||t.job>0)return false;
  if(t.kind==='ship')return h.type==='gold'&&t.hp>0;
  if(t.type==='raft'&&t.placed)return !t.cargo&&['wood','metal','ring','gold'].includes(h.type);
  return t.kind==='bench'&&!floodedAt(t.x,t.y)&&!t.output&&['wood','metal','ring'].includes(h.type)&&(!t.parts.length||!!RECIPES[[t.parts[0],h.type].sort().join(',')]);
}
function target(){
  if(player.respawnTime>0)return null;if(player.aboard)return aboardPart();
  const [fx,fy]=DIRS[player.dir],h=player.held;
  return entities.map(e=>{const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);const useful=h?canReceive(e,h):(e.kind==='item'||e.output||e.kind==='ship');return {e,d,score:d-.18*(dx*fx+dy*fy)/Math.max(d,.1)-(useful?(h||e.output?3:.4):0)};}).filter(v=>v.d<1.6).sort((a,b)=>a.score-b.score)[0]?.e;
}
function exitSpot(){
  const part=aboardPart();if(!part)return null;
  for(const [dx,dy]of [[1,0],[0,1],[0,-1],[-1,0],[1,1],[1,-1]]){const x=part.x+dx,y=part.y+dy;if(inBounds(x,y)&&!blocks(x,y)&&!floodedAt(x,y))return {x,y};}
  return null;
}
function actionInfo(){
  if(player.respawnTime>0)return {label:'等待回岸',detail:'潮汐仍在继续',enabled:false};
  if(player.aboard)return {label:exitSpot()?'下船':'在船上避潮',detail:'安全位置才可下船',enabled:!!exitSpot()};
  const t=target(),h=player.held;
  if(h&&!canReceive(t,h)){const [x,y]=placement(),check=placementCheck(x,y);return {label:check.ok?`放下${NAMES[h.type]}`:'换个空位',detail:check.reason,enabled:check.ok,kind:'drop'};}
  if(!t)return {label:'靠近物品',detail:'木板配铁皮或救生圈',enabled:false};
  if(t.kind==='ship')return h?{label:'装船 +10 金币',detail:`存入${t.name}，两个人共享收益`,enabled:canReceive(t,h)}:{label:t.hp<=0?'船体已毁':'上船避潮',detail:`${t.name} ${t.hp}/${t.maxHp} · 金币 ${t.gold||0}`,enabled:boatReady()};
  if(t.type==='raft'&&t.placed){if(h)return {label:'放到浮台上',detail:'退潮后再搬，浮台不保护船体',enabled:canReceive(t,h)};if(t.cargo)return {label:`取${NAMES[t.cargo.type]}`,detail:'拿走浮台上的物品',enabled:true};}
  if(t.kind==='bench'){
    if(floodedAt(t.x,t.y))return {label:'进水停工',detail:'先用挡板保护工作台',enabled:false};
    if(t.job>0)return {label:'正在组合',detail:`${Math.ceil(t.job)} 秒`,enabled:false};
    if(h)return {label:`放入${NAMES[h.type]}`,detail:'两件材料自动组合',enabled:canReceive(t,h)};
    return t.output?{label:`取${NAMES[t.output]}`,detail:'拿去布防',enabled:true}:t.parts.length?{label:'取回材料',detail:'也可以再交另一种材料',enabled:true}:{label:'需要材料',detail:'木板 + 铁皮 / 救生圈',enabled:false};
  }
  return {label:`拿${NAMES[t.type]}`,detail:'再次按下即可摆放',enabled:true};
}
function updateControls(){
  if(!isLocal())return;
  $('game').classList.toggle('playing',state.mode==='play');
  $('game').classList.toggle('title-screen',state.mode==='title');
  const a=actionInfo();$('touch-label').textContent=a.label;$('touch-detail').textContent=a.detail;
  $('interact-action').disabled=state.mode!=='play'||!a.enabled;
  $('rotate-action').hidden=player.held?.type!=='wall'||player.respawnTime>0||!!player.aboard;
  $('rescue').hidden=state.mode!=='play'||player.respawnTime<=0;$('rescue').textContent=`被浪卷走 · ${Math.ceil(player.respawnTime)} 秒后回岸`;
  $('game').classList.toggle('washed-out',player.respawnTime>0);
}
function interact(){
  if(state.mode!=='play'||player.respawnTime>0)return;
  if(player.aboard){const spot=exitSpot();if(spot){player.aboard=null;Object.assign(player,spot);clearInput();}updateHUD();return;}
  const t=target(),h=player.held;
  if(h&&!canReceive(t,h)){drop();return;}
  if(t?.kind==='ship'){
    if(h?.type==='gold'&&canReceive(t,h)){t.gold=(t.gold||0)+GOLD_PER_CHEST;player.held=null;burst(t.x,t.y,'#ffd765',14);beep(880,.12);say(`+10 金币装入${t.name}，记得挡浪保护它！`);}
    else if(!h&&boatReady()){player.aboard=t.id;player.x=t.x;player.y=t.y;player.walk=0;clearInput();beep(600,.1);}
  }else if(t?.kind==='bench'){
    if(t.job>0||floodedAt(t.x,t.y))return;
    if(h&&canReceive(t,h)){t.parts.push(h.type);player.held=null;beep(440,.06);if(t.parts.length===2){t.result=RECIPES[t.parts.slice().sort().join(',')];t.job=3.5;}}
    else if(!h&&t.output){player.held=item(t.output,0,0);t.output=null;beep(640,.08);}
    else if(!h&&t.parts.length)player.held=item(t.parts.pop(),0,0);
  }else if(t?.type==='raft'&&t.placed&&(h||t.cargo)){
    if(h&&canReceive(t,h)){t.cargo={...h};player.held=null;beep(440,.06);say('物品已放上浮台，浪不会冲走。');}
    else if(!h&&t.cargo){player.held=t.cargo;t.cargo=null;beep(640,.08);}
  }else if(t?.kind==='item'&&!h){player.held={...t};entities.splice(entities.indexOf(t),1);beep(520,.05);}
  updateHUD();
}
function placement(){const [dx,dy]=DIRS[player.dir];return [Math.round(player.x+dx*.85),Math.round(player.y+dy*.85)];}
function drop(){
  if(state.mode!=='play'||player.respawnTime>0||player.aboard||!player.held)return;
  const [x,y]=placement(),check=placementCheck(x,y);if(!check.ok){say(check.reason);return;}
  const h={...player.held,x,y,placed:true};entities.push(h);player.held=null;
  if(h.type==='wall'){state.builtWall=true;say(h.dir===1?'保护右侧三格，入水后将在退潮时消失。':'箭头朝右才挡得住来浪，可拿起旋转。');}
  if(h.type==='raft'){state.builtRaft=true;say('浮台只保自身一格：人能站，能存一件物品，不保护船。');}
  burst(x,y,'#a6eaff',8);beep(300,.08);updateHUD();
}
function rotate(){if(state.mode!=='play'||player.respawnTime>0||player.aboard)return;if(player.held?.type==='wall'){player.held.dir=(player.held.dir+1)%4;beep(460,.04);}else if(!player.held)player.dir=(player.dir+1)%4;}
function markWetWalls(){
  if(state.phase!=='high')return;
  const edge=tideModel(state).edge;
  for(const e of entities)if(e.type==='wall'&&e.placed&&e.x<edge)e.spentRound=state.round;
}
function retireWalls(){
  let removed=0;
  entities=entities.filter(e=>{if(e.type==='wall'&&e.spentRound){burst(e.x,e.y,'#b7caca',8);removed++;return false;}return true;});
  for(const p of players)if(p.held?.type==='wall'&&p.held.spentRound){p.held=null;removed++;}
  return removed;
}
function goldAboard(){return shipParts().reduce((sum,e)=>sum+(e.hp>0?e.gold||0:0),0);}
function washLooseGold(){
  if(state.phase!=='high')return;
  entities=entities.filter(e=>{
    if(e.type!=='gold'||!floodedAt(e.x,e.y))return true;
    state.goldLost+=GOLD_PER_CHEST;state.washed++;burst(e.x,e.y,'#ffdd79',8);return false;
  });
}
function sweep(){
  if(state.swept)return;state.swept=true;
  const moon=tideModel(state);
  // Spent barriers remain solid until the sea has completely receded.
  for(const e of entities)if(e.type==='wall'&&e.placed&&e.x<moon.reach)e.spentRound=state.round;
  const safe=e=>e.x>=moon.reach||protectedAt(e.x,e.y,e.kind==='ship');
  let lost=0,saved=0,hits=0;
  for(const e of entities)if(e.kind==='ship'&&!safe(e)){
    e.hp=Math.max(0,e.hp-moon.damage);e.flash=.7;hits++;burst(e.x,e.y,'#dfab72',10);
    if(e.hp===0){state.goldLost+=e.gold||0;e.gold=0;}
  }
  entities=entities.filter(e=>{
    if(e.kind!=='item')return true;
    if(e.type==='raft'){if(e.cargo)saved++;return true;}
    if(e.type==='wall'||e.x>=moon.reach)return true;
    if(safe(e)){saved++;return true;}
    lost++;if(e.type==='gold')state.goldLost+=GOLD_PER_CHEST;burst(e.x,e.y,'#d3ffef',6);return false;
  });
  state.saved+=saved;state.washed+=lost;say(hits?`${hits} 段船体受损！耐久无法恢复。`:'挡板扛住了这轮浪，退潮后要重建！');beep(150,.3);
  if(shipParts().some(e=>e.hp<=0))finish();else updateHUD();
}
function finish(){
  state.won=boatReady()&&players.every(p=>!!p.aboard&&!p.respawnTime);state.escapedGold=state.won?goldAboard():0;state.stars=state.won?Math.min(3,Math.floor(state.escapedGold/30)):0;state.mode='end';clearInput();showEnd();
}
function showEnd(){
  const broken=shipParts().filter(e=>e.hp<=0).map(e=>e.name).join('、');
  $('overlay').classList.remove('hidden');
  document.querySelector('.modal h1').textContent=state.won?'今晚，有家了':'没能守住这艘船';
  document.querySelector('.modal h2').textContent=state.won?(players.length===2?'满月潮过去了，你们和避难船都还在。':'满月潮过去了，你和避难船都还在。'):broken?`${broken}被浪打穿，无法再修复。`:(players.length===2?'船还在，但两个人没有都上船。':'船还在，但你没能及时上船。');
  $('modal-description').innerHTML=`<strong class="gold-result">${'★'.repeat(state.stars)}${'☆'.repeat(3-state.stars)} · 带走 ${state.escapedGold} 金币</strong><br>${shipParts().map(e=>`${e.name} ${e.hp}/${e.maxHp}`).join(' · ')}<br>被浪冲走 ${state.goldLost} 金币 · 落水 ${state.timesSwept} 次`;
  $('intro-tips').style.display='none';$('start').textContent=netRole==='guest'?'等待房主重新开始':'重新布防 →';$('start').disabled=netRole==='guest';
  $('modal-help').textContent='带走 30 / 60 / 90 金币可获一 / 二 / 三星。先活下来，再冒险搬箱。';$('start').focus();updateHUD();
}
function changePhase(){
  if(state.phase==='low'){state.phase='high';state.time=TIDE_TIMING.night;state.swept=false;const m=tideModel(state);say(`${m.name}升起：整片沙滩进水，浪击 ${m.damage} 点！`);beep(220,.22);}
  else{const retired=retireWalls();if(state.round===3)finish();else{state.round++;state.phase='low';state.time=TIDE_TIMING.day;state.swept=false;spawnLoot();say(retired?'退潮了！用过的挡板已散架，先补防护再搬金币。':'新一批材料和金币箱上岸了。');}}
  updateHUD();
}
function clearInput(){if(!isLocal()){remoteInput={x:0,y:0};return;}keys.clear();joystick.x=joystick.y=0;joystick.id=null;$('stick').style.transform='';}
function showPause(){
  $('overlay').classList.remove('hidden');document.querySelector('.modal h1').textContent='歇一口气';
  document.querySelector('.modal h2').textContent=state.pauseReason||'第三次月潮后，所有人都要在船上。';
  $('modal-description').textContent=players.length===2?'两个人共享船与金币。搬箱赚钱、做挡板护船，也要给自己留退路。':'船体没有维修，赶在下一轮涨潮前搭好防护。';
  $('intro-tips').style.display='none';
  $('modal-help').innerHTML='木板 + 铁皮 → 挡浪板（箭头朝右，每潮重建）<br>木板 + 救生圈 → 浮台（保人，存一件物品）<br>空手靠近船体互动上船；每轮 40 秒，落水罚时 20 秒。';
  $('start').textContent=netRole==='guest'?'等待房主继续':'继续布防 →';$('start').disabled=netRole==='guest'||netRole==='host'&&(!netConnected||remoteAway||localAway);updateControls();
}
function pause(reason){
  if(!['play','pause'].includes(state.mode))return;
  if(netRole==='guest'){sendNet({type:'pause'});return;}
  if(state.mode==='pause'&&!reason){
    if(netRole==='host'&&(!netConnected||remoteAway||localAway))return;
    state.mode='play';state.pauseReason='';$('overlay').classList.add('hidden');
  }else{state.mode='pause';state.pauseReason=typeof reason==='string'?reason:'已暂停，准备好后由房主继续。';showPause();}
  clearInput();remoteInput={x:0,y:0};publish();updateControls();
}
function start(){
  if(netRole==='guest'||netRole==='host'&&(!netConnected||remoteAway||localAway))return;
  if(state.mode==='pause'){pause();return;}
  reset();state.mode='play';$('overlay').classList.add('hidden');canvas.focus();updateControls();beep(660,.1);publish();
}
function say(t){if(netRole==='host')sendNet({type:'notice',text:t});$('toast').textContent=t;$('toast').classList.add('show');toastTime=2;}
function beep(freq,duration){if(muted||!isLocal())return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.75,audio.currentTime+duration);g.gain.setValueAtTime(.07,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}catch{}}
function burst(x,y,color,n){for(let i=0;i<n;i++)particles.push({x,y,z:10,vx:(Math.random()-.5)*1.8,vy:(Math.random()-.5)*1.8,vz:30+Math.random()*35,life:.7+Math.random()*.5,color});}
function updateHUD(){if(!isLocal())return;$('gold').textContent=`金币 ${goldAboard()}`;$('round').textContent=`潮汐 ${state.round} / 3`;$('health').textContent=`船体 ${shipParts().reduce((n,e)=>n+e.hp,0)}/12`;updateControls();}
function catchWave(){
  if(player.aboard&&aboardPart()?.hp>0)return;
  player.aboard=null;
  if(state.mode!=='play'||player.respawnTime>0||!floodedAt(player.x,player.y))return;
  if(player.held?.type==='gold'){state.goldLost+=GOLD_PER_CHEST;player.held=null;say('金币箱被浪冲走了！下次先放浮台或装船。');}
  player.respawnTime=WASH_PENALTY;player.washAge=0;player.walk=0;state.timesSwept++;clearInput();burst(player.x,player.y,'#d8f6ff',18);beep(130,.3);
}
function returnToShore(){
  const spots=[];for(let y=MIN_ROW;y<=MAX_ROW;y++)if(!blocks(9,y))spots.push({x:9,y});
  spots.sort((a,b)=>Math.abs(a.y-player.y)-Math.abs(b.y-player.y));if(!spots.length){player.respawnTime=.5;return;}
  Object.assign(player,spots[0],{dir:3,walk:0,washAge:0,aboard:null});clearInput();burst(player.x,player.y,'#fff2bd',12);beep(520,.1);
}
function update(dt){
  clock+=dt;if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('show');}networkTick(dt);if(netRole==='guest'){updateTimer();updateControls();return;}if(state.mode!=='play')return;
  markWetWalls();
  for(const p of players)withPlayer(p,()=>stepPlayer(dt,p.slot===1&&netRole==='host'?(clock-remoteAt<.3?remoteInput:{x:0,y:0}):movementInput()));
  for(const e of entities){e.flash=Math.max(0,(e.flash||0)-dt);if(e.job>0&&!floodedAt(e.x,e.y)){e.job-=dt;if(e.job<=1e-7){e.job=0;e.output=e.result;e.parts=[];burst(e.x,e.y,'#ffe799',9);beep(790,.08);}}}
  state.time-=dt;
  if(state.phase==='high'&&!state.swept&&state.time<=TIDE_TIMING.night/2)sweep();
  if(state.mode==='play'&&state.time<=1e-7){const overflow=Math.max(0,-state.time);changePhase();if(state.mode==='play')state.time-=overflow;}
  markWetWalls();washLooseGold();for(const p of players)withPlayer(p,catchWave);
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=95*dt;p.life-=dt;}particles=particles.filter(p=>p.life>0);
  updateTimer();updateControls();
}
function updateTimer(){
  const sec=Math.max(0,Math.ceil(state.time)),moon=tideModel(state);$('timer').textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
  $('phase').textContent=state.phase==='high'?`${moon.icon} 浪击 ${moon.damage}`:sec<=TIDE_TIMING.dusk?`${moon.icon} 月亮将升`:'☀ 白天退潮';
  $('phase').setAttribute('title',`${moon.name}浪击 ${moon.damage} 点，树林边为安全岸`);
  $('tide-progress').style.width=`${100*(1-state.time/(state.phase==='high'?TIDE_TIMING.night:TIDE_TIMING.day))}%`;
  $('tide-progress').style.background=state.phase==='high'||sec<=TIDE_TIMING.dusk?'#e79865':'#49aaa1';
}
function action(name){
  if(state.mode!=='play'||!['interact','drop','rotate'].includes(name))return;
  if(netRole==='guest'){sendInput(name);return;}
  ({interact,drop,rotate})[name]();publish();
}
function sendInput(actionName){if(netConnected)sendNet({type:'input',seq:++inputSeq,move:state.mode==='play'?movementInput():{x:0,y:0},action:actionName});}
function snapshot(){
  for(const e of entities)e.uid??=++entityId;
  return {type:'snapshot',seq:++snapshotSeq,state,players,entities};
}
function publish(){if(netRole==='host'&&netConnected)sendNet(snapshot());}
function networkTick(dt){
  if(netRole==='solo'||!netConnected)return;
  netElapsed+=dt;if(netElapsed<.05)return;netElapsed=0;
  if(netRole==='host')publish();else sendInput();
}
function receive(data){
  if(!netConnected||!data||typeof data!=='object')return;
  if(netRole==='host'){
    if(data.type==='input'){
      if(!Number.isSafeInteger(data.seq)||data.seq<=remoteSeq)return;remoteSeq=data.seq;
      const x=data.move?.x,y=data.move?.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;
      const n=Math.max(1,Math.hypot(x,y));remoteInput={x:x/n,y:y/n};remoteAt=clock;
      if(state.mode==='play'&&!remoteAway&&['interact','drop','rotate'].includes(data.action)){
        withPlayer(players[1],()=>({interact,drop,rotate})[data.action]());updateHUD();publish();
      }
    }else if(data.type==='pause')pause('队友暂停了游戏，准备好后由房主继续。');
    else if(data.type==='presence'){
      remoteAway=data.away===true;remoteInput={x:0,y:0};
      if(remoteAway)pause('队友切到后台，等待对方回到游戏。');
      else if(state.mode==='pause'){state.pauseReason='队友已回来，可以继续。';showPause();publish();}
    }
    return;
  }
  if(netRole!=='guest')return;
  if(data.type==='notice'&&typeof data.text==='string'){say(data.text.slice(0,120));return;}
  if(data.type!=='snapshot'||!Number.isSafeInteger(data.seq)||data.seq<=lastSnapshot)return;
  if(!data.state||!['title','play','pause','end'].includes(data.state.mode)||!Array.isArray(data.players)||data.players.length!==2||!Array.isArray(data.entities)||data.entities.length>500)return;
  if(!data.players.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.dir))||!data.entities.every(e=>e&&Number.isSafeInteger(e.uid)))return;
  lastSnapshot=data.seq;const oldMode=state.mode;
  Object.assign(state,data.state);data.players.forEach((p,i)=>Object.assign(players[i],p));player=players[1];
  const previous=new Map(entities.map(e=>[e.uid,e]));
  entities=data.entities.map(e=>Object.assign(previous.get(e.uid)||{},e));
  if(state.mode==='end'&&oldMode!=='end')showEnd();
  else if(state.mode==='pause')showPause();
  else if(state.mode==='play'){$('overlay').classList.add('hidden');if(oldMode!=='play'){clearInput();canvas.focus();}}
  updateHUD();updateTimer();
}
function configureNetwork(role,send){
  netRole=role;netConnected=false;sendNet=send||(()=>false);lastSnapshot=-1;remoteSeq=-1;inputSeq=0;netElapsed=0;remoteAway=localAway=false;
  reset();clearInput();$('overlay').classList.remove('hidden');
  document.querySelector('.modal h1').textContent='潮来搭去';
  document.querySelector('.modal h2').textContent=role==='solo'?'海不再接受任何东西。':'两个人，一起守住这艘船。';
  $('modal-description').textContent=role==='solo'?'守住船，带上金币，活着离开。':'一起守住船，带上金币，两个人都要上船。';
  $('intro-tips').style.display='';$('modal-help').textContent='电脑：WASD 移动 · J 互动 · U 旋转';
  $('start').textContent=role==='solo'?'单人开始 →':role==='host'?'等待队友加入':'等待房主开始';$('start').disabled=role!=='solo';
}
function connectionChanged(connected){
  netConnected=connected;remoteInput={x:0,y:0};clearInput();
  if(!connected){
    if(state.mode==='play'||state.mode==='pause'){
      state.mode='pause';state.pauseReason='队友连接中断，等待重连。';showPause();
    }
    $('start').disabled=netRole!=='solo';return;
  }
  remoteAway=false;if(netRole==='host')remoteSeq=-1;
  if(state.mode==='title'){$('start').textContent=netRole==='host'?'两人开始 →':'等待房主开始';$('start').disabled=netRole!=='host';}
  if(state.mode==='pause'){state.pauseReason='队友已连接，准备好后由房主继续。';showPause();}
  if(state.mode==='end')showEnd();
  if(netRole==='guest')sendNet({type:'presence',away:localAway});else publish();
}
function presence(away){
  localAway=!!away;clearInput();
  if(netRole==='solo'){if(away&&state.mode==='play')pause();return;}
  if(netRole==='guest'){sendNet({type:'presence',away:localAway});sendInput();}
  else if(away)pause('房主切到后台，等待返回游戏。');
  else if(state.mode==='pause'){state.pauseReason='房主已回来，准备好后继续。';showPause();publish();}
}
window.TideGame={configureNetwork,connectionChanged,receive};
function movementInput(){
  let sx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+joystick.x;
  let sy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)+joystick.y;
  const len=Math.min(1,Math.hypot(sx,sy));if(len<.1)return {x:0,y:0};
  const m=window.TideRenderer?.movement(sx,sy),x=m?m.x:BY*sx-BX*sy,y=m?m.y:-AY*sx+AX*sy,n=Math.hypot(x,y);
  return {x:x/n*len,y:y/n*len};
}
function stepPlayer(dt,input){
  if(player.respawnTime>0){player.washAge+=dt;player.respawnTime=Math.max(0,player.respawnTime-dt);if(player.respawnTime<1e-7){player.respawnTime=0;returnToShore();}return;}
  catchWave();
  const {x:vx,y:vy}=input,len=Math.hypot(vx,vy);
  if(!player.aboard&&player.respawnTime<=0&&len>.1){
    player.dir=Math.abs(vx)>Math.abs(vy)?(vx>0?1:3):(vy>0?2:0);
    const speed=player.held&&['wall','raft','gold'].includes(player.held.type)?2.7:3.2,x=player.x,y=player.y;
    movePlayer(vx*speed*dt,vy*speed*dt);player.walk=Math.hypot(player.x-x,player.y-y)>.001?player.walk+dt*13:0;
  }else player.walk=0;
  catchWave();
}
function guideInfo(){return {to:null};}
// A shallow-angle overhead camera: mostly horizontal counters, visible front faces.
function project(x,y,z=0){return {x:240+x*AX+y*BX,y:160+x*AY+y*BY-z};}
function elevation(y){return y<1.6?19:8;}
function poly(points,fill,stroke=null,line=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}}
function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function text(t,x,y,size=12,color='#446b60',align='center',weight=700){ctx.font=`${weight} ${size}px "Microsoft YaHei",system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(t,x,y);}
function diamond(x,y,w,h,color,stroke){poly([[x,y-h/2],[x+w/2,y],[x,y+h/2],[x-w/2,y]],color,stroke);}
function tile(x,y,z,color,stroke,inset=0){
  const r=.5-inset,pts=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([dx,dy])=>{const p=project(x+dx,y+dy,z);return[p.x,p.y];});poly(pts,color,stroke);
}
function box(x,y,w,d,h,top,left,right){
  const a=[x-w/2+4,y-d/2-w*.025],b=[x+w/2+4,y-d/2+w*.025],c=[x+w/2-4,y+d/2+w*.025],f=[x-w/2-4,y+d/2-w*.025];
  poly([f,c,[c[0],c[1]-h],[f[0],f[1]-h]],left);
  poly([b,c,[c[0],c[1]-h],[b[0],b[1]-h]],right);
  poly([a,b,c,f].map(([px,py])=>[px,py-h]),top);
}
function line(x1,y1,x2,y2,color,w=2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke();}
function drawItem(type,x,y,s=1,dir=0){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  if(type==='wood'){
    for(let i=0;i<3;i++){ctx.save();ctx.translate((i-1)*7,-i*4);ctx.rotate(-.32);rounded(-23,-5,46,11,3,'#996344');rounded(-23,-8,46,10,3,'#dfad70');line(-15,-4,12,-4,'#b8804c',1.5);ctx.restore();}
    line(-5,-15,1,5,'#f0d8a5',3);
  }else if(type==='metal'){
    poly([[-23,-5],[10,-19],[27,-6],[-6,10]],'#a2bcc0','#678f99',2);
    for(let i=0;i<4;i++)line(-16+i*8,-7-i*3,-2+i*8,4-i*3,'#d6e5dd',2);
  }else if(type==='ring'){
    ellipse(0,-3,23,15,'#b8644c');ellipse(0,-7,23,15,'#faf0ca');
    ctx.strokeStyle='#ed8964';ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(0,-7,18,10,0,-.4,.55);ctx.stroke();ctx.beginPath();ctx.ellipse(0,-7,18,10,0,2.7,3.7);ctx.stroke();ellipse(0,-7,11,6,'#76b6ad');
  }else if(type==='fish'||type==='meal'){
    if(type==='meal')ellipse(0,1,27,12,'#f4eed3');
    poly([[12,-9],[28,-17],[25,0]],type==='fish'?'#5d9eaa':'#b56d43');
    ellipse(-2,-8,21,10,type==='fish'?'#83bfbd':'#d99a53');ellipse(-14,-10,2.5,2.5,'#304b53');
    for(let i=0;i<3;i++)line(-4+i*7,-12,-7+i*7,-5,type==='fish'?'#c4e2ce':'#9d603f',2);
  }else if(type==='gold'){
    box(0,-2,48,27,24,'#67452e','#9d683d','#80512f');
    for(const x of [-15,15])line(x,-28,x,-2,'#ffce61',5);
    for(let i=0;i<5;i++)ellipse((i%3-1)*11,-23-Math.floor(i/3)*5,7,4,i%2?'#ffdf75':'#eeb83e');
    rounded(-5,-8,10,9,2,'#ffe084');
  }else if(type==='wall'){
    ctx.save();if(dir%2)ctx.transform(.28,-.5,.15,1,0,0);
    line(-29,8,-29,-33,'#805e43',7);line(29,11,29,-30,'#805e43',7);
    poly([[-34,-32],[34,-29],[34,4],[-34,1]],'#a3bfc1','#658e91',2);
    for(let i=0;i<7;i++)line(-26+i*9,-28+i*.4,-26+i*9,-3+i*.4,'#d0dcd2',3);
    line(-35,-34,35,-31,'#e7b77b',7);ctx.restore();
    const [dx,dy]=DIRS[dir],vx=dx*AX+dy*BX,vy=dx*AY+dy*BY,n=Math.hypot(vx,vy),ex=vx/n*22,ey=vy/n*15;
    line(0,15,ex,15+ey,'#3f8264',3);const an=Math.atan2(ey,ex);poly([[ex,15+ey],[ex-Math.cos(an-.6)*8,15+ey-Math.sin(an-.6)*8],[ex-Math.cos(an+.6)*8,15+ey-Math.sin(an+.6)*8]],'#3f8264');
  }else if(type==='raft'){
    ellipse(-17,4,17,10,'#e37f58');ellipse(20,8,17,10,'#e37f58');box(0,-1,65,34,7,'#ddb27a','#ad7b50','#bf8b57');
    for(let i=-2;i<=2;i++)line(i*10-9,-12+i*3,i*10+10,-2+i*3,'#bc8d58',2);
    line(-23,-3,7,12,'#f4e2aa',3);line(-5,-14,26,2,'#f4e2aa',3);
  }
  ctx.restore();
}
function drawPerson(x,y,buddy=false){
  const walk=buddy?Math.sin(clock*2)*1.5:Math.sin(player.walk)*3;
  ellipse(x,y+4,17,8,'#5a705532');
  if(buddy){
    rounded(x-15,y-26,30,28,12,'#ecc27f');rounded(x-17,y-38,34,26,12,'#f2d5a2');
    ellipse(x-12,y-37,7,7,'#c58d5c');ellipse(x+12,y-37,7,7,'#c58d5c');
    ellipse(x-6,y-28,2,2,'#4d5146');ellipse(x+6,y-28,2,2,'#4d5146');ellipse(x,y-23,3,2,'#82684c');
    rounded(x-15,y-15,30,6,3,'#e48c64');
    label(state.fed?'吃饱啦 ♥':'想吃烤鱼…',x,y-65,state.fed?'#e6f1cf':'#fff7dd');return;
  }
  rounded(x-12,y-4+walk,10,12,4,'#3e6566');rounded(x+3,y-4-walk,10,12,4,'#3e6566');
  rounded(x-17,y-34,34,35,13,player.slot===1?'#6aade0':'#ec965c');rounded(x-11,y-24,22,25,5,'#fff0ca');
  line(x-10,y-33,x-8,y-18,'#fff0ca',4);line(x+10,y-33,x+8,y-18,'#fff0ca',4);
  ellipse(x-20,y-17+walk,6,7,'#f1cc99');ellipse(x+20,y-17-walk,6,7,'#f1cc99');
  ellipse(x,y-43,17,18,'#f3d1a3');ellipse(x-6,y-43,2,2.5,'#3e514d');ellipse(x+6,y-43,2,2.5,'#3e514d');
  ellipse(x-12,y-37,4,2,'#e6ab8a');ellipse(x+12,y-37,4,2,'#e6ab8a');line(x-3,y-35,x+3,y-35,'#a37258',1.5);
  ellipse(x,y-55,19,10,'#3b8e87');rounded(x-18,y-55,36,8,3,'#58aba1');ellipse(x,y-65,5,5,'#f5dda0');
  if(player.held)drawItem(player.held.type,x,y-88,.8,player.held.dir||0);
  else{ctx.globalAlpha=.8;const [dx,dy]=DIRS[player.dir],p=project(player.x+dx*.55,player.y+dy*.55,elevation(player.y));diamond(p.x,p.y+5,13,7,'#fff9e4');ctx.globalAlpha=1;}
}
function label(t,x,y,color='#fff5d8'){
  ctx.font='700 13px "Microsoft YaHei",system-ui';const w=ctx.measureText(t).width+20;
  rounded(x-w/2,y-13,w,26,8,color);text(t,x,y,13);poly([[x-4,y+12],[x+4,y+12],[x,y+17]],color);
}
function drawEntity(e){
  const p=project(e.x,e.y,elevation(e.y));const x=p.x,y=p.y;
  if(e.kind==='ship'){box(x,y,112,64,18,e.hp>0?'#c89a63':'#665c54','#486e73','#375c64');if(e.gold>0)drawItem('gold',x-24,y-16,.65);for(let i=0;i<4-e.hp;i++)line(x-30+i*17,y-12,x-17+i*15,y+7,'#554b43',4);return;}
  ellipse(x,y+4,26,11,'#7f80552c');
  if(e.kind==='item'){drawItem(e.type,x,y+Math.sin(clock*2+e.x)*1.3,1.15,e.dir);if(e.cargo)drawItem(e.cargo.type,x,y-18,.8);return;}
  if(e.kind==='bench'){
    box(x,y,71,38,25,'#bd8f5f','#936848','#a57850');box(x,y-27,78,43,7,'#f0cf97','#b68c59','#d5a770');
    for(let i=-1;i<2;i++)line(x-29+i*12,y-31+i*6,x+5+i*12,y-45+i*6,'#d5ad78',1.5);
    drawItem('metal',x-18,y-35,.42);line(x+6,y-37,x+23,y-29,'#a6714c',4);line(x+16,y-38,x+25,y-34,'#6a8b8b',6);
    label('组合工作台',x,y-78);
    e.parts.forEach((t,i)=>drawItem(t,x-16+i*30,y-55,.5));
  }else if(e.kind==='stove'){
    box(x,y,54,36,19,'#a8b2a5','#727f76','#879285');ellipse(x,y-22,27,17,'#4c655f');ellipse(x,y-24,21,12,e.job>0?'#e99d4e':'#7e9282');
    for(let i=-2;i<=2;i++)line(x-17+i*5,y-29+i*2,x+6+i*5,y-19+i*2,'#b8bfb0',2);
    label('烤鱼炉',x,y-78);
    if(e.job>0){drawItem('fish',x,y-31,.65);for(let i=0;i<3;i++)ellipse(x-8+i*8,y-40-(clock*22+i*15)%33,4,6,'#fff7dc77');}
  }else if(e.kind==='buddy'){drawPerson(x,y,true);return;}
  if(e.output){drawItem(e.output,x,y-53,.75);label('做好了 · 来拿',x,y-109,'#e5edc8');}
  if(e.job>0){rounded(x-27,y-62,54,7,4,'#7e8f77');rounded(x-26,y-61,52*(1-e.job/(e.kind==='bench'?3.5:5)),5,3,'#f0cb79');}
}
function palm(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,7,42,13,'#285e5b25');line(0,0,9,-69,'#997444',12);line(2,-7,10,-65,'#c79a5e',5);for(let i=0;i<7;i++){const a=i*.8;poly([[9,-70],[9+Math.cos(a)*30,-80+Math.sin(a)*10],[9+Math.cos(a)*60,-62+Math.sin(a)*22],[9+Math.cos(a)*20,-64+Math.sin(a)*8]],i%2?'#4c9570':'#6aaa76');}ellipse(8,-66,6,7,'#bd9860');ctx.restore();}
function render(){
  ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);ctx.clearRect(0,0,width,height);
  if(window.TideRenderer){
    const view=window.TideRenderer,t=target(),g=guideInfo();
    view.draw({state,player,players,entities,clock,target:t,guide:g,placement:placement(),canPlace:placementCheck(...placement()).ok,protectedAt});
    if(t!==labelTarget){labelTarget=t;labelUntil=clock+1.8;}
    if(state.mode==='play'){
      if(t&&clock<labelUntil){
        const p=view.project(t.x,t.y,t.kind==='item'?.85:1.8);
        label(t.kind==='ship'?`${t.name} ${t.hp}/${t.maxHp} · 金币 ${t.gold||0}`:t.kind==='bench'?'工作台':t.type==='wall'?(t.spentRound?'挡浪板 · 退潮消失':'挡浪板 · 可挡一轮'):NAMES[t.type],p.x,p.y);
        if(t.kind==='ship'){rounded(p.x-24,p.y+22,48,5,2,'#735749');rounded(p.x-24,p.y+22,48*t.hp/t.maxHp,5,2,t.hp<=1?'#e27e68':'#a0d59a');}
      }
      for(const e of entities)if(e.job>0){const bar=view.project(e.x,e.y,1.2);rounded(bar.x-23,bar.y-3,46,6,3,'#5a7766');rounded(bar.x-22,bar.y-2,44*(1-e.job/(e.kind==='bench'?3.5:5)),4,2,'#ffda82');}
    }
    if(players.length===2)for(const p of players)if(!p.respawnTime){const q=view.project(p.x,p.y,2.1+(p.aboard?.6:0));label(`${p.slot+1}P${p===player?' · 你':''}`,q.x,q.y,p.slot===0?'#ffe1b4':'#c1eaff');}
    return;
  }
  const grad=ctx.createLinearGradient(0,0,0,height);grad.addColorStop(0,'#388f95');grad.addColorStop(.5,'#67b9b0');grad.addColorStop(1,'#378f98');ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);
  const focus=project(player.x,player.y);ox=width/2-focus.x*scale;oy=height*.55-focus.y*scale;
  ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
  for(let i=0;i<43;i++){const x=(i*173+Math.sin(clock*.24+i)*14)%1400-50,y=105+(i*97)%650;line(x,y,x+15+(i%3)*8,y,'#c1e6cf25',2);}
  const shore=[[-.7,MIN_ROW-.65],[COLS-.3,MIN_ROW-.65],[COLS-.3,MAX_ROW+.75],[-.7,MAX_ROW+.75]].map(([x,y])=>{const p=project(x,y);return[p.x,p.y];});
  ctx.save();ctx.translate(0,14+Math.sin(clock*1.2)*2);poly(shore,'#c8ecce66','#dcf5db99',7);ctx.restore();
  for(let y=MIN_ROW;y<=MAX_ROW;y++)for(let x=0;x<COLS;x++){
    const z=elevation(y),p=project(x,y,z);
    if(y===MAX_ROW||y===1){const a=project(x-.5,y+.5,z),b=project(x+.5,y+.5,z);poly([[a.x,a.y],[b.x,b.y],[b.x,b.y+14],[a.x,a.y+14]],'#c49f68');line(a.x,a.y+3,b.x,b.y+3,'#f6deb0',3);}
    if(x===COLS-1){const a=project(x+.5,y-.5,z),b=project(x+.5,y+.5,z);poly([[a.x,a.y],[b.x,b.y],[b.x,b.y+14],[a.x,a.y+14]],'#b69261');}
    const col=y<2?['#d8dfaa','#e4e8b9','#dce2ae'][((x+y)%3+3)%3]:['#f0d8a4','#edd29a','#f2dca9'][((x+y)%3+3)%3];
    tile(x,y,z,col,'#d5bd8a55',.004);
    if((x*7+y*11)%5===0){ellipse(p.x-15,p.y+2,1.5,1,'#c5b782');ellipse(p.x+9,p.y-4,1.5,1,'#c5b782');}
    if(protectedAt(x,y))tile(x,y,z,'#168cff60','#a9eaff',.04);
  }
  // Water advances from the lower beach and then recedes.
  if(state.phase==='high'){
    const front=tideModel(state).edge;
    for(let y=MIN_ROW;y<=MAX_ROW;y++)for(let x=0;x<COLS;x++)if(x<front)tile(x,y,5,protectedAt(x,y)?'#72c7c744':'#6bbdc9bc');
    const a=project(front,MIN_ROW-.5,5),b=project(front,MAX_ROW+.5,5);line(a.x,a.y,b.x,b.y,'#e4f4d8b0',4);
  }
  const edge=project(9.2,.5,20);palm(edge.x,edge.y,.7);const edge2=project(-.35,.4,10);palm(edge2.x-12,edge2.y,.65);
  // Camping details on the high ground.
  const tent=project(6.8,-.12,20);poly([[tent.x-37,tent.y],[tent.x,tent.y-58],[tent.x+40,tent.y+2]],'#df9471');poly([[tent.x-37,tent.y],[tent.x,tent.y-58],[tent.x+4,tent.y+6]],'#f3c18f');poly([[tent.x-15,tent.y+1],[tent.x,tent.y-31],[tent.x+9,tent.y+5]],'#665f50');
  const sign=project(.1,1,25);line(sign.x,sign.y,sign.x,sign.y-31,'#a47b52',5);rounded(sign.x-27,sign.y-46,54,24,4,'#f9e6b7');text('高地 ↑',sign.x,sign.y-34,12,'#8a8259');
  const t=target(),guide=guideInfo();
  if(state.tutorial&&guide.to&&state.mode==='play'){
    const q=project(guide.to.x,guide.to.y,elevation(guide.to.y));
    tile(guide.to.x,guide.to.y,elevation(guide.to.y),'#ffe18c66','#fff3b0',.03);
    ctx.beginPath();ctx.ellipse(q.x,q.y,35+Math.sin(clock*4)*3,18,0,0,Math.PI*2);ctx.strokeStyle='#fff6bd';ctx.lineWidth=4;ctx.stroke();
  }
  if(t&&state.mode==='play')tile(t.x,t.y,elevation(t.y),'#fff8d444','#fffce2',.04);
  if(player.held&&!player.respawnTime&&!player.aboard&&state.mode==='play'){
    const [x,y]=placement();if(inBounds(x,y)){const p=project(x,y,elevation(y)),ok=placementCheck(x,y).ok;tile(x,y,elevation(y),ok?'#168cff9e':'#e77c6c66',ok?'#a9eaff':'#f9ac94',.03);
      if(ok){ctx.globalAlpha=.4;drawItem(player.held.type,p.x,p.y,1,player.held.dir||0);ctx.globalAlpha=1;}
      if(player.held.type==='wall'&&player.held.dir===1){const [dx,dy]=DIRS[player.held.dir||0];for(let d=1;d<=3;d++)if(inBounds(x+dx*d,y+dy*d))tile(x+dx*d,y+dy*d,elevation(y+dy*d),'#168cff73','#a9eaff',.03);}
    }
  }
  const sorted=[...entities,...players.map(p=>({kind:'player',x:p.x,y:p.y,actor:p}))].sort((a,b)=>(a.x*AY+a.y*BY)-(b.x*AY+b.y*BY));
  for(const e of sorted){if(e.kind==='player'){withPlayer(e.actor,()=>{if(!player.respawnTime){const p=project(e.x,e.y,elevation(e.y));drawPerson(p.x,p.y);if(players.length===2)label(`${player.slot+1}P`,p.x,p.y-110,player.slot===0?'#ffe1b4':'#c1eaff');}});}else drawEntity(e);}
  for(const p of particles){const v=project(p.x,p.y,elevation(p.y)+p.z);ctx.globalAlpha=Math.min(1,p.life*2);ellipse(v.x,v.y,3,3,p.color);}ctx.globalAlpha=1;
  if(t&&state.mode==='play'){const p=project(t.x,t.y,elevation(t.y));if(t.kind==='item')label(NAMES[t.type],p.x,p.y-43);}
  if(state.tutorial&&guide.to&&state.mode==='play'){
    const q=project(guide.to.x,guide.to.y,elevation(guide.to.y));const y=q.y-(guide.to.kind==='item'?70:120)+Math.sin(clock*4)*4;
    poly([[q.x-9,y-10],[q.x+9,y-10],[q.x,y]],'#ffdf70','#fff7ce',2);
    if(guide.to.kind==='item'&&t!==guide.to)label(NAMES[guide.to.type],q.x,y-28);
  }
  if(!compact)text('海会把东西送回来，你把它们变成家。',640,455,13,'#e0f0df', 'center',400);
  ctx.restore();
  const night=tideModel(state).night;
  if(night>0){ctx.fillStyle=`rgba(20,30,70,${night*.34})`;ctx.fillRect(0,0,width,height);}
}
function resize(){
  if(['INPUT','TEXTAREA'].includes(document.activeElement?.tagName))return;
  const vw=window.visualViewport?.width||innerWidth,vh=window.visualViewport?.height||innerHeight;
  const coarse=window.matchMedia?.('(pointer: coarse)').matches||false;
  const rotated=vw<vh&&(coarse||vw<=500);
  if(rotated!==portraitRotation)clearInput();
  portraitRotation=rotated;width=rotated?vh:vw;height=rotated?vw:vh;
  $('game').classList.toggle('force-landscape',rotated);
  $('game').style.width=`${width}px`;$('game').style.height=`${height}px`;
  canvas.width=Math.round(width*devicePixelRatio);canvas.height=Math.round(height*devicePixelRatio);
  window.TideRenderer?.resize(width,height);
  compact=height<=600;
  const narrow=width<700&&height>width;
  const left=compact||narrow?12:width<=1100?220:278,right=12,top=compact?102:narrow?230:130,bottom=compact?15:110;
  scale=Math.max(.2,Math.min((width-left-right)/930,(height-top-bottom)/335));
  ox=left+(width-left-right-930*scale)/2-160*scale;
  oy=top+(height-top-bottom-335*scale)/2-85*scale;
  updateControls();
}
function frame(t){const dt=Math.min((t-last)/1000||0,.05);last=t;update(dt);render();requestAnimationFrame(frame);}
window.addEventListener('keydown',e=>{
  if(['INPUT','TEXTAREA','BUTTON'].includes(e.target?.tagName))return;
  const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' ','j','k','u','escape','w','a','s','d'].includes(k))e.preventDefault();
  if(e.repeat)return;keys.add(k);
  if(k==='j')action('interact');if(k==='k')action('drop');if(k==='u')action('rotate');if(k==='escape')pause();
  if(k==='enter'&&state.mode!=='play')start();
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{clearInput();if(netRole==='solo'&&state.mode==='play')pause();});
window.addEventListener('pagehide',()=>presence(true));
document.addEventListener('visibilitychange',()=>presence(document.hidden));
$('start').addEventListener('click',start);$('pause').addEventListener('click',pause);$('sound').addEventListener('click',()=>{muted=!muted;$('sound').textContent=muted?'×':'♪';$('sound').setAttribute('aria-label',muted?'开启音效':'关闭音效');});
const joy=$('joystick');
function inputVector(dx,dy,rotated=portraitRotation){return rotated?{x:dy,y:-dx}:{x:dx,y:dy};}
function moveJoy(e){if(e.pointerId!==joystick.id)return;const r=joy.getBoundingClientRect(),radius=r.width*.36;let {x,y}=inputVector((e.clientX-r.left-r.width/2)/radius,(e.clientY-r.top-r.height/2)/radius);const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}joystick.x=x;joystick.y=y;$('stick').style.transform=`translate(${x*radius*.7}px,${y*radius*.7}px)`;}
joy.addEventListener('pointerdown',e=>{if(joystick.id!==null||state.mode!=='play'||player.respawnTime>0)return;joystick.id=e.pointerId;joy.setPointerCapture(e.pointerId);moveJoy(e);e.preventDefault();});
joy.addEventListener('pointermove',moveJoy);
function releaseJoy(e){if(e.pointerId!==joystick.id)return;joystick.id=null;joystick.x=joystick.y=0;$('stick').style.transform='';}
joy.addEventListener('pointerup',releaseJoy);joy.addEventListener('pointercancel',releaseJoy);joy.addEventListener('lostpointercapture',releaseJoy);
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();if(!b.disabled)action(b.dataset.action);}));
window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);reset();resize();requestAnimationFrame(frame);
})();
