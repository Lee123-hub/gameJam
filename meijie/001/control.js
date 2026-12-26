const root=document.getElementById('viewport');

const go=(p,label,shape,cl='')=>jump(p,icon(shape)+label,cl);
const led='<i class="led"></i>';
const sectionTitle=(ico,str,small='')=>`<h3>${icon(ico)}${str}<span>${small}</span></h3>`;
const {live,track}=Demo;
const meters=()=>`<div class="hud2">
 <div class="brand" role="img" aria-label="${jamCopy.title} · ${jamCopy.english}">${icon('rocket')}<div>No refunds，<span>thanks</span><strong>${jamCopy.title}</strong></div></div>
 <div class="meter funding">
   <span class="readout">${badge('coin')}<b class="digits" data-live="cash">${fmt(Live.state.cash)}</b><small>可用经费</small></span>
   <span class="nextGrant"><span>下笔拨款</span><b class="digits" data-live="until">00:15</b><strong>+¥${live('next')}</strong></span>
   <span class="receiptNote" hidden></span>
 </div>
 <div class="meter science">
   <span class="readout">${icon('data')}<b class="digits" data-live="data">0</b><span class="limit">/ ${live('goal')}</span><small data-live="rate"></small></span>
   <span class="bonusRow"><span>科研升级</span>${track}<strong>${badge('gift')}${live('tier')}</strong></span>
 </div>
 <div class="meter goal">${icon('flag')}<em>累计登月</em><div class="goalbar" style="width:153px">${Array.from({length:missionRules.landings},(_,i)=>`<i style="flex:1;min-width:0" class="${i<Live.state.landed?'ok':''}"></i>`).join('')}</div><b class="digits"><span data-live="landed">0</span><small>/ ${missionRules.landings}</small></b></div>
 <div class="meter clock">${icon('time')}<b class="digits" data-live="mission">${clock(missionRules.seconds)}</b></div>

</div>`;

const phasePanel=`<aside class="phase11" aria-label="月球动态">
 <div class="phaseTitle"><strong></strong><span></span></div>
 <i class="stageMeter" role="progressbar" aria-label="当前阶段进度" hidden></i>
 <small></small>
 <div class="fatigue" hidden>疲劳<i role="meter" aria-label="月球疲劳" aria-valuemin="0" aria-valuemax="100"></i><b></b></div>
 <em></em>
</aside>`;
let page='start',ticket=0,selectedLot=indices('lot')[0]??-1,selectedPad=-1,facility='pad',cargo='sat',period=15;
// A replacement on the same lot has a new plan object. It never inherits pending edits.
const planDrafts=new WeakMap();
const editorSlots=()=>page==='build'?indices('lot'):pads;
const oneSlot=()=>page==='build'?'仅一块空地，无法切换':'仅一座发射台，无法切换';
const draftedPads=()=>pads.filter(i=>planDrafts.has(Live.state.plans[i]));
function slotButton(step){
 const key=step<0?'Q':'E',disabled=editorSlots().length<2;
 const label=disabled?oneSlot():(step<0?'上一':'下一')+(page==='build'?'块空地':'座发射台');
 return `<button type="button" data-move="${step}" aria-label="${label}" title="${label}" aria-keyshortcuts="${key}" ${disabled?'disabled':''}>${keycap(key)}</button>`;
}
function editorHint(){
 const target=editorSlots().length<2?oneSlot():page==='build'?'切换地块':'切换发射台';
 const dirty=page==='plan'?draftedPads():[];
 return `<div class="inputStrip">${navigation('WS','上下移动')+navigation('AD','左右选择')}
 <span>${slotButton(-1)}${slotButton(1)} ${target}</span>
 ${dirty.length?'<span class="pendingPads">未保存 '+dirty.map(num).join('、')+' 号 · 只提交本台</span>':''}</div>`;
}
let countdown=null,choice=0,stamp=0;
const coolETA=left=>left-Math.min(left/2,Math.max(0,Live.state.coolUntil-Live.state.seconds));
const buildETA=left=>left-Math.min(left/2,Math.max(0,Live.state.buildUntil-Live.state.seconds));
const nextDelay=p=>Live.eta(p);
const timing=sat=>{
 const list=pads.filter(i=>satPads.includes(i)===sat).map(i=>Live.state.plans[i]);
 const active=list.filter(p=>!p.paused);
 if(!list.length)return '尚未安排';
 if(!active.length)return '已暂停发射';
 return new Set(active.map(p=>p.period)).size>1?'分台排期':'每 '+active[0].period+' 秒一'+(sat?'发':'艘');
};
const leftQueue=()=>`<aside class="rail leftRail">
 ${sectionTitle('rocket','发射调度',pads.length+' 台')}
 <button class="resource" data-to="plan" ${pads.length?'':'disabled'}>${part('lander')}<div><b>登月舱</b><span>${timing(false)}</span></div><strong>×${pads.length-satPads.length}</strong></button>
 <button class="resource" data-to="plan" ${pads.length?'':'disabled'}>${part('sat')}<div><b>绕月卫星</b><span>${timing(true)}</span></div><strong>×${satPads.length}</strong></button>
 <div class="sidefoot"><label>${led}剩余空地</label><b>${indices("lot").length} 块</b></div>
 </aside>`;
const bottomHud=()=>panelMode()
 ? `<div class="foot">${editorHint()}</div>`
 : `<div class="foot">
 ${tutorial}<nav>
 ${go('build','建造','build','navKey')}
 <button class="navKey primary" data-to="plan" ${pads.length?'':'disabled'}>${icon('rocket')}发射排期</button>
 <button data-to="pause" class="navKey pauseKey9">${page==='pause'?icon('next')+'继续':icon('pause')+'暂停'}</button>
 </nav>
</div>`;

