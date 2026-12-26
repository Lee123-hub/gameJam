const frozen=false;
if(frozen)document.documentElement.dataset.freeze='';
const fmt=n=>Math.floor(n).toLocaleString('en-US');
const clock=s=>[Math.floor(s/60),Math.floor(s%60)].map(v=>String(v).padStart(2,'0')).join(':');
const rangeText=({radius,angle})=>'射程 '+radius+' · 开角 '+angle+'°';
const Demo=(()=>{
 function read(){
  const x=Live.state,elapsed=Math.floor(x.seconds),{goal,cap,remaining}=Live.research();
  return {cash:fmt(x.cash),mission:clock(Math.max(0,missionRules.seconds-elapsed)),data:fmt(x.data),until:clock(15-elapsed%15),
    rate:'+'+(Live.previewRate?.()??x.rate)+' / 秒',next:fmt(Live.previewGrant?.()??Live.grant()),tier:goal===null?'已满级':x.earned+' / '+cap,goal:goal===null?'MAX':fmt(goal),need:fmt(remaining),landed:String(x.landed),
    sats:x.sats,landers:x.landers,bySat:'+'+(Live.previewRate()-Live.yieldRate(false)*x.landers)+' / 秒',byLander:'+'+(Live.yieldRate(false)*x.landers)+' / 秒'};
 }
 function syncSite(e){
  const x=Live.state,i=Number(e.dataset.state),kind=kinds[i],site=e.parentElement;
  const seconds=n=>Math.max(1,Math.ceil(n-1e-7))+'秒';
  let label='',held=false;
  if(kind==='lock')label='待解锁';
  if(kind==='lot'&&x.ruins[i])label='可重建';
  if(kind==='work')label='施工 '+seconds(buildETA(x.construction.left));
  if(kind==='gun'){
    const cd=coolETA(x.cooldowns[i]);
    held=cd>.01;
    label=held?'冷却 '+seconds(cd):'拦截就绪';
  }
  if(kind==='pad'){
    const p=x.plans[i],eta=nextDelay(p);
    const waiting=!p.shipment&&eta<=Live.loadTime+.001&&x.cash<Live.fare(p.sat);
    held=p.paused||waiting;
    label=p.paused?'已停发':waiting?'等经费':(p.sat?'星':'舱')+'·'+(p.shipment?'装运 ':'发射 ')+seconds(eta);
  }
  if(e.textContent!==label)e.textContent=label;
  e.classList.toggle('held',held);
  const name={pad:'发射台',gun:'拦截炮',lock:'地块',work:'地块',lot:label?'空地':'空地，可建造'}[kind];
  let description=num(i)+' 号'+name+(label?'，'+label:'');
  const hp=site.querySelector('.siteHP');
  if(hp){
    const current=x.hp[i],max=Live.maxHP(kind),value=current+'/'+max;
    if(hp.lastElementChild.textContent!==value){
      hp.hidden=false;
      hp.lastElementChild.textContent=value;
      hp.style.setProperty('--life',current/max*100+'%');
      hp.classList.toggle('damaged',current<max);
      hp.classList.toggle('critical',current/max<=.34||current===1&&max>1);
    }
    description+='，生命 '+value;
    if(kind==='gun')description+='，'+rangeText(Live.range(i));
  }
  if(site.getAttribute('aria-label')!==description)site.setAttribute('aria-label',description);
 }
 function fillMeter(bar,value){
  const percent=Math.max(0,Math.min(100,Math.floor(value*100)));
  bar.style.setProperty('--fill',percent+'%');
  bar.setAttribute('aria-valuenow',percent);
  return percent;
 }
 function phaseHint(x){
  if(x.wake===null){
    if(!pads.length)return x.construction?num(x.construction.i)+' 号施工中 · '+Math.ceil(buildETA(x.construction.left))+' 秒':'选择空地，先建一座发射台';
    if(!x.launched&&pads.every(i=>x.plans[i].paused)){
      if(levelSpec.firstPayload==='lander')return '打开发射排期，启用登月舱';
      return '选中发射台，开启发射';
    }
    const n=x.sats+x.landers;
    return n?'在线 '+n+' / 4　驻留 '+Math.floor(x.oldest||0)+' / 40 秒':'在线 4 件或驻留 40 秒唤醒';
  }
  // A segment describes what is possible. Only the current wind-up is a warning.
  if(x.warning)return '正在蓄力 · '+x.warning;
  if(x.stage==='强攻')return '可用招式 · '+x.segment;
  if(x.stage==='喘息')return '暂时停止出手和截击';
  if(x.stage==='观望')return '停发太久，月球偶尔会投石';
  return x.stage==='苏醒'?'准备反击':'发射量会改变反击节奏';
 }
 function syncPhase(info,x){
  const awake=x.wake!==null,active=awake&&x.stage!=='苏醒';
  const timed=awake&&x.stage!=='观望';
  const title=(isTrial?'测试 · ':'')+'第'+levelSpec.id+'关 · '+(active?x.stage:awake?'月球苏醒':pads.length?'月球打盹':'基地筹建');
  info.dataset.stage=x.stage;
  info.querySelector('strong').textContent=title;
  info.querySelector('.phaseTitle span').textContent=timed&&x.remaining>0?'还剩约 '+Math.ceil(x.remaining)+' 秒':'';
  info.querySelector('small').textContent=phaseHint(x);
  info.classList.toggle('signal',!!x.warning);
  const stage=info.querySelector('.stageMeter'),fatigue=info.querySelector('.fatigue');
  stage.hidden=!timed;
  if(timed)fillMeter(stage,x.stageProgress);
  fatigue.hidden=!active||!x.fatigueLimit;
  if(!fatigue.hidden){
    const percent=fillMeter(fatigue.querySelector('i'),x.fatigue/x.fatigueLimit);
    fatigue.querySelector('b').textContent=percent+'%';
  }
  const tip=!awake?'苏醒后回传 ×'+Live.economy.quietDiv:
    !pads.length&&!x.construction&&kinds.includes('lot')?'选择空地，重建发射台':
    x.stage==='苏醒'?'回传速度 ×'+Live.economy.quietDiv:
    x.relay?(Live.relayReady()?'双轨中继 · 每艘舱少飞 '+Live.economy.relaySaving+' 秒':'中继待命 · 需双轨在线'):
    x.stage==='强攻'||x.stage==='试探'?(x.R?'舱基础航程 ':'登月舱飞行 ')+Live.flightTime(false)+' 秒 · 装运 '+Live.loadTime+' 秒':'';
  const readiness=(label,at)=>label+(at>Math.round(x.seconds*60)?' '+Math.ceil((at-Math.round(x.seconds*60))/60)+'s':'就绪');
  const bonuses=[x.salvage?'碎片回收 ¥'+fmt(x.salvageCash):'',x.R?readiness('捎带',x.rideReadyFrame):'',x.V?readiness('悬停',x.hoverReadyFrame):'',x.guards?'防护 ×'+x.guards:'',x.funded?'加拨 ×'+x.funded:'',x.coolUntil>x.seconds?'散热 ×2　'+Math.ceil(x.coolUntil-x.seconds)+'s':'',x.rapidUntil>x.seconds?'整备 ×1.5　'+Math.ceil(x.rapidUntil-x.seconds)+'s':'',x.buildUntil>x.seconds?'施工 ×2　'+Math.ceil(x.buildUntil-x.seconds)+'s':'',x.pair?'一箭双星':'',x.reuse?'一级回收':'',x.radar?'协同火控':''].filter(Boolean);
  info.querySelector('em').textContent=[tip,...bonuses].filter(Boolean).join('　');
 }
 function sync(node){
  const x=Live.state,v=read();
  for(const el of node.querySelectorAll('[data-live]')){
    const str=String(v[el.dataset.live]);if(el.textContent!==str)el.textContent=str;
  }
  for(const bar of node.querySelectorAll('.rewardTrack')){
    bar.style.setProperty('--fraction',(Live.research().progress*100)+'%');
    bar.setAttribute('aria-valuetext',v.data+' / '+v.goal+' 数据');
  }
  node.querySelectorAll('.goalbar i').forEach((b,i)=>b.classList.toggle('ok',i<x.landed));
  node.querySelectorAll('[data-state]').forEach(syncSite);
  const info=node.querySelector('.phase11');
  if(info)syncPhase(info,x);
  Retro.counters(node);
 }
 const track='<span class="rewardTrack" role="progressbar" aria-label="科研升级进度"><i></i></span>';
 const live=key=>`<span data-live="${key}">${read()[key]}</span>`;
 const actor=lunarActor();
 const moonAt=(x,y)=>`<div class="moon" style="${at(x,y)}" role="img">${actor}</div>`;
 return {live,track,moonAt,sync,amount:()=>Live.state.cash}
})();
