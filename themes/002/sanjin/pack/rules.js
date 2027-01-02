'use strict';
const Cargo = (()=>{
  const side=5,area=side*side,locked=22,bit=id=>1<<id;
  const cells=Array.from({length:area},(_,i)=>i).filter(k=>k!==locked);
  const capacity=cells.length,corners=[20,24],bridgeLimit=18;
  // Draw each piece once. All four orientations are derived from this stencil.
  const shapes={
    O:['#####','#####','##...'], L:['###','###','#..','#..'],
    I:['###','###','##.'], D:['###','###'], P:['##','##'],
    H:['#####','#####','#####'], T:['###','###','###','#..'],
    N:['##.','###','###','##.'], B:['####','####','###.'],
    U:['###','###','#..','##.'], V:['#####','#####','####.'],
    F:['####','####'], G:['###','###','#..'], Z:['###','##.']
  };
  for(const [key,rows] of Object.entries(shapes)){
    shapes[key]=rows.flatMap((row,y)=>Array.from(row,(c,x)=>c==='#'?y*side+x:-1).filter(k=>k>=0));
  }
  const terrain={
    gap:{name:'断崖',fail:'跌入峡谷'},
    crystal:{name:'晶墙',fail:'未能击破晶墙'},
    wall:{name:'岩墙',fail:'被岩墙拦下'},
    fire:{name:'熔岩',fail:'轮子过热'},
    gate:{name:'电门',fail:'电门没有开启'},
    rocks:{name:'碎石',fail:'车轮卡住'},
    vine:{name:'藤桥',fail:'超出藤桥承重'},
    water:{name:'积水',fail:'陷入深水'},
    shock:{name:'带电水',fail:'车轮触电'},
    ice:{name:'冰面',fail:'冰面打滑'},
    road:{name:'平路'},open:{name:'断电门'}
  };
  // Each entry specifies the landing surface, or null for a temporary crossing.
  // A linked action affects only the immediately following stretch of road.
  const act=(verb,to=null,link=null)=>({verb,to,link});
  const fly=act('飞越'),roll=act('轮胎抓地'),pass=act('化雾穿过'),float=act('隔热浮泡'),freeze=act('冻结','ice'),dry=act('蒸干','road');
  function cornerText(positions){
    // A wide piece may hit the locked cell in every orientation at one corner.
    const reachable=corners.filter(k=>positions.some(p=>p.tiles.includes(k)));
    const limit=reachable.length===1?'（只能放在'+(reachable[0]%side===0?'左下角':'右下角')+'）':'';
    return '占住任一轮子的位置'+limit;
  }
  const triggers={
    free:{text:()=>'无',test:()=>true},
    motor:{text:cornerText,test:p=>p.tiles.some(k=>corners.includes(k))},
    top:{text:()=>'贴住顶边',test:p=>p.tiles.some(k=>k<side)},
    light:{text:()=>'箱内至少空 1 格',test:(p,pack)=>usedSlots(pack)<capacity},
    pair:{text:()=>'同箱有重量为 4 的同伴',test:(p,pack)=>pack.some(c=>c.id!==p.id&&c.tiles.length===4)}
  };
  const alwaysClear=t=>t==='road'||t==='open';
  function transformText(from,to){
    const names=from.map(t=>terrain[t].name).join('、');
    if(to==='rocks')return '摧毁'+names;
    if(to==='ice')return '冻结'+names;
    if(to==='vine')return '在'+names+'上架桥';
    if(to==='gap')return '通过后烧断'+names;
    if(to==='water'&&from.length===1){
      if(from[0]==='fire')return '浇灭'+names;
      if(from[0]==='shock')return '让'+names+'断电';
    }
    return '将'+names+'变为'+terrain[to].name;
  }
  // Only an unchanged obstacle calls for the same solution on the next trip.
  function describe({rule,actions},positions){
    const once=[],permanent=[],changes=new Map(),links=[];
    for(const [type,{to,link}] of Object.entries(actions)){
      const label=terrain[type].name;
      if(!to||to===type)once.push(label);
      else if(alwaysClear(to))permanent.push(label);
      else{
        if(!changes.has(to))changes.set(to,[]);
        changes.get(to).push(type);
      }
      if(link)links.push('紧接的'+terrain[link[0]].name+' → '+terrain[link[1]].name);
    }
    const lines=[],other=[];
    if(once.length)lines.push('一次性通过'+once.join('、'));
    for(const [to,from] of changes){
      lines.push(transformText(from,to));
      other.push(from.map(t=>terrain[t].name).join('、')+' → '+terrain[to].name+
        (to==='vine'?'（后续承重 '+bridgeLimit+'）':''));
    }
    if(permanent.length)lines.push('永久将'+permanent.join('、')+'变为可通过');
    return {effect:lines.join('\n'),condition:triggers[rule].text(positions),other:[...other,...links].join('\n')||'无'};
  }
  const creatures=[
    ['穿山鼠',27,'O','free',{wall:act('爆破','rocks',['gap','road','落石填崖'])},'#ed8a50'],
    ['蛋蛋',102,'I','free',{gap:act('架桥','vine')},'#5dbe78'],
    ['烈雀',21,'I','light',{gap:fly,wall:fly,rocks:fly,vine:fly},'#50bfe5'],
    ['卡蒂狗',58,'D','motor',{rocks:roll,ice:roll},'#ffbf36'],
    ['瓦斯弹',109,'D','free',{wall:pass,gate:pass},'#ba9cf3'],
    ['可达鸭',54,'P','pair',{fire:act('降雨','water',['gate','open','水花断电'])},'#4fc8c8'],
    ['小海狮',86,'L','free',{fire:freeze,water:freeze,shock:freeze},'#7eaaf3'],
    ['大舌贝',90,'D','free',{fire:float,water:float,shock:float},'#f7a3bb'],
    ['霹雳电球',100,'F','free',{gate:act('拆门','open',['water','shock','余电入水'])},'#a6a0ed'],
    ['喵喵',52,'P','top',{gate:act('临时开锁'),shock:act('放电','water')},'#e6bd5e'],
    ['六尾',37,'O','free',{fire:act('耐热'),water:dry,ice:dry,vine:act('烧断桥索','gap')},'#ec775f'],
    ['鲤鱼王',129,'D','top',{water:fly,ice:fly,gap:fly,vine:fly},'#8fdac6'],
    ['地鼠',50,'I','motor',{rocks:act('清障','road'),ice:act('刨冰','road')},'#d9a684'],
    ['海星星',120,'P','pair',{gate:act('安全断电','open'),shock:act('放电','water')},'#c4ce59'],
    ['毛球',48,'L','light',{gate:fly,fire:fly,shock:fly},'#c485d9']
  ].map(([name,dexId,shape,rule,actions,color],id)=>({id,name,dexId,shape,rule,actions,color,types:Object.keys(actions),size:shapes[shape].length}));
  // Form changes keep the passenger ID, but the new footprint affects mass,
  // adjacency to the rim, reading order and all weight-sensitive skills.
  const pave=act('铺平','road'),open=act('安全断电','open');
  const finals=[
    ['穿山王','H',28,'free',{crystal:act('击碎晶墙','road'),wall:pave,rocks:pave}],
    ['椰蛋树','N',103,'free',{gap:act('织路','road'),vine:pave}],
    ['大嘴雀','B',22,'top',{wall:fly,gap:fly,vine:fly}],
    ['风速狗','F',59,'free',{gate:open,shock:act('吸电','water')}],
    ['双弹瓦斯','G',110,'free',{crystal:act('击碎晶墙','road'),wall:act('开辟隧道','road')}],
    ['哥达鸭','D',55,'free',{fire:act('冷却','road')}],
    ['白海狮','U',87,'free',{gap:freeze,fire:freeze,water:freeze,shock:freeze}],
    ['刺甲贝','O',91,'free',{gap:float,water:act('吸水','road'),shock:act('绝缘排水','road')}],
    ['顽皮雷弹','B',101,'free',{gate:act('磁力泵','open',['water','road','抽水铺路'])}],
    ['猫老大','G',53,'top',{wall:pass,gate:open}],
    ['九尾','V',38,'free',{crystal:act('击碎晶墙','road'),wall:act('熔穿','road'),fire:act('耐热'),vine:act('轻踏')}],
    ['暴鲤龙','F',130,'free',{water:fly,shock:fly,gap:fly,vine:fly}],
    ['三地鼠','T',51,'motor',{crystal:act('击碎晶墙','road'),wall:act('钻通','road'),rocks:pave,ice:pave}],
    ['宝石海星','Z',121,'free',{gate:open,ice:act('融冰','road')}],
    ['摩鲁蛾','T',49,'top',{crystal:act('击碎晶墙','rocks'),gate:fly,fire:fly,wall:act('音波碎墙','rocks')}]
  ].map(([name,shape,dexId,rule,actions],id)=>({...creatures[id],name,shape,size:shapes[shape].length,dexId,rule,actions,types:Object.keys(actions),evolved:true}));
  const unit=p=>(p.evolved?finals:creatures)[p.id];
  const evolved=pack=>pack.find(p=>p.evolved);
  const usedSlots=pack=>pack.reduce((n,p)=>n+p.tiles.length,0);
  const usedBits=pack=>pack.reduce((m,p)=>m|p.bits,0);
  const stages=[
    ['车轮初试',[3,2,9,5],['rocks'],'把四只宝可梦一起带走。让卡蒂狗占住任一轮子的位置。'],
    ['落石峡谷',[0,1,2,3,4,5],['wall','gap'],'穿山鼠炸墙可填平下一段断崖。下趟记得带能过碎石的精灵。'],
    ['雨落闸口',[1,4,5,6,7,9,10,12,13],['fire','gate','gap','wall'],'给瓦斯弹多留 1 格，进化成双弹瓦斯打通岩墙。门交给谁？'],
    ['带电水道',[1,2,3,4,5,6,7,8,9,10,11,13,14],['gate','water','gap'],'霹雳电球拆门会让积水带电。试试先把水冻住，或让海星星安全断电。'],
    ['回声山道',creatures.map(c=>c.id),['crystal','rocks','fire','gate','water'],'晶墙必须用进化能力打破。先想想哪种形态还能清理碎石。'],
    ['冻湖栈桥',[1,2,3,4,5,6,7,8,9,11,12,13,14],['vine','ice','rocks'],'藤桥只承重 18 格。试试把它铺成平路，让后面几趟可以装得更满。'],
    ['雷鸣浅滩',[1,2,4,5,6,7,8,9,10,11,12,13,14],['rocks','shock','gate','gap'],'先过碎石，再遇带电水。能不能用同一只宝可梦同时改造水面和断崖？'],
    ['霜火隧道',[1,2,3,4,5,6,7,9,10,11,12,13],['fire','gate','ice','wall'],'终点的岩墙需要打通。安排好破墙顺序，别让后面的队伍困在冰面。'],
    ['逆流长坡',[0,2,3,4,5,7,8,9,10,11,12,13,14],['ice','wall','gap','gate','water'],'冰面和电门可以一起处理。别忘了给炸墙之后的碎石留帮手。'],
    ['极光终站',creatures.map(c=>c.id),['crystal','ice','gate','water','vine'],'晶墙、冰面和电门接连出现。震碎晶墙会留下碎石，谁能接力清掉它？']
  ].map(([name,ids,road,description],index)=>({name,ids,road,description,index,requiresStone:[3,5,8,10].includes(index+1),mask:ids.reduce((a,b)=>a|bit(b),0)}));
  const idsOf=mask=>creatures.filter(c=>mask&bit(c.id)).map(c=>c.id);
  const mass=mask=>idsOf(mask).reduce((s,i)=>s+creatures[i].size,0);
  const packMask=pack=>pack.reduce((m,p)=>m|bit(p.id),0);
  function form(id,turn=0,advanced=false){
    let xy=shapes[(advanced?finals:creatures)[id].shape].map(k=>[k%side,Math.floor(k/side)]);
    for(let i=0;i<turn%4;i++)xy=xy.map(([x,y])=>[-y,x]);
    const l=Math.min(...xy.map(p=>p[0])), b=Math.min(...xy.map(p=>p[1]));
    return xy.map(([x,y])=>[x-l,y-b]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  }
  function placements({id,evolved=false}){
    const a=[];
    for(let rot=0;rot<4;rot++){
      const xy=form(id,rot,evolved);
      for(const slot of cells){
        const ps=xy.map(([x,y])=>[slot%side+x-xy[0][0],Math.floor(slot/side)+y]);
        if(ps.some(([x,y])=>x<0||x>=side||y>=side||y*side+x===locked))continue;
        const tiles=ps.map(([x,y])=>side*y+x), bits=tiles.reduce((m,k)=>m|bit(k),0);
        if(a.some(p=>p.bits===bits))continue;
        const position={id,rot,tiles,bits};
        if(evolved){
          // All valid grown pieces must be obtainable from a base piece.
          const origin=options[id].find(p=>(p.bits&bits)===p.bits);
          if(!origin)continue;
          Object.assign(position,{evolved:true,origin});
        }
        a.push(position);
      }
    }
    return a;
  }
  const options=creatures.map(placements),grown=finals.map(placements);
  for(const c of [...creatures,...finals])c.skill=describe(c,(c.evolved?grown:options)[c.id]);
  // A change of target releases exactly the former growth cells. Expanding
  // never silently moves an existing piece. The original placement is saved.
  const shrink=pack=>pack.map(p=>p.evolved?p.origin:p);
  function expansions(pack,id){
    const base=shrink(pack),origin=base.find(p=>p.id===id);
    if(!origin)return [];
    const blocked=usedBits(base)^origin.bits;
    return grown[id].filter(q=>(q.bits&origin.bits)===origin.bits&&!(q.bits&blocked))
      .map(q=>base.map(p=>p.id===id?{...q,origin}:p));
  }
  function evolve(pack,id,bits=null){
    if(id===null)return shrink(pack);
    const current=evolved(pack);
    if(current?.id===id&&(!bits||current.bits===bits))return pack;
    return expansions(pack,id).find(box=>!bits||evolved(box).bits===bits)||null;
  }
  function awake(p,pack){
    return triggers[unit(p).rule].test(p,pack);
  }
  const order=pack=>pack.filter(p=>awake(p,pack)).sort((a,b)=>a.tiles[0]-b.tiles[0]).map(unit);
  const free=(t,size)=>alwaysClear(t)||(t==='vine'&&size<=bridgeLimit);

  // One resolver for the preview, the actual run and search. An action covers
  // its own stretch for this trip. Incoming changes apply BEFORE the next check.
  function travel(road,team,size,detail=true){
    const next=road.slice(),hits=detail?[]:null;
    let cause=null,ok=true;
    for(let i=0;i<road.length;i++){
      const type=next[i],who=team.find(c=>c.actions[type]),action=who?.actions[type];
      const pass=!!who||free(type,size);
      if(!pass){
        if(!detail)return null;
        ok=false;
      }
      if(action?.to)next[i]=action.to;
      let link=null;
      if(action?.link&&next[i+1]===action.link[0]){
        const [from,to,why]=action.link;
        next[i+1]=to;
        if(detail)link={from,to,why,who};
      }
      if(detail)hits.push({i,before:road[i],type,after:next[i],cause,link,who,action,ok:pass});
      cause=link;
    }
    return detail?{ok,hits,next}:next;
  }
  const check=(road,pack)=>travel(road,order(pack),usedSlots(pack));
  const plans=new Map();
  const roadKey=road=>road.join('/');
  function planner(level){
    if(plans.has(level))return plans.get(level);
    const groups=[],cache=new Map(),routes=new Map();
    // Build the actual polyominoes before checking activation. A base mask is
    // only the lower bound on space needed for the undelivered passengers.
    function enumerate(done,pinned,cost){
      const seen=new Set(),out=[],fixed=evolved(pinned);
      if(fixed&&!cost)return out;
      function visit(start,pack,mask,used,physical,base,advanced){
        if(mask&&Number(!!advanced)===cost){
          const team=order(pack);
          const key=mask+'|'+(advanced?.id??-1)+'|'+team.map(c=>c.id).join('.');
          if(!seen.has(key)){
            seen.add(key);
            out.push({pack:pack.slice(),mask,size:physical,base,team,cost,upgrade:advanced?.id??-1});
          }
        }
        if(physical===capacity)return;
        for(let i=start;i<level.ids.length;i++){
          const id=level.ids[i],b=bit(id);
          if((mask|done)&b)continue;
          const min=base+creatures[id].size;
          if(physical+creatures[id].size>capacity)continue;
          for(let mode=0;mode<=(cost&&!advanced?1:0);mode++){
            for(const p of mode?grown[id]:options[id]){
              if(used&p.bits)continue;
              pack.push(p);
              visit(i+1,pack,mask|b,used|p.bits,physical+p.tiles.length,min,mode?p:advanced);
              pack.pop();
            }
          }
        }
      }
      const mask=packMask(pinned),base=mass(mask);
      const seeds=[pinned.slice()];
      if(cost&&!fixed)for(const p of pinned)seeds.push(...expansions(pinned,p.id));
      for(const seed of seeds)visit(0,seed,mask,usedBits(seed),usedSlots(seed),base,evolved(seed));
      return out.sort((a,b)=>b.base-a.base);
    }
    function transitions(road,cost=0,candidates=null){
      const key=roadKey(road)+'|'+cost;
      if(!candidates&&routes.has(key))return routes.get(key);
      const unique=new Map();
      if(!candidates&&!groups[cost])groups[cost]=enumerate(0,[],cost);
      for(const g of candidates||groups[cost]){
        const next=travel(road,g.team,g.size,false);
        if(!next)continue;
        const combo=g.mask+'|'+g.upgrade+'|'+roadKey(next);
        if(unique.get(combo)?.acts)continue;
        const acts=!cost||check(road,g.pack).hits.some(h=>h.who?.evolved);
        if(!unique.has(combo)||acts)unique.set(combo,{mask:g.mask,size:g.size,base:g.base,pack:g.pack,next,cost,upgrade:g.upgrade,acts});
      }
      // Prefer examples where a chosen evolution actually uses its new skill.
      const out=[...unique.values()].sort((a,b)=>b.base-a.base||Number(b.acts)-Number(a.acts));
      if(!candidates)routes.set(key,out);
      return out;
    }
    function solve(done,road,limit,stones=1,first=null,required=false){
      if(required&&!stones)return null;
      if(done===level.mask)return required?null:[];
      const left=mass(level.mask&~done);
      if(limit<1||left+Number(required)>limit*capacity)return null;
      const key=[done,roadKey(road),limit,stones,Number(required)].join('|');
      if(!first&&cache.has(key))return cache.get(key);
      let best=null;
      search:for(const cost of stones?[0,1]:[0]){
        for(const g of first?first(cost):transitions(road,cost)){
          // Only the original size of passengers leaves the waiting queue.
          if(left-g.base>(limit-1)*capacity)break;
          if(g.mask&done)continue;
          const rest=solve(done|g.mask,g.next,limit-1,stones-cost,null,required&&!cost);
          if(rest){best=[g.pack,...rest];break search}
        }
      }
      if(!first)cache.set(key,best);
      return best;
    }
    function hint(done=0,road=level.road,pinned=[],stones=1,required=false){
      if(required&&!stones)return null;
      if(done===level.mask)return required?null:[];
      if(pinned.filter(p=>p.evolved).length>stones)return null;
      const start=[];
      const first=pinned.length?cost=>start[cost]??=transitions(road,cost,enumerate(done,pinned,cost)):null;
      const left=level.mask&~done,max=idsOf(left).length;
      const extra=usedSlots(pinned)-mass(packMask(pinned));
      for(let n=Math.ceil((mass(left)+Math.max(extra,Number(required)))/capacity);n<=max;n++){
        // Prefer the evolution star only among plans with the same trip count.
        if(stones){
          const upgraded=solve(done,road,n,1,first,true);
          if(upgraded)return upgraded;
        }
        if(!required&&!evolved(pinned)){
          const base=solve(done,road,n,0,first);
          if(base)return base;
        }
      }
      return null;
    }
    // Review only. Keep distinct partitions and one replayable example per
    // evolution target. A partition can be possible with several targets.
    let summary;
    function optimal(){
      if(summary)return summary;
      const depth=hint().length,groups=new Set(),variants=new Map(),trail=[];
      function visit(done,road,upgrade,acts){
        const limit=depth-trail.length;
        if(!limit){
          const key=trail.map(packMask).sort((a,b)=>a-b).join();
          groups.add(key);
          if(!variants.has(upgrade))variants.set(upgrade,{keys:new Set(),plan:trail.slice(),acts});
          const entry=variants.get(upgrade);
          entry.keys.add(key);
          if(acts&&!entry.acts){entry.plan=trail.slice();entry.acts=true}
          return;
        }
        const left=mass(level.mask&~done);
        for(let cost=0;cost<=Number(upgrade<0);cost++)for(const g of transitions(road,cost)){
          if(left-g.base>(limit-1)*capacity)break;
          if(g.mask&done)continue;
          const id=cost?g.upgrade:upgrade,next=done|g.mask;
          if(!solve(next,g.next,limit-1,Number(id<0)))continue;
          trail.push(g.pack);
          visit(next,g.next,id,cost?g.acts:acts);
          trail.pop();
        }
      }
      visit(0,level.road,-1,false);
      summary={depth,count:groups.size,variants:[...variants].map(([id,v])=>({id,count:v.keys.size,plan:v.plan,acts:v.acts}))};
      return summary;
    }
    const pl={hint,solve,transitions,optimal};plans.set(level,pl);return pl;
  }
  // A score belongs to one completed attempt. Keep the source facts so
  // old saves and replays can be judged against the same solver target.
  function rateClear(stage,record){
    if(!Number.isSafeInteger(record?.runs)||record.runs<1)return null;
    const pl=planner(stage),target=pl.hint().length;
    const {runs}=record;
    // A pre-star save only contains the number of trips. Infer evolution
    // only if no unevolved plan could have achieved that record.
    const evolved=typeof record.evolved==='boolean'?record.evolved:
      runs>=target&&runs<(pl.hint(0,stage.road,[],0)?.length??Infinity);
    const goals=[true,evolved,runs===target];
    return {runs,evolved,target,goals,stars:goals.filter(Boolean).length};
  }
  function bestClear(previous,current){
    if(!previous||current.stars>previous.stars||
       current.stars===previous.stars&&current.runs<previous.runs)return current;
    return previous;
  }
  return {rateClear,bestClear,side,area,locked,capacity,bridgeLimit,finals,evolve,evolved,unit,usedSlots,grown,expansions,cells,corners,bit,form,options,creatures,terrain,stages,packMask,idsOf,mass,awake,order,free,check,travel,planner,roadKey};
})();
if(typeof module!=='undefined')module.exports=Cargo;