const isEnd=()=>page==='win'||page==='lose';
const panelMode=()=>page==='build'||page==='plan';
const yen=n=>'¥'+n.toLocaleString('en-US');
const pointer='<i class="cursor" aria-hidden="true"><svg viewBox="0 0 21 16" shape-rendering="crispEdges"><path fill="#2c1f3c" d="M0 4h2V2h2V1h9v1h2v2h5v1h1v4h-1v1h-6v4h-2v1H5v-1H2v-2H0Z"/><path fill="#f5c580" d="M1 5h3v6H1Z"/><path fill="#fff1d7" d="M5 3h7v1h2v1h5v3h-9v1h3v2h-3v1h2v1H6v-1H5Z"/><path fill="#c98e7e" d="M5 10h1v2h4v1H6v-1H5ZM5 4h1v3H5Zm7 3h7v1h-7Z"/><path fill="#3a233d" d="M7 6h4v1H7Zm3-1h1v2h-1ZM7 9h3v1H7Z"/></svg></i>';
const pick=id=>'<span class="tick">'+icon('check')+'</span>';
function panelHead(build){
 const title=build?'基地扩建':'发射排期', id=build?selectedLot:selectedPad;
 return `<header class="dockHead">${icon(build?'build':'rocket')}<h2>${title}</h2>
 <div class="place">${slotButton(-1)}
 <strong aria-live="polite">${num(id)} 号${build?'地块':'发射台'}</strong>${slotButton(1)}</div>
</header>${edge}`;
}
const blueprint=type=>`<span class="blueprint bp-${type}"><i></i>${part(type)}</span>`;
function structure(id,name,info,sub,price){
 return `<button data-building="${id}" class="asset facility ${facility===id?'chosen':''}" aria-pressed="${facility===id}">
 ${blueprint(id)}<span class="spec"><strong>${name}</strong><b>${info}</b><small>${sub}</small></span>
 <em>${yen(price)}</em>${pick()}</button>`
}
function project(){
 const pad=facility==='pad', cost=pad?400:300;
 const spec=(kind,seconds)=>'工期 '+Math.ceil(buildETA(seconds))+' 秒 · 生命 '+Live.maxHP(kind);
 return `<article class="dock builder8">${panelHead(true)}
 <div class="paper8"><div class="line8"><strong>这里盖什么？</strong><span>${speech.line('buildCrew')}</span></div>
 ${structure('pad','发射台',spec('pad',20),'建成后待命，开启发射后装运。<br>设施生命归零后，可原地重建。',400)}
 ${structure('gun','拦截炮',spec('gun',12),rangeText(Live.range(selectedLot))+'<br>自动拦截 · 基础冷却 '+missionRules.gunCooldown+' 秒',300)}
 <div class="ledger8">
 <div><label>可用经费</label><b>${yen(Demo.amount())}</b></div><div><label>建造费</label><b>−${yen(cost)}</b></div>
 <div><label>建造后余额</label><strong>${yen(Demo.amount()-cost)}</strong></div></div>
 <div class="decide">${backKey}<button class="go" data-confirm="build">${icon("build")}建造${pad?'发射台':'拦截炮'} <b>${yen(cost)}</b></button></div></div></article>`
}
function payload8(id,name,info,speed,cost){
 return `<button class="asset cargo ${cargo===id?'chosen':''}" data-load="${id}" aria-pressed="${cargo===id}">
  ${blueprint(id)}<b>${name}</b><small>${info}</small>
  <span class="flow">${icon('data')}${Live.state.wake===null?'每秒 +'+speed+' · 醒后 +'+(speed*Live.economy.quietDiv):'+'+speed+' 数据 / 秒'}</span><em>¥${cost} <small>/ 次</small></em>${pick()}</button>`
}
function schedule(){
 const x=Live.state, p=x.plans[selectedPad],sat=cargo==='sat',per=period/Live.rate();
 const ready=Live.eta(p,sat,period);
 const ignition=(plan,n)=>{
   const loaded=plan.shipment&&!plan.sat;
   const delay=Math.ceil(60*Live.eta(plan,false,n)-1e-7);
   return Math.round(x.seconds*60)+(loaded?delay:Math.max(delay,1+60*Live.loadTime));
 };
 const launchAt=ignition(p,period),relay=Live.relayReady();
 const canRide=x.R&&period===15&&launchAt>=x.rideReadyFrame;
 const earlier=canRide&&pads.some(i=>{
   const plan=x.plans[i];
   if(i===selectedPad||plan.paused||plan.sat||plan.period!==15||
      (!plan.shipment&&x.cash<Live.fare(false)))return false;
   const at=ignition(plan,plan.period);
   return at>=x.rideReadyFrame&&(at<launchAt||at===launchAt&&i<selectedPad);
 });
 const ride=canRide&&!earlier;
 const landingTime=Live.flightTime(false)+(ride?3:0);
 const flight=sat?Live.flightTime(true):landingTime;
 const landing=landingTime+' 秒着陆'+(relay?' · 中继':x.relay?' · 待双轨':'')+(ride?' · 搭星':'');
 const forecastNote=sat?'':ride?'搭载 1 星，着陆部署':earlier?'其他台预计先搭星':
   x.R&&period===15?'预计点火时搭载未就绪':x.relay?'中继按点火时双轨判定':'';
 const same=p.shipment&&sat===p.sat;
 const short=!same&&x.cash+(p.shipment?.cost||0)<Live.fare(sat);
 const arrive=x.seconds+ready+flight,late=arrive>missionRules.seconds;
 const phase=short||late?null:Live.forecast(arrive);
 const label=short?'经费不足，到账后装运':late?'预计抵达时已超时':
   phase?'抵达时可能处于'+phase+'期':'抵达时的阶段未定';
 const eta=short?'等待拨款':'约 '+Math.ceil(ready+flight-1e-6)+' 秒后'+(sat?'入轨':'着陆');
 const star=Live.yieldRate(true),lander=Live.yieldRate(false);
 return `<article class="dock schedule8">${panelHead(false)}<div class="paper8">
 <div class="line8"><strong>这次发什么？</strong><span>${speech.line('planCrew')}</span></div>
 <div class="dual">${payload8('sat',x.pair?'一箭双星':'绕月卫星',Live.flightTime(true)+' 秒入轨',x.pair?2*star:star,Live.fare(true))}${payload8('lander','登月舱',landing,lander,Live.fare(false))}</div>
 <div class="line8 rateTitle"><strong>发射周期</strong><span>${Live.rate()>1?'快速整备 · ':''}间隔 ${Number(per.toFixed(1))} 秒 · ${yen(Live.fare(sat))}</span></div>
 <div class="periods">${[5,10,15].map(n=>`<button class="asset ${period===n?'chosen':''}" data-rate="${n}" aria-pressed="${period===n}">${n} 秒${period===n?icon('check'):''}</button>`).join('')}</div>
 <div class="timeBox"><div class="line8"><strong>${p.paused?'现在开启':'下批预计'}</strong><b>${eta}</b></div>
 <div class="scheduleETA">${forecastNote?forecastNote:same?'装运中 · 已预留 '+yen(p.shipment.cost):p.shipment?'换载荷后重新装运':'装运需 '+Live.loadTime+' 秒'}　·　${label}</div></div>
 <button class="toggle11 ${p.paused?'held':''}" data-toggle="1">${icon(p.paused?'next':'pause')} ${p.paused?'开始发射':'暂停发射'}<span>${p.paused?'本台待命中':'仅停本台，已升空的继续飞行'}</span></button>
 <div class="decide">${backKey}<button class="go" data-confirm="plan">${icon("rocket")}${p.paused?'保存排期，保持停发':'确认排期'}</button></div></div></article>`
}
function sparkle(x,y,d,c){
 return `<path transform="translate(${x} ${y}) scale(${d})" fill="${c}" d="M-2 -11H2V-5H4V-2H9V2H4V5H2V11H-2V5H-4V2H-9V-2H-4V-5H-2Z"/>`
}
function party(won){
 let seed=7801,rand=()=>((seed=seed*16807%2147483647)/2147483647),draw='';
 const colors=won?['#f8cd83','#f89c98','#94efd7','#ffe4af']:['#ffa299','#e5a3b8','#f7c28b','#ffa849'];
 for(let i=0;i<98;i++){
  const x=rand()*1600,y=rand()*762,c=colors[i%4];
  if((x>135&&x<766&&y>171&&y<649)||(x>866&&x<1465&&y>79&&y<705))continue;
  if(i%3===0||!won)draw+=sparkle(x,y,rand()*.9+.31,c);
  else draw+=`<rect transform="translate(${x} ${y}) rotate(${rand()*180})" width="${4+rand()*4}" height="${8+rand()*10}" fill="${c}"/>`
 }
 return `<svg viewBox="0 0 1600 900" class="party" aria-hidden="true">${draw}</svg>`
}
const stats=(ic,caption,val)=>`<div>${icon(ic)}${caption}<strong>${val}</strong></div>`;
function finale(){
 const won=page==='win', result=Live.state.result?Live.state:null,count=result?result.landed:won?missionRules.landings:missionRules.landings-1;
 const [quote,record]=speech.line(page);
 return `<div class="sunburst"></div><div class="grainRays"></div>${party(won)}
 <div class="showmoon">
 <div class="portrait" role="img" aria-label="${won?'月球沮丧地举白旗投降':'月球捧腹大笑，指向玩家'}"></div>
 <div class="quip8">${quote}</div>
 ${won?'<i class="sigh">唉…</i>':'<b class="haha">哈<span>哈</span><i>哈</i></b>'}
 </div>
 <section class="ending">
 <div class="agency"><span></span>${icon('rocket')}全球航天中心<span></span></div>
 <h1><span data-title="任务">任务</span><span data-title="${won?'成功':'失败'}">${won?'成功':'失败'}</span><span data-title="！">！</span></h1>
 <div class="report"><div class="strip8"><i></i><b>第 ${levelSpec.id} 关 · ${levelSpec.name} · ${isTrial?'测试结算':'任务结算'}</b><i></i></div>
 <div class="resultCount"><label>${icon('flag')}累计登月</label><div><strong>${count}</strong><em>/</em>${missionRules.landings} <small>艘</small></div></div>
 <div class="landingRow">${Array.from({length:missionRules.landings},(_,i)=>`<div class="${i<count?'landed':'missing'}"><span aria-hidden="true" class="part lander" style="max-width:94%"></span></div>`).join('')}</div>
 <div class="stats8">${stats('time','任务用时',result?clock(Math.floor(result.seconds)):clock(missionRules.seconds))}${stats('target','成功拦截',result?result.hits+' 次':'—')}${stats('data','累计数据',result?fmt(result.data):'—')}</div>
 <div class="verdict">${record}</div>
 </div>
 <div class="resultBtns"><button class="navKey home8" data-to="start">${icon('left')}返回封面</button><button class="go" data-replay>${icon('rocket')}再来一局</button>${won&&result&&levelSpec.id<levels.length?'<button class="go" data-next>下一关'+icon("next")+'</button>':""}</div>
 ${choiceHint}
 </section>`;
}

