// 《旅行箱逃走计划》 装箱只称重。坐标从左下角开始，每条黄带对应一排，最高一排固定。
(() => {
  'use strict';
  const items={
    passport:['护照',1,1,'#9dc4ed','绑在箱底，必须和你一起离开。'],
    camera:['相机',1,1,'#b7dbd8','固定在这里。今天专门记录你的狼狈。'],
    cake:['生日蛋糕',2,2,'#ffb2ad','两侧各 1 kg。完好带到出口，别撞坏奶油。'],
    soap:['肥皂',1,1,'#ffb5c3','与保温壶同排贴着甩出，肥皂水让箱子冲刺一段。'],
    book:['厚字典',3,1,'#ffa28a','同排紧挨哑铃一起甩出，重击持续两段。'],
    bottle:['保温壶',2,1,'#9ddbe3','与肥皂同排贴着甩出，能冲刺一段。'],
    shoe:['运动鞋',1,1,'#ffce82','和弹簧同排、紧挨着甩出，跳跃持续两段。'],
    dumbbell:['哑铃',4,2,'#b9b0e8','甩出时立刻砸开本段木箱。紧挨厚字典一起甩出，连击两段。'],
    spring:['弹簧',2,2,'#ffdc71','甩出时立刻蹬地起跳。紧挨运动鞋一起甩出，连跳两段。'],
    cola:['可乐',1,1,'#ff9784','甩出时立刻冲刺。紧挨薄荷糖一起甩出，连冲两段。'],
    mint:['薄荷糖',1,1,'#a4e3be','与可乐同排、紧挨着甩出，冲刺持续两段。'],
    fan:['小风扇',1,1,'#ffe08e','在箱内与电池上下或左右相邻，持续提供冲刺。'],
    cell:['电池',2,1,'#a9df8d','每段出发时紧贴风扇就能冲刺。掉出一件，下一段断电。'],
    balloon:['氦气球',-2,1,'#ffaea4','让所在一侧轻 2 kg。甩掉后浮力消失。'],
    pillow:['软枕头',1,1,'#a3cde6','甩出时立刻铺成软垫，护住轮子通过本段地刺。'],
    umbrella:['雨伞',2,2,'#9ee1d4','甩出时立刻撑开，借本段的风口滑翔。'],
    cat:['橘猫',2,1,'#ffcc80','不会掉。每次颠簸后跳到同排镜像空格。紧贴纸箱时不跳。'],
    box:['纸箱',1,1,'#f0c28b','甩完一排后，仍与纸箱上下左右紧贴的猫会原地蹲好。'],
    tape:['绑带',1,1,'#a0cfc8','出发时扣住右边相邻的单格行李。绑带甩掉后它仍留到终点。']
  };
  // 障碍物按从起点到出口排列。中间的空格是通道。
  const levels=[
    {title:'趁他洗澡',roads:['.CP','..B','P..','...'],
     stock:['soap','book','bottle','shoe','dumbbell'],initial:[['book',1,0],['bottle',3,0],['shoe',2,1]],
     hint:'看看椅子两边的空位。最先甩掉的那排只影响起步，其他排还会影响之后的方向。',goal:'绕开障碍，从正中的电梯溜走。',win:'他刚把头发打湿。你已经退房了。'},
    {title:'请勿打扰',roads:['PC.','JJJ','B.C','...'],
     stock:['spring','bottle','soap','shoe','book','dumbbell'],initial:[['bottle',3,0],['shoe',0,1]],
     hint:'第几排的弹簧，就在第几条黄带上起跳。越过矮栏后，剩下的行李会把你带向哪边？',goal:'越过橙色矮栏，进电梯。',win:'保洁员站在走廊尽头，认真数了一遍你的轮子。'},
    {title:'关门请当心',roads:['.C.','.PS','SSS','...'],
     stock:['cola','mint','bottle','book','soap','dumbbell'],initial:[['book',0,0],['bottle',2,2]],
     hint:'可乐会让箱子冲刺一段。如果紧挨着薄荷糖一起甩出，效果可以多撑一段。',goal:'想过蓝闸，得跑得够快。',win:'广播刚说完请勿奔跑。你只有轮子，问题不大。'},
    // 温室，四条黄带。两侧均有绕行机会，连续的效果要覆盖多次变道。
    {title:'风扇加班',roads:['SCS','B.C','.P.','PSB','...'],
     stock:['fan','cell','spring','book','soap','bottle'],initial:[['cell',3,1],['fan',1,2]],
     hint:'电池和风扇上下或左右紧贴就会供电。检查哪一件会先掉出去，后面的门也要速度。',goal:'让风扇持续供电，穿过两道蓝闸。',win:'温室少了一台风扇。兰花集体向你点了头。'},
    {title:'奶油保卫战',roads:['.CP','BJC','HPH','B.C','...'],
     stock:['spring','shoe','cola','mint','book','bottle'],initial:[['bottle',3,1],['book',0,0]],
     hint:'跳跃和冲刺可以同时生效。鞋子与弹簧挨着甩出时可以多跳一次。',goal:'保住蛋糕！跳跃加冲刺才能越过断桥。',win:'蛋糕完好无损。寿星还在温室里找你。'},
    {title:'小心地滑',roads:['PC.','B.P','SCS','C.B','...'],
     stock:['soap','bottle','shoe','book','dumbbell'],initial:[['bottle',2,0],['shoe',3,1]],
     hint:'肥皂和热水一起甩出，轮子就能提速。两件行李一起掉，左右的重量也会一起变。',goal:'用肥皂水冲过蓝闸。',win:'地面一尘不染。保洁员把你评为本月优秀员工。'},

    // 海滨，五条黄带。处理浮力和连击，安排途中短暂的平衡。
    {title:'力大出奇迹',roads:['.CP','CXB','PXC','.B.','C.P','...'],
     stock:['dumbbell','book','bottle','shoe','soap','spring'],initial:[['book',3,1],['bottle',0,1]],
     hint:'哑铃只能撞一次。一起甩出的字典够厚，能再补一记。直行时别忘了两边要一样重。',goal:'撞破两道木箱，绕开行李堆。',win:'救生员在岸边捡到一块木板。又捡到了十七块。'},
    {title:'轻装上阵',roads:['P.C','CBF','B.P','.CB','P.C','...'],
     stock:['balloon','pillow','book','bottle','shoe','soap'],initial:[['balloon',0,0],['pillow',1,1]],
     must:'balloon',hint:'气球让一侧变轻。它一飞走，这一侧反而变重。地刺需要枕头。',goal:'带上氦气球出发，用枕头垫过地刺。',win:'漏气声响了好一阵。还好，轮子是实心的。'},
    {title:'风口浪尖',roads:['.BP','CWB','PFB','.C.','B.P','...'],
     stock:['umbrella','pillow','book','bottle','balloon','soap'],initial:[['bottle',1,2],['pillow',2,0]],
     hint:'风口会掀翻箱子，雨伞能把这股风变成升力。枕头再轻也有重量，甩掉时会影响转向。',goal:'撑伞滑过风口，再垫过地刺。',win:'楼下有人打电话问，海景房包不包括飞行表演。'},

    // 火车，六条黄带。猫和绑带会让最后一段也有左右重量差。
    {title:'谁在挠我',roads:['.CP','BJC','C.P','PB.','B.C','PC.','...'],
     stock:['cat','spring','shoe','bottle','soap'],initial:[['cat',3,2],['shoe',3,1]],
     must:'cat',hint:'猫会抓牢内衬。甩完一排，它就想跳到同一排的镜像格，那里有人就不跳。最后一次颠簸也算。',goal:'带猫到电梯。小心它每次颠簸都换边。',win:'你逃了出来。猫觉得是它开了一路的车。'},
    {title:'纸箱诱惑',roads:['.BP','PSC','BSB','.CP','C.B','.PB','...'],
     stock:['cat','box','cola','mint','pillow','book'],initial:[['cat',2,2],['box',0,0]],
     must:'cat',hint:'猫先看纸箱还在不在。只要甩完行李后仍与纸箱上下或左右紧贴，它就不跳。',goal:'带猫穿过两道蓝闸，试试用纸箱安抚它。',win:'列车员问猫坐几等座。猫选了瓦楞纸。'},
    {title:'一本都不能少',roads:['B.P','.CP','BWC','.P.','C.B','.CB','...'],
     stock:['tape','book','dumbbell','bottle','balloon','spring','umbrella'],initial:[['book',3,1],['tape',0,0]],
     must:'book',keep:true,hint:'绑带只扣出发时右手边紧挨的一格。最后一条黄带过后，还在箱里的行李仍会让你变道。',goal:'把厚字典一直带进电梯。',win:'翻到“离家出走”，发现这一页折了个角。'},

    // 顶楼，七到八条黄带。复合障碍占用不同的时间窗口。
    {title:'飞箱破门',roads:['.PB','CKC','XXX','B.P','C.B','SPS','B.C','...'],
     stock:['dumbbell','spring','cola','book','mint','shoe','bottle','balloon'],initial:[['cola',0,1],['spring',2,1]],
     hint:'带栏木箱同时需要重击和跳跃。两格行李竖着放，跟下格所在排一起甩出。',goal:'连破两道木箱，再冲过蓝闸。',win:'酒店说只收一道门的钱。栏杆算赠品。'},
    {title:'请勿开窗',roads:['P.B','CB.','PJC','BC.','PCF','BWC','.P.','...'],
     stock:['tape','balloon','umbrella','pillow','book','shoe','spring','bottle'],initial:[['tape',0,0],['balloon',1,0],['book',1,2]],
     must:'balloon',keep:true,hint:'留住气球也就留住了浮力。想象箱内只剩固定行李和气球时，它会往哪边走。',goal:'留住氦气球，带它一起离开。',win:'电梯播报超重。气球深吸了一口气。'},
    {title:'携猫潜逃',roads:['.PC','BKP','HBC','P.B','CFP','BP.','P.B','CBW','...'],
     stock:['cat','spring','shoe','dumbbell','cola','umbrella','pillow','mint'],initial:[['cat',2,1],['shoe',1,1]],
     must:'cat',hint:'重击和冲刺在不同的地方用，跳跃却要连用两次。还得给最后的风口留把伞。',goal:'带猫闯过断桥和风口，逃离顶楼。',win:'主人终于在前台找到了你。猫已经用他的卡续住了三天。'}
  ];
  const obstacles={C:'扶手椅',P:'盆栽',B:'行李堆',J:'矮栏',S:'快关门',H:'断桥',X:'木箱',W:'风口',F:'地刺',K:'带栏木箱'};
  function locked(n){
    const y=levels[n].roads.length-1;
    return n===4?[{id:'cake',x:1,y,fixed:true}]:[{id:'passport',x:1,y,fixed:true},{id:'camera',x:2,y,fixed:true}];
  }
  const initial=n=>[...locked(n),...levels[n].initial.map(([id,x,y])=>({id,x,y}))];
  const dims=p=>p.rot?[1,items[p.id][2]]:[items[p.id][2],1];
  function cells(p){
    let [w,h]=dims(p),out=[];
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)out.push([p.x+i,p.y+j]);
    return out;
  }
  function at(list,x,y){return list.find(p=>cells(p).some(([i,j])=>i===x&&j===y))}
  function fits(list,p){
    const height=list.find(o=>o.fixed)?.y;
    return cells(p).every(([x,y])=>x>=0&&x<4&&y>=0&&y<height&&!at(list,x,y));
  }
  function place(list,p){
    if(!items[p.id]||list.some(a=>a.fixed&&a.id===p.id))return null;
    const rest=list.filter(a=>a.id!==p.id);
    if(fits(rest,p))return [...rest,p];
    // 同尺寸单格可交换；从物品架拖到占用格，将原物品收入物品架。
    const q=at(rest,p.x,p.y);
    if(!q||q.fixed||items[q.id][2]!==1||items[p.id][2]!==1)return null;
    const from=list.find(a=>a.id===p.id);
    const left=rest.filter(a=>a.id!==q.id);
    return from?[...left,p,{...q,x:from.x,y:from.y}]:[...left,p];
  }
  function weights(list){
    const v=[0,0];
    for(const p of list)for(const [x] of cells(p))v[+(x>=2)]+=items[p.id][1]/items[p.id][2];
    return v;
  }
  function pair(list,a,b){
    const p=list.find(o=>o.id===a),q=list.find(o=>o.id===b);
    return !!(p&&q&&cells(p).some(([x,y])=>cells(q).some(([i,j])=>Math.abs(i-x)+Math.abs(j-y)===1)));
  }
  // 唯一可在装箱时使用的方向信息，基于当前左右重量与当前车道。
  function steering(list,from=1){
    const [l,r]=weights(list);
    const lane=Math.max(0,Math.min(2,from+Math.sign(r-l)));
    return {l,r,from,lane,d:lane-from};
  }
  function required(n,list){
    const need=levels[n].must;
    return need&&!list.some(p=>p.id===need)?need:null;
  }
  function buckle(list){
    const strap=list.find(p=>p.id==='tape');
    const held=strap&&at(list,strap.x+1,strap.y);
    if(!held||items[held.id][2]!==1)return list.slice();
    return list.map(p=>p===held?{...p,secured:true}:p);
  }
  function impact(s,exit){
    if(exit&&s.lane!==1)return '错过电梯';
    if('CPB'.includes(s.kind))return '撞上了'+obstacles[s.kind];
    if('JHK'.includes(s.kind)&&!s.air)return '该跳的时候没跳';
    if('SH'.includes(s.kind)&&!s.fast)return '冲刺速度不够';
    if('XK'.includes(s.kind)&&!s.smash)return '没能撞碎木箱';
    if(s.kind==='W'&&!s.glide)return '被风口掀翻了';
    if(s.kind==='F'&&!s.soft)return '轮子扎穿了';
    return '';
  }
  function catStep(s){
    const cat=s.after.find(p=>p.id==='cat');
    if(!cat||cat.secured)return;
    if(pair(s.after,'cat','box')){s.cat='猫守着纸箱';return}
    const x=3-cat.x;
    if(at(s.after,x,cat.y)){s.cat='猫没地方跳';return}
    s.cat=x<2?'猫跳到了左边':'猫跳到了右边';
    s.catDx=x-cat.x;
    s.after=s.after.map(p=>p===cat?{...p,x}:p);
  }
  // 段初锁定方向和风扇供电。压过黄带时甩出本排，立即带着效果过障碍。
  // 连击包含触发段。甩出后的重量和猫的位置从下一次转向开始使用。
  function* journey(n,board){
    const level=levels[n];
    if(required(n,board))throw Error('缺少必带行李');
    let list=buckle(board),lane=1,jump=0,boost=0,hit=0;
    for(let i=0;i<level.roads.length;i++){
      const fan=pair(list,'fan','cell');
      const s={i,list,...steering(list,lane),fan,drop:[],after:list};
      const exit=i===level.roads.length-1;
      lane=s.lane;s.kind=level.roads[i][lane];
      if(!exit){
        s.drop=list.filter(p=>!p.fixed&&!p.secured&&p.id!=='cat'&&p.y===i);
        s.after=list.filter(p=>!s.drop.includes(p));
        catStep(s);
      }
      const has=id=>s.drop.some(p=>p.id===id);
      if(has('spring'))jump=s.kick=pair(s.drop,'spring','shoe')?2:1;
      if(has('cola'))boost=s.fizz=pair(s.drop,'cola','mint')?2:1;
      if(pair(s.drop,'bottle','soap')){s.suds=true;boost=Math.max(boost,1)}
      if(has('dumbbell'))hit=s.strike=pair(s.drop,'dumbbell','book')?2:1;
      s.air=jump>0;s.fast=boost>0||fan;s.smash=hit>0;
      s.glide=s.canopy=has('umbrella');s.soft=s.cushion=has('pillow');
      s.fail=impact(s,exit);
      if(level.keep&&has(level.must)){
        s.lost=level.must;s.fail=items[level.must][0]+'掉了';
      }
      yield s;
      if(s.fail||exit)return;
      jump=Math.max(0,jump-1);boost=Math.max(0,boost-1);hit=Math.max(0,hit-1);
      list=s.after;
    }
  }
  window.Pack={levels,items,obstacles,initial,dims,cells,at,fits,place,weights,pair,steering,required,journey};
})();
