(() => {
'use strict';
const $=id=>document.getElementById(id);
const {levels,items,obstacles,initial,dims,place,steering,required,journey}=Pack;
const W=117,start=534;
let H=96,tiers=4,bumps=3,rows=[],track=[],camera=-1;
const zones=['酒店长廊','花卉温室','海滨客房','卧铺列车','星夜顶楼'];
const drafts=levels.map((_,i)=>initial(i)),won=new Set();
let n=0,mode='edit',choice=null,press=null,zoom=1,pose='',anim=0,lastFail=null;
const level=()=>levels[n],layout=()=>drafts[n];
const first=Number(new URLSearchParams(location.search).get('level'));
if(Number.isInteger(first)&&first>=1&&first<=levels.length)n=first-1;
const number=i=>String(i+1).padStart(2,'0');
const saveKey='pack-run.hotel.15.v2';
try{
  const prev=localStorage.getItem('pack-run.hotel.15.v1');
  const passed=JSON.parse(localStorage.getItem(saveKey) || JSON.stringify((JSON.parse(prev)||[]).filter(i=>i<3)));
  if(Array.isArray(passed))passed.forEach(k=>{if(Number.isInteger(k)&&levels[k])won.add(k)});
}catch{}
const warnings={
  J:'压到这条黄带时甩出弹簧，就能跳过前面的矮栏。',
  S:'蓝闸需要冲刺。可乐、肥皂水或通电的小风扇都能提速。',
  H:'紫色断桥需要在同一段内跳跃并冲刺。',
  X:'有裂缝的木箱可以撞碎。哑铃甩出后会发动重击。',
  W:'普通跳跃会被吹翻。甩出雨伞让箱子借风滑翔。',
  F:'尖刺会扎穿轮子。用软枕头铺出缓冲垫。',
  K:'木箱上还有矮栏。要同时重击和跳跃。'
};
function resize(){
  $('game').classList.toggle('stack',innerWidth/innerHeight<1.04);
  zoom=Math.min(innerWidth/$('game').offsetWidth,innerHeight/$('game').offsetHeight);
  $('game').style.transform='translate(-50%,-50%) scale('+zoom+')';
  $('game').style.visibility='visible';
}
window.addEventListener('resize',resize);
for(const b of document.querySelectorAll('[data-i]'))b.insertAdjacentHTML('afterbegin',ico(b.dataset.i));
$('logo').innerHTML=caseArt('logo');
const sound=TravelAudio.effect;
function header(){
  $('title').innerHTML='<b>'+number(n)+'<small>/ '+levels.length+'</small></b>'+level().title+(won.has(n)?ico('check'):'')+'<i></i>';
  $('prev').disabled=n===0||mode==='play';$('next').disabled=n===levels.length-1||mode==='play';
  $('title').disabled=mode==='play';
}
function text(a,b){$('info').innerHTML='<strong>'+a+'</strong>'+b}
function itemTip(id){
  const options=level().stock;
  const whenMissing={
    dumbbell:['book','甩出时立刻砸开本段木箱。'],
    spring:['shoe','甩出时立刻蹬地，跳过本段矮栏。'],
    cola:['mint','甩出时立刻冲刺，持续一段。'],
    bottle:['soap','满满 2 kg 热水，甩掉后这一侧会变轻。'],
    book:['dumbbell','小小一格重 3 kg，用来压住一侧。'],
    soap:['bottle','只占一格，用来微调一侧的重量。'],
    shoe:['spring','一只鞋重 1 kg，方便微调重心。'],
    cat:['box','不会掉。每次甩完行李，跳到同一排的镜像格。被占就不跳。']
  }[id];
  return whenMissing&&!options.includes(whenMissing[0])?whenMissing[1]:items[id][4];
}
function details(id){
  const [label,kg,w]=items[id],tip=itemTip(id);
  text(label+' · '+kg+' kg'+(w===2&&id!=='cake'?'　占两格，按 R 旋转':'')+(id===level().must?(level().keep?'　保留到终点':'　必带'):''),tip);
}
function defaultTip(){
  if(mode==='play')return;
  if(choice)return details(choice.id);
  if(lastFail)return text('上次 · '+lastFail.fail+'（第 '+(lastFail.i+1)+' 段）',remedy(lastFail));
  if(n===1)return text(level().goal,'第几排的弹簧，就在第几条黄带上起跳。');
  text(level().goal,n===0?'拖动行李。每段向重的一侧挪一条道，等重就直行。':'悬停查看物品和障碍。拖动装箱，右键取出。');
}
const badge=id=>'<span class="mass">'+items[id][1]+'<small>kg</small></span>';
function gridPos(p){
  const [w,h]=dims(p);
  return 'left:'+(p.x*W+4)+'px;top:'+((tiers-p.y-h)*H+3)+'px;width:'+(w*W-8)+'px;height:'+(h*H-6)+'px;';
}
function drawGrid(list,index=-1){
  $('numbers').innerHTML=Array.from({length:tiers},(_,k)=>bumps-k).map(y=>'<div class="number '+(index===y&&y<bumps?'active':'')+'">'+(y===bumps?ico('lock'):y+1)+'</div>').join('');
  $('slots').innerHTML=Array.from({length:tiers*4},(_,k)=>{
    const belt=k===0||k===3;
    return '<div class="slot '+(belt?'belt':'')+'">'+ico(belt?'lock':'plus')+'</div>';
  }).join('');
  $('packed').innerHTML=list.map(p=>'<div class="piece'+(p.fixed?' fixed':'')+(p.rot?' tall':'')+(choice?.id===p.id?' chosen':'')+'" data-id="'+p.id+'" aria-label="'+items[p.id][0]+'" style="'+gridPos(p)+'--tile:'+items[p.id][3]+'">'+CaseGoods[p.id]+badge(p.id)+(p.fixed||p.secured?'<span class="pin">'+ico('lock')+'</span>':'')+'</div>').join('');
}
function drawWeight(list,from=1){
  const {l,r,d}=steering(list,from);
  $('leftWeight').innerHTML='左 <strong>'+l+'</strong><small>kg</small>';
  $('rightWeight').innerHTML='<strong>'+r+'</strong><small>kg</small> 右';
  $('leftWeight').classList.toggle('heavy',l>r);$('rightWeight').classList.toggle('heavy',r>l);
  $('direction').textContent=d===0?(l===r?'↑ 直行':'↑ 贴边直行'):d<0?'← 左移':'右移 →';
  $('scale').firstElementChild.style.left=(50+Math.max(-44,Math.min(44,(r-l)*10)))+'%';
}
function drawTray(){
  $('tray').innerHTML=level().stock.map(id=>{
    const packed=layout().some(p=>p.id===id);
    return '<div class="stock '+(packed?'stowed ':'')+(choice?.id===id?'chosen':'')+'" data-id="'+id+'" aria-label="'+items[id][0]+(packed?'已装箱':'')+'" style="--tile:'+items[id][3]+'">'+CaseGoods[id]+(packed?'<span class="pin">'+ico('check')+'</span>':badge(id))+items[id][0]+'</div>';
  }).join('');
  $('rotate').hidden=!choice||items[choice.id][2]===1;
}
const half=y=>216+(y-70)*82/490,center=(lane,y)=>360+(lane-1)*2*half(y)/3;
function decorate(){
  tiers=level().roads.length;
  bumps=tiers-1;
  H=384/tiers;
  const shell=$('case');
  shell.style.setProperty('--tiers',tiers);
  shell.classList.toggle('compact',tiers>=6);
  shell.classList.toggle('dense',tiers>=8);
  $('tray').classList.toggle('compact',level().stock.length>=7);
  $('zipText').textContent='从下往上甩行李  ·  '+bumps+' 条减速带  ·  '+(tiers*4)+' 格';
  $('backdrop').innerHTML=hotelArt(n+1);
  let bands='',obs='';
  track=level().roads.slice(0,-1).map((road,i)=>{
    bands+='<g id="band'+i+'"><rect x="-250" y="-7" width="500" height="14" rx="5" fill="url(#bumps)" stroke="#272237" stroke-width="2.5"/><path d="M-245-4H245" stroke="#fff2b5" opacity=".7" stroke-width="2"/><g class="badge"><circle r="16" fill="#ffca46" stroke="#25233a" stroke-width="3"/><text y="7" text-anchor="middle" font-family="Arial" font-weight="900" font-size="21" fill="#25233a">'+(i+1)+'</text></g></g>';
    const props=[];
    [...road].forEach((c,lane)=>{
      if(c==='.')return;
      const id='prop'+i+lane;
      props.push({id,lane,wide:'JHSXWFK'.includes(c)});
      obs+='<div class="prop" id="'+id+'" data-kind="'+c+'" aria-label="'+obstacles[c]+'，第 '+(i+1)+' 条减速带">'+obstacleArt(c)+'</div>';
    });
    return {props};
  });
  $('bands').innerHTML='<svg viewBox="0 0 720 560" width="100%" height="100%"><defs><pattern id="bumps" width="30" height="16" patternUnits="userSpaceOnUse" patternTransform="skewX(-32)"><rect width="30" height="16" fill="#ffca3a"/><rect width="11" height="16" fill="#353043"/></pattern></defs>'+bands+'</svg>';
  $('objects').innerHTML=obs;
  track.forEach((row,i)=>{
    row.el=$('band'+i);
    row.badge=row.el.querySelector('.badge');
    row.props.forEach(p=>p.el=$(p.id));
  });
  camera=-1;
  frameTrack(0);
}
// 装箱时可看全程。跑动时近处的减速带从镜头下方退出，剩余路段逐渐展开。
function frameTrack(progress){
  const cam=Math.min(progress,bumps-3);
  if(cam===camera)return;
  camera=cam;
  const left=bumps-camera,compression=Math.min(1,(left-3)/3);
  const base=412+compression*17,top=199-compression*56,gap=(base-top)/(left-1);
  rows=track.map(({el,badge,props},i)=>{
    const y=base-(i-camera)*gap;
    const obstacle=y-.27*gap;
    const h=half(y)-14,sy=Math.min(1,gap/73),sx=h/250;
    el.setAttribute('transform','translate(360 '+y+') scale('+sx+' '+sy+')');
    const badgeScale=Math.min(1,.78+gap/380);
    badge.setAttribute('transform','translate(-254 0) scale('+badgeScale/sx+' '+badgeScale/sy+')');
    for(const p of props){
      const w=Math.min((.79+y/1350)*(p.wide?118:103),gap*(p.wide ? .84 : .78));
      p.el.style.cssText='width:'+w+'px;height:'+w*10/11+'px;top:'+obstacle+'px;left:'+center(p.lane,obstacle)+'px';
    }
    return {band:y,obstacle,end:y-.54*gap};
  });
  rows.push({end:70});
}
function runner(x,y,p='idle',lean=0,lift=0,squash=1,fast=false){
  const w=(61+y*.101)*(1-Math.min(1,(bumps-camera-3)/4)*.21),h=w*134/152;
  if(pose!==p){pose=p;$('runner').innerHTML=caseArt(p)}
  $('runner').className=p+(fast?' fast':'');
  $('runner').style.cssText='width:'+w+'px;height:'+h+'px;left:'+(x-w/2)+'px;top:'+(y-h+4-lift)+'px;transform:rotate('+lean+'deg) scale('+(2-squash)+','+squash+')';
  $('shadow').style.cssText='width:'+w*.85+'px;left:'+x+'px;top:'+(y-2)+'px;opacity:'+(1-lift/125);
}
function refresh(){
  header();drawGrid(layout());drawTray();drawWeight(layout());$('info').dataset.hover='';
  $('flag').hidden=true;
  $('marker').innerHTML='';defaultTip();runner(360,start);
}
function controls(){
  const playing=mode==='play';
  $('game').classList.toggle('play',playing);header();
  for(const id of ['hint','help','clear','reset'])$(id).disabled=playing;
  $('launch').classList.toggle('abort',playing);
  $('launch').innerHTML=playing?ico('stop')+'停止逃跑':mode==='win'?ico('run')+(n<levels.length-1?'下一关':'回第一关'):mode==='lose'?ico('reset')+'调整行李':'开始逃跑'+ico('run');
}
function edit(){
  cancelAnimationFrame(anim);TravelAudio.running(false);frameTrack(0);mode='edit';press=null;choice=null;$('ghost').hidden=true;
  track.forEach(row=>row.el.classList.remove('active'));
  for(const el of document.querySelectorAll('.passed'))el.classList.remove('passed');
  $('result').hidden=true;$('particles').innerHTML='';controls();refresh();
}
function openLevel(k){
  if(k<0||k>=levels.length||mode==='play')return;
  n=k;lastFail=null;decorate();edit();sound('click');
}
$('prev').onclick=()=>openLevel(n-1);
$('next').onclick=()=>openLevel(n+1);
$('reset').onclick=()=>{drafts[n]=initial(n);lastFail=null;edit();sound('click')};
$('clear').onclick=()=>{drafts[n]=layout().filter(a=>a.fixed);lastFail=null;edit();sound('click')};


function gridAt(e){
  const rect=$('grid').getBoundingClientRect();
  const x=Math.floor((e.clientX-rect.left)/zoom/W),y=bumps-Math.floor((e.clientY-rect.top)/zoom/H);
  return x>=0&&x<4&&y>=0&&y<tiers?{x,y}:null;
}
function propose(cell){
  if(!choice||!cell||cell.y>=bumps)return;
  const [w,h]=dims(choice);
  const target={id:choice.id,rot:!!choice.rot,x:Math.min(4-w,cell.x),y:Math.min(bumps-h,cell.y)};
  // 右边被占用时也能抓住右半边放下横排物品。
  const board=place(layout(),target);
  if(!board&&w===2&&cell.x===target.x&&cell.x>0){
    const left={...target,x:cell.x-1},alt=place(layout(),left);
    if(alt)return {target:left,board:alt};
  }
  return {target,board};
}
function mark(cell){
  const move=propose(cell);
  $('marker').innerHTML=move?'<i class="'+(move.board?'':'bad')+'" style="'+gridPos(move.target)+'"></i>':'';

}
function commit(board){
  if(!board){sound('land');text('这里放不下','两格行李需要连着的空位。最上面一排已经锁好。');mark(null);return}
  drafts[n]=board;lastFail=null;choice=null;refresh();sound('place');
}
function remove(id){if(layout().some(p=>p.id===id&&!p.fixed))commit(layout().filter(p=>p.id!==id))}
function pick(id){
  const original=layout().find(p=>p.id===id);
  if(original?.fixed){details(id);return}
  choice={id,rot:!!original?.rot};sound('pick');drawGrid(layout());drawTray();details(id);
}
function rotate(){
  if(!choice||items[choice.id][2]===1||mode!=='edit')return;
  choice.rot=!choice.rot;sound('pick');
  if(press?.drag)mark(press.cell);
  else{
    const from=layout().find(p=>p.id===choice.id);
    if(from){
      const move=propose(from);
      if(move?.board){drafts[n]=move.board;lastFail=null;refresh()}
      else text('原位转不开','已换方向，点空格子放下它。');
    }else text(items[choice.id][0]+(choice.rot?' · 竖放':' · 横放'),'点箱内相邻的两格空位，按 R 再次旋转。');
  }
}
$('rotate').onclick=rotate;
function onBoardDown(e){
  if(mode==='play'||!$('modal').hidden||press)return;
  const cell=gridAt(e),id=e.target.closest('[data-id]')?.dataset.id;
  if(!cell&&!e.target.closest('#tray'))return;
  e.preventDefault();
  if(mode!=='edit')edit();
  if(e.button===2){if(id)remove(id);else{choice=null;refresh()}return}
  if(e.button!==0)return;
  if(cell?.y===bumps){if(id)details(id);else text('固定区','绑带内的行李不会被甩掉。');return}
  if(!id&&!choice)return;
  press={id,cell,startX:e.clientX,startY:e.clientY,grid:!!cell,drag:false,pointer:e.pointerId};
}
function movePointer(e){
  if(mode!=='edit'||!$('modal').hidden)return;
  const cell=gridAt(e);
  if(press){
    if(press.pointer!==e.pointerId)return;
    if(!press.drag&&press.id&&Math.hypot(e.clientX-press.startX,e.clientY-press.startY)>5){
      press.drag=true;
      if(choice?.id!==press.id)pick(press.id);
      $('ghost').innerHTML=CaseGoods[press.id];
      $('ghost').style.setProperty('--tile',items[press.id][3]);$('ghost').hidden=false;
    }
    if(press.drag){
      const r=$('game').getBoundingClientRect();
      $('ghost').style.left=(e.clientX-r.left)/zoom+'px';$('ghost').style.top=(e.clientY-r.top)/zoom+'px';
      if(press.cell?.x!==cell?.x||press.cell?.y!==cell?.y)mark(cell);
      press.cell=cell;
    }
  }else if(choice){
    const k=cell?cell.y*4+cell.x:-1;
    if(choice.over!==k){choice.over=k;mark(cell)}
  }else{
    const id=e.target.closest('[data-id]')?.dataset.id;
    const prop=e.target.closest('[data-kind]')?.dataset.kind;
    if($('info').dataset.hover===(id||prop||''))return;
    if(id)details(id);
    else if(prop)text(obstacles[prop],warnings[prop]||'这件家具不能跳过或撞碎。');
    else if($('info').dataset.hover)defaultTip();
    $('info').dataset.hover=id||prop||'';
  }
}
function endPress(e){
  if(!press||press.pointer!==e.pointerId)return;
  const p=press;press=null;$('ghost').hidden=true;
  const cell=gridAt(e);
  if(p.drag){
    if(cell)commit(propose(cell)?.board);
    else if(p.grid)remove(p.id);
    else{choice=null;refresh()}
  }else if(!p.grid&&p.id){
    if(choice?.id===p.id){choice=null;refresh()}else pick(p.id)
  }else if(choice&&p.grid){
    if(choice.id===p.id)remove(p.id);
    else commit(propose(p.cell)?.board);
  }else if(p.id)pick(p.id);
}
$('game').addEventListener('contextmenu',e=>e.preventDefault());
$('game').addEventListener('pointerdown',onBoardDown);
window.addEventListener('pointermove',movePointer);
window.addEventListener('pointerup',endPress);
window.addEventListener('pointercancel',()=>{if(press)edit()});
// 结算只解释已经发生的事，不求解剩余道路。
function remedy(s){
  if(s.lost)return '过黄带时，'+items[s.lost][0]+'被甩出去了。绑带只固定出发时紧贴在右边的单格物品。';
  if(s.i===bumps)return '最后一段左 '+s.l+' kg，右 '+s.r+' kg。箱子必须从中间进入电梯。';
  if(warnings[s.kind]){
    const missing={J:'跳跃',H:'跳跃和冲刺',K:'重击和跳跃',S:'冲刺',X:'重击',F:'软垫',W:'滑翔'};
    if(s.kind==='K'&&s.air)missing.K='重击';
    if(s.kind==='K'&&s.smash)missing.K='跳跃';
    if(s.kind==='H'&&s.air)missing.H='冲刺';
    if(s.kind==='H'&&s.fast)missing.H='跳跃';
    return '遇到'+obstacles[s.kind]+'时缺少'+missing[s.kind]+'。第 '+(s.i+1)+' 排的道具会在这一段生效。';
  }
  if(s.air&&'CPB'.includes(s.kind))return '已经起跳，但'+obstacles[s.kind]+'太高了。要从旁边绕开。';
  return '这段左 '+s.l+' kg，右 '+s.r+' kg。'+(s.from===s.lane?'箱子直行。':s.d<0?'箱子向左变道。':'箱子向右变道。');
}
// 抵达本段黄带的这一帧，同时甩出、亮起技能、播放起跳和冲刺音效。
function eject(s,x,y){
  const fx=$('particles');
  const prop=s.glide?'umbrella':s.soft?'pillow':s.smash?'dumbbell':'';
  // 弹簧留在轮下压缩、回弹。撑开的伞、软垫和哑铃直接跟随箱子。
  let html=s.drop.filter(p=>p.id!=='spring'&&p.id!==prop).map((p,k)=>
    '<i style="left:'+x+'px;top:'+(y-25)+'px;--dx:'+((k%2?1:-1)*(68+32*k))+'px">'+CaseGoods[p.id]+'</i>').join('');
  if(s.air)html+='<div id="takeoff">'+CaseGoods.spring+'</div>';
  if(prop)html+='<div id="equipped" class="'+prop+'">'+CaseGoods[prop]+'</div>';
  const effects=[s.air&&(s.kick===2?'连跳两段':s.kick?'弹簧起跳':'连跳'),s.fast&&(s.fizz===2?'连冲两段':s.suds?'肥皂水冲刺':'冲刺'),s.smash&&(s.strike===2?'连击两段':'重击'),s.glide&&'开伞',s.soft&&'软垫'].filter(Boolean);
  if(effects.length){
    const labelX=s.lane===0?x+129:x-129;
    html+='<span class="pop" style="left:'+labelX+'px;top:'+(y-42)+'px">'+effects.join(' ＋ ')+'</span>';
  }
  fx.innerHTML=html;
  drawGrid(s.after,s.i);
  // 转向已由段初的重量决定。此处显示剩余重量，过障碍后再显示新方向。
  drawWeight(s.after,s.lane);
  $('direction').textContent=effects.length?effects[0]:'过黄带';
  if(s.catDx){
    const cat=$('packed').querySelector('[data-id="cat"]');
    cat?.animate([{transform:'translateX('+(-s.catDx*W)+'px)'},{transform:'translate('+(-s.catDx*W/2)+'px,-29px) rotate(10deg)'},{transform:'none'}],{duration:420,easing:'ease-out'});
  }
  sound(s.drop.length?'drop':'land');
  if(s.air)sound('jump');
  if(s.fast)sound('boost');
  $('flag').innerHTML=(s.air?ico('jump')+'跳跃 ':'')+(s.fast?ico('bolt'):'')+'第 '+(s.i+1)+' / '+tiers+' 段';
  const fallen=s.drop.length?'甩出'+s.drop.map(p=>items[p.id][0]).join('、'):'这一排没有东西掉下来';
  text('第 '+(s.i+1)+' 条黄带'+(effects.length?' · '+effects.join(' ＋ '):''),fallen+(s.cat?'。'+s.cat:''));
}
function showGear(s,x,y,lift,t){
  const spring=$('takeoff');
  if(spring){
    // 底座钉在黄带上。上沿紧跟刚离地的轮子，随后收回。
    spring.style.left=center(s.lane,rows[s.i].band)+'px';
    spring.style.top=(rows[s.i].band+8)+'px';
    spring.style.transform='translate(-50%,-100%) scaleY('+(.2+Math.min(1,t/.17)*.94)+')';
    spring.style.opacity=Math.max(0,Math.min(1,(.43-t)*6));
  }
  const eq=$('equipped');
  if(eq){
    eq.style.left=(x+(s.smash&&!s.glide&&!s.soft?34:0))+'px';
    eq.style.top=(y-lift-(s.glide?(.08*y+64):s.soft?1:28))+'px';
  }
}
function finish(s){
  $('flag').hidden=true;
  track.forEach(row=>row.el.classList.remove('active'));
  TravelAudio.running(false);const ok=!s.fail;mode=ok?'win':'lose';if(ok)sound('win');
  if(ok){won.add(n);try{localStorage.setItem(saveKey,JSON.stringify([...won]))}catch{}}else lastFail=s;
  controls();
  const result=$('result');
  result.innerHTML=caseArt(ok?'win':'crash')+'<h2>'+(ok?(n===4?'蛋糕安全，逃跑成功！':'逃跑成功！'):'第 '+(s.i+1)+' 段 · '+s.fail)+'</h2><p>'+(ok?level().win:remedy(s))+'</p>'+(ok?'<button id="again">再跑一次</button><button class="primary" id="advance">'+(n===levels.length-1?'回到第一关':'下一关')+ico('right')+'</button>':'<button id="again">再跑一次</button><button class="primary" id="advance">'+ico('bag')+'调整行李</button>');
  result.hidden=false;
  $('again').onclick=()=>{edit();run()};$('advance').onclick=action;
  drawGrid(layout());drawWeight(layout());drawTray();
  text(ok?(n===levels.length-1?'旅行团少了一件行李。':'行李箱已溜进电梯。'):'摆放已保留',ok?'可以继续挑战，也可以换一种摆法。':'点调整行李，或直接在左边挪动物品。');
}
function run(){
  if(press)return;
  const absent=required(n,layout());
  if(absent){
    choice=null;refresh();text('落下了'+items[absent][0],'本关要带上'+items[absent][0]+(level().keep?'，一路带进电梯。':'才能出发。'));sound('land');return;
  }
  choice=null;lastFail=null;mode='play';refresh();controls();TravelAudio.running(true);sound('launch');
  const trip=journey(n,layout());
  let startAt=performance.now(),s,approach,cross,exit,triggered,last;
  function begin(t){
    s=trip.next().value;
    exit=s.i===bumps;
    startAt=t;triggered=false;
    // 先按段初重量变道。冲刺从压带的那一刻才加速，不能提前越过障碍。
    approach=exit?(s.fast?670:990):Math.max(580,820-38*(bumps-3));
    cross=exit?0:s.fast?480:s.air||s.glide?860:710;
    TravelAudio.roll(approach,exit&&s.fast);
    track.forEach((row,i)=>row.el.classList.toggle('active',s.i===i));
    drawGrid(s.list,s.i);drawWeight(s.list,s.from);
    $('particles').innerHTML='';
    $('flag').hidden=false;
    $('flag').textContent='第 '+(s.i+1)+' / '+tiers+' 段';
    text('第 '+(s.i+1)+' 段 · '+(s.d===0?'直行':s.d<0?'向左变道':'向右变道'),
      '左 '+s.l+' kg　右 '+s.r+' kg'+(s.fan?'　风扇已通电':''));
  }
  function end(t,x,y,lift=0){
    last={t,x,y,lift};
    $('particles').innerHTML='';
    if(s.fail){
      $('hall').animate([{transform:'translateX(0)'},{transform:'translateX(-10px)'},{transform:'translateX(7px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}],280);
      sound('crash');
    }
  }
  function frame(t){
    if(mode!=='play')return;
    if(last){
      const u=Math.min(1,(t-last.t)/460);
      const bounce=last.lift?last.lift*(1-u*u):21*Math.sin(Math.PI*u);
      runner(last.x,last.y+(s.fail?25*u:0),s.fail?'crash':'win',(s.fail?26:-12)*Math.sin(Math.PI*u),bounce,1-.12*Math.sin(2*Math.PI*u));
      if(t-last.t>=620){finish(s);return}
    }else{
      const dt=Math.max(0,t-startAt);
      const move=Math.min(1,dt/approach),ease=move*move*(3-2*move);
      // 掉帧时也保留完整的触发帧，避免直接从抵达黄带跳到撞击。
      if(!exit&&!triggered&&move===1)startAt=t-approach;
      const u=exit?0:Math.min(1,Math.max(0,(t-startAt-approach)/cross));
      frameTrack(s.i+.5*(move+u));
      const row=rows[s.i],y0=s.i?rows[s.i-1].end:start;
      const target=exit?row.end:row.band;
      const x0=center(s.from,y0),x1=center(s.lane,target);
      if(!exit&&move===1&&!triggered){
        triggered=true;
        eject(s,x1,target);
        TravelAudio.roll(cross,s.fast);
      }
      if(!triggered){
        const x=x0+(x1-x0)*ease,y=y0+(target-y0)*move;
        const lean=17*s.d*Math.sin(Math.PI*move)+Math.sin(dt*.025)*3;
        const lift=exit&&s.air?64*Math.sin(Math.PI*move):Math.abs(Math.sin(dt*.018))*4;
        runner(x,y,exit&&s.air?'jump':'run',lean,lift,1+.038*Math.sin(dt*.036),exit&&s.fast);
        if(exit&&move===1)end(t,x,y);
      }else{
        const y=row.band+(row.end-row.band)*u,x=center(s.lane,y);
        const arc=4*u*(1-u);
        const lift=s.air?80*arc:s.glide?44*arc:10*Math.sin(Math.PI*Math.min(1,u*2.8));
        const squash=1-.17*Math.max(0,1-u*9)+.08*Math.sin(2*Math.PI*u);
        runner(x,y,s.air||s.glide?'jump':'run',Math.sin(u*2*Math.PI)*5,lift,squash,s.fast);
        showGear(s,x,y,lift,u);
        if(s.lost||(y<=row.obstacle&&s.fail)){
          end(t,x,y,lift);
        }else if(y<=row.obstacle&&s.kind!=='.'){
          const obstacle=$('prop'+s.i+s.lane);
          if(!obstacle.classList.contains('passed')){
            obstacle.classList.add('passed');
            if(s.kind==='X'||s.kind==='K')sound('smash');
          }
        }
        if(u===1&&!last)begin(t);
      }
    }
    anim=requestAnimationFrame(frame);
  }
  begin(startAt);
  anim=requestAnimationFrame(frame);
}
function action(){
  if(press||!$('modal').hidden)return;
  if(mode==='win')openLevel((n+1)%levels.length);
  else if(mode==='edit')run();
  else edit();
}
$('launch').onclick=action;


function modal(which){
  if(mode==='play'||press)return;
  const select=which==='levels',hint=which==='hint';
  $('modal').classList.toggle('select',select);
  $('modal').classList.toggle('catalog',hint&&level().stock.length>=7);
  $('modalTitle').textContent=select?'选择关卡':hint?'物品提示 · '+level().title:'旅行箱逃走计划 · 玩法';
  if(select){
    $('explain').innerHTML=zones.map((label,k)=>
      '<h3>'+label+'</h3><div class="floor">'+levels.slice(k*3,k*3+3).map((l,j)=>{
        const i=k*3+j;
        return '<button data-level="'+i+'" class="'+(n===i?'active':'')+'"><b>'+number(i)+(won.has(i)?ico('check'):'')+'</b>'+l.title+'<small>'+(l.roads.length-1)+' 条带</small></button>';
      }).join('')+'</div>').join('');
  }else if(hint){
    $('explain').innerHTML='<p><b>'+level().goal+'</b><br>'+level().hint+'</p><div class="list">'+level().stock.map(id=>'<div>'+CaseGoods[id]+'<span><b>'+items[id][0]+'　'+items[id][1]+' kg</b><br>'+itemTip(id)+'</span></div>').join('')+'</div>';
  }else{
    $('explain').innerHTML=
      '<p><b>逃进中间的电梯。</b><br>装箱时只看左右重量和当前方向。出发后，每段向重的一侧挪一条道。两边一样重就直行，到边上就贴边走。</p>'+
      '<p><b>先转向，再过黄带，最后过障碍。</b><br>从下往上数，过第几条黄带就甩出第几排。剩余重量决定下次转向。两格行李平分重量，竖放时跟下格一起掉。最上排固定。</p>'+
      '<p><b>甩出去，立刻生效。</b><br>第 2 排的弹簧会在第 2 条黄带上把箱子弹起来。和运动鞋紧挨着一起甩出，还能再跳一段。点提示查看本关物品。</p>'+
      '<p><b>鼠标或触屏</b><br>拖动行李，或先点物品再点格子。单格行李可交换。右键或连点两次取出，按 R 旋转两格行李。空格出发或停止，点击顶部关名选关。</p>';
  }
  $('understood').textContent=select?'返回':mode==='edit'?'继续装箱':'知道了';
  $('modal').hidden=false;
  sound('click');
}
$('explain').onclick=e=>{
  const btn=e.target.closest('button[data-level]');
  if(!btn)return;
  $('modal').hidden=true;openLevel(Number(btn.dataset.level));
};
$('hint').onclick=()=>modal('hint');$('help').onclick=()=>modal('help');$('title').onclick=()=>modal('levels');
$('understood').onclick=$('close').onclick=()=>{$('modal').hidden=true;sound('click')};
$('modal').onclick=e=>{if(e.target===$('modal'))$('close').click()};
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  if(!$('modal').hidden){
    if(e.code==='Escape'||e.code==='Space'){e.preventDefault();$('close').click()}
    if(e.code==='Tab'){
      const opts=Array.from($('modal').querySelectorAll('button'));
      const i=opts.indexOf(document.activeElement);
      e.preventDefault();opts[(i+(e.shiftKey?-1:1)+opts.length)%opts.length].focus();
    }
    return;
  }
  if(e.code==='Space'){e.preventDefault();action()}
  if(e.code==='Escape'){edit()}
  if(e.code==='KeyR')rotate();
});
decorate();edit();resize();
})();