const backKey=jump('battle',icon('left')+'退出','navKey exit9');
const head=(title,note)=>`<div class="dialogHeader"><div><h2>${title}</h2><small>${note}</small></div>${choiceHint}</div>${edge}`;

function skillArt(k,id){
 if(k==='E'||k==='relay')return '<span class="orbitalLink">'+part('sat')+part('sat')+'</span>';
 if(k==='D'||k==='salvage')return '<span class="scrapLink">'+part('gun')+badge('coin')+'</span>';
 if(k==='R')return part('lander')+part('sat');
 if(k==='M')return part('pad')+part('lander');
 if(k==='V'||k==='Y')return part('lander')+icon(k==='V'?'time':'data');
 if(k==='P'||k==='S')return part('sat')+icon('data');
 if(k==='J'||k==='W')return part('sat')+part('sat');
 if(k==='I'||k==='T')return part('gun')+icon(k==='I'?'time':'target');
 if(k==='X')return badge('coin');
 if(k==='site')return part('pad');
 if(k==='build')return icon('build');
 if(k==='reuse')return part('pad')+icon('next');
 if(k==='radar')return part('gun');
 if(id==='sat')return part('sat')+part('sat');
 if(['pad','gun','lander'].includes(id))return part(id);
 return icon(badgeArt[id]||drawings[id]?id:'gift');
}
function funding(){
 const x=Live.state,all=Live.choices();
 const cards=all.map((k,i)=>{
   const [name,desc,duration,id]=Live.skills[k];
   const detail=k==='grant'?'额外获得 '+yen(Live.economy.bonus)+'。确认后可用经费 '+yen(x.cash+Live.economy.bonus)+'。':desc;
   return `<button data-card="${i}" aria-pressed="${i===choice}" class="techCard ${i===choice?'chosen':''}">
    <span class="techTag">${/^[A-Z]$/.test(k)?k:k==='salvage'?'D':k==='relay'?'E':'0'+(i+1)}　/　${duration}</span>
    <span class="techArt">${skillArt(k,id)}</span>
    <strong>${name}</strong><span class="techDesc" style="font-size:${detail.length>48?14:16}px;line-height:1.38">${detail}</span><i>${icon(i===choice?'check':'plus')}</i></button>`;
 }).join('');
 const {goal,cap}=Live.research();
 const progress='第 '+(x.claims+1)+' / '+cap+' 档 · 达到 '+fmt(Live.thresholds[x.claims])+' 数据，选择一项升级';
 return `<div class="dialogHeader"><div><h2>科研突破</h2><small>${progress}</small></div>
 <div class="inputStrip">${navigation('AD','选择升级')+navigation('WS','切换行')}</div></div>${edge}
 <div class="inner">
  <div class="grantRow">
   <div class="stipend"><span>${badge('gift')}本档科研奖励</span><strong>+${yen(Live.economy.stipend)}<em>${icon('check')}已到账</em></strong><small>放弃升级仍保留奖励</small></div>
   <div><span>${badge('coin')}当前可用经费</span><strong>${yen(x.cash)}</strong><small>科研奖励累计 ${yen(x.researchCash)}</small></div>
   <div><span>${badge('time')}下笔定期拨款估算</span><strong>${yen(Live.previewGrant?.()??Live.grant())}</strong><small>${live('until')} 后到账</small></div>
  </div>
  <div class="researchProgress"><span>${badge('data')}累计数据　<b>${fmt(x.data)}${goal===null?'':' / '+fmt(goal)}</b></span>${track}<span>${goal===null?'本局科研已完成':'下次还需 '+fmt(goal-x.data)+' 数据'}</span></div>
  <div class="cardRow">${cards}</div>
  <div class="decide"><button class="navKey exit9" data-skip="1">${icon('left')}放弃升级</button><button class="go" data-upgrade="1">${icon("check")}确认升级</button></div></div>`;
}
function upgradeReport(x){
 const entries=[];
 for(const [key,n] of Object.entries(x.uses||{})){
   const active=key==='D'?x.salvage:key==='E'?x.relay:x[key];
   const skill=Live.skills[key]||(key==='D'?Live.skills.salvage:key==='E'?Live.skills.relay:null);
   if(active&&skill)entries.push(skill[0]+' ×'+n);
 }
 return entries.length?'<p style="font-size:16px">已触发次数　'+entries.join('　')+'</p>':'';
}
function secondary(page){
 let html='';
 if(page==='funds')html=funding();
 if(page==='pause')html=`${head('已暂停','第 '+levelSpec.id+' 关 · '+levelSpec.name+'　任务计时已冻结')}<div class="inner">
  <h2>${speech.line('pause')}</h2><p>还剩 ${live('mission')}，已登月 ${Live.state.landed} / ${missionRules.landings} 艘。</p>
  ${upgradeReport(Live.state)}
  ${Live.state.damage?'<p>设施累计受损 '+Live.state.damage+' 点，已损毁 '+Live.state.destroyed+' 座。</p>':''}
  <div class="decide">${jump('start',icon('left')+(isTrial?'结束测试':'返回封面'),'navKey exit9')}<button class="navKey" data-music aria-pressed="${musicEnabled}">配乐 · ${musicEnabled?'开':'关'}</button>${jump('battle',icon('next')+'继续','go')}</div></div>`;
 return `<div class="shade" data-to="battle"></div><article class="dialog ${page}View">${html}</article>`;
}

