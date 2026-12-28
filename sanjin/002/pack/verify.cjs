// Optional offline rule, geometry and optimality checks. Run with Node.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const C=require('./rules.js');
const {stages,options,grown,creatures,finals,unit,evolve,evolved,check,bit,packMask,mass,usedSlots,planner,capacity,area,locked}=C;
assert.equal(stages.length,10);
assert.equal(creatures.length,15);
assert.equal(finals.length,15);
assert.equal(new Set([...creatures,...finals].map(c=>c.dexId)).size,30);
assert.equal(area,25);
assert.equal(capacity,24);
const conditions={free:'无',top:'贴住顶边',motor:'占住任一轮子的位置',light:'箱内至少空 1 格',pair:'同箱有重量为 4 的同伴'};
assert.deepEqual(C.corners,[20,24]);
const label=t=>C.terrain[t].name;
for(const c of [...creatures,...finals]){
  assert(Number.isInteger(c.dexId)&&c.dexId>=1&&c.dexId<=151,c.name+' 超出第一世代');
  assert(fs.statSync(path.join(__dirname,'art',c.dexId+'.png')).size>0);
  const {effect,condition,other}=c.skill;
  assert.equal(condition,conditions[c.rule]+(c.name==='三地鼠'?'（只能放在左下角）':''),c.name);
  const lines=effect.split('\n');
  const once=lines.find(s=>s.startsWith('一次性通过'));
  const unchanged=Object.keys(c.actions).filter(t=>!c.actions[t].to||c.actions[t].to===t);
  assert.deepEqual(once?once.slice('一次性通过'.length).split('、'):[],unchanged.map(label),c.name);
  for(const [t,{to,link}] of Object.entries(c.actions)){
    const permanent=to==='road'||to==='open';
    if(permanent)assert(lines.some(s=>s.startsWith('永久将')&&s.includes(label(t))),c.name);
    if(to&&to!==t&&!permanent){
      assert(lines.some(s=>!s.startsWith('一次性通过')&&!s.startsWith('永久将')&&s.includes(label(t))),c.name);
      assert(other.includes('→ '+label(to)),c.name);
    }
    if(to==='vine')assert(other.includes('承重 '+C.bridgeLimit));
    if(link)assert(other.includes('紧接的'+label(link[0])+' → '+label(link[1])),c.name);
  }
  const positions=(c.evolved?grown:options)[c.id];
  assert(positions.length>0);
  if(c.rule==='motor'){
    const reachable=C.corners.filter(k=>positions.some(p=>p.tiles.includes(k)));
    assert.deepEqual(reachable,c.name==='三地鼠'?[20]:[20,24]);
    for(const p of positions)assert.equal(C.awake(p,[p]),p.tiles.includes(20)||p.tiles.includes(24));
  }
  for(const p of positions){
    assert.equal(p.tiles.length,c.size);
    assert.equal(p.bits,p.tiles.reduce((m,k)=>m|bit(k),0));
    assert(p.tiles.every(k=>k!==locked&&k>=0&&k<area));
    if(!c.evolved)continue;
    assert(c.size>creatures[c.id].size);
    assert.notDeepEqual(c.actions,creatures[c.id].actions);
    const origins=options[c.id].filter(q=>(p.bits&q.bits)===q.bits);
    assert(origins.length);
    for(const q of origins){
      const next=evolve([q],q.id,p.bits);
      assert.equal(next[0].bits,p.bits);
      assert.equal(unit(next[0]),c);
      assert.deepEqual(evolve(next,null),[q]);
    }
  }
}
function load(rows){
  const grid=rows.split('/').join('');
  assert.equal(grid.length,25);
  return [...new Set(grid)].filter(v=>v!=='.'&&v!=='x').map(v=>{
    const pos=options[parseInt(v,16)].find(p=>p.tiles.every(k=>grid[k]===v));
    assert(pos,'invalid test layout '+rows+' for '+v);
    return pos;
  });
}
function drive(road,pack,next,ok=true){
  const saved=road.slice(),sim=check(road,pack);
  assert.deepEqual(road,saved,'preview mutated the road');
  assert.equal(sim.ok,ok);
  assert.deepEqual(sim.next,next);
  return sim;
}
const canyon=stages[1],guide=planner(canyon);
assert.equal(creatures[0].skill.effect,'摧毁岩墙');
drive(['wall'],[options[0][0]],['rocks']);
drive(['wall'],[options[4][0]],['wall']);
drive(['wall'],[grown[0][0]],['road']);
const A=load('..444/..444/11133/11133/11x33'),B=load('..444/..444/33111/33111/33x11');
drive(canyon.road,A,['wall','vine']);
drive(canyon.road,B,['wall','vine']);
drive(['gap'],[A.find(p=>p.id===3)],['gap'],false);
drive(['gap'],[grown[3][0]],['gap'],false);
const lesson=load('9955./9955./33222/33222/33x22'),graduate=evolve(lesson,5);
assert.equal(packMask(lesson),stages[0].mask);
assert.equal(usedSlots(lesson),22);
assert.equal(usedSlots(graduate),24);
assert.equal(drive(stages[0].road,graduate,['rocks']).hits[0].who.id,3);
assert.equal(C.rateClear(stages[0],{runs:1}).stars,2);
const score=(runs,evolved)=>C.rateClear(canyon,{runs,evolved});
const fast=score(2,false),slow=score(3,true),perfect=score(2,true);
assert.deepEqual(fast.goals,[true,false,true]);
assert.deepEqual(slow.goals,[true,true,false]);
assert.equal(score(3,false).stars,1);
assert.equal(C.bestClear(slow,fast),fast);
assert.equal(C.bestClear(fast,slow),fast);
assert.equal(C.bestClear(fast,perfect),perfect);
assert.equal(C.bestClear(perfect,slow),perfect);
assert.equal(C.rateClear(canyon,{runs:2}).stars,2);
assert.equal(C.rateClear(canyon,null),null);
const layoutA=load('11155/11155/11222/..222/..x22'),layoutB=load('55222/55222/11122/111../11x..');
const left=drive(canyon.road,layoutA,['wall','vine']),right=drive(canyon.road,layoutB,['wall','gap']);
const passengers=packMask(layoutA);
assert.equal(passengers,packMask(layoutB));
assert.equal(guide.hint(passengers,left.next).length,2);
assert.equal(guide.hint(passengers,right.next).length,2);
const woven=evolve(A,1);
assert.equal(usedSlots(woven),22);
assert.equal(evolve(B,1),null); // Same amount of free space, wrong shape.
drive(canyon.road,woven,['wall','road']);
assert.equal(guide.hint(0,canyon.road,woven).length,2);
const full=load('00000/00000/00222/55222/55x22');
drive(canyon.road,full,['rocks','road']);
assert.equal(usedSlots(full),24);
assert(full.every(p=>!evolve(full,p.id)));
const duck=[options[5][0]];
drive(['fire','gate'],duck,['fire','gate'],false);
const duo=load('55.99/55.99/...../...../..x..');
drive(['fire','gate'],duo,['water','open']);
drive(['fire','gate'],evolve(duo,9),['fire','open'],false);
drive(['gate','water'],[options[8][0]],['open','shock'],false);
drive(['gate','water'],evolve([options[8][0]],8),['open','road']);
drive(['fire','water','shock'],[options[6][0]],['ice','ice','ice']);
drive(['water','ice','vine'],[options[10][0]],['road','road','gap']);
drive(['rocks','ice'],[options[12][0]],['rocks','ice'],false);
drive(['vine'],full.filter(p=>p.id!==2),['vine']);
drive(['vine'],full,['vine'],false);
const practice=load('44499/44499/..111/55111/55x11');
const advanced=evolve(practice,4);
assert.equal(usedSlots(advanced),23);
assert.equal(packMask(advanced),packMask(practice));
assert.equal(evolved(practice),undefined);
assert.deepEqual(evolve(advanced,null),practice);
assert.deepEqual(evolve(advanced,5),evolve(practice,5));
drive(stages[2].road,advanced,['water','open','vine','road']);
assert.equal(planner(stages[2]).hint(0,stages[2].road,advanced,0),null);
assert.equal(planner(stages[2]).hint(0,stages[2].road,advanced,1).length,3);

