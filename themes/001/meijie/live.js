// Physics and display use the same 1600 x 900 reference plane as the launch deck.
// The owner advances this clock only in an unpaused battle. No timer lives here.
window.Live=(()=>{
  'use strict';
  const state={};
  const step=1/60;
  // Research uses cumulative totals, with a single choice at each threshold.
  const economy=Object.freeze({...{"cash":1900,"base":85,"cap":240,"div":8,"science":[350,710,1080,1460,1850,2700,3800,5400],"star":8,"lander":4,"quietDiv":4,"cool":4,"strongCool":2.5,"bonus":180,"stipend":60,"salvageUnit":25,"satFlight":12,"landerFlight":20,"relaySaving":3},...levelSpec.economy});
  const thresholds=economy.science;
  const defense=missionRules.defense,throws=missionRules.throws;
  const maxHP=type=>type==='gun'||type==='pad'?defense[type]:0;
  function research(){
    const n=state.earned,goal=thresholds[n]??null,base=thresholds[n-1]||0;
    return {goal,base,cap:thresholds.length,remaining:goal===null?0:goal-state.data,
            progress:goal===null?1:clamp((state.data-base)/(goal-base))};
  }
  const clamp=t=>Math.max(0,Math.min(1,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  const curve=(a,c,b,t)=>blend(blend(a,c,t),blend(c,b,t),t);
  const xOf=i=>(i+.5)*1600/kinds.length;
  const inAir=[],falling=[],rounds=[],orbit=[],surface=[],fx=[];
  let frame, debt, serial, action, shotNo, readyToBlock, pendingRefunds;
  let cycle,lastIgnition,nextTease,nextStone;
  const launches=[];
  const skills={
    site:['拓展工区','按编号解锁首块未开放地，可建发射台或拦截炮。','永久','build'],
    build:['预制装配','45 秒内施工速度翻倍。正在施工的设施同样受益。','45 秒','build'],
    rapid:['快速整备','45 秒内，所有发射台的周期间隔缩短三分之一。','45 秒','time'],
    pair:['一箭双星','此后每次卫星发射部署两颗。费用不变，分别回传数据。','永久','sat'],
    ...{"salvage":["碎片回收","每拦下 1 块分裂碎片立即到账 ¥25。母体不计，回收总额不限。","永久","coin"],"relay":["轨道中继","点火时有两条不同轨道在线，每艘登月舱都少飞 3 秒。","永久","sat"],"I":["炮管吹扫","炮弹直接击碎分裂碎片，本炮剩余冷却减 2 秒。网捕不触发。","永久","target"],"J":["星座备份","丢星时仍有星和空轨，3 秒后尝试补一颗微星，运行 8 秒。","冷却 20 秒","sat"],"M":["错峰点火","发星后 12 至 16 秒内，另一台点火发舱，下笔拨款 +¥65。","冷却 15 秒","coin"],"P":["深空测控","每艘舱着陆时，每条有卫星的轨道多回传 15 点数据。","永久","sat"],"R":["顺路捎带","15 秒排期的舱搭一颗卫星，多飞 3 秒。着陆后才部署。","冷却 30 秒","sat"],"S":["激光突传","一颗连续在线满 6 秒的卫星以 3 倍速度回传 4 秒。","冷却 15 秒","sat"],"T":["柔性捕获网","拦下分裂球自动捕获一块碎片，计入回收。本炮多冷却 2 秒。","永久","target"],"V":["悬停避障","遇单体截击时悬停 3 秒再进场。同一舱只救一次，无法避开横扫。","冷却 20 秒","time"],"W":["联合署名","两台各有卫星共同在线满 5 秒，下笔拨款 +¥90。","冷却 30 秒","coin"],"X":["预算执行率","拨款前可用与预扣合计低于 ¥100，当笔多拨 ¥80。","永久","coin"],"Y":["阶段性成功","每艘被单体截击而损失的舱留下 40 点数据。横扫不计。","永久","target"]},
    reuse:['可回收火箭','发射后 6 秒回收一级火箭，返还本次发射费的 25%。','永久','rocket'],
    radar:['协同火控','所有拦截炮射程增至 '+defense.radarRadius+'，防区开角扩大到 '+defense.radarAngle+'°。','永久','target'],
    cool:['强制散热','45 秒内，所有拦截炮的冷却速度翻倍。','45 秒','target'],
    guard:['抗冲击底座','抵消接下来 3 次设施受到的伤害。空地和工地不消耗防护。','3 次','target'],
    fund:['分期资助','接下来 3 次定期拨款，每次额外获得 ¥80。','3 笔','coin'],
    grant:['追加预算','立即拨付 ¥'+economy.bonus+'，可用于建设或发射。','一次性','coin']
  };
  const time=()=>state.seconds;
  // The orbital planes share one projection across deployment, tracking and
  // capture. An in-flight payload reserves space but never lights up a ring.
  const tracks=[
    [246,70,-6, .28,'#8fdfd4'],
    [196,68,18,-.34,'#f0ca95'],
    [158,68,-26,.40,'#c6baef']
  ].map(([rx,ry,tilt,speed,color])=>({rx,ry,tilt,speed,color,
    c:Math.cos(tilt*Math.PI/180),s:Math.sin(tilt*Math.PI/180)}));
  function ellipse(theta,track=0){
    const {rx,ry,c,s}=tracks[track],x=rx*Math.cos(theta),y=ry*Math.sin(theta);
    return [800+x*c-y*s,188+x*s+y*c];
  }
  const craftPosition=(craft,t=time())=>craft.sat?
    ellipse(craft.angle+t*tracks[craft.track??0].speed,craft.track):craft.pos;
  function manifests(count,theta,eta){
    const occupants=tracks.map(()=>[]);
    for(const c of orbit)occupants[c.track].push(c.angle);
    for(const f of inAir)for(const c of f.payload||[])occupants[c.track].push(c.angle);
    return Array.from({length:count},(_,j)=>{
      const track=occupants.reduce((best,list,i)=>list.length<occupants[best].length?i:best,0);
      const speed=tracks[track].speed,occupied=occupants[track];
      // Keep the injection point on the approach side. Break up repeated
      // launch periods that would otherwise stack sprites on the same orbit.
      let angle=theta+j*.24-speed*eta,gap=-1;
      for(const offset of [0,-.24,.24,-.46,.46]){
        const candidate=theta+j*.24+offset-speed*eta;
        let separation=2;
        for(const other of occupied)separation=Math.min(separation,1-Math.cos(other-candidate));
        if(separation>gap){angle=candidate;gap=separation}
        if(gap>.07)break;
      }
      occupied.push(angle);
      const end=ellipse(angle+speed*eta,track);
      return {track,angle,end};
    });
  }
  function syncTracks(svg){
    if(!svg)return;
    let mask=0;
    for(const craft of orbit)mask|=1<<craft.track;
    if(svg.dataset.tracks===String(mask))return;
    svg.dataset.tracks=String(mask);
    svg.innerHTML=tracks.map(({rx,ry,color,tilt},i)=>mask&(1<<i)?
      '<g transform="translate(800 188) rotate('+tilt+')" stroke="'+color+'" stroke-width="1.5">'+
      '<path d="M-'+rx+' 0 A'+rx+' '+ry+' 0 0 1 '+rx+' 0" stroke-dasharray="3 5" opacity=".42"/>'+
      '<path d="M-'+rx+' 0 A'+rx+' '+ry+' 0 0 0 '+rx+' 0" opacity=".59"/></g>':'').join('');
  }
  // A quiet moon produces only background readings. A live encounter yields four times as much.
  const yieldRate=sat=>(sat?economy.star:economy.lander)/(state.wake===null?economy.quietDiv:1);
  function updateRate(){
    state.sats=orbit.length;state.landers=surface.length;
    state.rate=state.sats*yieldRate(true)+state.landers*yieldRate(false);
  }
  function burst(p,style,label=''){
    fx.push({p,style,label,start:time()});
  }

  const grant=()=>economy.base+(state.funded>0?80:0)+Math.min(economy.cap,Math.floor(state.data/economy.div));
  const rate=()=>state.rapidUntil>time()?1.5:1;
  // A lock requires the actual centre of the falling object to be in this
  // upward sector. Both the construction preview and selected gun use range().
  const range=i=>({x:xOf(i),y:719,radius:state.radar?defense.radarRadius:defense.radius,
    angle:state.radar?defense.radarAngle:defense.angle});
  const slope=[defense.angle,defense.radarAngle].map(a=>Math.tan(a*Math.PI/360));
  function inRange(i,[x,y]){
    const zone=range(i),dx=x-zone.x,up=zone.y-y;
    return up>=0&&Math.abs(dx)<=up*slope[+state.radar]+1e-7&&dx*dx+up*up<=zone.radius*zone.radius+1e-7;
  }
  const width=()=>kinds.length;
  const template=(sat,paused=false)=>({sat,period:sat?15:10,paused,progress:15,shipment:null,count:0});
  function refresh(){
    pads=indices('pad');guns=indices('gun');satPads=pads.filter(i=>state.plans[i]?.sat);
    state.layout++;
  }

  const labCd = {"J":1200,"S":900,"M":900,"W":1800};
  let lab;
  function labOnLaunch(sat,slot){
    // M 看的是历史点火，哪怕卫星已经被拦截或尚未入轨。
    const starts=lab.starts;
    while(starts.length && starts[0].at<frame-16*60)starts.shift();
    if(sat)starts.push({at:frame,slot});
    else if(state.M && frame>=lab.M && starts.some(s=>s.slot!==slot && s.at<=frame-12*60)){
      lab.bonus+=65;
      lab.M=frame+Math.max(1,labCd.M);
      state.uses.M++;
    }
  }
  function labPayment(){
    // 只在到账时结算一次。查询 grant() 不会清空待发奖金或触发 X。
    let amount=lab.bonus;
    lab.bonus=0;
    if(state.X && state.cash+state.held<100){
      amount+=80;
      state.uses.X++;
    }
    return amount;
  }
  function freeTrack(){
    // 在途载荷尚未点亮轨道。优先选择连在途载荷也没有的空轨。
    const free=tracks.findIndex((_,i)=>!orbit.some(c=>c.track===i)
                                  && !inAir.some(f=>f.payload?.some(c=>c.track===i)));
    return free>=0?free:tracks.findIndex((_,i)=>!orbit.some(c=>c.track===i));
  }
  function labGrab(target){
    if(state.J && target.sat && !target.micro && frame>=lab.J &&
       !lab.pending && orbit.length && freeTrack()>=0)
      lab.pending={due:frame+3*60,slot:target.slot};
  }
  function labFrame(){
    if(state.J){
      for(let i=orbit.length-1;i>=0;i--){
        if(orbit[i].micro && frame>=orbit[i].expires){
          orbit.splice(i,1);
          updateRate();
        }
      }
      if(lab.pending && frame>=lab.pending.due){
        const {slot}=lab.pending;
        lab.pending=null;
        const track=freeTrack();
        if(orbit.length && track>=0){
          const angle=(xOf(slot)<800?2.5:.64)-tracks[track].speed*time();
          orbit.push({sat:true,track,angle,slot,at:time(),micro:true,expires:frame+8*60});
          updateRate();
          lab.J=frame+labCd.J;
          state.uses.J++;
        }
      }
    }
    // 仅检查仍然在线的航天器。相同入轨时刻按台号处理。
    if(state.S && frame>=lab.S && frame>=lab.until){
      let oldest=null;
      for(const c of orbit){
        if(frame-frames(c.at)<6*60)continue;
        if(!oldest || c.at<oldest.at || (c.at===oldest.at && c.slot<oldest.slot))oldest=c;
      }
      if(oldest){
        lab.beam=oldest;
        lab.until=frame+4*60;
        lab.S=frame+labCd.S;
        state.uses.S++;
      }
    }
    if(state.W && frame>=lab.W && orbit.length>=2){
      let first;
      for(const c of orbit){
        if(c.slot==null || frame-frames(c.at)<5*60)continue;
        if(first==null)first=c.slot;
        else if(first!==c.slot){
          lab.bonus+=90;
          lab.W=frame+labCd.W;
          state.uses.W++;
          break;
        }
      }
    }
  }
  function reset(){
    lab={J:0,S:0,M:0,W:0,bonus:0,pending:null,starts:[],beam:null,until:0};
    for(const pool of [inAir,falling,rounds,orbit,surface,fx])pool.length=0;
    frame=debt=serial=shotNo=readyToBlock=0;state.rideReadyFrame=state.hoverReadyFrame=0;action=null;pendingRefunds=[];
    cycle=null;lastIgnition=-Infinity;nextStone=nextTease=0;launches.length=0;
    kinds.splice(0,kinds.length,...initialLayout);
    Object.assign(state,{cash:economy.cash,deliveries:[],oldest:0,swipe:null,sweeps:0,held:0,aux:null,remaining:0,data:0,seconds:0,landed:0,hits:0,blocks:0,throws:0,damage:0,result:null,
      pose:'whistle',side:'left',phase:0,wake:null,wakeReason:'',stage:'安静',round:0,local:0,warning:'',
      hp:Array(width()).fill(0),ruins:Array(width()).fill(false),
      salvageCash:0,uses:{"D":0,"E":0,"I":0,"J":0,"M":0,"P":0,"R":0,"S":0,"T":0,"V":0,"W":0,"X":0,"Y":0},...{"salvage":false,"relay":false,"I":false,"J":false,"M":false,"P":false,"R":false,"S":false,"T":false,"V":false,"W":false,"X":false,"Y":false},
      relayUses:0,
      researchCash:0,specialCount:0,dodges:0,splits:0,shardHits:0,shardDamage:0,fastThrows:0,
      destroyed:0,rebuilt:0,rebuildCost:0,shielded:0,
      fatigue:0,fatigueLimit:moon.fatigueLimit,moonLog:[],assaultAt:null,nextRoundAt:null,
      stageProgress:0,battleTime:0,segment:'安静',
      plans:{},grab:null,cast:null,retort:null,retortDue:null,cooldowns:Array(width()).fill(0),layout:0,construction:null,
      pair:false,radar:false,reuse:false,guards:0,funded:0,buildUntil:0,rapidUntil:0,coolUntil:0,earned:0,claims:0,offer:null,prompt:false,
      launched:0,gunShots:0,spent:0,returned:0,impacts:0,swept:0,whiffs:0,notice:'',noticeAt:0});
    updateRate();refresh();return state;
  }
  function choices(){
    if(state.earned<=state.claims)return [];
    if(!state.offer){
      const order=[["pair","build","grant"],["reuse","radar","S","rapid"],["relay","W","X","rapid"],["salvage","J","Y","T","grant"],["site","P","relay","I","R","build"],["T","V","salvage","M","cool"],["relay","M","R","cool","rapid"],["salvage","I","V","T","X","grant"]][state.claims];
      const available=k=>{
        if(['build','rapid','cool'].includes(k)&&state[k+'Until']>=missionRules.seconds)return false;
        if(["pair","reuse","radar","salvage","relay","I","J","M","P","R","S","T","V","W","X","Y"].includes(k)&&state[k])return false;
        const gun=guns.length>0||state.construction?.type==='gun';
        if(k==='I'&&guns.length+Number(state.construction?.type==='gun')<2)return false;
        if(['I','T','salvage'].includes(k))return gun&&throws.sequence.includes('cluster');
        if(['W','M'].includes(k))return pads.length+Number(state.construction?.type==='pad')>=2;
        if(k==='site')return indices('lock').length>0;
        if(k==='build')return !!state.construction||indices('lot').length>0;
        if(k==='cool')return guns.length>0;
        if(k==='radar')return gun;
        return true;
      };
      const fallback=['grant','rapid','cool','build','site','reuse','pair','radar'];
      state.offer=[...new Set([...order,...fallback])].filter(available).slice(0,3);
      // Only when the usual pool is exhausted. No phantom gun or capped timers.
      if(state.offer.length<3)state.offer.push('guard');
      if(state.offer.length<3)state.offer.push('fund');
    }
    return state.offer;
  }
  function choose(key){
    if(!choices().includes(key))return false;
    if(key==='site'){const slot=indices('lock')[0];kinds[slot]='lot';refresh()}
    else if(key==='guard')state.guards+=3;
    else if(key==='fund')state.funded+=3;
    else if(key==='grant')state.cash+=economy.bonus;
    else if(key==='build'||key==='rapid'||key==='cool'){
      const until=key+'Until';state[until]=Math.max(time(),state[until])+45;
    }else state[key]=true;
    state.claims++;state.offer=null;state.prompt=state.claims<state.earned;return true;
  }
  function skip(){
    if(!state.prompt||state.earned<=state.claims)return false;
    state.claims++;state.offer=null;state.prompt=state.claims<state.earned;return true;
  }
  function build(i,type){
    const cost=type==='pad'?400:300;
    if(state.construction||kinds[i]!=='lot'||state.cash<cost)return false;
    state.cash-=cost;state.spent+=cost;kinds[i]='work';
    if(state.ruins[i])state.rebuildCost+=cost;
    state.construction={i,type,start:time(),left:type==='pad'?20:12};refresh();return true;
  }
  const loadTime=3;
  const fare=sat=>sat?120:200;
  // Work done since ignition is retained across switches. Cancelling cannot bypass a cooldown.
  function eta(r,sat=r.sat,period=r.period){
    if(r.shipment&&sat===r.sat)return Math.max(0,r.shipment.end-time());
    const work=Math.max(0,period-r.progress);
    const fast=Math.max(0,state.rapidUntil-time());
    return Math.max(loadTime,work-Math.min(work/3,fast/2));
  }
  function cancelLoad(r){
    if(!r?.shipment)return;
    const job=r.shipment,index=state.deliveries.indexOf(job);
    state.cash+=job.cost;state.held-=job.cost;
    if(index>=0)state.deliveries.splice(index,1);
    r.shipment=null;
  }
  function plan(i,sat,period,paused){
    const r=state.plans[i];if(!r||![5,10,15].includes(period))return false;
    if(r.shipment&&(paused||sat!==r.sat))cancelLoad(r);
    r.period=period;r.sat=sat;r.paused=paused;refresh();return true;
  }
  function dispatch(slot,r){
    const cost=fare(r.sat);
    if(state.cash<cost||r.shipment)return;
    const job={id:serial++,slot,sat:r.sat,start:time(),end:time()+loadTime,cost};
    state.cash-=cost;state.held+=cost;r.shipment=job;state.deliveries.push(job);
  }
  // Only craft already in orbit can relay. An incoming pair reserves tracks
  // before it settles, but those reservations do not qualify for a boost.
  function relayReady(){
    return state.relay&&orbit.length>1&&
      orbit.some(c=>c.track!==orbit[0].track);
  }
  const flightTime=sat=>sat?economy.satFlight:economy.landerFlight-(relayReady()?economy.relaySaving:0);
  function collectShard(){
    state.shardHits++;
    if(!state.salvage)return 0;
    const gain=economy.salvageUnit;
    state.uses.D++;
    state.salvageCash+=gain;state.cash+=gain;
    return gain;
  }
  function launch(slot,r){
    const {sat,cost}=r.shipment;
    lastIgnition=frame;launches.push(frame);labOnLaunch(sat,slot);
    state.held-=cost;state.spent+=cost;state.launched++;
    if(state.reuse)pendingRefunds.push({due:frame+360,n:cost/4,slot});
    const x=xOf(slot),side=x<800?'left':'right',arm=side==='left'?-1:1;
    const baseFlight=flightTime(sat),relayed=!sat&&baseFlight<economy.landerFlight;
    if(relayed){state.relayUses++;state.uses.E++}
    const ride=!sat&&state.R&&r.period===15&&frame>=state.rideReadyFrame;
    if(ride){state.rideReadyFrame=frame+frames(30);state.uses.R++}
    const span=baseFlight+(ride?3:0),eta=time()+span,id=serial++;
    const theta=(side==='left'?2.5:.64)+.18*(id%3-1);
    const payload=sat?manifests(state.pair?2:1,theta,eta):null;
    const end=sat?payload[0].end:[800+arm*(23+id%3*12),234-id%3*8];
    const start=[x,690],bend=[x+arm*36,398+slot%3*20];
    const gate=[800+arm*(sat?183:105)+(slot%3-1)*26,257+(slot%4)*7];
    inAir.push({id,sat,slot,side,start,bend,gate,span,eta,end,payload,ride,theta,double:sat&&state.pair});
    r.progress=0;r.shipment=null;r.count++;burst(start,'spark',relayed?'中继 −'+economy.relaySaving+' 秒':'');
  }
  function upAt(f,t){
    if(f.hovered&&t<f.eta-.04)return f.hoverPoint;
    if(t>=f.eta-.8)return blend(f.gate,f.end,clamp((t-f.eta+.8)/.8));
    return curve(f.start,f.bend,f.gate,clamp((t-f.eta+f.span)/(f.span-.8)));
  }
  function settle(f){
    if(f.sat){
      for(const {track,angle} of f.payload)orbit.push({sat:true,track,angle,slot:f.slot,at:time()});
      burst(f.end,'online',f.double?'双星 +2':'');
    }else{
      state.landed++;
      if(state.P && orbit.length){
        state.data+=15*new Set(orbit.map(c=>c.track)).size;
        state.uses.P++;
      }
      surface.push({sat:false,pos:f.end,at:time()});burst(f.end,'online','+1');
      if(f.ride){
        const [{track,angle}]=manifests(1,f.theta,time());
        orbit.push({sat:true,track,angle,at:time(),slot:f.slot});
      }
      if(state.landed>=missionRules.landings)state.result='win';
    }
    updateRate();
  }
  const oldest=()=>!surface.length||orbit.length&&orbit[0].at<=surface[0].at?orbit[0]:surface[0];
  // The hand chases one live object. It leaves its orbit / landing site only
  // on the frame when the fingers close, never at the start of anticipation.
  const onMoon=i=>[800+62*Math.sin(-.79+i%7*.26),188+62*Math.cos(-.79+i%7*.26)];
  const spot=(craft,t)=>craft.sat?craftPosition(craft,t):onMoon(surface.indexOf(craft));
  const ramp=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
  // Offsets in this curve are simulation frames relative to release. The same
  // wrist drives the held cargo, the drawing, the trails and the launch impulse.
  const cubic=(a,b,c,d,t)=>blend(curve(a,b,c,t),curve(b,c,d,t),t);
  function backswing(hand,release,style,mode=style,slot=3){
    const target=xOf(slot);
    const aim=(target-800)*hand,front=Math.abs(aim)<165,side=!front&&aim>0;
    const pitch=style==='pitch',heavy=style==='rock',meteor=style==='meteor';
    const far=clamp((Math.abs(aim)-300)/400),extra=pitch?12:heavy?6:0;
    const m={hand,release,style,mode,slot,target,route:front?'front':side?'side':'cross'};
    if(mode==='fast'){
      // Pull into depth then drive on the single line to the actual slot.
      m.route='drive';
      m.knuckle=[136+aim*.055,12+Math.abs(aim)*.013];
      m.out=launchPoint(m,m.knuckle);
      const dx=target-m.out[0],dy=709-m.out[1],k=38/Math.hypot(dx,dy);
      m.v=[dx*k,dy*k];
      m.top=[m.knuckle[0]-hand*m.v[0]*25/9,m.knuckle[1]-m.v[1]*25/9];
      return m;
    }
    // Accelerate past the cheek, with the low point reserved for the
    // empty hand. A cross-body throw arcs over the far side of the head.
    if(front){
      m.top=[123,-63];
      m.turn=[157,-47];
      m.guide=[169,-20];
      m.knuckle=[125+aim*.12,34+aim*.065+extra*.55+(meteor?9:0)];
    }else if(side){
      m.top=[82,-100];
      m.turn=[115,-91];
      m.guide=[132,-76];
      m.knuckle=[147+54*far+extra,7-20*far-extra*.52];
    }else{
      // Coil high on the rear shoulder. Clear the crown early so the
      // delivery is already descending as the hand reaches the far cheek.
      m.top=[72+extra,-115];
      m.turn=[-23,-122];
      m.guide=[-76,-115];
      m.knuckle=[-140-37*far-extra,32-17*far-extra*.55];
    }
    if(mode==='cluster'){
      if(front)m.top=[100,-60];
      m.knuckle[1]+=8;
    }
    m.out=launchPoint(m,m.knuckle);
    const dx=target-m.out[0],dy=709-m.out[1],speed=mode==='cluster'?26:pitch?31:heavy?27:meteor?24:26;
    const len=Math.hypot(dx,dy);
    m.v=[speed*dx/len,speed*dy/len];
    const tangent=[hand*m.v[0],m.v[1]];
    // Solve the final handle against the actual last 60 Hz sample, so even
    // frame stepping shows a fast, continuous transition from wrist to cargo.
    m.split=side?-5:front?-6:-8;
    const u=-1/m.split,t=1-u;
    m.incoming=m.knuckle.map((x,i)=>
      (x-tangent[i]-m.turn[i]*u**3-3*m.guide[i]*u*u*t-x*t**3)/(3*u*t*t));
    return m;
  }
  function launchPoint(m,p){return [800+m.hand*p[0],188+p[1]];}
  // Oblique shoulder orbit. It narrows on screen as the hand passes behind
  // the body. The arc and the real hand share the same phase and projection.
  function wheelAt(m,t){
    if(!['pitch','rock'].includes(m.mode)||t < -87||t > -25)return null;
    const k=(t+87)/62,theta=2*Math.PI*(2.4*k+7.6*k**1.65);
    const strength=ramp(0,.24,k)*(1-ramp(.91,1,k));
    const r=49+11*strength,cx=128,cy=16,ratio=.69+.065*strength;
    const u=r*Math.sin(theta),v=-r*Math.cos(theta);
    const dx=cx+u*ratio+.20*v,dy=cy+v-.13*u,dz=-18-.69*u+.14*v;
    return {k,theta,dx,dy,dz,r,cx,cy,ratio,strength,pos:launchPoint(m,[dx,dy])};
  }
  // World-space follow-through, in the throwing shoulder's local frame.
  // The pads trail the projectile. Once clear, the elbow rolls inward and
  // the wrist falls past the shoulder before the fingers curl back to idle.
  function followThrough(m,t){
    const [x,y]=m.knuckle,speed=Math.hypot(...m.v);
    const u=m.hand*m.v[0]/speed,v=m.v[1]/speed;
    const drive=m.mode==='fast',cross=m.route==='cross',front=m.route==='front';
    const dir=u>0?1:-1;
    const fan=m.style==='meteor';
    const coast=drive?20+12*ramp(.35,.78,Math.abs(u)):fan?48:3.66*speed;
    const arc=drive?(u>0?57:77):fan?97:front?66:cross?74:83;
    const bottom=drive?13:cross?12:m.style==='rock'?15:14;
    const dip=drive?106:front?46:cross?62:86;
    function swing(f){
      const lead=drive?coast*(1-Math.exp(-f/8)):coast*(1-Math.exp(-f/4.45));
      const cut=arc*ramp(1,drive?7:10,f);
      // Let all three shards clear the fingertips before the wrist drops
      // into the fan. Keep the third, near-vertical fragment in front.
      const drop=dip*ramp(fan?7:drive?3:2,bottom,f);
      return [x+lead*u-dir*v*cut,y+lead*v+dir*u*cut*(fan?.57:1)+drop];
    }
    if(t<=bottom)return swing(t);
    const low=swing(bottom),inside=cross||drive&&u<-.45;
    // Return below the face on a cross, folding the elbow first.
    const outside=front||drive&&u<0&&!inside;
    const a=[low[0]+(cross?68:outside?24:inside?-44:-60),low[1]+(cross?20:9)];
    const b=[inside?163:outside?192:103,inside?166:outside?43:90];
    return cubic(low,a,b,[115,-13],ramp(bottom,30,t));
  }
  function windupPoint(m,t){
    const {style,top,turn,knuckle}=m;
    if(t>=0)return followThrough(m,t);
    const start=[110,40],rest=[115,-13];
    if(m.mode==='fast'){
      if(t< -139)return cubic(rest,[148,13],[98,83],start,ramp(-180,-139,t));
      if(t< -93)return cubic(start,[152,86],[221,44],[226,0],ramp(-139,-93,t));
      if(t< -47)return cubic([226,0],[227,-48],[209,-57],[192,-53],ramp(-93,-47,t));
      if(t< -15)return cubic([192,-53],[172,-69],[top[0]+24,top[1]-5],top,ramp(-47,-15,t));
      if(t< -5)return top;
      const v=[m.hand*m.v[0],m.v[1]];
      return knuckle.map((x,i)=>x+v[i]*t*(10+t)/9);
    }
    if(m.mode==='cluster'&&t< -15){
      if(t< -139)return cubic(rest,[135,20],[88,91],start,ramp(-180,-139,t));
      if(t< -104)return cubic(start,[139,96],[97,128],[22,120],ramp(-139,-104,t));
      if(t< -52){
        const pressure=Math.sin(Math.PI*(t+104)/26)**2;
        return [22-13*pressure,120-11*pressure];
      }
      return cubic([22,120],[144,133],[181,-51],top,ramp(-52,-15,t));
    }
    if(style==='meteor'&&t < -15){
      if(t < -120)return cubic(rest,[118,92],[200,-35],[195,-36],ramp(-180,-120,t));
      if(t < -77)return blend([195,-36],[201,-48],ramp(-120,-77,t));
      if(t < -45)return cubic([201,-48],[200,-4],[198,57],[141,47],ramp(-77,-45,t));
      return cubic([141,47],[103,33],[91,-44],top,ramp(-45,-15,t));
    }
    if((style==='pitch'||style==='rock')&&t < -15){
      if(t < -139)return cubic(rest,[139,15],[85,126],start,ramp(-180,-139,t));
      if(t < -115)return cubic(start,[87,65],[101,139],[152,132],ramp(-139,-115,t));
      if(t < -87)return cubic([152,132],[244,91],[177,-38],[118.2,-33],ramp(-115,-87,t));
      if(t <= -25){const w=wheelAt(m,t);return [w.dx,w.dy]}
      return cubic([118.2,-33],[155,-59],[top[0]+18,top[1]-17],top,ramp(-25,-15,t));
    }
    if(t < -15)return cubic(start,[154,46],[top[0]+51,-43],top,ramp(-27,-15,t));
    if(t < -11){
      if(m.mode==='pitch'){
        const whip=Math.sin(Math.PI*(t+15)/4);
        return [top[0]-7*whip,top[1]+4*whip];
      }
      return top;
    }
    const side=m.route==='side',front=m.route==='front',split=m.split;
    if(t < split&&!side&&!front)return cubic(top,[top[0]-17,top[1]-9],
      [turn[0]+31,turn[1]-4],turn,(t+11)/(11+split));
    if(t < split)return cubic(top,[top[0]+(side?-20:18),top[1]-2],
      [turn[0]+(front?13:-12),turn[1]-(front?32:9)],turn,(t+11)/(11+split));
    return cubic(turn,m.guide,m.incoming,knuckle,1-t/split);
  }
  function wristAt(m,t){return launchPoint(m,windupPoint(m,t))}
  function snatch(pitch){
    const touch=frame+20,t=touch/60;
    const wanted=grabTarget(pitch,t);
    if(!wanted)return false;
    const contact=spot(wanted,t),hand=contact[0]<800?-1:1;
    const grab=state.grab={pitch,hand,sat:wanted.sat,contact,touch,start:frame,
      letGo:frame+(pitch?180:68),target:wanted,held:false,extent:0,
      pos:[800+hand*115,175],pulled:0,load:0,flick:0};
    // Commit a real target and a throwing style together, before the wind-up.
    // A skipped window or fallback rock never consumes the next special.
    const mode=pitch?throws.sequence[state.specialCount++%throws.sequence.length]:'normal';
    const slot=mark();
    state.cast=backswing(hand,grab.letGo,pitch?'pitch':'normal',mode,slot);
    doPose(pitch?'pitchPrep':'throw',pitch?3:1.65,hand<0?'left':'right');
    steerHand(grab);
    return true;
  }
  function steerHand(g){
    const u=frame-g.start,sign=g.hand,wind=g.letGo-g.start;
    const reach=ramp(6,19,u),curl=ramp(0,6,u)*(1-ramp(6,15,u));
    const pull=ramp(26,41,u),load=ramp(wind-27,wind-15,u),flick=ramp(wind-15,wind,u);
    const aim=g.held?g.contact:spot(g.target,time());
    const start=[800+sign*(115-28*curl),175+49*curl];
    const hand=blend(start,aim,reach);
    hand[1]+=48*Math.sin(reach*Math.PI);
    if(!g.held&&frame===g.touch){
      const list=g.sat?orbit:surface;
      g.contact=[...aim];list.splice(list.indexOf(g.target),1);labGrab(g.target);
      updateRate();g.held=true;burst(g.contact,'clutch');
      effort((g.pitch?moon.work.pitch:moon.work.normal)+(g.sat&&orbit.length>=3?1:0));
    }
    const m=state.cast,elapsed=u-wind;
    g.pos=blend(hand,wristAt(m,elapsed),pull);
    g.pos[1]+=56*Math.sin(pull*Math.PI);
    g.extent=reach*(1-pull);g.pulled=pull;g.load=load;g.flick=flick;
    if(frame===g.letGo){
      burst(g.pos,'hurl');deflect(g.sat,g.pos,m.slot,m.mode,m.v);
      if(g.pitch)logMoon(throws.label[m.mode]);
      state.grab=null;
    }
  }
  function doPose(name,span,side='right',extra={}){
    action={start:frame,span:Math.round(span*60),...extra};
    Object.assign(state,{pose:name,side,phase:0});
  }
  function deflect(sat,origin,slot,mode='normal',impulse=null){
    const p=[...origin],end=[xOf(slot),709];
    const slap=mode==='normal'&&!impulse;
    const bend=slap?slapBend(p,end[0]):reboundBend(p,end[0]);
    const span=throws.span[mode]??4.7;
    if(mode==='shard'){
      // The fragments leave a visible fan and can each be intercepted once.
      bend[0]=mix(p[0],end[0],.72);
      bend[1]=p[1]-Math.min(50,Math.abs(end[0]-p[0])*.16);
    }
    falling.push({sat,p,end,bend,impulse,start:time(),span,slot,mode,aimed:false});
    if(mode!=='shard')state.throws++;
    if(mode==='fast')state.fastThrows++;
    return bend;
  }
  function downAt(d,t){
    const k=clamp((t-d.start)/d.span);
    if(k===0)return d.p;
    if(k===1)return d.end;
    if(d.mode==='fast')return blend(d.p,d.end,k);
    if(d.mode==='shard')return curve(d.p,d.bend,d.end,k);
    if(d.impulse||d.mode==='pitch'){
      // Start with the wrist velocity. The initial impulse decays under drag,
      // then gravity and lateral spin carry the object to the original slot.
      const impulse=d.impulse||[0,0];
      const pitch=d.mode==='pitch',tau=pitch?5.4:4.7;
      const lead=tau*(1-Math.exp(-k*d.span*60/tau));
      const spin=pitch?Math.sin(2*Math.PI*k)*Math.sin(Math.PI*k):0;
      const qx=k*(.18+.82*k),qy=k*(.40+.60*k)+.038*spin;
      const x=d.p[0]+impulse[0]*lead+(d.end[0]-d.p[0]-impulse[0]*tau)*qx;
      const y=d.p[1]+impulse[1]*lead+(d.end[1]-d.p[1]-impulse[1]*tau)*qy;
      // The first interceptor keeps its ORIGINAL aim. The payload swerves
      // past the predicted contact and visibly returns to its intended slot.
      let shift=0;
      if(d.dodge&&t>d.dodge.start){
        const {start,peak,end,width}=d.dodge;
        shift=width*ramp(start,peak,t)*(1-ramp(peak,end,t));
      }
      return [x+(d.slot<4?-1:1)*spin*155+shift,y];
    }
    // A fast wrist flick, a short hang at the apex, then a gravity-driven fall.
    const q=k+.078*Math.sin(2*Math.PI*k)+.029*Math.sin(4*Math.PI*k);
    // Only the opening of a single slap changes. Rejoin the old curve
    // above the defence zone with matching position and tangent.
    if(d.mode==='normal'){
      const old=reboundBend(d.p,d.end[0]),f=ramp(.035,.35,q);
      return curve(d.p,blend(d.bend,old,f),d.end,q);
    }
    return curve(d.p,d.bend,d.end,q);
  }

  function mark(){
    const targets=indices('pad').concat(indices('gun'),indices('work'));
    // Last facility may have fallen during wind-up. Keep the throw on the
    // playfield even when every unlocked location is empty.
    const selection=targets.length?targets:indices('lot');
    const i=selection[(shotNo*5+state.round)%selection.length];shotNo++;return i??0;
  }
  // Only wind up for a real group that will still be airborne at contact.
  function sweepTargets(contact,side){
    return inAir.filter(f=>(!side||side===f.side)&&f.eta>contact+.12&&f.eta-contact<=f.span*.45+1e-7);
  }
  function lineUp(contact){
    if(contact>missionRules.seconds)return null;
    const all=sweepTargets(contact);
    if(!all.length)return null;
    const L=all.filter(f=>f.side==='left'),R=all.filter(f=>f.side==='right');
    const urgent=all.reduce((a,b)=>a.eta<b.eta?a:b);
    const pickLeft=L.length===R.length ? urgent.side==='left' : L.length>R.length;
    const group=pickLeft?L:R;
    // One physical contact tick for the whole group. Use the earlier, actual
    // flight positions for brushes on the way to the outermost target.
    const marks=group.map(f=>{
      const p=upAt(f,contact),b=reboundBend(p,xOf(f.slot));
      const dx=b[0]-p[0],dy=b[1]-p[1],l=Math.hypot(dx,dy);
      return {p,dir:[dx/l,dy/l],f,at:0};
    }).sort((a,b)=>Math.abs(a.p[0]-800)-Math.abs(b.p[0]-800));
    const end=marks.at(-1),side=end.f.side,sign=side==='left'?-1:1;
    const local=p=>[sign*(p[0]-800),p[1]-188],target=local(end.p);
    const v=[sign*end.dir[0],end.dir[1]],inward=v[0]<0;
    let speed=15+Math.min(18,Math.hypot(...target)*.052);
    // Shorten the follow-through only when the return lane crosses an
    // earlier payload. Leave the rebound itself and its clock untouched.
    for(const m of marks){
      const dx=m.p[0]-end.p[0],dy=m.p[1]-end.p[1];
      const along=dx*end.dir[0]+dy*end.dir[1],across=dx*end.dir[1]-dy*end.dir[0];
      if(along>0&&Math.abs(across)<45)speed=Math.min(speed,Math.max(11,.17*along));
    }
    const behind=d=>[target[0]-v[0]*d,target[1]-v[1]*d];
    const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const knots=[{t:-1,p:behind(speed)}];
    // A central pad can be inside its own satellite. Reach around the
    // far side before swatting it back in, instead of following screen X.
    if(inward&&marks.length>1)knots.unshift({t:-4,p:behind(speed+55)});
    for(let i=marks.length-2;i>=0;i--){
      const m=marks[i],next=knots[0];
      m.at=next.t-Math.max(2,Math.ceil(distance(local(m.p),next.p)/46));
      m.brush=upAt(m.f,contact+m.at/60);
      knots.unshift({t:m.at,p:local(m.brush)});
    }
    for(const m of marks){m.id=m.f.id;delete m.f}
    const first=knots[0],start=inward&&marks.length===1?behind(speed+83):
      [Math.min(71,first.p[0]-63),84];
    knots.unshift({t:Math.min(-9,first.t-Math.max(4,Math.ceil(distance(start,first.p)/42))),p:start});
    const arc={v,speed,knots,marks};
    return {side,contact,first:marks[0].p,last:end.p,count:marks.length,arc};
  }
  const moon=missionRules.moon;
  const frames=s=>s==null?Infinity:Math.round(s*60);
  function logMoon(kind){
    const x=state;
    x.moonLog.push({round:x.round,at:time(),kind,stage:x.stage,segment:x.segment,fatigue:x.fatigue});
  }
  function effort(n){
    if(state.wake===null||state.stage==='喘息')return;
    state.fatigue=Math.min(state.fatigueLimit,state.fatigue+n);
  }
  function pressure(){
    while(launches.length&&launches[0]<=frame-frames(moon.lookback))launches.shift();
    return Math.max(launches.length,inAir.length);
  }
  function idleSky(){
    return !inAir.length && frame-lastIgnition>=frames(moon.idleAfter);
  }
  function planCycle(start){
    const x=state,load=pressure();
    const probe=moon.probe[load>=moon.busy?2:load<=1?0:1];
    const assault=start+frames(probe);
    cycle={start,assault,end:assault+frames(moon.attack),rest:null,
      next:assault+frames(moon.attack+moon.rest),load};
    x.round++;x.assaultAt=assault/60;x.nextRoundAt=cycle.next/60;
    x.swipe=null;x.fatigue=0;
  }
  function forecast(arrive){
    if(!cycle||!Number.isFinite(arrive))return null;
    const t=frames(arrive);
    if(t<cycle.start)return '苏醒';
    if(t>=cycle.next)return null;
    if(cycle.rest!==null)return cycle.resting?'喘息':null;
    if(state.stage==='观望')return null;
    if(t<cycle.assault)return '试探';
    if(t<cycle.end)return '强攻';
    return '喘息';
  }
  function phaseOf(stage,segment,from,to){
    const x=state,changed=x.stage!==stage;
    x.stage=stage;x.segment=segment;
    x.remaining=Math.max(0,(to-frame)/60);
    x.stageProgress=clamp((frame-from)/Math.max(1,to-from));
    if(changed)logMoon(stage);
  }
  function takeBreak(){
    const x=state,spent=x.fatigue,forced=spent>=x.fatigueLimit;
    cycle.rest=frame;cycle.resting=forced||spent>=moon.restMinWork||!idleSky();
    cycle.work=spent;
    // Don't pant through an empty sky. Idling has its own short recovery.
    const span=!cycle.resting?moon.idleRecovery:forced?moon.exhaustedRest:
      spent>=moon.heavyWork?moon.rest:moon.lightRest;
    cycle.next=frame+frames(span);
    x.nextRoundAt=cycle.next/60;
    x.swipe=null;x.warning='';x.retort=x.retortDue=null;
    if(forced)logMoon('疲劳');
    if(cycle.resting)doPose('tired',span);
  }
  function tease(){
    if(frame<nextTease)return;
    doPose('taunt',1.5);state.whiffs++;logMoon('嘲讽');
    nextTease=frame+frames(moon.tauntGap);
  }
  function stone(){
    if(frame<nextStone||(!pads.length&&!guns.length)){tease();return}
    const hand=state.round%2?1:-1;
    state.cast=backswing(hand,frame+180,'rock','rock',mark());
    doPose('rockPrep',3,hand<0?'left':'right');
    nextStone=frame+frames(moon.rockGap);logMoon('投石');
  }
  function animateAction(){
    const x=state;
    if(action){
      x.phase=clamp((frame-action.start)/action.span);
      if(x.grab)steerHand(x.grab);
      if(x.phase>=1){action=null;x.pose='idle';x.phase=0}
    }
    // Finish the attack that was telegraphed even if traffic falls to zero
    // or another interception fills the fatigue meter during wind-up.
    if(x.cast&&x.cast.release===frame){
      const {style,out,v}=x.cast;
      if(style==='pitch'||style==='rock'){
        doPose(style,.68,x.side);
        if(style==='rock'){deflect(false,out,x.cast.slot,'rock',v);burst(out,'hurl');effort(moon.work.rock)}
      }else if(style==='meteor'){
        doPose('meteor',.78);burst(out,'split');
        const fan=[v,[-11,21],[0,19]];
        (x.round%2?[1,3,6]:[1,4,6]).forEach((i,j)=>deflect(false,out,i,'meteor',fan[j]));
        effort(moon.work.meteor);
      }
    }
    if(x.cast&&frame>x.cast.release+42)x.cast=null;
    if(x.swipe&&frame===x.swipe.strike){
      if(sweepTargets(x.swipe.contact,x.swipe.side).length)doPose('sweep',.75,x.swipe.side);
      else x.swipe=null;
    }
    if(x.pose==='sweep'&&!action.spent&&time()+1e-7>=x.swipe.contact){
      action.spent=true;
      const targets=sweepTargets(x.swipe.contact,x.swipe.side);
      if(targets.length){
        x.sweeps++;effort(moon.work.sweep+targets.length);
        logMoon('横扫');
      }
      for(const f of targets){
        const point=upAt(f,time());inAir.splice(inAir.indexOf(f),1);
        burst(point,'swat');x.blocks++;x.swept++;deflect(f.sat,point,f.slot,'sweep');
      }
    }
  }
  function clockMoon(){
    const x=state;
    if(x.wake===null){
      const item=oldest();
      x.oldest=item?time()-item.at:0;
      if(!item||(x.oldest<40-1e-8&&orbit.length+surface.length<=3)){
        x.phase=(time()%4)/4;return
      }
      x.wake=frame;updateRate();x.wakeReason=orbit.length+surface.length>3?'count':'age';
      planCycle(frame+frames(moon.wake));
      doPose('wake',moon.wake);
    }
    animateAction();
    x.battleTime=Math.max(0,(frame-x.wake)/60-moon.wake);
    if(frame<cycle.start){phaseOf('苏醒','苏醒',x.wake,cycle.start);return}
    if(frame>=cycle.next)planCycle(frame);
    const c=cycle,r=frame-c.start,a=frame-c.assault;
    x.local=r/60;
    // Normal stages share a planned curve, but busy rounds can end early.
    // Never interrupt a held object, the sweep contact or a release pose.
    if(c.rest===null&&(frame>=c.end||x.fatigue>=x.fatigueLimit)&&!action&&!x.grab)takeBreak();
    if(c.rest!==null){
      const kind=c.resting?'喘息':'观望';
      phaseOf(kind,kind,c.rest,c.next);
      x.fatigue=c.work*(1-x.stageProgress);
      return;
    }
    const sweep=frames(moon.sweep),meteor=frames(moon.meteor),last=frames(moon.pursuit);
    const quiet=idleSky()&&(!x.grab||x.grab.cleanup)&&!(action&&['pitchPrep','pitch','meteorPrep','meteor','sweepPrep','sweep'].includes(x.pose));
    const stage=quiet?'观望':a<0?'试探':'强攻';
    const segment=stage!=='强攻'?stage:a>=last?'追击':a>=meteor?'流星':a>=sweep?'横扫':throws.sequence.length?'特殊投掷':'普通抓投';
    phaseOf(stage,segment,a<0?c.start:c.assault,a<0?c.assault:c.end);
    const load=pressure();
    if(x.fatigue<x.fatigueLimit&&(!action||x.pose==='block')){
      if(quiet){
        // One ordinary clean-up per round prevents parked craft earning forever.
        if(r===0&&snatch(false)){x.grab.cleanup=true;logMoon('清理')}
        else if(a===0||a===last)stone();
        else if(r===0||a===-120||a===meteor)tease();
      }else if(r===0||a===-120){
        if(snatch(false))logMoon('抓投');else tease();
      }else if(a===0||a===last){
        if(a===last&&load<moon.pursuitMin){if(snatch(false))logMoon('抓投');else tease()}
        else if(snatch(throws.sequence.length>0))logMoon(!throws.sequence.length?'抓投':a===0?'特殊投掷':'追击');
        else stone();
      }else if(a===sweep){
        x.swipe=lineUp(time()+1.55);
        if(x.swipe){
          x.swipe.strike=frame+84;
          doPose('sweepPrep',1.4,x.swipe.side);
        }
      }else if(a===meteor&&load>=moon.meteorMin){
        x.cast=backswing(1,frame+180,'meteor','meteor',1);
        doPose('meteorPrep',3);logMoon('流星');
      }
    }
    x.warning=({pitchPrep:throws.label[x.cast?.mode],rockPrep:'抛掷岩块',meteorPrep:'流星散射'})[x.pose]||'';
  }
  function grabTarget(pitch,t){
    const valid=state.J?orbit.filter(c=>!c.micro||c.expires>frames(t)):orbit;
    const visible=valid.find(c=>{const [x,y]=spot(c,t);return Math.abs(x-800)>75||y>188});
    let wanted=valid.length && (pitch||!surface.length||valid[0].at<=surface[0].at)?valid[0]:surface[0];
    if(wanted?.sat&&visible&&spot(wanted,t)[1]<188&&Math.abs(spot(wanted,t)[0]-800)<75)wanted=visible;
    return wanted;
  }
  function reboundBend(p,x){
    return [mix(p[0],x,.91),p[1]+(p[1]<200?48:94)];
  }
  function slapBend(p,x){
    const [bx,by]=reboundBend(p,x);
    // Steepen shallow rebounds by sharing the change between X and Y.
    // Capping the vertical boost keeps the flight descending as it rejoins.
    const dx=bx-p[0],dy=Math.max(by-p[1],Math.min(by-p[1]+82,.63*Math.abs(dx)));
    return [p[0]+Math.sign(dx)*Math.min(Math.abs(dx),dy/.63),p[1]+dy];
  }
  // Rendering query only. Never reserve a craft, debit fatigue or mutate launch history.
  function blockLead(){
    if(!cycle||cycle.rest!==null||frame<cycle.start||frame>=cycle.end||
       !inAir.length||state.fatigue>=state.fatigueLimit||state.pose==='block'||state.pose==='sweepPrep')return null;
    let nearest=null;
    const sweep=cycle.assault+frames(moon.sweep),meteor=cycle.assault+frames(moon.meteor),pursuit=cycle.assault+frames(moon.pursuit);
    for(let i=inAir.length-1;i>=0;i--){
      const f=inAir[i],at=frames(f.eta),lead=at-frame;
      if(lead<1||lead>17||lead>=(nearest?.lead||18)||at>=cycle.end||at<readyToBlock)continue;
      if(state.grab&&!state.grab.held&&state.grab.touch<=at&&state.fatigue+
        (state.grab.pitch?moon.work.pitch:moon.work.normal)+(state.grab.sat&&orbit.length>=4?1:0)>=state.fatigueLimit)continue;
      if(state.pose==='rockPrep'&&state.cast.release<=at&&state.fatigue+moon.work.rock>=state.fatigueLimit)continue;
      const busy=!!action&&(at<action.start+action.span||['pitchPrep','rockPrep','meteorPrep'].includes(state.pose));
      if(busy&&(at<cycle.assault||['meteor','sweep'].includes(state.pose)||state.pose==='meteorPrep'&&at>=state.cast.release))continue;
      let secondary=busy,hand=busy?(state.side==='left'?1:-1):(f.side==='left'?-1:1);
      const cross=t=>frame<t&&t<=at;
      if(!busy){
        if(cross(cycle.assault-120))continue;
        if(cross(sweep)&&lineUp(sweep/60+1.55))continue;
        if(cross(cycle.assault)||cross(meteor)||cross(pursuit)){
          const start=cross(cycle.assault)?cycle.assault:cross(meteor)?meteor:pursuit;
          const load=Math.max(launches.filter(t=>t>start-frames(moon.lookback)).length,inAir.length);
          if(start===meteor){
            if(load>=moon.meteorMin){secondary=true;hand=-1}
          }else{
            const pitch=throws.sequence.length>0&&(start!==pursuit||load>=moon.pursuitMin);
            const t=(start+20)/60;
            const wanted=grabTarget(pitch,t);
            if(wanted){
              secondary=true;hand=spot(wanted,t)[0]<800?1:-1;
            }else if(pitch&&start>=nextStone&&(pads.length||guns.length)){secondary=true;hand=state.round%2?-1:1}
            else if(start>=nextTease){secondary=true;hand=-1}
          }
        }
      }
      if(secondary&&lead>13)continue;
      const p=upAt(f,f.eta-.04),bend=slapBend(p,xOf(f.slot));
      nearest={p,bend,lead,secondary,hand,side:f.side};
    }
    return nearest;
  }
  function arrivals(){
    for(let i=inAir.length-1;i>=0;i--){
      const f=inAir[i];if(time()+1e-8<f.eta)continue;
      const strong=state.stage==='强攻',freeHand=strong&&(!action||!['sweepPrep','sweep','meteor'].includes(state.pose));
      const canBlock=state.wake!==null&&frame>=readyToBlock&&frame<cycle.end&&state.fatigue<state.fatigueLimit&&
        (freeHand||(!action&&state.stage==='试探'));
      if(canBlock){
        readyToBlock=frame+(strong?economy.strongCool:economy.cool)*60;
        const hover=!f.sat&&state.V&&!f.hovered&&frame>=state.hoverReadyFrame;
        effort(moon.work.block);logMoon(hover?'悬停避障':'截击');
        const p=upAt(f,f.eta-.04);burst(p,'slap');
        let bend;
        if(hover){
          state.uses.V++;state.hoverReadyFrame=frame+frames(20);
          f.hovered=true;f.hoverPoint=p;f.eta+=3;f.span+=3;
          bend=slapBend(p,xOf(f.slot));
        }else{
          inAir.splice(i,1);state.blocks++;
          if(!f.sat&&state.Y){state.uses.Y++;state.data+=40}
          bend=deflect(f.sat,p,f.slot);
        }
        const hand=action?(state.side==='left'?1:-1):(f.side==='left'?-1:1);
        // Retain the striking hand and tangent even if a throw starts mid-recovery.
        state.aux={side:f.side,at:time(),p,bend,hand,secondary:!!action};
        if(!action)doPose('block',.55,f.side);
      }else{inAir.splice(i,1);settle(f);if(state.result)return}
    }
    if(state.wake===null)clockMoon();
  }
  function impact(d){
    const i=d.slot,x=state,type=kinds[i];
    x.impacts++;
    if(!maxHP(type)){burst(d.end,'hit');return}
    if(x.guards){
      x.guards--;x.shielded++;burst(d.end,'online','防护抵消');return;
    }
    const loss=Math.min(x.hp[i],defense.damage[d.mode]??defense.damage.normal);
    x.hp[i]-=loss;x.damage+=loss;
    if(d.mode==='shard')x.shardDamage+=loss;
    if(loss>0&&['normal','pitch','fast','cluster','shard','sweep'].includes(d.mode)&&!x.retort)x.retortDue=frame;
    if(x.hp[i]>0){burst(d.end,'hit','−'+loss);return}
    // Only the pending delivery is cancelled. Flights and shells already
    // launched have their own state and remain independent of this site.
    cancelLoad(x.plans[i]);delete x.plans[i];
    if(type==='gun')for(const shot of rounds)if(shot.gun===i)shot.gun=-1;
    x.cooldowns[i]=0;x.destroyed++;x.ruins[i]=true;kinds[i]='lot';
    x.notice=num(i)+' 号'+(type==='pad'?'发射台':'拦截炮')+'被摧毁，可原地重建';
    x.noticeAt=time();
    refresh();burst(d.end,'hit','已摧毁');
  }
  // Solve the lead using the same time-dependent path as the falling sprite.
  // A late contact cannot retroactively prevent a ground hit.
  function interceptAt(i,d,now){
    const {x,y}=range(i),p=[x,y],end=d.start+d.span,speed=defense.projectileSpeed;
    const reachable=t=>{
      const [x,y]=downAt(d,t);
      return (x-p[0])**2+(y-p[1])**2<=(speed*(t-now))**2;
    };
    let lo=now,hi=end-step;
    if(hi<=lo||!reachable(hi))return null;
    for(let k=0;k<10;k++){
      const t=(lo+hi)/2;
      if(reachable(t))hi=t;else lo=t;
    }
    return {p,d,dest:downAt(d,hi),start:now,intercept:hi};
  }
  function defenses(){
    const now=time();
    for(const i of guns)state.cooldowns[i]=Math.max(0,state.cooldowns[i]-step*(now-step<state.coolUntil?2:1));
    for(const d of falling){
      if(d.aimed||!guns.length||now>=d.start+d.span)continue;
      const position=downAt(d,now);
      let gun,nearest=Infinity,shot;
      for(const i of guns){
        if(state.cooldowns[i]>1e-8||!inRange(i,position))continue;
        const dx=Math.abs(xOf(i)-position[0]);
        if(dx>=nearest)continue;
        const aim=interceptAt(i,d,now);
        if(aim){gun=i;nearest=dx;shot=aim}
      }
      if(!shot)continue;
      if(d.mode==='pitch'&&!d.dodge){
        const peak=shot.intercept, end=Math.min(peak+.68,d.start+d.span);
        const sign=shot.dest[0]<800?1:-1;
        d.dodge={start:now,peak,end,width:sign*throws.dodgeWidth};
        shot.evaded=true;
      }
      shot.gun=gun;rounds.push(shot);state.gunShots++;
      state.cooldowns[gun]=missionRules.gunCooldown;d.aimed=true;
      burst(shot.p,'spark');
    }
    for(let i=rounds.length-1;i>=0;i--){
      const r=rounds[i];
      if(now<r.intercept)continue;
      rounds.splice(i,1);
      const which=falling.indexOf(r.d);
      if(which===-1)continue;
      const d=r.d;
      if(r.evaded){
        d.aimed=false;state.dodges++;
        burst(r.dest,'spark','闪避');logMoon('闪避首炮');
        continue;
      }
      falling.splice(which,1);
      state.hits++;
      if(d.mode==='cluster'){
        // The intact body is gone. A boundary hit folds the fan inwards.
        const n=Math.min(throws.spread,width());
        const first=Math.max(0,Math.min(width()-n,d.slot-Math.floor(n/2)));
        state.splits++;logMoon('拦截分裂');
        burst(r.dest,'split','分裂 ×'+n);
        const net=state.T&&kinds[r.gun]==='gun';
        for(let j=0;j<n;j++){
          if(net&&j===Math.floor(n/2)){
            state.uses.T++;state.cooldowns[r.gun]+=2;
            state.hits++;collectShard();
          }else deflect(d.sat,r.dest,first+j,'shard');
        }
      }else{
        const gain=d.mode==='shard'?collectShard():0;
        if(d.mode==='shard'&&state.I&&kinds[r.gun]==='gun'){
          state.uses.I++;state.cooldowns[r.gun]=Math.max(0,state.cooldowns[r.gun]-2);
        }
        burst(r.dest,'blast',gain?'回收 +¥'+gain:'');
      }
    }
    for(let i=falling.length-1;i>=0;i--){
      const d=falling[i];
      if(now<d.start+d.span)continue;
      falling.splice(i,1);
      impact(d);
    }
  }

  // A short visual reaction on a free beat. Never occupy the hand used by the
  // combat scheduler, postpone a block or change the attack timeline.
  function reactToLoss(){
    const x=state;
    if(x.retort && (x.pose!=='idle'||frame>=x.retort.endFrame))x.retort=null;
    if(x.retortDue===null)return;
    if(frame-x.retortDue>84||x.pose==='tired'){x.retortDue=null;return}
    if(x.pose!=='idle'||x.grab||x.result||!cycle)return;
    // A free-hand slap can outlast the throw. Let the wrist finish its arc.
    if(x.aux&&frame-frames(x.aux.at)<(x.aux.secondary?23:33))return;
    const {assault:a,end,next}=cycle;
    let stop=Math.min(frame+84,next,frames(missionRules.seconds));
    // Disabled attacks have an infinite offset. Never let one hide the rest.
    for(const t of [a-120,a,a+frames(moon.sweep),a+frames(moon.meteor),a+frames(moon.pursuit),end]){
      if(t>frame)stop=Math.min(stop,t);
    }
    const landings=[];
    for(const flight of inAir){
      const at=frames(flight.eta);
      // Reserve the entire 17-frame lead, including a possible switch to
      // the free hand (13 frames) when a new attack starts before arrival.
      if(cycle.rest===null&&at>=readyToBlock&&at<end)stop=Math.min(stop,at-17);
      if(!flight.sat&&at<stop)landings.push(at);
    }
    // Don't start a two-handed gesture immediately before a winning landing.
    const remaining=missionRules.landings-x.landed;
    if(remaining>0&&landings.length>=remaining)stop=Math.min(stop,landings.sort((a,b)=>a-b)[remaining-1]);
    const span=stop-frame;
    if(span<48)return;
    x.retort={start:frame/60,endFrame:frame+span,duration:span/60};
    x.retortDue=null;
  }

  function payScience(x){
    if(x.wake===null||x.earned>=thresholds.length||x.data<thresholds[x.earned])return;
      const count=thresholds.filter(t=>x.data>=t).length;
      if(x.earned<count){
        // Credit on crossing, once per milestone, even when the card is skipped.
        const payout=(count-x.earned)*economy.stipend;
        x.cash+=payout;x.researchCash+=payout;x.earned=count;x.prompt=true;
      }
  }
  function advance(){
    const x=state;
    frame++;x.seconds=frame/60;
    if(frame%60===0){
      // 收取刚过去一秒的回传，突传开始后的四次采样各加两倍。
      if(x.S && frame<=lab.until && orbit.includes(lab.beam))x.data+=2*yieldRate(true);
      x.data+=x.rate;
      payScience(x);
      if(frame%900===0){x.cash+=grant()+labPayment();if(x.funded)x.funded--}
    }
    if(x.J||x.S||x.W)labFrame();
    while(pendingRefunds.length&&pendingRefunds[0].due<=frame){
      const {n,slot}=pendingRefunds.shift();x.cash+=n;x.returned+=n;burst([xOf(slot),610],'online','+¥'+n);
    }
    if(x.construction){
      const b=x.construction;
      b.left-=step*(time()-step<x.buildUntil?2:1);
      if(b.left<=1e-7){
        kinds[b.i]=b.type;x.construction=null;
        x.hp[b.i]=maxHP(b.type);x.cooldowns[b.i]=0;
        if(x.ruins[b.i]){x.rebuilt++;x.ruins[b.i]=false}
        if(b.type==='pad'){
          const startWithSat=pads.length===0&&levelSpec.firstPayload!=='lander';
          x.plans[b.i]=template(startWithSat,true);
        }
        x.notice=num(b.i)+' 号'+(b.type==='pad'?'发射台已建成，请开启发射':'拦截炮已就绪');x.noticeAt=time();
        refresh();burst([xOf(b.i),680],'online');
      }
    }
    for(const i of pads){
      const r=x.plans[i];
      r.progress=Math.min(15,r.progress+step*(time()-step<x.rapidUntil?1.5:1));
      if(r.paused)continue;
      if(!r.shipment&&eta(r)<=loadTime+1e-7)dispatch(i,r);
      if(r.shipment&&time()>=r.shipment.end-1e-7)launch(i,r);
    }
    for(let i=x.deliveries.length-1;i>=0;i--)if(time()>x.deliveries[i].end+1.5)x.deliveries.splice(i,1);
    if(x.wake!==null)clockMoon();
    arrivals();payScience(x);defenses();reactToLoss();
    while(fx.length&&time()-fx[0].start>1)fx.shift();
    if(frame>=missionRules.seconds*60&&!x.result)x.result='lose';
  }
  function tick(dt){
    if(!Number.isFinite(dt)||dt<=0||state.result||state.prompt)return state;
    debt+=dt;
    while(debt>=step-1e-9&&!state.result&&!state.prompt){advance();debt-=step}
    if(state.prompt)debt=0;
    return state;
  }
  // Pre-rasterize only the six atlas cells in use. The original artwork stays intact.
  let art, pending, lastRoot;
  function sprites(bank){
    const cells={};
    for(const [key,sheet,mx,my] of [
      ['rocket','fly',0,0],['dart','fly',1,0],['junk','fly',0,1],['capsule','fly',1,1],
      ['sat','parts',0,1],['lander','parts',1,1]]){
      const img=bank[sheet],w=img.naturalWidth/2,h=img.naturalHeight/2;
      const sheetCell=document.createElement('canvas');
      sheetCell.width=sheetCell.height=96;
      const ctx=sheetCell.getContext('2d');
      ctx.imageSmoothingQuality='high';
      if(key==='lander'||key==='sat'){
        const clip=key==='lander'?[[.14,0],[1,0],[1,1],[0,1],[0,.69],[.14,.52]]:[[0,0],[1,0],[1,.71],[.84,1],[0,1]];
        ctx.beginPath();clip.forEach(([x,y])=>ctx.lineTo(x*96,y*96));ctx.closePath();ctx.clip();
      }
      const extra=key==='lander'?w*.07:0;
      ctx.drawImage(img,w*mx-extra,h*my,w+extra,h,0,0,96,96);
      cells[key]=sheetCell;
    }
    return cells;
  }
  function tile(ctx,id,p,w,turn=0){
    ctx.save();ctx.translate(...p);ctx.rotate(turn);
    ctx.drawImage(art[id],-w/2,-w/2,w,w);ctx.restore();
  }
  const direction=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1]);
  function streak(ctx,position,from,to,color){
    ctx.save();ctx.lineCap='round';
    for(let i=0;i<14;i++){
      ctx.beginPath();ctx.moveTo(...position(mix(from,to,i/14)));ctx.lineTo(...position(mix(from,to,(i+1)/14)));
      ctx.lineWidth=5;ctx.strokeStyle=color;ctx.globalAlpha=.008*i;ctx.stroke();
      ctx.lineWidth=1.85;ctx.globalAlpha=.13+i*.053;ctx.stroke();
    }
    ctx.restore();
  }
  function flare(ctx,p,angle,kind,scale){
    const plume=kind==='rock'?['#94dbd7','#ffefb5']:kind==='shot'?['#f9bd76','#fff8ce']:null;
    ctx.save();ctx.translate(...p);ctx.rotate(angle);ctx.scale(scale,scale);
    if(plume){
      const ramp=ctx.createLinearGradient(0,10,0,53);
      ramp.addColorStop(0,plume[1]);ramp.addColorStop(.45,plume[0]);ramp.addColorStop(1,plume[0]+'00');
      ctx.fillStyle=ramp;ctx.beginPath();ctx.moveTo(-4,11);ctx.lineTo(0,53);ctx.lineTo(4,11);
      ctx.fill();
    }else{
      for(let i=0;i<2;i++){
        const ramp=ctx.createLinearGradient(0,-66,0,11);
        ramp.addColorStop(0,i?'#ffb76022':'#eb638100');
        ramp.addColorStop(.56,i?'#ffbc63':'#e9675b');
        ramp.addColorStop(1,i?'#fff2ac':'#ffb353');
        ctx.beginPath();
        for(const [x,y] of [[-19,3],[-21,-29],[-15,-24],[-12,-57],[-6,-44],[-2,-77],[5,-40],[10,-56],[13,-26],[20,-38],[19,1],[0,14]])ctx.lineTo(x,y);
        ctx.fillStyle=ramp;ctx.fill();ctx.scale(.74,.7);
      }
    }
    ctx.restore();
  }
  // Contact is local to the struck slot. Use the same clock as the flight.
  function touchdown(ctx,age){
    ctx.save();
    for(let i=0;i<7;i++){
      const u=clamp((age-.055-.029*i)/.68);
      if(u===0||u===1)continue;
      const sign=i%2===0?-1:1;
      const x=sign*(14+u*(18+(i%3)*9)),y=14-u*(44+8*(i%4));
      const size=5+u*14;
      ctx.globalAlpha=.85*(1-u*u);
      ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);
      ctx.fillStyle=i%2?'#6d4664':'#865471';ctx.fill();
      ctx.lineWidth=1.5;ctx.strokeStyle='#4f3051';ctx.stroke();
      ctx.beginPath();ctx.arc(x-1,y-1,size*.82,3.55,5.1);
      ctx.strokeStyle=u<.35?'#ffaf76':'#c58993';ctx.stroke();
    }
    const k=clamp(age/.32);
    ctx.globalAlpha=1-k;
    ctx.strokeStyle='#ffdc8b';ctx.lineWidth=3.5*(1-k)+.8;
    ctx.beginPath();ctx.ellipse(0,39,19+59*k,3+7*k,0,Math.PI,2*Math.PI);ctx.stroke();
    ctx.restore();
  }
  function drawImpact(ctx,{p,start,style,label}){
    const age=time()-start, big=style==='swat'||style==='hit'||style==='blast';
    if(style==='slap'){
      // A brief, hollow flash. Keep both sides of the glove and the
      // incoming craft visible while the wrist passes through the hit.
      const t=age/.22;
      if(t>=1)return;
      ctx.save();ctx.translate(...p);
      ctx.globalAlpha=1-t*t;
      for(let j=0;j<10;j++){
        ctx.rotate(Math.PI/5);
        const d=23+(1-(1-t)**3)*25+(j%3)*4;
        ctx.fillStyle=j%2?'#ffbe6e':'#fff1c6';
        ctx.beginPath();ctx.moveTo(-2.5,d);ctx.lineTo(0,d+(j%2?14:9)*(1-t));ctx.lineTo(2.5,d);ctx.fill();
        if(j%3===1)ctx.fillRect(-2,d+17,3,3);
      }
      ctx.restore();return;
    }
    const release=style==='hurl'||style==='split';
    const radius=style==='swat'?54:big?33:release?28:18;
    const alpha=clamp(1-age/(big?.64:style==='hurl'||style==='split'?.12:.42));
    const main=style==='online'?'#95f3db':style==='hit'?'#ff8179':'#ffcf72';
    ctx.save();ctx.translate(...p);
    if(style==='hit')touchdown(ctx,age);
    if(alpha>0){
      ctx.globalAlpha=alpha;
      const r=radius*Math.min(1,.35+age*3.6);
      const sparse=style==='swat'||release;
      const rays=sparse?14:10;
      if(sparse){
        ctx.lineWidth=3.4;ctx.strokeStyle='#fff7ce';
        ctx.beginPath();ctx.arc(0,0,r*.89,-.35,1.25);ctx.stroke();
        ctx.beginPath();ctx.arc(0,0,r*.89,2.56,4.42);ctx.stroke();
      }
      for(let j=0;j<rays;j++){
        ctx.rotate(2*Math.PI/rays);
        const d=r*(.68+.21*(j%3))+(sparse?15:4);
        ctx.fillStyle=j%2?main:'#ffedc6';
        ctx.beginPath();ctx.moveTo(-2.6,d*.75);ctx.lineTo(0,d+8);ctx.lineTo(2.6,d*.75);ctx.fill();
        if(j%3===1)ctx.fillRect(-3,d+12,4.5,4.5);
      }
      if(!sparse&&age<.22){
        ctx.fillStyle='#fff3c6';ctx.beginPath();ctx.arc(0,0,12*(1-age/.22),0,2*Math.PI);ctx.fill();
      }
    }
    if(style==='swat'&&age<.24){
      ctx.globalAlpha=clamp((.24-age)/.15);ctx.strokeStyle='#fff6ce';ctx.lineWidth=3;
      for(const a of [-1,1]){
        ctx.beginPath();ctx.arc(0,0,28+100*age,a*.76-.32,a*.76+.32);ctx.stroke();
      }
    }
    if(label){
      ctx.globalAlpha=clamp((1-age)*3);
      ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#30203d';ctx.fillStyle=main;
      ctx.font='bold 21px "Microsoft YaHei", sans-serif';
      const y=(p[1]>680?-138:-30)-age*42;
      ctx.strokeText(label,0,y);ctx.fillText(label,0,y);
    }
    ctx.restore();
  }
  function draw(root){
    if(!root||state.seconds===undefined)return;
    const stage=root.querySelector('.sky .liveStage');
    if(!stage)return;
    syncTracks(root.querySelector('.sky .flightlines'));
    if(!art){
      lastRoot=root;
      if(!pending)pending=Retro.artwork.then(bank=>{art=sprites(bank);draw(lastRoot);lastRoot=null});
      return;
    }
    let canvas=stage.querySelector('canvas');
    if(!canvas){
      canvas=document.createElement('canvas');
      const factor=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.round(1600*factor);canvas.height=Math.round(900*factor);
      canvas.setAttribute('aria-hidden','true');stage.appendChild(canvas);
    }
    const ctx=canvas.getContext('2d'), now=time();
    ctx.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
    ctx.clearRect(0,0,1600,900);

    const actor=root.querySelector('.moon'),pose=actor?.rim16;
    function behindMoon(){
      if(!pose)return;
      ctx.beginPath();ctx.rect(0,0,1600,900);
      ctx.ellipse(800+pose.shift,188+pose.y,74*pose.squash,75/pose.squash,pose.rad,0,2*Math.PI);
      ctx.clip('evenodd');
    }
    ctx.save();behindMoon();
    const tint={pitch:'#96eee7',cluster:'#fba0bb',shard:'#ffc1d1',fast:'#ffed94'};
    for(const d of falling){
      ctx.beginPath();ctx.moveTo(...downAt(d,now));
      for(let j=1;j<=48;j++)ctx.lineTo(...downAt(d,mix(now,d.start+d.span,j/48)));
      ctx.setLineDash([5,8]);ctx.strokeStyle=tint[d.mode]||'#ffbd8dde';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
    }
    for(const f of inAir){
      const u=t=>upAt(f,t),p=u(now),turn=direction(u(now-.05),p);
      if(f.sat&&window.SatelliteDeployment.draw(ctx,{f,now,u,art,orbitCount:orbit.length,streak}))continue;
      if(f.hovered||f.eta-now<.8){
        tile(ctx,'lander',p,37,turn*.24);
      }else{
        streak(ctx,u,Math.max(now-4.4,f.eta-f.span),now,'#96dfd2');
        flare(ctx,p,turn,'rock',.96+.06*Math.sin(now*27+f.id));
        tile(ctx,'rocket',p,39,turn);
      }
    }
    ctx.restore();
    const size=Math.max(16,40-(orbit.length-5)*1.6);
    for(const craft of orbit){
      const p=craftPosition(craft);
      const rear=p[1]<188&&Math.abs(p[0]-800)<125;
      // The far arc goes behind the Moon. Uncover only the sprite reached
      // by the glove, gradually, instead of blinking on as soon as it's targeted.
      const reach=state.grab?.target===craft?state.grab.extent:0;
      ctx.save();
      if(rear){
        ctx.beginPath();ctx.rect(0,0,1600,900);
        const r=81-40*reach;
        if(pose)ctx.ellipse(800+pose.shift,188+pose.y,r*pose.squash,r/pose.squash,pose.rad,0,Math.PI*2);
        else ctx.arc(800,188,r,0,Math.PI*2);
        ctx.clip('evenodd');
      }else if(pose&&!reach)behindMoon();
      tile(ctx,'sat',p,size,.18*Math.sin(now+craft.angle));
      ctx.restore();
    }
    // Keep parked landers on the moving rim, not over the eyes or mouth.
    // At hand contact blend the selected lander back to the simulation anchor.
    const rim=actor?.querySelector('.rim20')?.getContext('2d');
    if(rim){
      const x=pose?.shift||0,y=pose?.y||0;
      rim.canvas.style.transform='translate('+x+'px,'+y+'px)';
      rim.setTransform(2,0,0,2,0,0);
      rim.clearRect(0,0,256,256);
      rim.translate(128-800-x,128-188-y);
    }
    for(let i=0;i<surface.length;i++){
      const base=onMoon(i),a=.79-(i%7)*.26;
      const pin=surface[i]===state.grab?.target?state.grab.extent:0;
      let dest=base,angle=a;
      if(pose){
        const {shift,y,squash,rad}=pose,co=Math.cos(rad),si=Math.sin(rad);
        const rim=a-(pose.yaw||0)*Math.PI/180*.54;
        const u=-Math.sin(rim)*71*squash,v=Math.cos(rim)*71/squash;
        dest=blend([800+shift+u*co-v*si,188+y+u*si+v*co],base,pin);
        angle=mix(rim+rad,a,pin);
      }
      tile(rim||ctx,'lander',dest,20,angle);
    }
    // A closed satellite glove already contains the sprite. A lander rides
    // in the clenched hand, sharing exactly the same world-space pivot.
    if(state.grab?.held&&!state.grab.sat){
      const g=state.grab,v=state.cast.v,grip=actor?.held20;
      const closing=ramp(0,9,frame-g.touch),peel=ramp(-8,-1,frame-g.letGo);
      const angle=Math.atan2(800-g.contact[0],g.contact[1]-188);
      const turn=mix(mix(angle,-.23*g.hand,closing),Math.atan2(-v[0],v[1]),peel);
      ctx.save();if(grip?.behind)behindMoon();
      tile(ctx,'lander',g.pos,mix(mix(20,28*(grip?.zoom||1),closing),38,peel),turn);
      if(grip&&typeof MoonHands20!=='undefined'){
        ctx.save();ctx.translate(...g.pos);MoonHands20.clasp(ctx,grip.mitt,grip.zoom);ctx.restore();
      }
      ctx.restore();
    }
    for(const d of falling){
      ctx.save();
      if(!d.impulse&&d.mode!=='shard')behindMoon();
      const p=downAt(d,now),turn=now===d.start?direction(p,downAt(d,now+step))+Math.PI:
        direction(downAt(d,now-.07),p)+Math.PI;
      const glow=d.impulse?clamp((now-d.start)/.055):clamp((now-d.start-.10)/.31);
      const trail=d.mode==='fast'?.31:d.mode==='pitch'?.24:d.mode==='shard'?.11:.08;
      if(tint[d.mode]||d.impulse&&now-d.start<.28)
        streak(ctx,t=>downAt(d,t),Math.max(d.start,now-trail),now,tint[d.mode]||'#ffbe73');
      if(glow)flare(ctx,p,turn,'fire',glow*(d.impulse?ramp(.04,.19,now-d.start):1)*(d.mode==='shard'?.44:.98+.06*Math.sin(now*26+d.slot)));
      if(tint[d.mode]&&d.mode!=='shard'){
        // An unspent dodge has one orbiting arc. The cluster has three seams.
        ctx.save();ctx.translate(...p);ctx.rotate(turn);
        ctx.strokeStyle=tint[d.mode];ctx.lineWidth=3;ctx.lineCap='round';
        if(d.mode==='pitch'&&!d.dodge){
          ctx.rotate(now*7);ctx.beginPath();ctx.arc(0,0,27,-1,2.8);ctx.stroke();
          ctx.fillStyle=tint.pitch;ctx.fillRect(12,-25,6,6);
        }else if(d.mode==='cluster'){
          ctx.rotate(now*2);
          for(let j=0;j<3;j++){ctx.rotate(Math.PI*2/3);ctx.beginPath();ctx.arc(0,0,28,-.76,.76);ctx.stroke()}
        }else if(d.mode==='fast'){
          for(const side of [-1,1]){
            ctx.beginPath();ctx.moveTo(side*16,7);ctx.lineTo(side*16,59);ctx.stroke();
          }
        }
        ctx.restore();
      }

      if(d.mode==='rock'||d.mode==='meteor'){
        ctx.save();ctx.translate(...p);ctx.rotate((now-d.start)*3);
        ctx.fillStyle=d.mode==='rock'?'#bc948a':'#e49463';ctx.strokeStyle='#38253d';ctx.lineWidth=2.5;
        ctx.beginPath();ctx.moveTo(-17,4);for(const pt of [[-12,-12],[1,-17],[13,-8],[16,6],[8,16],[-8,14]])ctx.lineTo(...pt);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle='#824960';ctx.beginPath();ctx.arc(-5,-4,5,0,7);ctx.arc(5,7,3,0,7);ctx.fill();
        ctx.fillStyle='#ffe6a4';ctx.fillRect(4,-9,5,4);ctx.restore();
      }else if(d.mode==='shard'){
        ctx.save();ctx.translate(...p);ctx.rotate(8*(now-d.start)+d.slot);
        ctx.beginPath();ctx.moveTo(-10,-7);ctx.lineTo(4,-10);ctx.lineTo(11,2);ctx.lineTo(-3,10);ctx.closePath();
        ctx.fillStyle='#f6b098';ctx.strokeStyle='#432a4d';ctx.lineWidth=2.5;ctx.fill();ctx.stroke();
        ctx.fillStyle='#683f57';ctx.fillRect(-4,-4,7,5);ctx.fillStyle='#ffe3a7';ctx.fillRect(0,-8,5,3);ctx.restore();
      }else tile(ctx,d.sat?'junk':'capsule',p,d.mode==='cluster'?49:44,turn+(d.mode==='fast'?0:(now-d.start)*1.6));
      ctx.restore();
    }
    for(const r of rounds){
      const u=t=>blend(r.p,r.dest,clamp((t-r.start)/(r.intercept-r.start)));
      const p=u(now),turn=direction(r.p,r.dest);
      streak(ctx,u,Math.max(r.start,now-.45),now,'#f7ce78');
      flare(ctx,p,turn,'shot',.75);
      tile(ctx,'dart',p,34,turn);
    }
    for(const ret of pendingRefunds){
      const t=clamp(1-(ret.due-frame)/360);
      if(t<.40)continue;
      const q=(t-.4)/.6, home=xOf(ret.slot);
      const x=home+(home<800?1:-1)*(1-q)*64, y=500+180*q;
      ctx.save();ctx.translate(x,y);ctx.rotate((home<800?1:-1)*.22*(1-q));
      ctx.fillStyle='#452a42';ctx.fillRect(-7,-14,14,29);ctx.fillStyle='#ffdca0';ctx.fillRect(-5,-12,10,24);
      ctx.fillStyle='#b5605b';ctx.fillRect(-5,-7,10,4);ctx.fillRect(-5,6,10,4);
      ctx.fillStyle='#8ff1dd';ctx.fillRect(-3,15,6,4+Math.sin(61*q)*3);
      ctx.restore();
    }
    for(const node of root.querySelectorAll('.flash14')){
      node.style.removeProperty('filter');
      node.classList.remove('flash14');
    }
    // The glove has already brushed these craft. Keep the double crescent
    // on each live flight until the common rebound replaces it with a burst.
    if(state.swipe?.count>1&&now<state.swipe.contact){
      const t=Math.round((now-state.swipe.contact)*60);
      for(const m of state.swipe.arc.marks){
        if(t<m.at)continue;
        const f=inAir.find(o=>o.id===m.id);
        if(!f)continue;
        const age=t-m.at,spread=1-(1-clamp(age/5))**2;
        ctx.save();behindMoon();ctx.translate(...upAt(f,now));
        ctx.rotate(Math.atan2(m.dir[1],m.dir[0]));
        ctx.lineCap='round';ctx.globalAlpha=1-.45*spread;
        for(let i=0;i<2;i++){
          ctx.strokeStyle=i?'#ffb95f':'#fff6ce';ctx.lineWidth=i?2:3.8;
          const half=.97-.24*i;
          ctx.beginPath();ctx.arc(0,0,22+7*i+9*spread,Math.PI-half,Math.PI+half);ctx.stroke();
        }
        ctx.restore();
      }
    }
    for(const effect of fx){
      ctx.save();
      if(effect.style==='swat'||effect.style==='slap'||effect.style==='online')behindMoon();
      if(effect.style==='swat'&&pose&&Math.hypot(effect.p[0]-800-pose.shift,effect.p[1]-188-pose.y)<128){
        ctx.translate(...effect.p);ctx.scale(.56,.56);ctx.translate(-effect.p[0],-effect.p[1]);
      }
      drawImpact(ctx,effect);ctx.restore();
      const age=now-effect.start;
      if(effect.style!=='hit'||age>=.32)continue;
      const slot=Math.floor(effect.p[0]*width()/1600);
      const node=root.querySelector('.site[data-slot="'+slot+'"] > :is(.spr,.sitework14,.plus,.sealed)');
      if(!node)continue;
      const glow=1-ramp(.10,.32,age);
      node.classList.add('flash14');
      node.style.filter='brightness('+(1.09+1.1*glow)+') drop-shadow(0 0 '+(5*glow)+'px #ff733f) drop-shadow(0 0 '+(11*glow)+'px #ffba70)';
    }
  }
  return {state,reset,tick,draw,forecast,wristAt,wheelAt,blockLead,build,plan,skills,choices,choose,skip,grant,range,maxHP,inRange,rate,research,thresholds,economy,yieldRate,eta,fare,loadTime,flightTime,relayReady,
    previewGrant:()=>grant()+lab.bonus+(state.X&&state.cash+state.held<100?80:0),
    previewRate:()=>state.rate+(state.S&&frame<lab.until&&orbit.includes(lab.beam)?2*yieldRate(true):0)};
})();