let currentFocus=null, lastBattle='.foot [data-to=build]',previousTick=0,lastSync=-1;
const params=new URLSearchParams(location.search);
function refreshRange(i){
 const area=root.querySelector('.range11');if(!area)return;
 const show=page==='battle'&&kinds[i]==='gun'||page==='build'&&kinds[i]==='lot'&&facility==='gun';
 area.hidden=!show;
 if(!show)return;
 // Use the flight canvas coordinate system, including the narrower map in the builder.
 const zone=Live.range(i),{x,y,radius:r,angle}=zone;
 const half=angle*Math.PI/360,dx=r*Math.sin(half),edge=y-r*Math.cos(half);
 area.querySelector('path').setAttribute('d',`M ${x} ${y} L ${x-dx} ${edge} A ${r} ${r} 0 0 1 ${x+dx} ${edge} Z`);
 const caption=area.querySelector('strong');
 caption.style.left='clamp(110px,'+x/16+'%,100% - 110px)';
 caption.style.top=Math.max(350,y-r+16)+'px';
 caption.textContent=rangeText(zone);
}
const focusRows=()=>{
 const row=selector=>Array.from(root.querySelectorAll(selector));
 if(page==='start')return [row('.start,.labEntry')];
 if(isEnd())return [row('.resultBtns button')];
 if(page==='build')return [row('[data-building=pad]'),row('[data-building=gun]'),row('.decide button')];
 if(page==='plan')return [row('[data-load]'),row('[data-rate]'),row('[data-toggle]'),row('.decide button')];
 if(page==='funds'&&root.querySelector('[data-card]'))return [row('[data-card]'),row('.dialog .decide button')];
 if(page!=='battle')return [row('.dialog .decide button')];
 return [row('.leftRail button:enabled'),row('.site'),row('.foot button:enabled')].filter(group=>group.length);
};
const defaultFocus=()=>{
 const sel={start:'.start',battle:lastBattle,plan:'.cargo.chosen',build:'.facility.chosen',
    win:root.querySelector('[data-next]')?'[data-next]':'[data-replay]',lose:'[data-replay]',funds:'.techCard.chosen',pause:'.decide .go'};
 const target=root.querySelector(sel[page]);
 if(target&&!target.disabled)return target;
 return page==='battle'?root.querySelector('.foot [data-to=build]'):focusRows()[0][0];
};
function focusOn(node){
 if(!node||node.disabled)return;
 currentFocus?.classList.remove('focus9');
 root.querySelector('.hint9')?.remove();
 node.classList.add('focus9');currentFocus=node;
 node.focus({preventScroll:true});
 if(page==='battle'){refreshRange(node.matches('.site.gun')?+node.dataset.slot:-1)}
 if(node.matches('[data-card]')){
   choice=Number(node.dataset.card);
   for(const c of root.querySelectorAll('[data-card]')){
     c.classList.toggle('chosen',c===node);c.setAttribute('aria-pressed',c===node);
     c.querySelector('i').innerHTML=icon(c===node?'check':'plus');
   }
 }
 const hint=document.createElement('div');
 hint.className='hint9';hint.setAttribute('aria-hidden','true');
 hint.innerHTML=pointer+'<div class="keys9">'+keycap('空格')+'</div>';
 root.appendChild(hint);
 const r=node.getBoundingClientRect(),v=root.getBoundingClientRect(),factor=v.width/1600;
 const x=(r.left-v.left)/factor,y=(r.top-v.top)/factor,w=r.width/factor,h=r.height/factor;
 const site=node.matches('.site'),resource=node.matches('.resource');
 const offset=node.matches('.facility')?-10:node.matches('.cargo')?8:0;
 let hx=x+offset+2,hy=y+h/2;
 if(hx<47||resource){hx=x+w-3;hint.classList.add('flipped')}
 hint.style.setProperty('--x',hx+'px');hint.style.setProperty('--y',hy+'px');
 const keyPos=hint.lastElementChild,kw=keyPos.offsetWidth;
 let kx=x+w/2-kw/2,ky=y-20;
 if(y<42)ky=y+h+3;
 if(site)ky=y-node.querySelector('.siteState').offsetHeight-45;
 if(node.matches('.techCard'))ky=y-14;
 if(node.matches('[data-trial]')){kx=x-kw-24;ky=hy+13;hint.style.setProperty('--x',(x-32)+'px')}
 if(node.matches('.toggle11')){ky=y-14;hx=x+8;hint.style.setProperty('--x',hx+'px')}
 if(node.matches('.cargo,.facility')){kx=x+17;ky=y-13}
 if(node.matches('.periods .asset'))ky=y-16;
 if(resource){kx=x+w+25;ky=hy+9}
 if(node.matches('.start')){kx=x+w-kw-23;ky=hy-17}
 if(node.closest('.resultBtns')&&root.querySelector('[data-next]'))hint.style.setProperty('--x',(x+4)+'px')
 if(node.matches('.decide button,.resultBtns button'))ky=y-17;
 if(node.matches('.foot button')){ky=y-17;kx=x+w-kw-6}
 keyPos.style.left=Math.min(1590-kw,Math.max(9,kx))+'px';keyPos.style.top=ky+'px';
 if(page==='battle'){
  if(node.dataset.slot!=null)lastBattle='[data-slot="'+node.dataset.slot+'"]';
  else if(node.closest('.foot'))lastBattle='.foot [data-to="'+node.dataset.to+'"]';
  else if(node.matches('.resource'))lastBattle='.resource:nth-of-type('+(node.querySelector('.sat')?'2':'1')+')';

 }
}
let consoleOpen=false,trialIndex=0,resumable=false;
function openConsole(){
 if(page!=='start'||consoleOpen)return;
 consoleOpen=true;
 trialIndex=levels.findIndex(l=>l.id===levelSpec.id);
 root.querySelector('.intro').inert=true;
 root.insertAdjacentHTML('beforeend',`<div class="labMask" data-console-exit="1"></div>
 <section class="testLab" role="dialog" aria-modal="true" aria-labelledby="labTitle">
 <header><div><h2 id="labTitle">控制台</h2><p>${resumable?'开始测试会结束暂停中的战局。':''}测试不计入通关进度。</p></div>
 <div class="labKeys">${keycap('W')} ${keycap('S')} 选择关卡</div></header>
 <div class="labTable">
 <div class="labCols"><span>测试关卡</span><span>时限</span><span>着陆目标</span><span>初始经费</span><span>地块</span></div>
 ${levels.map((l,i)=>`<button class="labRow" data-trial="${i}" aria-pressed="false">
   <span><em>${String(l.id).padStart(2,'0')}</em>${l.name}<small>${l.difficulty}</small></span>
   <span>${clock(l.seconds)}</span><span>${l.landings} 艘</span><span>${yen(l.economy.cash)}</span><span>${l.sites.length} 块</span>
 </button>`).join('')}
 <div class="labReadout"><span class="labSignal">月球行动</span><span id="labActions"></span></div>
 <div class="labFoot"><button data-console-exit="1" class="navKey">${icon('left')}退出</button><button class="go" data-test-start="1">${icon('rocket')}开始测试</button></div>
 </div></section>`);
 selectTrial(trialIndex);
}
function selectTrial(i){
 trialIndex=(i+levels.length)%levels.length;
 const rows=root.querySelectorAll('[data-trial]');
 rows.forEach((r,j)=>r.setAttribute('aria-pressed',String(j===trialIndex)));
 root.querySelector('#labActions').textContent=levels[trialIndex].moves.join(' · ');
 focusOn(rows[trialIndex]);
}
function closeConsole(){
 if(!consoleOpen)return;
 consoleOpen=false;
 root.querySelector('.testLab')?.remove();
 root.querySelector('.labMask')?.remove();
 root.querySelector('.intro').inert=false;
 focusOn(root.querySelector('[data-console]'));
}
function moveInConsole(direction){
 const delta=['KeyW','KeyQ','KeyA'].includes(direction)?-1:1;
 const onExit=currentFocus?.matches('[data-console-exit]');
 const action=currentFocus?.matches('[data-test-start]')||onExit;
 if(direction==='KeyA'||direction==='KeyD'){
   const goBack=action?!onExit:delta<0;
   return focusOn(root.querySelector(goBack?'.labFoot [data-console-exit]':'[data-test-start]'));
 }
 selectTrial(action&&direction==='KeyW'?trialIndex:trialIndex+delta);
}

