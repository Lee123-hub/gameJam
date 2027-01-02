import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Game,LEVELS,ports,traceRoute,generateLevel,createBoard} from './core.mjs';
const fixtureGame=(index=0)=>new Game(index,{level:LEVELS[index]});
const advance=(g,seconds)=>{for(let t=0;t<seconds;t+=.05)g.tick(.05);};
function solve(g){for(const c of g.cells.values()){if(g.boost)return;if(c.solution===undefined)continue;for(let i=0;i<4&&!ports(c).every(p=>ports({...c,rot:c.solution}).includes(p));i++){if(g.boost)return;assert.equal(g.rotate(c.x,c.y).ok,true);}}}
for(const level of LEVELS){
 test(`level ${level.index+1}: connect and deliver exactly 20`,()=>{const g=fixtureGame(level.index);assert.equal(g.route.complete,false);g.start();solve(g);assert.equal(g.boost,true);assert.equal(traceRoute(g.level,g.cells).complete,true);assert.equal(g.rotate(1,0).ok,false);advance(g,70);assert.equal(g.mode,'end');assert.equal(g.saved,20);assert.equal(g.lost,0);assert.equal(g.spawned,20);assert.equal(g.bags.length,0);});
 test(`level ${level.index+1}: continuous stream falls without waiting`,()=>{const g=fixtureGame(level.index);g.start();advance(g,90);assert.equal(g.mode,'end');assert.equal(g.lost,20);assert.equal(g.saved,0);});
}
test('occupied tile cannot rotate; pause freezes simulation',()=>{const g=fixtureGame();g.start();g.rotate(1,2);advance(g,5);assert.equal(g.occupied(1,2),true);const c=g.cells.get('1,2'),r=c.rot;assert.equal(g.rotate(1,2).reason,'occupied');assert.equal(c.rot,r);g.pause();const time=g.time,spawned=g.spawned;advance(g,5);assert.equal(g.time,time);assert.equal(g.spawned,spawned);g.pause();advance(g,1);assert.ok(g.time>time);});
test('repair after losses delivers remaining bags and preserves losses',()=>{const g=fixtureGame();g.start();advance(g,9);assert.ok(g.lost>0);const lost=g.lost;solve(g);advance(g,60);assert.equal(g.mode,'end');assert.ok(g.saved>0);assert.ok(g.lost>=lost);assert.equal(g.saved+g.lost,20);const fresh=fixtureGame();assert.equal(fresh.time,0);assert.equal(fresh.mode,'ready');assert.equal(fresh.saved,0);});
test('difficulty increases in corrections and speed',()=>{const work=l=>Object.values(l.scramble).reduce((a,b)=>a+b,0);assert.ok(work(LEVELS[0])<work(LEVELS[1]));assert.ok(work(LEVELS[1])<work(LEVELS[2]));assert.ok(LEVELS[0].step>LEVELS[1].step&&LEVELS[1].step>LEVELS[2].step);});
test('extra belts rotate and cannot overlap or leave the board',()=>{
 for(const level of LEVELS){const g=fixtureGame(level.index);g.start();assert.equal(g.cells.size,level.path.length+level.extras.length);for(const [x,y] of level.extras){const c=g.cells.get(`${x},${y}`),rot=c.rot;assert.equal(g.rotate(x,y).ok,true);assert.equal(c.rot,(rot+1)%4);assert.equal(c.fixed,false);}assert.equal(g.boost,false);}
 assert.deepEqual(LEVELS.map(l=>l.extras.length),[4,11,12]);assert.equal(fixtureGame(2).cells.size,30);
});
function wrongFirstRoute(){const g=fixtureGame();for(const c of g.cells.values())if(c.solution!==undefined)c.rot=c.solution;g.cells.get('2,0').rot=2;g.route=traceRoute(g.level,g.cells);g.start();return g;}
test('a connected-looking dead end actually carries luggage and never triggers boost',()=>{
 const g=wrongFirstRoute();assert.equal(g.route.complete,false);assert.deepEqual(g.route.frontier,{x:0,y:-1});advance(g,13);assert.ok(g.bags.some(b=>b.state==='belt'&&b.x===1&&b.y===0),'bag reaches extra belt');assert.equal(g.boost,false);advance(g,70);assert.equal(g.mode,'end');assert.equal(g.lost,20);
});
test('bags already on the wrong branch still settle after the main line connects',()=>{
 const g=wrongFirstRoute();advance(g,13);assert.ok(g.bags.some(b=>b.state==='belt'&&b.x===1&&b.y===0));
 for(let tries=0;!g.boost&&tries<300;tries++){if(!g.occupied(2,0))solve(g);if(!g.boost)advance(g,.05);}
 assert.equal(g.boost,true);advance(g,50);assert.equal(g.mode,'end');assert.ok(g.saved>0);assert.ok(g.lost>0);assert.equal(g.saved+g.lost,20);
});
test('a baggage loop ends in a loss instead of stalling the batch',()=>{
 const g=fixtureGame();g.cells=new Map([["0,0",{type:'corner',rot:1}],["1,0",{type:'corner',rot:2}],["1,1",{type:'corner',rot:3}],["0,1",{type:'corner',rot:0}]]);
 assert.equal(traceRoute(g.level,g.cells,[0,0],2).complete,false);
 g.start();g.spawned=20;g.saved=19;const b={id:20,visited:new Set()};g.enter(b,0,0,2);g.bags=[b];advance(g,20);assert.equal(g.mode,'end');assert.equal(g.lost,1);assert.equal(g.saved,19);
});
test('an alternative shortcut through extra belts counts as a valid solution',()=>{
 const g=fixtureGame(1);for(const [key,rot] of [['1,3',1],['1,4',0],['2,4',1],['3,4',3],['3,3',1]])g.cells.get(key).rot=rot;
 g.start();assert.equal(g.rotate(1,3).ok,true);assert.equal(g.boost,true);assert.equal(g.route.segments.length,7);assert.ok(g.route.segments.some(s=>s.key==='2,4'));advance(g,50);assert.equal(g.saved,20);assert.equal(g.mode,'end');
});
for(let index=0;index<3;index++)test(`random level ${index+1}: 250 seeds are solvable, varied, within difficulty limits and settle all 20 bags`,()=>{
 const paths=new Set(),starts=new Set(),ends=new Set(),limits=[[7,9,2,3],[10,14,4,5],[16,20,6,11]][index];let maxMs=0;
 for(let seed=0;seed<250;seed++){
  const before=performance.now(),g=new Game(index,{seed});maxMs=Math.max(maxMs,performance.now()-before);const l=g.level;
  assert.equal(l.seed,seed);assert.equal(g.route.complete,false);assert.ok(l.path.length>=limits[0]&&l.path.length<=limits[1]);assert.equal(Object.keys(l.scramble).length,limits[3]);
  assert.equal(new Set(l.path.map(String)).size,l.path.length);let turns=0;
  for(let i=1;i<l.path.length;i++){const a=l.path[i-1],b=l.path[i];assert.equal(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),1);if(i>1){const p=l.path[i-2];if(b[0]-a[0]!==a[0]-p[0]||b[1]-a[1]!==a[1]-p[1])turns++;}}
  assert.ok(turns>=limits[2]);assert.equal(l.path[0][0],0);assert.equal(l.path.at(-1)[0],l.cols-1);
  assert.equal(l.extras.length,index===2?l.cols*l.rows-l.path.length:[4,11][index]);
  for(const c of g.cells.values()){assert.ok(c.x>=0&&c.y>=0&&c.x<l.cols&&c.y<l.rows);}
  const solved=createBoard(l);for(const c of solved.values())if(c.solution!==undefined)c.rot=c.solution;assert.equal(traceRoute(l,solved).complete,true);
  paths.add(JSON.stringify(l.path));starts.add(l.path[0][1]);ends.add(l.path.at(-1)[1]);
  g.start();solve(g);assert.equal(g.boost,true);advance(g,35);assert.equal(g.mode,'end');assert.equal(g.saved,20);assert.equal(g.spawned,20);assert.equal(g.lost,0);
  if(seed<25){const untouched=new Game(index,{seed});untouched.start();advance(untouched,100);assert.equal(untouched.mode,'end');assert.equal(untouched.lost,20);}
 }
 assert.ok(paths.size>30,`only ${paths.size} unique routes`);assert.equal(starts.size,LEVELS[index].rows);assert.equal(ends.size,LEVELS[index].rows);
 console.log(`level ${index+1}: ${paths.size}/250 unique paths; slowest generation ${maxMs.toFixed(1)}ms`);
});
test('same seed reproduces the board; avoiding last route changes its geometry',()=>{
 for(let index=0;index<3;index++)for(let seed=0;seed<50;seed++){
  const first=generateLevel(index,seed),again=generateLevel(index,seed),next=generateLevel(index,seed,first.path);assert.deepEqual(first,again);assert.notDeepEqual(next.path,first.path);
 }
});

