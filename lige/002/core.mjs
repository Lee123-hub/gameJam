export const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
export const TOTAL=20;
const spec=[
 {name:'初次转机',tag:'01',cols:5,rows:3,step:1.85,interval:2.15,brief:'有些传送带通向死路，先看清出口。',path:[[0,2],[1,2],[2,2],[2,1],[2,0],[3,0],[4,0]],scramble:{1:1,4:1,5:1},
  extras:[[1,0,'straight',1],[0,0,'corner',0],[3,1,'corner',2],[4,1,'straight',1]]},
 {name:'绕过中转岛',tag:'02',cols:5,rows:5,step:1.35,interval:1.5,brief:'绕开支路和断头路，箱子不会等你。',path:[[0,3],[1,3],[1,2],[1,1],[2,1],[3,1],[3,2],[3,3],[4,3]],scramble:{1:1,2:1,3:2,5:1,7:2},
  extras:[[1,4,'corner',0],[2,4,'straight',1],[3,4,'corner',2],[0,1,'corner',0],[0,0,'straight',0],[3,0,'corner',2],[2,0,'straight',1],[1,0,'corner',0],[2,3,'straight',1],[4,4,'corner',3],[4,1,'straight',0]]},
 {name:'最后一班航班',tag:'03',cols:6,rows:5,step:1.0,interval:1.05,brief:'满屏传送带，找出真正通往出口的路线。',path:[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[5,1],[5,2],[4,2],[3,2],[2,2],[1,2],[1,3],[1,4],[2,4],[3,4],[4,4],[5,4]],scramble:{2:1,4:1,5:2,6:1,7:1,9:1,11:2,12:1,13:1,15:1,16:1},
  extras:[[0,1,'corner',1],[1,1,'corner',2],[2,1,'straight',0],[3,1,'corner',1],[4,1,'straight',1],[0,2,'straight',0],[0,3,'straight',0],[2,3,'corner',0],[3,3,'straight',1],[4,3,'corner',2],[5,3,'straight',0],[0,4,'corner',0]]}
];
export const LEVELS=spec.map((s,index)=>({...s,index}));
const layoutRules=[
 {min:7,max:9,turns:2,wrong:3,extras:4},
 {min:10,max:14,turns:4,wrong:5,extras:11},
 {min:16,max:20,turns:6,wrong:11,extras:Infinity}
];
const fallbackPaths=[spec[0].path,
 [[0,3],[1,3],[1,2],[1,1],[2,1],[2,0],[3,0],[3,1],[3,2],[3,3],[4,3]],
 [[0,0],[1,0],[1,1],[2,1],[2,0],[3,0],[4,0],[4,1],[5,1],[5,2],[4,2],[3,2],[2,2],[1,2],[1,3],[1,4],[2,4],[3,4],[4,4],[5,4]]
];
function seededRandom(seed){
 let state=seed>>>0;
 return ()=>{state=(state+0x6D2B79F5)>>>0;let n=state;n=Math.imul(n^(n>>>15),n|1);n^=n+Math.imul(n^(n>>>7),n|61);return ((n^(n>>>14))>>>0)/4294967296;};
}
function shuffled(values,random){const result=[...values];for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
function routeTurns(path){let turns=0;for(let i=1;i<path.length-1;i++)if(direction(path[i-1],path[i])!==direction(path[i],path[i+1]))turns++;return turns;}
function randomPath(level,rule,random,avoidPath){
 const avoided=JSON.stringify(avoidPath);
 // Bounded search keeps even unlucky seeds from blocking the game on a phone.
 for(let attempt=0;attempt<12;attempt++){
  const startRow=Math.floor(random()*level.rows),endRow=Math.floor(random()*level.rows),target=[level.cols-1,endRow];
  const lengths=Array.from({length:rule.max-rule.min+1},(_,i)=>rule.min+i).filter(n=>(n-1-(level.cols-1+Math.abs(startRow-endRow)))%2===0);
  const length=lengths[Math.floor(random()*lengths.length)],path=[[0,startRow],[1,startRow]],seen=new Set(path.map(p=>cellKey(...p)));let budget=4000;
  function search(){
   if(--budget<0)return null;const [x,y]=path.at(-1),distance=Math.abs(x-target[0])+Math.abs(y-target[1]);
   if(path.length+distance>length)return null;
   if(distance===0)return path.length===length&&routeTurns(path)>=rule.turns&&JSON.stringify(path)!==avoided?path.map(p=>[...p]):null;
   if(path.length>=length)return null;
   for(const [dx,dy] of shuffled(DIRS,random)){
    const nx=x+dx,ny=y+dy,key=cellKey(nx,ny);
    if(nx<0||ny<0||nx>=level.cols||ny>=level.rows||seen.has(key))continue;
    if(nx===target[0]&&ny===target[1]&&(dx!==1||dy!==0))continue;
    path.push([nx,ny]);seen.add(key);const found=search();if(found)return found;path.pop();seen.delete(key);
   }return null;
  }
  const found=search();if(found)return found;
 }
 let path=fallbackPaths[level.index].map(p=>[...p]);
 if(JSON.stringify(path)===avoided)path=path.map(([x,y])=>[x,level.rows-1-y]);
 return path;
}
export function generateLevel(index=0,seed=Math.floor(Math.random()*4294967296),avoidPath){
 const base=LEVELS[index]||LEVELS[0],rule=layoutRules[base.index],random=seededRandom(seed),path=randomPath(base,rule,random,avoidPath);
 const level={...base,seed:seed>>>0,path,scramble:{},extras:[]},solution=createBoard(level);
 // The first editable belt is among the scrambled cells, giving every board a live problem.
 const editable=[1,...shuffled(Array.from({length:path.length-3},(_,i)=>i+2),random)];
 for(const i of editable.slice(0,rule.wrong)){const c=solution.get(cellKey(...path[i]));level.scramble[i]=c.type==='straight'?1:1+Math.floor(random()*3);}
 const empty=[];for(let y=0;y<base.rows;y++)for(let x=0;x<base.cols;x++)if(!solution.has(cellKey(x,y)))empty.push([x,y]);
 level.extras=shuffled(empty,random).slice(0,rule.extras).map(([x,y])=>[x,y,random()<.55?'corner':'straight',Math.floor(random()*4)]);
 let cells=createBoard(level);
 if(traceRoute(level,cells).complete){
  const c=solution.get(cellKey(...path[1]));let rotation=0;while(ports({...c,rot:rotation}).includes(3))rotation++;
  level.scramble[1]=(rotation-c.solution+4)%4;cells=createBoard(level);
 }
 // Verify the witness route without changing the board delivered to the player.
 const solved=new Map([...cells].map(([key,c])=>[key,{...c,rot:c.solution??c.rot}]));
 if(!traceRoute(level,solved).complete||traceRoute(level,cells).complete)throw new Error('Invalid generated route');
 return level;
}
export function ports(cell){return (cell.type==='straight'?[0,2]:[0,1]).map(v=>(v+cell.rot)%4);}
export function cellKey(x,y){return `${x},${y}`;}
function direction(a,b){return DIRS.findIndex(([x,y])=>b[0]-a[0]===x&&b[1]-a[1]===y);}
export function createBoard(level){
 const cells=new Map();level.path.forEach(([x,y],i)=>{
  const incoming=i?direction([x,y],level.path[i-1]):3,outgoing=i<level.path.length-1?direction([x,y],level.path[i+1]):1;
  const type=(incoming+2)%4===outgoing?'straight':'corner';let solution=0;
  while(!ports({type,rot:solution}).every(p=>p===incoming||p===outgoing))solution++;
  const rot=(solution+(level.scramble[i]||0))%4;
  cells.set(cellKey(x,y),{x,y,type,rot,turn:rot,solution,fixed:i===0||i===level.path.length-1});
 });
 // Extra belts follow exactly the same transport and rotation rules as all others.
 for(const [x,y,type,rot] of level.extras||[]){
  if(x<0||y<0||x>=level.cols||y>=level.rows||cells.has(cellKey(x,y)))throw new Error('Invalid extra belt');
  cells.set(cellKey(x,y),{x,y,type,rot,turn:rot,fixed:false});
 }
 return cells;
}
export function traceRoute(level,cells,start=level.path[0],entry=3){
 let [x,y]=start;const seen=new Set(),segments=[];
 while(segments.length<=cells.size){
  const key=cellKey(x,y),cell=cells.get(key),id=key+'/'+entry;
  if(!cell||!ports(cell).includes(entry)||seen.has(id))return {complete:false,segments,frontier:{x,y}};
  seen.add(id);const exit=ports(cell).find(p=>p!==entry);segments.push({x,y,key,entry,exit});
  const end=level.path.at(-1);if(x===end[0]&&y===end[1]&&exit===1)return {complete:true,segments};
  const d=DIRS[exit];x+=d[0];y+=d[1];entry=(exit+2)%4;
 }return {complete:false,segments};
}
export class Game {
 constructor(index=0,options={}){
  this.level=options.level||generateLevel(index,options.seed,options.avoidPath);this.cells=createBoard(this.level);this.mode='ready';this.boost=false;this.time=0;this.connectedAt=null;this.spawned=0;this.saved=0;this.lost=0;this.bags=[];this.events=[];this.nextSpawn=.65;this.clicks=0;this.route=traceRoute(this.level,this.cells);
 }
 start(){if(this.mode!=='ready')return false;this.mode='play';this.events.push({type:'start'});return true;}
 pause(){if(this.mode==='play')this.mode='pause';else if(this.mode==='pause')this.mode='play';}
 occupied(x,y){return this.bags.some(b=>b.state==='belt'&&b.x===x&&b.y===y);}
 rotate(x,y){
  const cell=this.cells.get(cellKey(x,y));if(this.mode!=='play'||this.boost||!cell||cell.fixed)return {ok:false,reason:'locked'};
  if(this.occupied(x,y)){this.events.push({type:'blocked',x,y});return {ok:false,reason:'occupied'};}
  cell.rot=(cell.rot+1)%4;cell.turn++;this.clicks++;this.events.push({type:'rotate',x,y});this.route=traceRoute(this.level,this.cells);
  if(this.route.complete){this.boost=true;this.connectedAt=this.time;this.nextSpawn=Math.min(this.nextSpawn,.12);this.events.push({type:'connect'});}
  return {ok:true};
 }
 position(b){
  if(b.state==='fall')return {...b.fallAt,angle:b.fallAt.angle+b.fallAge*4};
  if(b.state==='inlet')return {x:this.level.path[0][0]-.95+b.progress*.45,y:this.level.path[0][1],angle:0};
  const a=DIRS[b.entry],z=DIRS[b.exit],t=Math.min(1,b.progress),u=1-t;
  const dx=-u*a[0]+t*z[0],dy=-u*a[1]+t*z[1];
  return {x:b.x+(u*u*a[0]+t*t*z[0])*.5,y:b.y+(u*u*a[1]+t*t*z[1])*.5,angle:Math.atan2(dy,dx)};
 }
 fall(b,at){b.fallAt=at;b.state='fall';b.fallAge=0;this.events.push({type:'fall',...at});}
 enter(b,x,y,entry){
  const cell=this.cells.get(cellKey(x,y)),id=cellKey(x,y)+'/'+entry;
  if(!cell||!ports(cell).includes(entry)||b.visited.has(id)){const d=DIRS[entry];this.fall(b,{x:x+d[0]*.5,y:y+d[1]*.5,angle:Math.atan2(-d[1],-d[0])});return;}
  b.visited.add(id);Object.assign(b,{state:'belt',x,y,entry,exit:ports(cell).find(p=>p!==entry),progress:0});
 }
 tick(dt){
  if(this.mode!=='play'||!Number.isFinite(dt)||dt<=0)return;
  for(let remaining=Math.min(dt,5);remaining>1e-8;){const step=Math.min(remaining,1/60);remaining-=step;this.step(step);if(this.mode!=='play')break;}
 }
 step(dt){
  this.time+=dt;this.nextSpawn-=dt;
  while(this.spawned<TOTAL&&this.nextSpawn<=0){this.bags.push({id:++this.spawned,state:'inlet',progress:0,visited:new Set()});this.nextSpawn+=this.boost?.12:this.level.interval;}
  for(const b of this.bags){
   if(b.state==='fall'){b.fallAge+=dt;if(b.fallAge>=.62){b.state='gone';this.lost++;}continue;}
   if(b.state==='gone')continue;
   b.progress+=dt*(this.boost?7:1)/this.level.step;
   if(b.progress<1)continue;
   if(b.state==='inlet'){this.enter(b,...this.level.path[0],3);continue;}
   const end=this.level.path.at(-1);
   if(b.x===end[0]&&b.y===end[1]&&b.exit===1){this.saved++;b.state='gone';this.events.push({type:'deliver',x:b.x+.65,y:b.y,id:b.id});continue;}
   const [dx,dy]=DIRS[b.exit];this.enter(b,b.x+dx,b.y+dy,(b.exit+2)%4);
  }
  this.bags=this.bags.filter(b=>b.state!=='gone');
  if(this.spawned===TOTAL&&this.saved+this.lost===TOTAL){this.mode='end';this.events.push({type:'end'});}
 }
 drainEvents(){const events=this.events;this.events=[];return events;}
}