function move(direction){
 if(consoleOpen)return moveInConsole(direction);
 if(panelMode()&&(direction==='KeyQ'||direction==='KeyE'))return changeSlot(direction==='KeyQ'?-1:1);
 const rows=focusRows();
 let ri=rows.findIndex(row=>row.includes(currentFocus));
 if(ri<0)return focusOn(defaultFocus());
 const row=rows[ri],ci=row.indexOf(currentFocus),prev=direction==='KeyW'||direction==='KeyA'||direction==='KeyQ',delta=prev?-1:1;
 if(direction==='KeyQ'||direction==='KeyE'){
  if(currentFocus.matches('.site')){
   const n=+currentFocus.dataset.slot,ids=indices(kinds[n]);
   return focusOn(row[ids[(ids.indexOf(n)+delta+ids.length)%ids.length]]);
  }
 }
 if(direction==='KeyS'||direction==='KeyW'||row.length===1&&rows.length>1){
   const ni=(ri+delta+rows.length)%rows.length,group=rows[ni];
   let next=group[Math.min(group.length-1,Math.floor((ci+.5)*group.length/row.length))];
   if(page==='battle'&&group[0]?.matches('.site')){
     if(currentFocus.closest('.foot')){
       const op=currentFocus.dataset.to;
       const i=op==='build'?selectedLot:op==='plan'?selectedPad:indices('gun')[0];
       next=group[i]||group[pads[0]??selectedLot]||group[0];
     }else next=group[pads.find(id=>satPads.includes(id)===(ci===1))??pads[0]??indices('lot')[0]??0];
   }else if(currentFocus.matches('.site')&&group[0]?.closest('.foot')){
     const kind=kinds[+currentFocus.dataset.slot];
     next=group.find(e=>e.dataset.to===(kind==='pad'?'plan':kind==='lot'?'build':'pause'))||group[0];
   }else if(group[0]?.closest('.decide'))next=group[1];
   else if((panelMode()||page==='funds')&&group.some(b=>b.classList.contains('chosen')))next=group.find(b=>b.classList.contains('chosen'));
   focusOn(next);
 }else focusOn(row[(ci+delta+row.length)%row.length]);
}
function fresh(){
 resumable=false;consoleOpen=false;
 battleSpeech=null;countdown=null;selectedPad=-1;facility='pad';choice=0;
 Live.reset();selectedLot=indices('lot')[0]??-1;gameFX.reset(Live.state);lastBattle='.foot [data-to=build]';
}
const music=window.A05?.create();
let musicEnabled=true;
const musicPreference='meijie.001.musicEnabled';
try{musicEnabled=sessionStorage.getItem(musicPreference)!=='off'}catch{}
const chipFX = window.ChipFX.create();
const gameFX = window.ChipGameFX.create(chipFX);
function soundState() {
  return {
    page, focus: currentFocus,
    slot: page === 'build' ? selectedLot : selectedPad,
    claims: Live.state.claims, cash: Live.state.cash
  };
}
function syncMusic(){
  // 重绘菜单会暂时清除 readyPreview。已在播放的音乐不必等待图片解码。
  const audible=musicEnabled&&!opening&&!document.hidden&&!frozen&&(window.readyPreview||music?.playing);
  const inGame=page==='battle'||page==='pause'||panelMode()||page==='funds';
  music?.sync(Live.state,audible&&inGame&&!countdown,{page,countdown,audible});
}
let opening=null;
function unlockSound(){
 gameFX.unlock();
 if(musicEnabled)music?.unlock();
}
function beginCampaign(){
 if(isTrial||levelSpec.id!==1||frozen||!window.startOpening){startShift();return}
 unlockSound();
 opening=window.startOpening(root,()=>{
   opening=null;
   startShift();
 });
}
function startShift(){
 unlockSound();
 fresh();countdown={elapsed:0,beat:-1};show('battle');
}
function beat13(){
 const i=Math.min(3,Math.floor(countdown.elapsed+1e-8));
 if(i===countdown.beat)return;
 countdown.beat=i;
 const tag=root.querySelector('.count13'),value=['3','2','1','开始发射'][i];
 tag.dataset.beat=i;
 tag.innerHTML='<div class="blast13"><i></i><strong data-beat="'+value+'">'+value+'</strong><i></i></div>';
}
function countIn(dt){
 countdown.elapsed+=dt;
 if(countdown.elapsed<3.82){beat13();return}
 countdown=null;
 root.querySelector('.count13')?.remove();
 root.querySelectorAll('[inert]').forEach(n=>n.inert=false);
 focusOn(defaultFocus());
}
function fit(){
 const k=Math.min(innerWidth/1600,innerHeight/900);
 root.style.transform='translate(-50%,-50%) scale('+k+')';
}
function render(focusSelector){
 speech.enter(page,isEnd()?!Live.state.result:!['start','battle'].includes(page)&&!Live.state.seconds&&!countdown);
 stamp=Live.state.layout;const T=++ticket;window.readyPreview=false;
 const edit=panelMode(), view=page==='start',end=isEnd(),W=edit?1048:1600;
 root.className='wide page-'+page+(edit?' editor8':'')+(end?' finale8':'');
 root.innerHTML=view?opener(speech.line('opening')):(fieldMarkup(W,900,false)+(end?finale():leftQueue()+meters()+(edit?'':phasePanel)+bottomHud()+(edit?(page==='build'?project():schedule()):page==='battle'?'':secondary(page))));
 if(view)root.querySelector('.intro').insertAdjacentHTML('afterbegin',starField(1600,900,false));
 if(!end&&!view){
    Demo.sync(root);syncCrew(root,Live.state);animateActor(root,Live.state);
    if(edit){
      const build=page==='build',id=build?selectedLot:selectedPad,obj=root.querySelector('[data-slot="'+id+'"]');
      obj.classList.add('chosenSite');if(build)refreshRange(selectedLot);
      const shift=Math.min(W-76,Math.max(76,(id+.5)*W/kinds.length))-(id+.5)*W/kinds.length;
      obj.insertAdjacentHTML('beforeend','<i class="siteBrackets"></i><div class="mapTag" style="--shift:'+shift+'px"><span>'+num(id)+' 号'+(build?'地块':'发射台')+'</span><i></i></div>');
    }
 }
 if(countdown){
   root.insertAdjacentHTML("beforeend",'<div role="status" aria-live="assertive" class="count13"></div>');beat13();
 }
 if(page!=='battle'||countdown){
   root.querySelectorAll(edit?'.sky,.leftRail,.hud2':'.sky,.leftRail,.hud2,.foot').forEach(e=>{e.inert=true});
 }
 const dialog=root.querySelector('.dialog,.dock');
 if(dialog){dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label',dialog.querySelector('h2').innerText)}
 fit();
 if(countdown)currentFocus=null;
 else focusOn(focusSelector&&root.querySelector(focusSelector)||defaultFocus());
 Promise.all([document.fonts.ready,Retro.artwork,...Array.from(document.images).map(el=>el.decode())]).then(([,bank])=>{
   if(T!==ticket)return;
   Retro.render(root,bank);
   if(!view&&!end)Live.draw(root);
   previousTick=performance.now();lastSync=-1;window.readyPreview=true;
 });
}
function setPlan(n){
 if(!pads.length)return;
 selectedPad=pads.includes(n)?n:pads[0];const p=Live.state.plans[selectedPad];
 const draft=planDrafts.get(p);
 cargo=draft?.cargo??(p.sat?'sat':'lander');period=draft?.period??p.period;
}
function rememberDraft(){
 const p=Live.state.plans[selectedPad];
 if(p.sat===(cargo==='sat')&&p.period===period)planDrafts.delete(p);
 else planDrafts.set(p,{cargo,period});
}
function changeSlot(delta){
 const build=page==='build',ids=editorSlots();
 if(ids.length<2){notice(oneSlot());return}
 const cursor=build?selectedLot:selectedPad;
 const n=ids[(ids.indexOf(cursor)+delta+ids.length)%ids.length];
 if(build)selectedLot=n;else setPlan(n);
 render()
}
function show(next,focusSelector){
 if(next==='build'&&!indices('lot').length){notice(jamCopy.notices.full);return}
 if(next==='build'&&kinds[selectedLot]!=='lot')selectedLot=indices('lot')[0];
 if(next==='plan'){
   if(!pads.length){notice('请先建造发射台。');return}
   setPlan(selectedPad);
 }
 if(next==='funds'){if(!Live.state.prompt)return;choice=0}
 page=next;
 history.replaceState(null,'','#'+(page==='funds'?'battle':page));
 render(focusSelector)
}
function activate(b) {
  if (countdown || !b || b.disabled || !b.isConnected) return;
  const before = soundState();
  applyButton(b);
  gameFX.input(b, before, soundState());
}
function applyButton(b){
 const d=b.dataset,x=Live.state;
 if(d.console!==undefined){openConsole();return}
 if(consoleOpen){
   if(d.consoleExit!==undefined){closeConsole();return}
   if(d.trial!==undefined){
     selectTrial(Number(d.trial));
     focusOn(root.querySelector('[data-test-start]'));return
   }
   if(d.testStart!==undefined)openMission(levels[trialIndex].id,true);
   return
 }
 if(d.to==='start'){
   if(page==='pause'&&!isTrial){resumable=true;show('start')}
   else openMission();
   return
 }
 if(b.matches('.start')&&resumable){resumable=false;show('battle');return}
 if(d.next!==undefined&&x.result==='win'&&levelSpec.id<levels.length){openMission(levelSpec.id+1);return}
 if(b.matches('.shade')){if(page!=='funds')show('battle');return}
 if(b.matches('.start')){beginCampaign();return}
 if(d.replay!==undefined){startShift();return}
 if(d.music!==undefined){
   musicEnabled=!musicEnabled;
   try{sessionStorage.setItem(musicPreference,musicEnabled?'on':'off')}catch{}
   if(musicEnabled)music?.unlock();
   render('[data-music]');return
 }
 if(d.to){
  if(page==='plan'&&d.to==='battle')planDrafts.delete(x.plans[selectedPad]);
  if(d.to==='range'){refreshRange(Number(d.slot));return}
  if(d.to==='locked'){notice('科研达标后可选「拓展工区」解锁。');return}
  if(d.to==='work'){notice('工程队正在施工，完成后即可使用。');return}
  if(b.matches('.resource'))setPlan(pads.find(i=>satPads.includes(i)===!!b.querySelector('.sat'))??pads[0]);
  else if(d.slot!==undefined){
   const i=Number(d.slot);if(d.to==='plan')setPlan(i);if(d.to==='build')selectedLot=i;
  }
  show(d.to);return
 }
 if(d.move)return changeSlot(+d.move);
 if(d.card!=null){choice=+d.card;focusOn(root.querySelector('[data-upgrade]'));return}
 if(d.skip&&page==='funds'){
    if(Live.skip())show(x.prompt?'funds':'battle');return;
 }
 if(d.upgrade){
    const key=Live.choices()[choice],unlock=indices('lock')[0];
    if(!Live.choose(key))return;
    const note=key==='salvage'||key==='D'?'财务处已领走两把镊子。':
      key==='relay'||key==='E'?'两星直接通话，免抄送主任。':
      key==='site'?num(unlock)+' 号地块':key==='grant'?'+'+yen(Live.economy.bonus)+' 已到账':key==='fund'?'还剩 '+x.funded+' 笔':'';
    const msg='已启用 · '+Live.skills[key][0]+(note?'　'+note:'');
    if(x.prompt)show('funds');else{show('battle');notice(msg)}
    return
 }
 if(d.building){facility=d.building;render('[data-confirm]');return}
 if(d.load){cargo=d.load;rememberDraft();render('.periods .chosen');return}
 if(d.rate){period=Number(d.rate);rememberDraft();render('[data-confirm]');return}
 if(d.toggle){
   const p=x.plans[selectedPad],off=!p.paused,held=p.shipment?.cost;
   Live.plan(selectedPad,cargo==='sat',period,off);
   planDrafts.delete(p);
   show('battle');notice(num(selectedPad)+' 号'+(off?'已停发'+(held?' · 退回预留 '+yen(held):''):'已开启发射'));return
 }
 if(d.confirm==='build'){
   if(kinds[selectedLot]!=='lot')return;
   const cost=facility==='pad'?400:300;
   if(x.construction){notice(num(x.construction.i)+' 号正在施工，请先等工程队完工。');return}
   if(x.cash<cost){notice(jamCopy.notices.short(yen(cost-x.cash)));return}
   if(Live.build(selectedLot,facility)){
     show('battle');notice(num(selectedLot)+' 号已开工 · '+Math.ceil(buildETA(x.construction.left))+' 秒');
   }
   return
 }
 if(d.confirm==='plan'){
   const off=x.plans[selectedPad].paused;
   Live.plan(selectedPad,cargo==='sat',period,off);
   planDrafts.delete(x.plans[selectedPad]);
   show('battle');notice(num(selectedPad)+' 号排期已保存'+(off?' · 保持停发':''));return
 }
}
function notice(t){
 root.querySelector('.toast')?.remove();
 const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=t;
 root.appendChild(el);setTimeout(()=>el.remove(),1800)
}

function route(){
 if(opening)return;
 if(consoleOpen)closeConsole();
 const n=location.hash.slice(1);
 if(countdown){history.replaceState(null,'','#battle');return}
 if(Live.state.prompt&&!Live.state.result){show('funds');return}
 if(Live.state.result&&n!=='start'){show(Live.state.result);return}
 if(n==='plan'&&!pads.length||n==='build'&&!indices('lot').length||n==='funds'){
   show(Live.state.seconds?'battle':'start');return
 }
 page=['start','battle','pause','plan','build','win','lose'].includes(n)?n:'start';
 if(page==='plan')setPlan(selectedPad);
 if(page==='build'&&kinds[selectedLot]!=='lot')selectedLot=indices('lot')[0];
 if(page==='battle'&&!Live.state.seconds&&!Live.state.construction&&!pads.length&&!guns.length){startShift();return}
 render();
}
window.addEventListener('resize',fit);
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||countdown)return;
 if(opening){
   if(['Space','Escape','Enter'].includes(e.code)){
     e.preventDefault();
     if(!e.repeat)opening.finish();
   }
   return
 }
 if(e.code==='Escape'&&consoleOpen){closeConsole();return}
 if(consoleOpen&&['ArrowDown','ArrowUp'].includes(e.code)){
   e.preventDefault();selectTrial(trialIndex+(e.code==='ArrowUp'?-1:1));return
 }
 const code=/^[qe]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.code;
 if(!['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','Space'].includes(code))return;
 e.preventDefault();
 if(code==='Space'){if(!e.repeat)activate(currentFocus);return}
 if(e.repeat&&(code==='KeyQ'||code==='KeyE'))return;
 const before = soundState();
 move(code);
 gameFX.input(null, before, soundState());
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,.shade,.labMask');
 if(opening||countdown||!b||b.disabled||b.closest('[inert]'))return;
 if(!b.matches('.shade,.labMask,[data-move]'))focusOn(b);activate(b);
});
function frame(now){
 const dt=Math.min(.1,Math.max(0,(now-previousTick)/1000));previousTick=now;
 if(!document.hidden&&window.readyPreview&&page==='battle'&&countdown){countIn(dt)}
 else if(!frozen&&!document.hidden&&window.readyPreview&&page==='battle'){
   const x=Live.state,before=x.seconds,hadPads=pads.length>0;
   Live.tick(dt);
   gameFX.sync(x);
   if(x.layout!==stamp){
     if(!pads.includes(selectedPad))selectedPad=pads[0]??-1;
     if(kinds[selectedLot]!=='lot')selectedLot=indices('lot')[0]??-1;
     if(!hadPads&&pads.length)lastBattle='.foot [data-to=plan]';
   }
   if(x.result){if(x.result==='win')recordMissionClear();show(x.result)}
   else if(x.prompt)show('funds');
   else if(x.layout!==stamp){
     render();if(x.notice&&x.noticeAt>before)notice(x.notice);
   }
   else {
     if(now-lastSync>120||lastSync<0){Demo.sync(root);lastSync=now}
     syncCrew(root,x);animateActor(root,x);Live.draw(root);
   }
 }
 syncMusic();
 requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{
 previousTick=performance.now();
 if(document.hidden)gameFX.stop();
 syncMusic();
});
fresh();
// Only an explicit test or next-level transition skips the cover.
if(location.hash==='#continue')startShift();
else if(!frozen&&['#battle','#pause','#plan','#build','#win','#lose'].includes(location.hash))show('start');
else route();
requestAnimationFrame(frame);