// Independent enumeration in cell order, including partially filled cases.
// A placement starts at the current cell or we leave the cell empty.
function layouts(level){
  const starts=Array.from({length:area},()=>[]);
  for(const id of level.ids)for(const p of [...options[id],...grown[id]])starts[p.tiles[0]].push(p);
  const examples=new Map(),pack=[];
  let count=0;
  function visit(k,used,mask,size,small,upgrade){
    if(k===area){
      if(!mask)return;
      count++;
      const active=[];
      for(const p of pack){
        const c=unit(p);
        if(c.rule==='pair'&&small<2)continue;
        if(c.rule==='motor'&&!(p.bits&(bit(20)|bit(24))))continue;
        if(c.rule==='top'&&!(p.bits&31))continue;
        if(c.rule==='light'&&size>=24)continue;
        active.push(c);
      }
      const key=mask+'|'+upgrade+'|'+active.map(c=>c.dexId).join(',');
      if(!examples.has(key))examples.set(key,{mask,upgrade,size,active,cost:Number(upgrade>=0)});
      return;
    }
    visit(k+1,used,mask,size,small,upgrade);
    if(used&bit(k))return;
    for(const p of starts[k]){
      if((p.bits&used)||(mask&bit(p.id))||(p.evolved&&upgrade>=0))continue;
      pack.push(p);
      visit(k+1,used|p.bits,mask|bit(p.id),size+p.tiles.length,small+(p.tiles.length===4),p.evolved?p.id:upgrade);
      pack.pop();
    }
  }
  visit(0,0,0,0,0,-1);
  return {count,examples:[...examples.values()]};
}
// Independent interpreter, using only the shared declarative skills.
function outcome(initial,{active,size}){
  const road=[...initial];
  for(let i=0;i<road.length;i++){
    const t=road[i],handler=active.find(c=>c.actions[t]);
    if(!handler){
      if(t==='road'||t==='open'||(t==='vine'&&size<=18))continue;
      return null;
    }
    const a=handler.actions[t];
    if(a.to)road[i]=a.to;
    if(a.link&&a.link[0]===road[i+1])road[i+1]=a.link[1];
  }
  return road;
}
function replay(level,plan,budget){
  const pl=planner(level);
  let done=0,road=level.road,stones=budget;
  for(const [i,pack] of plan.entries()){
    const sim=check(road,pack);
    assert(sim.ok&&!(done&packMask(pack))&&usedSlots(pack)<=capacity);
    assert.equal(usedSlots(pack),new Set(pack.flatMap(p=>p.tiles)).size);
    const small=evolve(pack,null),up=evolved(pack);
    if(up)assert.deepEqual(evolve(small,up.id,up.bits),pack);
    for(let n=1;n<=pack.length;n++){
      const pinned=small.slice(0,n),solution=pl.hint(done,road,pinned,stones);
      assert(solution&&solution.length<=plan.length-i);
      assert(pinned.every(p=>solution[0].some(q=>p.id===q.id&&p.bits===(q.origin||q).bits)));
    }
    const fixed=pl.hint(done,road,pack,stones);
    assert(fixed&&fixed.length<=plan.length-i);
    if(up)assert.equal(evolved(fixed[0]).bits,up.bits);
    stones-=Number(!!up);assert(stones>=0);
    done|=packMask(pack);
    road=sim.next;
  }
  assert.equal(done,level.mask);
}
function audit(level){
  const pl=planner(level),{count,examples}=layouts(level),maps=new Map();
  function edges(road,cost){
    const key=road.join()+'|'+cost;
    if(maps.has(key))return maps.get(key);
    const table=new Map();
    for(const g of examples){
      if(g.cost!==cost)continue;
      const next=outcome(road,g);
      if(next)table.set(g.mask+'|'+g.upgrade+'|'+next,{mask:g.mask,base:mass(g.mask),upgrade:g.upgrade,next,size:g.size});
    }
    const actual=pl.transitions(road,cost);
    assert.equal(actual.length,table.size,'edge count mismatch at '+key);
    for(const g of actual){
      const e=table.get(g.mask+'|'+g.upgrade+'|'+g.next);
      assert(e,'extra edge at '+key);
      assert.equal(e.size,g.size);
      assert.equal(e.base,g.base);
      assert.equal(g.pack.filter(p=>p.evolved).length,cost);
      drive(road,g.pack,g.next);
    }
    const list=[...table.values()].sort((a,b)=>b.base-a.base);
    maps.set(key,list);
    return list;
  }
  const total=mass(level.mask),solution=pl.hint(),minimum=solution.length;
  const normal=pl.hint(0,level.road,[],0),once=pl.hint(0,level.road,[],1,true);
  assert(once&&once.flat().filter(p=>p.evolved).length===1);
  assert.equal(level.requiresStone,!normal);
  assert.equal(minimum,Math.min(once.length,normal?.length??Infinity));
  assert.equal(solution.flat().filter(p=>p.evolved).length,1);
  assert.equal(once.length,minimum,level.name+' 无法同局三星');
  const rating=C.rateClear(level,{runs:once.length,evolved:true});
  assert.equal(rating.target,minimum);
  assert.equal(rating.stars,3);
  assert.equal(C.rateClear(level,{runs:minimum}).stars,normal?.length===minimum?2:3);
  assert(minimum<=5);
  // Independent shortest path check for both exact stone budgets. Infinity
  // proves impossibility at any depth since every edge removes a passenger.
  const memo=new Map();
  function distance(done,road,need){
    if(done===level.mask)return need?Infinity:0;
    const key=[done,road.join(),need].join('|');
    if(memo.has(key))return memo.get(key);
    let n=Infinity;
    const left=mass(level.mask^done);
    for(let cost=0;cost<=need;cost++)for(const e of edges(road,cost)){
      if(1+Math.ceil((left-e.base+need-cost)/capacity)>=n)break;
      if(!(done&e.mask))n=Math.min(n,1+distance(done|e.mask,e.next,need-cost));
    }
    memo.set(key,n);
    return n;
  }
  assert.equal(distance(0,level.road,0),normal?.length??Infinity);
  assert.equal(distance(0,level.road,1),once.length);
  const groups=new Set(),baseGroups=new Set(),advancedGroups=new Set(),routes=new Set(),orders=new Set(),choices=new Map();
  function search(done,road,bins,trail,up){
    if(bins.length===minimum){
      assert.equal(done,level.mask);
      const group=[...bins].sort((a,b)=>a-b).join();
      groups.add(group);
      (up<0?baseGroups:advancedGroups).add(group);
      if(up>=0){
        if(!choices.has(up))choices.set(up,new Set());
        choices.get(up).add(group);
      }
      orders.add(bins.join());
      routes.add(trail.join('/'));
      return;
    }
    const remaining=mass(level.mask^done),limit=minimum-bins.length-1;
    for(let cost=0;cost<=Number(up<0);cost++)for(const e of edges(road,cost)){
      if(remaining-e.base>limit*capacity)break;
      if(done&e.mask)continue;
      const next=done|e.mask;
      if(Math.min(distance(next,e.next,0),up<0&&!cost?distance(next,e.next,1):Infinity)>limit)continue;
      search(next,e.next,[...bins,e.mask],[...trail,e.next.join()],cost?e.upgrade:up);
    }
  }
  search(0,level.road,[],[],-1);
  const report=pl.optimal();
  assert.equal(report.count,groups.size);
  assert.equal(report.variants.length,choices.size+Number(baseGroups.size>0));
  for(const {id,count,plan} of report.variants){
    assert.equal(count,id<0?baseGroups.size:choices.get(id).size);
    assert.equal(plan.length,minimum);
    assert.equal(evolved(plan.flat())?.id??-1,id);
    assert(orders.has(plan.map(packMask).join()));
    replay(level,plan,1);
  }
  assert(orders.has(solution.map(packMask).join()));
  assert(groups.size>=(level.index?2:1),'too few groups');
  if(normal)replay(level,normal,0);
  replay(level,once,1);
  const forms=[...choices].sort(([a],[b])=>a-b).map(([i,g])=>finals[i].name+' '+g.size).join('、');
  console.log([level.name,count,total,normal?.length??'无解',once.length,minimum,groups.size,baseGroups.size,advancedGroups.size,orders.size,routes.size,forms||'无'].join(' | '));
}
console.log('关卡 | 合法装箱 | 基础格数 | 不进化 | 进化一次 | 最少趟数 | 最优分组 | 不进化分组 | 进化分组 | 有序分组 | 地形历程 | 进化对象与分组数');
for(const level of stages)audit(level);
