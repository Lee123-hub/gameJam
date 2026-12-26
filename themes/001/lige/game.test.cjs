/* Run: node --test lige/001/game.test.cjs. No debug API ships in the game. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function boot({width=1280,height=760}={}){
  const nodes=new Map(),events={};
  const context=new Proxy({measureText:t=>({width:t.length*8}),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
  function node(id){if(!nodes.has(id))nodes.set(id,{textContent:'',style:{},dataset:{},hidden:false,classList:{add(){},remove(){},toggle(){}},addEventListener(k,v){this[k]=v;},querySelector:s=>node(id+s),setAttribute(){},setPointerCapture(){},getBoundingClientRect:()=>({left:12,top:20,width:96,height:96}),focus(){},getContext:()=>context});return nodes.get(id);}
  const sandbox={console,Math,Set,innerWidth:width,innerHeight:height,devicePixelRatio:1,requestAnimationFrame(){},document:{getElementById:node,querySelector:node,querySelectorAll:()=>[],addEventListener(k,v){events[k]=v;}},window:{addEventListener(k,v){events[k]=v;}}};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(__dirname+'/world.mjs','utf8').replace('export const WORLD=','window.TideWorld='),sandbox);
  vm.runInContext(fs.readFileSync(__dirname+'/tide.mjs','utf8').replace(/export /g,'')+';window.TideCycle=tideModel;window.TideTiming=TIDE_TIMING;',sandbox);
  const api='reset,start,interact,drop,rotate,update,render,sweep,protectedAt,floodedAt,pause,keys,placement,blocks,actionInfo,project,inputVector,shipParts,boatReady,target,canReceive,finish,catchWave,exitSpot,stepPlayer,movePlayer,placementCheck,retireWalls,goldAboard,configureNetwork,connectionChanged,receive,snapshot,withPlayer,action,presence,get players(){return players}';
  const source=fs.readFileSync(__dirname+'/game.js','utf8').replace(/\}\)\(\);\s*$/,`globalThis.testGame={${api},get camera(){return {scale,ox,oy,width,height,portraitRotation}},get state(){return state},get player(){return player},get entities(){return entities},set entities(v){entities=v}};})();`);
  vm.runInContext(source,sandbox);sandbox.testGame.start();return {g:sandbox.testGame,events,nodes};
}
function advance(g,seconds){let left=seconds;while(left>1e-9){const dt=Math.min(.05,left);g.update(dt);left-=dt;}}
function beside(g,e){g.player.aboard=null;g.player.x=e.x+1;g.player.y=e.y;g.player.dir=3;}
function give(g,type,dir=1){g.player.held={kind:'item',type,dir,...(type==='gold'?{value:10}:{})};}
function protectBoat(g){for(const p of g.shipParts())if(!g.entities.some(e=>e.type==='wall'&&e.x===2&&e.y===p.y))g.entities.push({kind:'item',type:'wall',x:2,y:p.y,placed:true,dir:1});}
function removeLoose(g){g.entities=g.entities.filter(e=>e.kind!=='item');}
function board(g){g.entities=g.entities.filter(e=>e.kind!=='item'||e.placed);beside(g,g.shipParts()[1]);g.player.held=null;g.interact();assert.equal(g.player.aboard,2);}
test('initial game is solo defense with three independent sections and no food or repair',()=>{
  const {g}=boot();assert.equal(g.shipParts().length,3);assert.ok(g.shipParts().every(p=>p.hp===4));
  assert.ok(!g.entities.some(e=>['buddy','stove'].includes(e.kind)||['fish','meal'].includes(e.type)));
  const p=g.shipParts()[0];p.hp=2;beside(g,p);give(g,'wood');assert.equal(g.canReceive(p,g.player.held),false);g.interact();assert.equal(p.hp,2);g.render();
});
test('pickup, two crafting recipes, timed output and invalid ingredients',()=>{
  for(const [second,result]of [['metal','wall'],['ring','raft']]){
    const {g}=boot(),wood=g.entities.find(e=>e.type==='wood'),bench=g.entities[0];beside(g,wood);g.interact();assert.equal(g.player.held.type,'wood');
    beside(g,bench);g.interact();assert.equal(bench.parts[0],'wood');give(g,second);g.interact();assert.ok(bench.job>0);advance(g,3.5);assert.equal(bench.output,result);
    g.interact();assert.equal(g.player.held.type,result);if(result==='wall')assert.equal(g.player.held.spentRound,undefined);
  }
  const {g}=boot(),bench=g.entities[0];beside(g,bench);give(g,'metal');g.interact();give(g,'ring');assert.equal(g.canReceive(bench,g.player.held),false);assert.equal(bench.parts.length,1);
});
test('one interaction key drops items; rafts cannot raise or repair a ship',()=>{
  const {g}=boot();g.player.x=6;g.player.y=8;g.player.dir=2;give(g,'wood');g.interact();assert.equal(g.player.held,null);assert.ok(g.entities.some(e=>e.type==='wood'&&e.x===6&&e.y===9));
  const part=g.shipParts()[1];part.hp=1;beside(g,part);give(g,'raft');assert.equal(g.canReceive(part,g.player.held),false);g.interact();assert.equal(part.hp,1);assert.equal(part.raised,undefined);assert.ok(g.player.held);
});
test('rotating and moving a wet barrier cannot refresh its lifetime',()=>{
  const {g}=boot();removeLoose(g);g.player.x=2;g.player.y=8;g.player.dir=2;give(g,'wall');g.player.held.spentRound=1;g.rotate();assert.equal(g.player.held.dir,2);g.rotate();g.rotate();g.rotate();g.drop();
  const wall=g.entities.find(e=>e.type==='wall');assert.equal(wall.spentRound,1);beside(g,wall);g.interact();assert.equal(g.player.held.spentRound,1);g.retireWalls();assert.equal(g.player.held,null);
});
test('raft is walkable and barriers only protect the shoreward direction',()=>{
  const {g}=boot();g.entities.push({kind:'item',type:'wall',x:1,y:8,dir:1,hp:4,placed:true},{kind:'item',type:'raft',x:5,y:8,placed:true});
  assert.ok(g.protectedAt(4,8));assert.ok(!g.protectedAt(1,8));assert.ok(g.protectedAt(5,8));assert.ok(!g.protectedAt(5,7));assert.ok(!g.blocks(5,8));
  g.entities.find(e=>e.type==='wall').dir=3;assert.ok(!g.protectedAt(3,8));
});
test('all waves flood the same beach and moon strength increases damage',async()=>{
  const {tideModel}=await import('./tide.mjs');
  for(let round=1;round<=3;round++){const t=tideModel({round,phase:'high',time:5});assert.equal(t.damage,round);assert.equal(t.reach,9);assert.ok(Math.abs(t.edge-8.5)<1e-9);}
  const {g}=boot();g.state.phase='high';g.state.time=5;assert.ok(g.floodedAt(8,8));assert.ok(!g.floodedAt(9,8));
});
test('ship segments take independent damage once per wave and cannot regenerate',()=>{
  const {g}=boot(),parts=g.shipParts();g.entities.push({kind:"item",type:"wall",x:2,y:0,dir:1,placed:true});
  g.entities.push({kind:'item',type:'wall',x:2,y:2,dir:1,hp:4,placed:true});g.state.round=2;g.sweep();
  assert.deepEqual(Array.from(parts,p=>p.hp),[4,4,2]);const hp=parts[2].hp;g.sweep();assert.equal(parts[2].hp,hp);advance(g,2);assert.equal(parts[2].hp,hp);
});
test('barriers hold through the whole night and disappear only after the tide recedes',()=>{
  const {g}=boot(),part=g.shipParts()[0];const wall={kind:'item',type:'wall',x:2,y:0,dir:1,placed:true};g.entities.push(wall);g.state.round=3;g.state.phase='high';g.state.time=5;g.player.x=3;g.player.y=0;g.sweep();
  assert.equal(part.hp,4);assert.ok(g.entities.includes(wall));assert.ok(g.protectedAt(4,0));assert.equal(wall.spentRound,3);
  advance(g,4);assert.equal(g.player.respawnTime,0);assert.ok(g.entities.includes(wall));advance(g,1);assert.ok(!g.entities.includes(wall));assert.ok(!g.protectedAt(4,0));
});
test('loose supplies wash away while floating and sheltered supplies survive',()=>{
  const {g}=boot();removeLoose(g);g.entities.push({kind:'item',type:'raft',x:6,y:8,placed:true,cargo:{kind:'item',type:'wood'}},{kind:'item',type:'metal',x:8,y:10},{kind:'item',type:'ring',x:9,y:10});g.sweep();
  assert.equal(g.state.saved,1);assert.equal(g.state.washed,1);assert.ok(g.entities.some(e=>e.type==='ring'));
});
test('workbench pauses when flooded and resumes behind a barrier',()=>{
  const {g}=boot(),bench=g.entities[0];bench.job=3;bench.result='wall';bench.parts=['wood','metal'];g.state.phase='high';g.state.time=5;g.state.swept=true;g.player.x=9;
  g.update(.1);assert.equal(bench.job,3);g.entities.push({kind:'item',type:'wall',x:5,y:2,dir:1,placed:true});g.update(.1);assert.ok(bench.job<3);
});
test('player is safe on a raft, behind a working barrier and aboard a living section',()=>{
  for(const type of ['raft','wall']){const {g}=boot();g.player.x=6;g.player.y=8;g.state.phase='high';g.state.time=5;g.state.swept=true;g.entities.push({kind:'item',type,x:type==='wall'?4:6,y:8,dir:1,hp:4,placed:true});g.update(.1);assert.equal(g.player.respawnTime,0);}
  const {g}=boot();board(g);g.state.phase='high';g.state.time=5;g.state.swept=true;g.update(.1);assert.equal(g.player.respawnTime,0);assert.equal(g.exitSpot(),null);
});
test('entering water penalizes 20 seconds, freezes actions and preserves carried items',()=>{
  const {g,events,nodes}=boot();protectBoat(g);g.player.x=8.6;g.player.y=8;give(g,'wall');g.state.phase='high';g.state.time=5;g.state.swept=true;
  events.keydown({key:'a',preventDefault(){},repeat:false});g.update(.1);assert.equal(g.player.respawnTime,20);
  const held=g.player.held,x=g.player.x,y=g.player.y;events.keydown({key:'d',preventDefault(){},repeat:false});g.interact();g.drop();g.rotate();advance(g,19.95);
  assert.equal(g.player.x,x);assert.equal(g.player.y,y);assert.equal(g.player.held,held);assert.ok(g.player.respawnTime>0);assert.equal(g.state.round,2);
  g.update(.05);assert.equal(g.player.respawnTime,0);assert.equal(g.player.x,9);assert.equal(nodes.get('rescue').hidden,true);
});
test('incoming water catches a stationary player only once and pause freezes the penalty',()=>{
  const {g}=boot();protectBoat(g);g.player.x=4;g.player.y=8;g.state.phase='high';g.state.time=9;g.update(.05);assert.equal(g.player.respawnTime,0);advance(g,1.8);assert.ok(g.player.respawnTime>0);
  const t=g.player.respawnTime;g.pause();g.update(5);assert.equal(g.player.respawnTime,t);g.pause();advance(g,1);assert.ok(Math.abs(g.player.respawnTime-(t-1))<1e-7);
});
test('board, stay aboard, and disembark with the shared action button',()=>{
  const {g,events}=boot();board(g);const x=g.player.x,y=g.player.y;events.keydown({key:'d',preventDefault(){},repeat:false});g.update(.2);assert.equal(g.player.x,x);assert.equal(g.player.y,y);
  g.interact();assert.equal(g.player.aboard,null);assert.ok(!g.blocks(g.player.x,g.player.y));
});
test('three 40-second rounds win only when all sections survive and player is aboard',()=>{
  const {g}=boot();protectBoat(g);board(g);
  for(let r=1;r<=3;r++){assert.equal(g.state.round,r);protectBoat(g);advance(g,30);assert.equal(g.state.phase,'high');advance(g,10);}
  assert.equal(g.state.mode,'end');assert.equal(g.state.won,true);assert.ok(g.shipParts().every(e=>e.hp===4));
  g.start();assert.equal(g.state.mode,'play');assert.equal(g.player.aboard,null);assert.equal(g.player.respawnTime,0);assert.equal(g.state.time,30);
});
test('a destroyed section loses immediately and intact boat without player also loses',()=>{
  const first=boot().g;first.player.x=9;advance(first,115);assert.equal(first.state.mode,'end');assert.equal(first.state.won,false);assert.ok(first.shipParts().some(p=>p.hp===0));
  const second=boot().g;second.player.x=9;for(let r=0;r<3;r++){protectBoat(second);advance(second,40);}assert.equal(second.state.mode,'end');assert.equal(second.state.won,false);
});
test('end during rescue cannot revive player; restart clears all previous construction',()=>{
  const {g}=boot();g.state.round=3;g.state.phase='high';g.state.time=5;g.shipParts()[0].hp=1;g.player.x=1;g.player.y=8;g.update(.01);assert.equal(g.state.mode,'end');const wait=g.player.respawnTime;advance(g,25);assert.equal(g.player.respawnTime,wait);
  g.start();assert.ok(g.shipParts().every(e=>e.hp===4&&!e.gold));assert.equal(g.state.timesSwept,0);
});
test('world expansion, invalid placement and camera limits remain aligned',async()=>{
  const {WORLD}=await import('./world.mjs');
  for(const key of ['w','s']){const {g,events}=boot();g.player.x=9;events.keydown({key,preventDefault(){},repeat:false});advance(g,8);assert.ok(key==='w'?g.player.y<-8:g.player.y>13);assert.ok(g.player.y>=WORLD.minY&&g.player.y<=WORLD.maxY);g.render();}
  const {g}=boot();for(const [y,dir]of [[-9,0],[14,2]]){g.player.x=6;g.player.y=y;g.player.dir=dir;give(g,'wood');g.drop();assert.ok(g.player.held);}
});
test('portrait rotation maps joystick correctly, releases input and pauses on blur',()=>{
  const {g,nodes,events}=boot({width:390,height:844});assert.equal(g.camera.width,844);assert.equal(g.camera.height,390);assert.ok(g.camera.portraitRotation);
  const right=g.inputVector(0,1);assert.equal(right.x,1);const joy=nodes.get('joystick'),x=g.player.x;
  joy.pointerdown({pointerId:1,clientX:60,clientY:42,preventDefault(){}});g.update(.2);assert.ok(g.player.x<x);joy.pointerup({pointerId:1});const after=g.player.x;g.update(.2);assert.equal(g.player.x,after);events.blur();assert.equal(g.state.mode,'pause');g.render();
});
test('camera smoothing agrees across frame rates and reaches extended coastline',async()=>{
  const {createFollowRig}=await import('./camera-follow.mjs');function run(fps){const rig=createFollowRig(),p={x:2,y:2};rig.update(p,0);p.x=8;p.y=13;let v;for(let i=0;i<fps;i++)v=rig.update(p,1/fps);return v;}
  const a=run(30),b=run(144);assert.ok(Math.abs(a.x-b.x)<1e-9);assert.ok(Math.abs(a.z-b.z)<1e-9);assert.ok(a.z>12.7);
});
test('dusk, dawn and peak use shared timing and remain continuous',async()=>{
  const {tideModel,TIDE_TIMING:t}=await import('./tide.mjs');assert.equal(t.day+t.night,40);
  assert.equal(tideModel({round:1,phase:'low',time:4}).night,.5);assert.equal(tideModel({round:2,phase:'low',time:30}).night,1);assert.equal(tideModel({round:2,phase:'low',time:27}).night,0);
  assert.ok(Math.abs(tideModel({round:3,phase:'high',time:0}).edge+.62)<1e-9);
});

// Two isolated game runtimes exchange JSON, as the actual data channel does.
function coop(){
  const host=boot().g,guest=boot().g,copy=v=>JSON.parse(JSON.stringify(v));
  host.configureNetwork('host',m=>{guest.receive(copy(m));return true;});
  guest.configureNetwork('guest',m=>{host.receive(copy(m));return true;});
  guest.connectionChanged(true);host.connectionChanged(true);host.start();
  return {host,guest};
}
test('two peers share a world but only host advances time; each controls its own actor',()=>{
  const {host:h,guest:g}=coop();assert.equal(h.players.length,2);assert.equal(g.player.slot,1);assert.equal(g.state.mode,'play');
  const time=h.state.time;advance(g,1);assert.equal(g.state.time,time);
  const h0=h.player.x,p1=h.players[1];h.receive({type:'input',seq:100,move:{x:1,y:0}});h.update(.05);
  assert.equal(h.player.x,h0);assert.ok(p1.x>6);h.update(.05);assert.equal(g.player.x,p1.x-.16);
  const x=p1.x;advance(h,.5);const stopped=p1.x;advance(h,.5);assert.equal(p1.x,stopped);assert.ok(stopped>x);g.render();
});
test('simultaneous pickup has one owner; duplicate guest commands do not duplicate items',()=>{
  const {host:h,guest:g}=coop();removeLoose(h);h.entities.push({kind:'item',type:'wood',x:6,y:7});
  Object.assign(h.players[0],{x:6,y:8,dir:0});Object.assign(h.players[1],{x:6,y:8,dir:0});
  const packet={type:'input',seq:100,move:{x:0,y:0},action:'interact'};h.receive(packet);h.action('interact');
  assert.equal(h.player.held,null);assert.equal(h.players[1].held.type,'wood');assert.equal(h.entities.filter(e=>e.type==='wood').length,0);
  h.receive(packet);assert.equal(h.players[1].held.type,'wood');assert.equal(g.player.held.type,'wood');
  h.receive({...packet,seq:101});assert.equal(h.players[1].held,null);assert.equal(h.entities.filter(e=>e.type==='wood').length,1);
});
test('guest can deliver materials, craft and rotate; host input is not cleared by guest boarding',()=>{
  const {host:h}=coop(),p=h.players[1],bench=h.entities[0];removeLoose(h);
  Object.assign(p,{x:6,y:2,dir:1,held:{kind:'item',type:'wood'}});
  h.receive({type:'input',seq:100,move:{x:0,y:0},action:'interact'});assert.deepEqual(Array.from(bench.parts),['wood']);
  p.held={kind:'item',type:'metal'};h.receive({type:'input',seq:101,move:{x:0,y:0},action:'interact'});advance(h,3.5);
  h.receive({type:'input',seq:102,move:{x:0,y:0},action:'interact'});assert.equal(p.held.type,'wall');
  h.receive({type:'input',seq:103,move:{x:0,y:0},action:'rotate'});assert.equal(p.held.dir,2);
  Object.assign(p,{x:5,y:2,dir:3,held:null});h.keys.add('w');h.receive({type:'input',seq:104,move:{x:0,y:0},action:'interact'});assert.equal(p.aboard,2);assert.ok(h.keys.has('w'));
});
test('disconnect and background pause both peers; reconnect preserves construction and resumes by host',()=>{
  const {host:h,guest:g}=coop();h.shipParts()[0].hp=2;h.shipParts()[1].gold=20;
  h.presence(true);assert.equal(g.state.mode,'pause');const time=h.state.time;advance(h,3);assert.equal(h.state.time,time);h.start();assert.equal(h.state.mode,'pause');
  h.presence(false);h.start();assert.equal(g.state.mode,'play');g.presence(true);h.start();assert.equal(h.state.mode,'pause');
  g.presence(false);h.connectionChanged(false);g.connectionChanged(false);h.start();assert.equal(h.state.mode,'pause');
  g.connectionChanged(true);h.connectionChanged(true);h.start();assert.equal(g.state.mode,'play');assert.equal(g.shipParts()[0].hp,2);assert.equal(g.shipParts()[1].gold,20);
});
test('each player has an independent wash penalty and both must board to win; host restarts both',()=>{
  const {host:h,guest:g}=coop();protectBoat(h);Object.assign(h.player,{x:9,y:2});Object.assign(h.players[1],{x:0,y:2});
  h.state.phase='high';h.state.time=5;h.state.swept=true;h.update(.05);assert.equal(h.player.respawnTime,0);assert.equal(h.players[1].respawnTime,20);
  h.state.phase='low';h.state.time=30;advance(h,20);assert.equal(h.players[1].respawnTime,0);
  h.player.aboard=2;h.finish();assert.equal(h.state.won,false);h.update(.05);assert.equal(g.state.mode,'end');
  h.start();assert.equal(g.state.mode,'play');assert.equal(g.shipParts()[0].hp,4);assert.equal(g.player.aboard,null);
  protectBoat(h);for(const p of h.players){p.aboard=2;p.x=4;p.y=2;}for(let r=0;r<3;r++){protectBoat(h);advance(h,40);}h.update(.05);assert.equal(h.state.won,true);assert.equal(g.state.won,true);
});
test('snapshots preserve object identity and ignore stale packets; invalid guest movement is rejected',()=>{
  const {host:h,guest:g}=coop();const actor=g.player,ship=g.shipParts()[0],old=JSON.parse(JSON.stringify(h.snapshot()));
  h.shipParts()[0].hp=1;g.receive(JSON.parse(JSON.stringify(h.snapshot())));assert.equal(g.player,actor);assert.equal(g.shipParts()[0],ship);assert.equal(ship.hp,1);
  g.receive(old);assert.equal(ship.hp,1);const x=h.players[1].x;
  h.receive({type:'input',seq:100,move:{x:NaN,y:0}});h.update(.05);assert.equal(h.players[1].x,x);
  h.receive({type:'input',seq:101,move:{x:1000,y:0}});h.update(.05);assert.ok(h.players[1].x-x<=.160001);
});


test('three treasure boxes arrive per round, occupy a hand and load into individual ship sections',()=>{
  const {g,nodes}=boot();assert.equal(g.entities.filter(e=>e.type==='gold').length,3);removeLoose(g);
  const bow=g.shipParts()[0];bow.hp=2;beside(g,bow);give(g,'gold');assert.equal(g.actionInfo().label,'装船 +10 金币');g.interact();
  assert.equal(bow.gold,10);assert.equal(bow.hp,2);assert.equal(g.player.held,null);assert.equal(g.player.aboard,null);assert.equal(nodes.get('gold').textContent,'金币 10');
  g.interact();assert.equal(g.player.aboard,1);assert.equal(bow.gold,10);
  g.state.phase='high';g.state.time=.01;g.state.swept=true;g.update(.02);assert.equal(g.entities.filter(e=>e.type==='gold').length,3);
  g.start();assert.equal(g.goldAboard(),0);assert.equal(g.state.goldLost,0);assert.equal(g.state.stars,0);
});
test('raft stores exactly one loose item, protects it through the flood and does not bank gold',()=>{
  const {g}=boot();removeLoose(g);const raft={kind:'item',type:'raft',x:6,y:8,placed:true};g.entities.push(raft);beside(g,raft);give(g,'gold');g.interact();
  assert.equal(raft.cargo.type,'gold');assert.equal(g.player.held,null);assert.equal(g.goldAboard(),0);
  give(g,'wood');assert.equal(g.canReceive(raft,g.player.held),false);g.player.held=null;g.player.x=6;g.player.y=8;g.state.phase='high';g.state.time=5;g.update(.05);
  assert.equal(g.player.respawnTime,0);assert.equal(g.state.goldLost,0);assert.equal(raft.cargo.type,'gold');
  g.state.phase='low';beside(g,raft);g.interact();assert.equal(g.player.held.type,'gold');assert.equal(raft.cargo,null);
  beside(g,g.shipParts()[2]);g.interact();assert.equal(g.goldAboard(),10);assert.equal(g.shipParts()[2].gold,10);
});
test('gold washes away as water reaches it, including boxes dropped after the wave peak',()=>{
  const {g}=boot();removeLoose(g);g.player.x=9;g.entities.push({kind:'item',type:'gold',x:1,y:8},{kind:'item',type:'gold',x:9,y:8});
  g.state.phase='high';g.state.time=9;g.state.swept=true;g.update(.05);assert.equal(g.state.goldLost,10);assert.equal(g.entities.filter(e=>e.type==='gold').length,1);
  g.entities.push({kind:'item',type:'gold',x:2,y:8});g.state.time=4;g.update(.05);assert.equal(g.state.goldLost,20);assert.equal(g.entities.filter(e=>e.type==='gold').length,1);
});
test('being swept loses carried treasure but preserves ordinary building materials',()=>{
  for(const type of ['gold','wood']){const {g}=boot();removeLoose(g);give(g,type);g.player.x=0;g.player.y=8;g.state.phase='high';g.state.time=5;g.state.swept=true;g.update(.05);
    assert.equal(g.player.respawnTime,20);assert.equal(g.state.goldLost,type==='gold'?10:0);assert.equal(g.player.held?.type,type==='gold'?undefined:'wood');}
});
test('rafts never shield ship sections; destruction removes only that section cargo before failure',()=>{
  const {g}=boot();removeLoose(g);const [bow,cabin]=g.shipParts();bow.hp=1;bow.gold=20;cabin.gold=10;
  g.entities.push({kind:'item',type:'raft',x:bow.x,y:bow.y,placed:true});assert.equal(g.protectedAt(bow.x,bow.y,true),false);
  g.sweep();assert.equal(bow.hp,0);assert.equal(bow.gold,0);assert.equal(cabin.gold,10);assert.equal(g.state.goldLost,20);assert.equal(g.state.won,false);assert.equal(g.state.escapedGold,0);
});
test('star rewards require everyone alive aboard and count shipped gold only',()=>{
  for(const [gold,stars]of [[0,0],[20,0],[30,1],[60,2],[90,3]]){const {host:h,guest:g}=coop();h.shipParts()[0].gold=gold;for(const p of h.players)p.aboard=2;
    give(h,'gold');h.finish();h.update(.05);assert.equal(h.state.escapedGold,gold);assert.equal(h.state.stars,stars);assert.equal(g.state.escapedGold,gold);assert.equal(g.state.stars,stars);}
  const {host:h}=coop();h.shipParts()[0].gold=90;h.player.aboard=1;h.finish();assert.equal(h.state.won,false);assert.equal(h.state.escapedGold,0);assert.equal(h.state.stars,0);
});
test('two guests actions cannot duplicate deposited gold; bank and raft cargo survive reconnect',()=>{
  const {host:h,guest:g}=coop();removeLoose(h);Object.assign(h.players[1],{x:5,y:0,dir:3,held:{kind:'item',type:'gold'}});
  const packet={type:'input',seq:100,move:{x:0,y:0},action:'interact'};h.receive(packet);h.receive(packet);assert.equal(h.shipParts()[0].gold,10);assert.equal(g.shipParts()[0].gold,10);
  const raft={kind:'item',type:'raft',x:7,y:8,placed:true,cargo:{kind:'item',type:'gold'}};h.entities.push(raft);h.update(.05);
  h.connectionChanged(false);g.connectionChanged(false);g.connectionChanged(true);h.connectionChanged(true);
  assert.equal(g.goldAboard(),10);assert.equal(g.entities.find(e=>e.type==='raft').cargo.type,'gold');assert.equal(h.state.mode,'pause');
});
test('dry reserves survive while walls used in water must be rebuilt every round',()=>{
  const {g}=boot();removeLoose(g);g.player.x=9;const reserve={kind:'item',type:'wall',x:9,y:8,dir:1,placed:true};g.entities.push(reserve);give(g,'wall');protectBoat(g);
  advance(g,40);assert.ok(g.entities.includes(reserve));assert.ok(g.player.held);assert.equal(g.entities.filter(e=>e.type==='wall'&&e.x===2).length,0);
  protectBoat(g);advance(g,40);assert.ok(g.shipParts().every(e=>e.hp===4));assert.equal(g.entities.filter(e=>e.type==='wall'&&e.x===2).length,0);
});


test('barrier collision matches its thin rotating footprint',()=>{
  const {g}=boot();removeLoose(g);const wall={kind:'item',type:'wall',x:6,y:8,dir:1,placed:true};g.entities.push(wall);
  assert.equal(g.blocks(6.4,8),false);assert.equal(g.blocks(6,8.6),true);
  wall.dir=0;assert.equal(g.blocks(6.4,8),true);assert.equal(g.blocks(6,8.4),false);
});
test('fractional-grid placement cannot overlap the builder after rotation',()=>{
  const {g}=boot();removeLoose(g);Object.assign(g.player,{x:6.42,y:8,dir:1});give(g,'wall',0);
  assert.equal(g.placementCheck(...g.placement()).ok,false);assert.equal(g.actionInfo().enabled,false);g.drop();assert.ok(g.player.held);assert.equal(g.entities.some(e=>e.type==='wall'),false);
  g.player.x=6.05;assert.equal(g.placementCheck(...g.placement()).ok,true);g.drop();assert.equal(g.player.held,null);assert.equal(g.blocks(g.player.x,g.player.y),false);
});
test('host rejects barriers overlapping the teammate, including guest-issued placement',()=>{
  const {host:h}=coop();removeLoose(h);Object.assign(h.player,{x:6,y:8,dir:1});Object.assign(h.players[1],{x:7,y:8});give(h,'wall');h.drop();assert.ok(h.player.held);
  h.player.held=null;Object.assign(h.player,{x:7,y:8});Object.assign(h.players[1],{x:6,y:8,dir:1,held:{kind:'item',type:'wall',dir:1}});
  const command={type:'input',seq:100,move:{x:0,y:0},action:'drop'};h.receive(command);assert.ok(h.players[1].held);assert.equal(h.entities.some(e=>e.type==='wall'),false);
  h.player.x=8;h.receive({...command,seq:101});assert.equal(h.players[1].held,null);assert.ok(h.entities.some(e=>e.type==='wall'));assert.ok(!h.blocks(h.players[1].x,h.players[1].y));
});
test('an already overlapping player can walk outward, but cannot move deeper or tunnel through a wall',()=>{
  const {g}=boot();removeLoose(g);g.entities.push({kind:'item',type:'wall',x:6,y:8,dir:1,placed:true});Object.assign(g.player,{x:6.1,y:8});
  g.movePlayer(-.05,0);assert.equal(g.player.x,6.1);g.movePlayer(.5,0);assert.ok(g.player.x>6.5);assert.ok(!g.blocks(g.player.x,g.player.y));
  g.player.x=5;g.movePlayer(3,0);assert.ok(g.player.x<5.71);assert.ok(g.player.x>5.5);
});
test('players slide along a barrier and can use the gap next to a station',()=>{
  const {g}=boot();removeLoose(g);g.entities.push({kind:'item',type:'wall',x:6,y:8,dir:1,placed:true},{kind:'bench',x:7,y:8,parts:[],job:0});
  Object.assign(g.player,{x:6.325,y:7});g.movePlayer(0,2);assert.ok(g.player.y>8.99);assert.ok(!g.blocks(g.player.x,g.player.y));
  Object.assign(g.player,{x:5.6,y:7.9});g.movePlayer(.5,.4);assert.ok(g.player.y>8.29);assert.ok(g.player.x<5.71);
});
