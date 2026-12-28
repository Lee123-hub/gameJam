'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const {creatures:all,stages,terrain,options,form,awake,packMask,planner,check,idsOf,bit,order,finals,unit,evolve,evolved,grown,expansions,usedSlots,side,area,capacity,locked}=Cargo;
  let level,road,pack=[],done=0,runs=0,chosen=-1,turn=0,history=[],lesson=false,suggestion=null,readyHint=false,drag=null;
  let running=false,finished=false,drive=null,speed=1,timer=0,modal=false,lastDraw=0,lastFrame=0;
  let step=0;
  const orientations=all.map(()=>0);
  let stones=1,evoTip=-1,evoBits=0,movingFinal=false;
  const solveBox=(box=pack)=>planner(level).hint(done,road,box,stones);
  const evoName=p=>all[p.id].name+' → '+finals[p.id].name;
  const growth=id=>all[id].size+' → '+finals[id].size+' 格';
  const stageNum=i=>String(i+1).padStart(2,'0');
  const added=(p,k)=>p.evolved&&!(p.origin.bits&bit(k));
  let valley;
  try{valley=createValley($('viewport'))}catch(err){
    console.error(err);
    $('viewport').className='flat';
  }
  let best=[];
  try{best=JSON.parse(localStorage.getItem('pack.best.v4')||'[]')||[]}catch{}
  const occupied=()=>pack.reduce((m,p)=>m|p.bits,0);
  const inCase=id=>pack.find(p=>p.id===id);
  const stageCheck=()=>check(road,pack);
  const name=t=>terrain[t].name;
  const path=h=>[h.before,h.type,h.after].filter((t,i,a)=>i===0||t!==a[i-1]).map(name).join(' → ');
  const changes=hits=>hits.filter(h=>h.before!==h.after).map(path).join('，');
  function explain(h){
    if(!h.ok)return h.type==='vine'?'藤桥限 18 格，需要减重或带能过桥的宝可梦':'缺少通过'+name(h.type)+'的能力';
    if(!h.who)return h.type==='vine'?'未超出 18 格承重':'畅通';
    return h.who.name+' · '+h.action.verb;
  }
  // Tutorial stencils use each passenger's hexadecimal ID and the same
  // legal placements as free play. Order controls the teaching steps only.
  function sequence(ids,rows){
    const grid=rows.join('');
    return ids.map(id=>{
      const bits=Array.from(grid).reduce((m,v,k)=>v===id.toString(16)?m|bit(k):m,0);
      return options[id].find(p=>p.bits===bits);
    });
  }
  const studentPlan=sequence([3,2,7,5],['77755','77755','33222','33222','33x22']);
  const twoTripPlan=[
    sequence([0,2],['00000','00000','00222','..222','..x22']),
    sequence([1,3,4,5],['55444','55444','33111','33111','33x11'])
  ];
  const practiceBox=sequence([1,4,5,9],['44499','44499','..111','55111','55x11']);
  const firstDog=sequence([3],['333..','333..','.....','.....','..x..'])[0];
  const uprightDog=sequence([3],['33...','33...','33...','.....','..x..'])[0];
  const practiceGrowth=evolved(evolve([uprightDog],3)).bits&~uprightDog.bits;
  const course=[
    ['drag','拖入','按住卡蒂狗，拖到箱子左上角的虚线里松手。',firstDog],
    ['rotate','旋转','点卡蒂狗卡片右侧的旋转按钮，让它竖起来。',uprightDog],
    ['evolve','进化','点卡蒂狗卡片上的「进化」。'],
    ['revert','取舍','多了 2 格，点风速狗卡片上的「撤销」。'],
    ['move','车轮','拖动卡蒂狗，让它占住左下角轮子的位置。',studentPlan[0]],
    ['rotate','转向','碎石已亮绿勾！旋转烈雀，让缺口对准锁格。',studentPlan[1]],
    ['drag','装箱','把转好方向的烈雀拖到右下角。',studentPlan[1]],
    ['drag','装箱','把大舌贝拖到左上角。',studentPlan[2]],
    ['drag','装箱','把可达鸭拖到右上角，正好装满 24 格。',studentPlan[3]],
    ['launch','发车','全员装箱，点「发车」！']
  ].map(([action,label,text,place])=>({action,label,text,place}));
  const mandatory=()=>lesson&&level.index===0;
  const instruction=()=>mandatory()?course[step]:null;
  const activeTask=()=>mandatory()?instruction().place:lesson?twoTripPlan[done?1:0].find(p=>!inCase(p.id)):suggestion;

  function stepNotice(){
    showStep();
    // Replay the cue without covering a touch target with a toast.
    for(const animation of $('demoHand').getAnimations())animation.currentTime=0;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('message').animate([{color:'#ffcf4f'},{color:'#fff'}],{duration:650});
  }
  function notice(text){
    clearTimeout(timer);$('toast').textContent=text;$('toast').hidden=false;
    timer=setTimeout(()=>$('toast').hidden=true,2300);
  }
  function mini(id,r=0,advanced=false){
    return '<span class="mini" style="--item:'+all[id].color+'">'+form(id,r,advanced).map(([x,y])=>'<i style="grid-area:'+(1+y)+'/'+(1+x)+'"></i>').join('')+'</span>';
  }
  const portrait=(c,role='portrait')=>'<img class="'+role+'" src="./pack/art/'+c.dexId+'.png" draggable="false" alt="">';
  function tile(c){
    const id=c.id,p=inCase(id),pick=id===chosen,cue=instruction();
    const r=pick?turn:p?.rot??orientations[id];
    const symmetric=shapeKey(id,r,c.evolved)===shapeKey(id,r+1,c.evolved);
    const label=symmetric?'旋转后形状相同':'旋转'+c.name;
    const disabled=symmetric||cue&&(cue.action!=='rotate'||cue.place.id!==id);
    const canEvolve=cue?id===3&&cue.action===(c.evolved?'revert':'evolve'):
      !lesson&&(c.evolved||!!stones&&!evolved(pack));
    const status=(pick?' chosen':'')+(p?' packed':'')+(c.evolved?' upgraded':'');
    return '<div class="crewItem'+status+'" style="--item:'+c.color+'">'+
      '<button data-unit="'+id+'" aria-pressed="'+pick+'" class="unit'+status+'">'+portrait(c)+
      '<span class="profile"><strong>'+c.name+'</strong><small>重量：'+c.size+'</small></span>'+
      mini(id,r,c.evolved)+'</button>'+
      '<button class="turn" data-rotate="'+id+'" title="'+label+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10a8 8 0 1 0-.6 6M20 4v6h-6"/></svg></button>'+
      '<div class="cardActions"><button data-detail="'+id+'" aria-label="'+c.name+'详情">详情</button>'+
      '<button data-evolve="'+id+'" aria-label="'+(c.evolved?'撤销'+c.name+'进化':c.name+'进化')+'" '+(canEvolve?'':'disabled')+'>'+
      (c.evolved?'撤销':spark+'进化')+'</button></div></div>';
  }
  function dialog(title,html,choices,wide=false){
    modal=true;$('demoHand').hidden=true;$('lobby').inert=$('app').inert=true;$('popup').hidden=false;$('title').textContent=title;
    $('content').innerHTML=html;$('content').scrollTop=0;
    $('popup').querySelector('article').classList.toggle('wide',wide);
    $('choices').replaceChildren();
    choices.forEach(([text,fn,primary])=>{
      const b=document.createElement('button');b.textContent=text;
      if(primary)b.className='go';
      b.onclick=()=>{close();fn?.()};$('choices').append(b);
    });
    $('close').focus({preventScroll:true});
  }
  function close(){modal=false;$('popup').hidden=true;$('lobby').inert=$('app').inert=false;lastFrame=performance.now();requestAnimationFrame(showStep)}
  $('close').onclick=close;
  $('popup').onclick=e=>{if(e.target===$('popup'))close()};
  const icons={
    medal:'<path d="M6 3h5l3 7H9zM18 3h-4l-2 4 2 4z" fill="#79dfd2"/><circle cx="12" cy="15" r="6.8" fill="#ffdc79"/><path d="m12 11 1.2 2.4 2.8.4-2 2 .5 2.8L12 17l-2.5 1.6.5-2.8-2-2 2.8-.4Z" fill="white" stroke="none"/>',
    speaker:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
    quiet:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
    sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><g fill="white"><circle cx="9" cy="6" r="2.2"/><circle cx="16" cy="12" r="2.2"/><circle cx="8" cy="18" r="2.2"/></g>',
    go:'<path d="m6 5 7 7-7 7m8-14 7 7-7 7" stroke-width="3"/>',
    home:'<path d="m2 11 10-8 10 8-2 1v9h-6v-7h-4v7H4v-9Z"/>',
    map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3z" fill="#d5f5fa"/><path d="M8 3v15l8 3V6z" fill="white"/><path d="M19 8q0 3-4.4 7Q10 11 10 8a4.5 4.5 0 0 1 9 0Z" fill="#67e0c4"/><circle cx="14.5" cy="8" r="1.5" fill="white" stroke="none"/>',
    cards:'<rect x="4" y="3" width="13" height="17" rx="2" transform="rotate(-13 10 12)" fill="#92c4ff"/><rect x="8" y="4" width="13" height="17" rx="2" transform="rotate(9 14 12)" fill="white"/><path d="m15 8 .8 3.8 3 1-3.2.7-1.4 3.5-1-3.6L10 12l3.5-.7Z" fill="#94b2ff" stroke-width="1.1"/>',
    guide:'<path d="M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 0-5-2-10 0Z" fill="#fff0bc"/><path d="M12 6v14M5 9h4m-4 4h3m7-4h4m-4 4h3"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" class="pict" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
  document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
  let home=true,hasSession=false,evolving=false,lobbyArt,cleared=0;
  if(!Array.isArray(best))best=[];
  while(cleared<stages.length&&Number.isInteger(best[cleared])&&best[cleared]>0)cleared++;
  // Older versions allowed free selection. Keep those scores without letting
  // them skip a new stage after the first gap in the old records.
  try{
    const n=Number(localStorage.getItem('pack.unlocked.v1')??cleared);
    if(Number.isInteger(n)&&n>=0)cleared=Math.min(n,cleared);
    localStorage.setItem('pack.unlocked.v1',String(cleared));
  }catch{}
  const unlocked=i=>Number.isInteger(i)&&i>=0&&i<stages.length&&i<=cleared;
  const nextIndex=()=>Math.min(cleared,stages.length-1);
  try{lobbyArt=createLobby($('sceneCase'))}catch{ $('sceneCase').className='no3d' }
  function soundIcon(){
    const muted=score.prefs.mute||!(score.prefs.music||score.prefs.fx);
    $('mute').innerHTML=icon(muted?'quiet':'speaker');
    $('mute').ariaLabel=muted?'打开声音':'关闭声音';
  }
  function settings(){
    const options=[['music','背景音乐'],['fx','游戏音效']];
    const rows=options.map(([key,label])=>'<button class="setting" data-audio="'+key+'" role="switch" aria-checked="'+(score.prefs[key]&&!score.prefs.mute)+'">'+label+'<i></i></button>').join('');
    dialog('声音设置',rows,[['完成',null,true]]);
    $('content').querySelectorAll('[data-audio]').forEach(b=>b.onclick=()=>{
      const key=b.dataset.audio;
      if(score.prefs.mute){score.set('music',false);score.set('fx',false)}
      score.set(key,!score.prefs[key]);b.setAttribute('aria-checked',score.prefs[key]);
      if(key==='fx')score.hit('pack');
      soundIcon();
    });
  }
  function lobby(){
    home=true;
    $('demoHand').hidden=$('toast').hidden=$('app').hidden=true;
    $('lobby').hidden=false;
    const continuing=hasSession&&!finished;
    const s=continuing?level:stages[nextIndex()];
    $('completion').textContent=String(cleared).padStart(2,'0')+' / '+stages.length;
    $('stamps').innerHTML=stages.map((_,i)=>'<i class="'+(i<cleared?'earned':'')+'"></i>').join('');
    $('playLabel').textContent=continuing?'继续装箱':cleared===stages.length?'再度出发':cleared?'继续冒险':'开始冒险';
    $('resumeLabel').textContent='第 '+stageNum(s.index)+' 关　'+s.name;
    soundIcon();window.scrollTo(0,0);
  }
  function enter(){
    home=false;hasSession=true;
    $('lobby').hidden=true;$('app').hidden=false;window.scrollTo(0,0);
  }
  $('play').onclick=()=>{
    if(hasSession&&!finished){enter();resize();paint()}
    else load(nextIndex());
    score.hit('leave');
  };
  $('backHome').onclick=lobby;
  $('mute').onclick=()=>{
    score.set('mute',!score.prefs.mute&&(score.prefs.music||score.prefs.fx));soundIcon();score.hit('tap');
  };
  $('showpiece').onclick=()=>{lobbyArt?.bounce();score.hit('fly')};
  $('settings').onclick=$('options').onclick=settings;
  $('selectMap').onclick=$('passport').onclick=chooseLevel;
  $('library').onclick=book;
  $('lessonBook').onclick=()=>help();
  function chooseLevel(){
    const cards=stages.map((s,i)=>{
      const open=unlocked(i),won=i<cleared;
      const status=won?'最佳 '+best[i]+' 趟':open?'可挑战':'通过第 '+stageNum(i-1)+' 关解锁';
      return '<div class="stop '+(won?'won':open?'current':'locked')+'">'+
        '<button class="levelRow" data-i="'+i+'" '+(open?'':'disabled')+'><b>'+stageNum(i)+'</b>'+
        '<span>'+s.name+'<small>'+status+'</small></span>'+
        (!open?icon('lock'):'')+'</button>'+
        (open?'<button data-solution="'+i+'">解法</button>':'')+'</div>';
    });
    dialog('关卡选择 · '+cleared+' / '+stages.length,'<div class="mapGrid">'+cards.join('')+'</div>',[[home?'返回首页':'继续当前关',null,true]],true);
    $('content').querySelectorAll('[data-solution]').forEach(b=>b.onclick=()=>showPlan(stages[+b.dataset.solution]));
    $('content').querySelectorAll('.levelRow:enabled').forEach(b=>b.onclick=()=>{close();confirmLoad(+b.dataset.i)});
  }
  let evolveTimer,revealTimer;
  function endEvo(){
    clearTimeout(evolveTimer);clearTimeout(revealTimer);
    evolving=false;$('app').inert=false;$('evolution').hidden=true;
    $('evolution').querySelector('.evoStage').replaceChildren();
    showStep();
  }
  $('endEvo').onclick=endEvo;
  function reveal(id){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){score.hit('reveal');return}
    const before=all[id],after=finals[id],el=$('evolution');
    evolving=true;$('app').inert=true;$('demoHand').hidden=true;
    el.querySelector('.evoStage').innerHTML=portrait(before,'priorForm')+portrait(after,'finalForm')+
      Array.from({length:22},(_,i)=>'<i style="--angle:'+i*137+'deg;--delay:'+((i%8)*32)+'ms"></i>').join('');
    el.querySelector('strong').textContent=before.name+'　→　'+after.name;
    el.hidden=false;score.hit('evolve');
    revealTimer=setTimeout(()=>score.hit('reveal'),670);
    evolveTimer=setTimeout(endEvo,1650);
  }
  function cast(ch){
    const el=$('cast'),c=ch.who;
    const sound=ch.type==='wall'||ch.type==='crystal'||ch.type==='rocks'?'stone':
      ch.type==='gate'||ch.type==='shock'?'spark':ch.after==='ice'||ch.type==='ice'?'ice':
      ch.type==='water'||ch.type==='fire'?'wave':'fly';
    score.hit(ch.action.verb==='飞越'?'fly':sound);
    el.style.setProperty('--cast',c.color);
    el.style.setProperty('--duration',(1.06/speed)+'s');
    el.innerHTML='<div class="streak">'+portrait(c,'caster')+'<strong>'+c.name+'<small>'+ch.action.verb+'</small></strong></div>';
    el.hidden=false;
  }
  const spark='<i class="crystal" aria-hidden="true"></i>';
  function skillText(c){
    const {effect,condition,other}=c.skill;
    return '<dl class="skillText">'+[['效果',effect],['条件',condition],['其他',other]]
      .map(([label,value])=>'<dt>'+label+'：</dt><dd'+(value==='无'?' class="none"':'')+'>'+value+'</dd>').join('')+'</dl>';
  }
  function family(id){
    const formBlock=c=>'<div><div class="skillHead">'+portrait(c)+
      (c.evolved?'<strong>'+spark+c.name+'</strong>':'<b>'+c.name+'</b>')+
      '<small>重量：'+c.size+'</small>'+mini(id,0,c.evolved)+'</div>'+skillText(c)+'</div>';
    return '<div class="family">'+formBlock(all[id])+formBlock(finals[id])+'</div>';
  }
  function helper(c){
    const p=inCase(c.id),inactive=p&&unit(p)===c&&!awake(p,pack);
    const heading=c.evolved?'<b class="evoLine">'+all[c.id].name+' → '+c.name+'</b>':'<b>'+c.name+'</b>';
    return '<details class="helper"><summary>'+heading+(inactive?'（未激活）':'')+'</summary>'+skillText(c)+'</details>';
  }
  const skillGuide='「一次性通过」会保留原障碍。改造地形后，本趟直接通过，下趟按新地形判断。永久开通的路段以后都能直接通过。';
  function book(){
    dialog('进化图鉴 · 15 组','<p>'+skillGuide+'</p><div class="atlas">'+all.map(c=>family(c.id)).join('')+'</div>',[[home?'返回首页':'返回装箱',null,true]],true);
  }
  function practice(){
    confirmLoad(2,false,practiceBox);
  }
  function details(id){
    const p=inCase(id),c=p?unit(p):all[id];
    const jobs=stageCheck().hits.filter(h=>h.who===c).map(h=>name(h.type));
    const state=!p?'待装箱':!awake(p,pack)?'未满足激活条件':jobs.length?'本趟负责'+jobs.join('、'):'已装箱 · 本趟随行';
    dialog('宝可梦详情',family(id)+(p?'<p class="detailState">'+c.name+' · '+state+'</p>':''),[['返回装箱',null,true]]);
  }
  function assign(id,bits,origin){
    const next=evolve(origin?[...pack,origin]:pack,id,bits);
    if(!next)return notice('进化空间不足，试试重摆。');
    savePack();
    const wasHint=evoTip===id&&bits===evoBits;
    pack=next;resetSelect();
    if(instruction()?.action===(id===null?'revert':'evolve'))step++;
    if(wasHint)hint();else paint();
    if(!mandatory())revealGrid();
    if(id!==null)reveal(id);else score.hit('rotate');
    if(id!==null&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const target=document.querySelector('#grid .upgraded .token');
      target?.animate([{scale:'.5',filter:'brightness(1.55)'},{scale:'1.32',offset:.58},{scale:'1'}],{duration:540,easing:'ease-out'});
    }
  }
  function growthChoices(id){
    if(inCase(id))return expansions(pack,id).sort((a,b)=>Number(evolved(b).bits===evoBits)-Number(evolved(a).bits===evoBits));
    // For an unpacked passenger preview a legal placement per orientation.
    // Confirming reserves exactly the visible cells, including the base form.
    const used=occupied(),byTurn=new Map();
    for(const q of grown[id]){
      if((q.bits&used)||byTurn.has(q.rot))continue;
      const origin=options[id].find(p=>p.rot===orientations[id]&&(p.bits&q.bits)===p.bits)||q.origin;
      byTurn.set(q.rot,[...pack,{...q,origin}]);
    }
    return [...byTurn.values()];
  }
  function evolutionMenu(id){
    if(inCase(id)?.evolved)return assign(null);
    if(!stones||evolved(pack)||finished)return;
    const teaching=instruction()?.action==='evolve',placed=!!inCase(id);
    const boxes=growthChoices(id),a=all[id],b=finals[id],extra=b.size-a.size;
    const missing=usedSlots(pack)+(placed?extra:b.size)-capacity;
    const tip=!boxes.length?(missing>0?'还缺 '+missing+' 格，先挪出空间。':'空位形状不合，试试旋转或重摆。'):
      teaching?'风速狗能给电门断电，但会失去碎石路上的抓地能力。进化后全队重 26，箱子只能装 24。试着进化，再撤销。':
      (placed?'保留原位置，紫色 + 是新增格。':'确认后按预览位置装箱并进化，紫色 + 是新增格。');
    let index=0;
    const names='<div class="evoHead">'+portrait(a)+'<b>'+a.name+'</b><i>→</i>'+portrait(b)+'<b>'+b.name+'</b>'+
      '<button class="cycle" '+(boxes.length<2?'disabled':'')+'>↻ 换方向</button></div>';
    const preview='<div class="prediction"><div id="growthMap"></div><div><b>重量：'+a.size+' → '+b.size+'</b>'+
      skillText(b)+'</div></div><details class="prior"><summary>查看'+a.name+'原能力</summary>'+skillText(a)+'</details>';
    dialog(teaching?'试试进化':'进化预览','<div class="growthPanel">'+names+preview+
      '<div id="forecast" role="status"></div></div><p>'+tip+'</p>',[
      ['返回装箱'],['进化',()=>{
        const q=evolved(boxes[index]);
        assign(id,q.bits,placed?null:q.origin);
      },true]]);
    const confirm=$('choices').lastElementChild,cycle=$('content').querySelector('.cycle');
    confirm.id='confirmEvo';confirm.disabled=!boxes.length;
    if(teaching)confirm.classList.add('focus');
    function update(){
      const attempt=boxes[index];
      $('growthMap').innerHTML=attempt?diagram(attempt):mini(id,0,true);
      if(!attempt){
        $('forecast').textContent='没有合适的位置';
        $('forecast').className='blocked';
        return;
      }
      cycle.textContent='↻ 换方向 '+(index+1)+'/'+boxes.length;
      const sim=check(road,attempt),miss=sim.hits.find(h=>!h.ok);
      const future=miss?null:planner(level).hint(done|packMask(attempt),sim.next,[],0);
      const outcome=miss?'本趟过不了'+name(miss.type):!future?'本趟可过，后续无解':future.length?'送达后还需 '+future.length+' 趟':'全部送达';
      const jobs=sim.hits.filter(h=>h.who===b).map(h=>name(h.type));
      const action=!awake(evolved(attempt),attempt)?'未激活':jobs.length?'负责'+jobs.join('、'):'本趟随行';
      $('forecast').textContent='整箱重量 '+usedSlots(attempt)+' · '+action+' · '+outcome;
      $('forecast').className=future?'':'blocked';
    }
    cycle.onclick=()=>{index=(index+1)%boxes.length;update()};
    update();
  }
  const pages=[
    ['送到终点','每关有一批宝可梦等着过关。你只负责装箱和发车，行李箱会自动逃跑。<b>把全部宝可梦送到终点</b>就过关。','每次正式发车计一趟，包括失败。没有时间和分数要求，通关时只记录最少趟数。'],
    ['摆放与调整','按住宝可梦的头像拖进箱子。点它卡片右侧的 ↻ 旋转，装箱后也能转。电脑选中后可以按 R。摆放以形状最上行靠左的格子为起点，靠近边界会尝试贴边。','箱子为 5×5，底部中央锁住，可用 24 格。装到 10 格时箱子开始鼓起，装到 20 格时能从拉链缝里看到乘客。拖动已装箱的格块可以重摆。第一关要跟着手势练习，其他关也可点选再点格子放置。撤销可恢复上一步，清空只清本趟。'],
    ['激活能力','点卡片的「详情」查看效果、条件和其他变化。'+skillGuide,'卡蒂狗要占住任一轮子的位置。左下角和右下角各有一个轮胎图标，占住其中一格即可。路牌上的橙色问号表示还过不去，绿色对勾表示能通过。'],
    ['出手顺序','从上往下逐行看箱子，每行从左到右。每只宝可梦第一次出现的位置决定顺序，角标只给已激活的宝可梦。每段路都由<b>排在最前且能处理它</b>的宝可梦出手。','例如烈雀先飞过岩墙。到断崖时，蛋蛋排在烈雀前面就会架桥，烈雀在前就会飞越。换位置就能改变路线。'],
    ['地形联动','穿山鼠炸墙留下碎石，落石会填平紧接着的断崖。可达鸭把熔岩变成积水，水花能让紧接的电门断电。霹雳电球拆门会让紧接的积水变成带电水。','这些变化<b>当趟马上生效</b>。改变脚下地形的宝可梦能带你通过这一段，下一段要按新地形重新判断。路牌箭头指向预计送达后的地形。'],
    ['安排多趟','送达的宝可梦留在终点，空箱免费返回，地形保留。蛋蛋架桥的当趟不限重，之后藤桥限载 18 格。超重可以飞过去，或者让六尾通过后烧断桥。','发车前看看还在等候的队伍。若下一趟仍要穿过同一段熔岩，记得给他们留一只能过熔岩的宝可梦。'],
    ['一次进化','每关有一枚进化石。点卡片的<b>“进化”</b>预览新能力和摆法，在弹窗底部确认。每格计 1 点重量。只能选一只进化。进化后会多占 1～6 格，出手顺序和承重会重新计算。点“换方向”预览其他位置。','瓦斯弹从 6 格长到 7 格，进化成双弹瓦斯后能打通岩墙和晶墙，但过不了电门。进化石送达时消耗，发车前点卡片“撤销”可换人，失败不会扣石。'],
    ['失败与提示','失败会退回整箱，本趟的地形变化不保留。点“提示”会先尝试保留已放的宝可梦，逐只标出一种能送完的摆法。','若送达后剩下的队伍走不通，可以在弹窗中点“撤回上趟”，取回宝可梦并还原地形。已跑趟数保留。点“重开”可以从零趟开始。']
  ];
  function help(i=0){
    const [title,a,b]=pages[i];
    dialog('教学 '+(i+1)+' / '+pages.length+'　'+title,'<p>'+a+'</p><p>'+b+'</p>'+(i===3&&unlocked(1)?compareButton:''),[
      ...(i?[['上一步',()=>help(i-1)]]:[]),
      ...(i===6?(unlocked(2)?[['进化跟练',practice]]:[]):i<3?[['装箱跟练',()=>confirmLoad(0,true)]]:unlocked(1)?[['分趟跟练',()=>confirmLoad(1,true)]]:[]),
      i===pages.length-1?[home?'返回首页':'开始装箱',null,true]:['下一步',()=>help(i+1),true]
    ]);
  }
  const compareButton='<button class="compare">同队两解 · 调整摆放顺序 →</button>';
  $('content').addEventListener('click',e=>{
    if(e.target.closest('.compare'))compare();
    const sample=e.target.closest('[data-case]');
    if(sample){close();confirmLoad(1,false,samples[Number(sample.dataset.case)])}
  });
  function confirmLoad(i,tutorial=false,initial=[]){
    if(!unlocked(i))return notice('请先通过前一关。');
    const begin=()=>{
      load(i,tutorial);
      if(initial.length){
        pack=initial.slice();
        if(initial===practiceBox){evoTip=4;evoBits=evolved(evolve(pack,4)).bits}
        else notice('保留这 3 只直接发车，观察下一趟的路线。');
        paint();
      }
    };
    if(hasSession&&!finished&&(done||pack.length||runs)){
      dialog('重新开始？','本局进度会清空，历史最佳趟数会保留。',[['取消'],['重新开始',begin,true]]);
    }else begin();
  }
  function centerTile(p){
    const x=p.tiles.reduce((s,k)=>s+k%side,0)/p.tiles.length;
    const y=p.tiles.reduce((s,k)=>s+Math.floor(k/side),0)/p.tiles.length;
    const score=k=>(x-k%side)**2+(y-Math.floor(k/side))**2+(added(p,k)?10:0);
    return p.tiles.reduce((a,b)=>score(a)<=score(b)?a:b);
  }
  function token(p,k,role){
    if(centerTile(p)!==k)return '';
    const shift=f=>Math.round(62*(p.tiles.reduce((sum,v)=>sum+f(v),0)/p.tiles.length-f(k)))+'%';
    return '<img class="'+role+'" src="./pack/art/'+unit(p).dexId+'.png" draggable="false" alt="" style="--dx:'+shift(v=>v%side)+';--dy:'+shift(v=>Math.floor(v/side))+'">';
  }
  const tire='<i class="tire" aria-hidden="true"></i>';
  function diagram(load){
    const cells=Array.from({length:area},(_,k)=>{
      const p=load.find(q=>q.tiles.includes(k));
      const icon=Cargo.corners.includes(k)?tire:'';
      if(!p)return '<span>'+(k===locked?'×':icon)+'</span>';
      return '<span title="'+unit(p).name+'" class="taken '+(p.evolved?'upgraded ':'')+(added(p,k)?'growth':'')+'" style="--item:'+unit(p).color+'">'+token(p,k,'thumb')+icon+'</span>';
    }).join('');
    return '<span class="boxDemo">'+cells+'</span>';
  }
  const samples=[
    sequence([1,2,5],['11155','11155','11222','..222','..x22']),
    sequence([1,2,5],['55222','55222','11122','111..','11x..'])
  ];
  function compare(){
    const canyon=stages[1];
    const rows=samples.map((load,i)=>{
      const sim=check(canyon.road,load);
      const more=planner(canyon).hint(packMask(load),sim.next,[],0);
      const reason=i?'烈雀飞越，断崖保留。下趟穿山鼠炸墙，碎石能填平断崖。':'蛋蛋架起藤桥，后续承重 18 格。下趟炸墙就不会触发落石填崖。';
      return '<div class="answer">'+diagram(load)+'<div><b>'+sim.hits[1].who.name+'先过崖　共 '+(1+more.length)+' 趟</b><br>'+reason+
        '<br><button data-case="'+i+'">试试这箱</button></div></div>';
    });
    dialog('同队两解 · 落石峡谷','<p>都不用进化石，首趟装 3 只，留 4 格直接发车。烈雀飞过岩墙，再看谁先过崖。</p>'+rows.join('')+'<p>这两种首箱都能三趟送完。想少跑一趟，可以让穿山鼠和烈雀先走，穿山鼠排在前面。</p>',[['返回装箱',null,true]]);
  }
  function showPlan(stage,mode=null,target=null){
    if(!unlocked(stage.index))return;
    const pl=planner(stage);
    const paths=[pl.hint(0,stage.road,[],0),pl.hint(0,stage.road,[],1,true)];
    mode??=paths[0]&&(!paths[1]||paths[0].length<=paths[1].length)?0:1;
    const report=pl.optimal();
    const alternatives=report.variants.filter(v=>v.id>=0);
    const variant=mode&&(alternatives.find(v=>v.id===target)||alternatives[0]);
    const plan=variant?variant.plan:paths[mode];
    let current=stage.road;
    const rows=plan.map((load,i)=>{
      const sim=check(current,load),advanced=evolved(load);
      const row='<div class="answer">'+diagram(load)+'<div><b>第 '+(i+1)+' 趟　'+usedSlots(load)+' / '+capacity+' 格</b>'+
        (advanced?'<div class="evoLine">'+spark+evoName(advanced)+' · '+growth(advanced.id)+'</div>':'')+
        '<div>'+load.map(p=>unit(p).name).join('、')+'</div>'+
        '<div class="delta">'+sim.hits.map(h=>name(h.type)+' · '+(h.who?.name||'畅通')).join('，')+'</div>'+
        (changes(sim.hits)?'<div class="delta">送达后　'+changes(sim.hits)+'</div>':'')+'</div></div>';
      current=sim.next;
      return row;
    });
    const tabs='<div class="methods">'+paths.map((p,i)=>{
      const label=p?p.length+' 趟':'无解';
      return '<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'" '+(p?'':'disabled')+'>'+(i?'进化一次':'不进化')+' · '+label+'</button>';
    }).join('')+'</div>';
    const picker=variant&&alternatives.length>1?'<label class="variant">进化对象<select id="targetForm">'+alternatives.map(v=>
      '<option value="'+v.id+'" '+(v===variant?'selected':'')+'>'+evoName(v)+' · '+v.count+' 种分组'+(v.acts?'':'（随行）')+'</option>').join('')+'</select></label>':'';
    const intro='最少 '+report.depth+' 趟，共 '+report.count+' 种最优分组。'+
      (mode?'先放原形，进化补上紫色 + 格。':'本方案保留初始形态。');
    dialog(stageNum(stage.index)+'　'+stage.name+' · 解法',tabs+picker+'<p>'+intro+'</p>'+rows.join(''),
      [['关卡选择',chooseLevel],[home?'返回首页':'继续当前关',null,true]]);
    if(picker)$('targetForm').onchange=e=>showPlan(stage,mode,+e.target.value);
    $('content').querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>showPlan(stage,+b.dataset.mode));
  }
  function load(i,tutorial=false){
    if(!unlocked(i))return;
    enter();
    stones=1;evoTip=-1;evoBits=0;movingFinal=false;level=stages[i];road=level.road.slice();pack=[];done=0;runs=0;chosen=-1;turn=0;history=[];trips=[];
    step=0;orientations.fill(0);
    running=false;finished=false;lesson=i===0||tutorial;suggestion=null;readyHint=false;drive=null;
    $('app').classList.remove('running');$('drive').hidden=$('speedPanel').hidden=$('live').hidden=true;
    $('levelName').textContent=level.name;$('levelNum').textContent=stageNum(i);
    $('toast').hidden=true;
    valley?.set(level,road);paint();
    for(const id of level.ids){
      const next=new Image();
      next.src='./pack/art/'+finals[id].dexId+'.png';
    }
    window.scrollTo(0,0);
  }
  function renderRoute(){
    if(home)return;
    const positions=valley?.positions()||[];
    $('markers').replaceChildren();
    const small=innerWidth<=720&&road.length>=4;
    const tall=type=>['wall','crystal','gate'].includes(type);
    const sceneHeight=$('viewport').clientHeight||180;
    $('markers').classList.toggle('tallStart',tall(road[0]));
    $('markers').classList.toggle('compact',small);
    stageCheck().hits.forEach((h,i)=>{
      const b=document.createElement('div');
      const changed=h.before!==h.after;
      b.className='pin '+(h.ok?'ok ':'')+(changed?'shift ':'')+(h.cause?'linked':'');
      const [x,y]=positions[i]||[(i+1)/(road.length+1),.54];
      b.style.left=x*100+'%';
      // Anchor tall markers above the actual silhouette, including the tip
      // of the tallest crystal. A two-line forecast needs extra headroom.
      const labelMin=(changed?(innerWidth<=720?40:55):(innerWidth<=720?30:41))/sceneHeight;
      const height=tall(h.before)?Math.max(labelMin,y-9/sceneHeight):
        small?.55:Math.max(.44,Math.min(.56,y));
      b.style.top=height*100+'%';
      b.innerHTML='<b>'+(h.ok?'✓':'?')+'</b><span>'+name(h.before)+(changed?'<em>→ '+name(h.after)+'</em>':'')+'</span>';
      b.setAttribute('role','img');
      b.ariaLabel=path(h)+(h.ok?'，能通过':'，无法通过');
      $('markers').append(b);
    });
  }
  function paint(){
    const n=idsOf(done).length, waiting=level.ids.filter(i=>!(done&bit(i)));
    $('runs').textContent=runs;$('sent').textContent=n+' / '+level.ids.length;
    const weight=usedSlots(pack);
    const fill=weight/capacity;
    const grade=fill>=.80?2:fill>.40?1:0;
    if(grade===2)showPassenger($('app'),$('peep'),pack.map(unit));
    $('app').dataset.grade=grade;valley?.weight?.(grade);
    $('capacity').textContent=weight+' / '+capacity+' 格';
    $('weight').textContent='重量：'+weight;
    $('weight').classList.toggle('heavy',road.includes('vine')&&weight>Cargo.bridgeLimit);
    $('waiting').textContent=waiting.length-pack.length+' 只';
    $('crew').className=waiting.length>5?'dense'+(waiting.length>9?' many':''):'';
    const current=evolved(pack);
    // The stored orientation follows restores and cancelled growth as well.
    for(const p of pack)orientations[p.id]=(p.origin||p).rot;
    const cue=instruction();
    $('app').classList.toggle('training',!!cue);
    $('levels').disabled=false;
    const remaining=stones-Number(!!current);
    $('stoneCount').textContent=remaining;
    $('stoneMeter').classList.toggle('used',!remaining);
    $('crew').innerHTML=waiting.map(i=>tile(current?.id===i||movingFinal&&chosen===i?finals[i]:all[i])).join('');
    $('grid').replaceChildren();
    const task=activeTask();
    const active=order(pack);
    for(let k=0;k<area;k++){
      const b=document.createElement('button');b.className='cell';b.dataset.k=k;
      const p=pack.find(o=>o.tiles.includes(k));
      if(k===locked){b.classList.add('locked');b.textContent='×';b.disabled=true}
      if(p){
        b.dataset.unit=p.id;b.classList.add('taken');b.style.setProperty('--item',all[p.id].color);
        if(p.evolved)b.classList.add('upgraded');
        if(cue?.action==='move'&&task.tiles.includes(k))b.classList.add('mark');
        if(added(p,k))b.classList.add('growth');
        const rank=active.indexOf(unit(p))+1;
        if(rank&&p.tiles[0]===k)b.dataset.rank=rank;
        b.innerHTML=token(p,k,'token');
        b.title=unit(p).name;b.ariaLabel='取出'+unit(p).name;
      }else if(k!==locked){
        b.ariaLabel='第'+(Math.floor(k/side)+1)+'行第'+(k%side+1)+'列';
        if(task?.tiles.includes(k)&&cue?.action!=='rotate')b.classList.add('mark');
        if(cue?.action==='evolve'&&(practiceGrowth&bit(k)))b.classList.add('growthHint');
        if(evoBits&bit(k))b.classList.add('growthHint');
      }
      if(Cargo.corners.includes(k)){
        const wheel=k%side===0?'左下角轮子':'右下角轮子';
        b.classList.add('wheel');
        b.insertAdjacentHTML('beforeend',tire);
        b.ariaLabel+='，'+wheel;
        b.title=wheel+(p?' · '+unit(p).name:'');
      }
      $('grid').append(b);
    }
    $('empty').disabled=!pack.length||!!cue;
    $('undo').disabled=!history.length||!!cue;
    $('exitGuide').hidden=!!cue;
    $('launch').disabled=cue?cue.action!=='launch':!finished&&(!pack.length||(lesson&&!!task));
    $('launch').innerHTML=finished?'查看结算':'发车 <span>▶</span>';
    $('hint').disabled=finished;
    $('exitGuide').textContent=lesson?'跳过教学':'取消提示';
    coach();
    renderRoute();
  }
  function shapeKey(id,r,advanced=false){return JSON.stringify(form(id,r,advanced))}
  function sameShape(p){
    return shapeKey(p.id,p.rot,p.evolved)===shapeKey(p.id,turn,movingFinal);
  }
  function coach(){
    $('demoHand').hidden=true;
    if(mandatory())$('toast').hidden=true;
    document.querySelectorAll('#app .focus').forEach(e=>e.classList.remove('focus'));
    const mark=el=>el?.classList.add('focus');
    let title='提示',msg='';
    $('guide').hidden=finished||!(lesson||suggestion||evoTip>=0||readyHint);
    const task=activeTask();
    if(finished){title='已通关';msg='全部送达！可以重玩或选择下一关。'}
    else if(mandatory()){
      const cue=instruction();
      title=(step+1)+'/'+course.length+' '+cue.label;msg=cue.text;
      const selector=cue.action==='rotate'?'[data-rotate="'+cue.place.id+'"]':
        cue.action==='drag'?'#crew [data-unit="'+cue.place.id+'"]':
        cue.action==='move'?'#grid .token':
        cue.action==='evolve'||cue.action==='revert'?'[data-evolve="3"]':'#'+cue.action;
      mark(document.querySelector(selector));
      requestAnimationFrame(showStep);
    }
    else if(evoTip>=0){
      title='进化提示';msg='点「'+all[evoTip].name+'」卡片上的进化按钮。';
      const button=document.querySelector('[data-evolve="'+evoTip+'"]');
      mark(button);
      if(button){
        const row=button.closest('.crewItem');
        $('crew').scrollTop=Math.max(0,row.offsetTop-12);
      }
    }
    else if(lesson&&level.index===1){
      title=done?'第二趟':'第一趟';
      if(!task){
        msg=done?'全员上车，发车完成第二趟！':'点「发车」，观察落石填崖。';
        mark($('launch'));
      }else if(chosen===task.id&&!sameShape(task)){
        mark(document.querySelector('[data-rotate="'+task.id+'"]'));
        msg='点卡片上的 ↻，再拖入「'+all[task.id].name+'」。';
      }else{
        if(chosen!==task.id)mark(document.querySelector('#crew [data-unit="'+task.id+'"]'));
        msg='把「'+all[task.id].name+'」放进虚线框。';
      }
    }
    else if(task){
      const name=all[task.id].name;
      title='提示';
      if(chosen===task.id&&!sameShape(task)){
        mark(document.querySelector('[data-rotate="'+task.id+'"]'));
        msg='点卡片上的 ↻ 或按 R，让「'+name+'」对齐虚线。';
      }else{
        if(chosen!==task.id)mark(document.querySelector('#crew [data-unit="'+task.id+'"]'));
        msg='把「'+name+'」拖到虚线格里，或点一下虚线放入。';
      }
    }else if(readyHint){
      msg='本趟可以发车。';
    }
    $('lesson').textContent=title;$('message').textContent=msg;
  }
  function resetSelect(){
    chosen=-1;turn=0;suggestion=null;readyHint=false;movingFinal=false;evoTip=-1;evoBits=0;
  }
  function savePack(){
    history.push([...pack]);if(history.length>50)history.shift();
  }
  function revealGrid(){
    if(!drag?.moving&&innerWidth<=720&&$('bin').getBoundingClientRect().top<0)
      window.scrollTo({top:Math.max(0,$('desk').offsetTop+360-innerHeight),behavior:'smooth'});
  }
  function pick(id){
    const placed=inCase(id),task=activeTask();
    if(lesson&&!placed&&task?.id!==id)return notice('请先跟随亮框操作，或点“跳过教学”。');
    if(placed&&!placed.evolved){
      savePack();pack=pack.filter(o=>o!==placed);
      if(lesson&&activeTask()?.id!==id){
        pack=history.pop();
        return notice('先完成当前这一步，或点“跳过教学”自由摆放。');
      }
    }
    if(!lesson&&suggestion?.id!==id)suggestion=null;
    movingFinal=!!placed?.evolved;evoTip=-1;evoBits=0;chosen=id;turn=placed?.rot??orientations[id];readyHint=false;
    paint();revealGrid();
  }
  function rotate(id=chosen){
    const cue=instruction();
    if(cue){
      if(cue.action!=='rotate')return stepNotice();
      if(id<0)id=cue.place.id;
      if(id!==cue.place.id)return stepNotice();
    }else if(lesson&&activeTask()?.id!==id)return notice('请先操作亮框中的宝可梦。');
    if(id<0||drag?.moving)return;
    const p=inCase(id),advanced=!!p?.evolved||chosen===id&&movingFinal;
    const r=p?.rot??(chosen===id?turn:orientations[id]),next=(r+1)%4;
    const key=shapeKey(id,next,advanced);
    if(key===shapeKey(id,r,advanced))return;
    if(p){
      // Rotate in the case. A wall kick may shift the piece to the nearest
      // overlapping footprint, but cannot displace another passenger.
      const blocked=occupied()&~p.bits;
      const distance=q=>Math.abs(q.tiles[0]%side-p.tiles[0]%side)+Math.abs(Math.floor(q.tiles[0]/side)-Math.floor(p.tiles[0]/side));
      const slots=(advanced?grown:options)[id].filter(q=>!(q.bits&blocked)&&(q.bits&p.bits)&&shapeKey(id,q.rot,advanced)===key);
      const to=slots.sort((a,b)=>distance(a)-distance(b))[0];
      if(!to)return notice('旋转空间不足。先挪开旁边的宝可梦，或取出再转。');
      savePack();
      pack=pack.map(q=>q===p?to:q);
      resetSelect();
    }else{
      if(chosen!==id)resetSelect();
      chosen=id;turn=next;movingFinal=advanced;
    }
    score.hit('rotate');
    if(!advanced)orientations[id]=next;
    if(cue)step++;
    paint();
    const btn=document.querySelector('[data-rotate="'+id+'"]');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      btn.querySelector('svg').animate([{rotate:'-90deg'},{rotate:'0deg'}],{duration:220});
  }
  function fits(k){
    if(chosen<0||!Number.isInteger(k)||k===locked)return;
    const task=activeTask();
    if(task?.id===chosen&&task.tiles.includes(k)&&sameShape(task))return task;
    if(lesson)return;
    const blocked=occupied()&~(inCase(chosen)?.bits||0);
    const possible=(movingFinal?grown:options)[chosen].filter(p=>p.tiles.includes(k)&&!(blocked&p.bits)&&sameShape(p));
    if(drag?.moving){
      // The dragged piece is held by its centre. Clicking still anchors the
      // first tile so that every legal placement is directly addressable.
      const distance=p=>p.tiles.reduce((s,t)=>s+(k%side-t%side)**2+(Math.floor(k/side)-Math.floor(t/side))**2,0);
      return possible.sort((a,b)=>distance(a)-distance(b))[0];
    }
    return possible.find(p=>p.tiles[0]===k)||possible[0];
  }
  function put(k){
    if(chosen<0)return notice('按住头像拖到箱里，或先点选一只宝可梦。');
    const p=fits(k);
    if(!p)return notice(lesson?'请先让方向与虚线相同，再放到虚线格里。':'这里放不下，换个位置或试试旋转。');
    savePack();
    pack=pack.filter(q=>q.id!==p.id);
    pack.push(p);score.hit('pack');
    const fromHint=suggestion?.id===p.id;
    if(mandatory())step++;
    resetSelect();paint();
    if(fromHint)hint();
  }
  function undo(){
    if(mandatory())return stepNotice();
    if(!history.length)return;
    pack=history.pop();
    resetSelect();paint();
  }
  function hint(){
    if(lesson){coach();return notice($('message').textContent)}
    if(finished)return result();
    const plan=solveBox();
    resetSelect();
    if(!plan){
      paint();
      if(evolved(pack)&&solveBox(evolve(pack,null))){
        dialog('换个进化对象试试','保留当前格子，取消这次进化，仍然可以送完。',[['自己调整'],['取消进化并提示',()=>{assign(null);hint()},true]]);
      }else if(pack.length&&solveBox([])){
        dialog('这箱需要重排','<p>按现在的位置继续装，无法让剩下的宝可梦全部到达。可以先撤销几步，或者清空本趟查看推荐摆法。</p>',[['自己调整'],['清空并提示',()=>{savePack();pack=[];hint()},true]]);
      }else if(trips.length){
        dialog('需要前一趟的帮手','<p>留在起点的宝可梦无法独自通过整条路。撤回上趟可以取回它们和当时的道路，已经跑过的趟数仍计入本局。</p>',[['取消'],['撤回上趟',recall,true]]);
      }else notice('请先清空箱子。');
      return;
    }
    const missing=plan[0]?.find(p=>!inCase(p.id));
    suggestion=missing?.origin||missing||null;
    if(suggestion){
      chosen=suggestion.id;turn=suggestion.rot;
    }else if(evolved(plan[0])&&!evolved(pack)){
      evoTip=evolved(plan[0]).id;evoBits=evolved(plan[0]).bits;
    }else{
      readyHint=true;
    }
    paint();
    if(suggestion){
      const el=document.querySelector('#crew [data-unit="'+chosen+'"]');
      if(el) $('crew').scrollTop=Math.max(0,el.parentElement.offsetTop-20);
      revealGrid();
    }
  }
  function positionHand(){
    const hand=$('demoHand'),cue=instruction(),focus=document.querySelector('#app .focus');
    if(home||modal||evolving||!cue||!focus||running||drag?.moving){hand.hidden=true;return}
    const move=cue.action==='drag'||cue.action==='move';
    const source=(focus.querySelector('.portrait')||focus).getBoundingClientRect();
    const x=source.left+source.width/2,y=source.top+source.height/2;
    if(move){
      const target=$('grid').children[centerTile(cue.place)].getBoundingClientRect();
      hand.style.setProperty('--dx',(target.left+target.width/2-x)+'px');
      hand.style.setProperty('--dy',(target.top+target.height/2-y)+'px');
    }
    hand.classList.toggle('swipe',move);
    hand.style.left=x+'px';hand.style.top=y+'px';
    hand.hidden=false;
  }
  function showStep(){
    if(home||evolving||!mandatory()||running||modal)return;
    const focus=document.querySelector('#app .focus');
    if(!focus)return;
    const row=focus.closest('.crewItem');
    if(row){
      const crew=$('crew');
      if(row.offsetTop<crew.scrollTop)crew.scrollTop=row.offsetTop;
      if(row.offsetTop+row.offsetHeight>crew.scrollTop+crew.clientHeight)
        crew.scrollTop=row.offsetTop+row.offsetHeight-crew.clientHeight;
    }
    const view=focus.getBoundingClientRect(),guide=$('guide').getBoundingClientRect();
    if(view.bottom>innerHeight-8||guide.top<0)
      window.scrollBy(0,Math.min(guide.top,view.bottom-innerHeight+12));
    positionHand();
  }
  window.addEventListener('scroll',positionHand,{passive:true});
  $('crew').addEventListener('scroll',positionHand,{passive:true});
  window.addEventListener('resize',positionHand);
  function clearHover(){document.querySelectorAll('.target,.bad').forEach(b=>b.classList.remove('target','bad'))}
  function hover(k){
    clearHover();
    if(chosen<0||!Number.isInteger(k))return;
    const fit=fits(k);
    if(fit)fit.tiles.forEach(i=>$('grid').children[i].classList.add('target'));
    else $('grid').children[k]?.classList.add('bad');
    return fit;
  }
  $('grid').onpointermove=e=>{if(!drag&&e.pointerType!=='touch')hover(Number(e.target.closest('.cell')?.dataset.k))};
  $('grid').onpointerleave=clearHover;
  // Keep the suitcase reachable when a long mobile roster extends below it.
  function scrollDrag(){
    if(!drag?.moving||innerWidth>720)return;
    const grid=$('grid').getBoundingClientRect(),y=drag.clientY;
    if(grid.top<0&&y<80)window.scrollBy(0,Math.max(-16,grid.top-12));
    if(grid.bottom>innerHeight&&y>innerHeight-80)window.scrollBy(0,Math.min(16,grid.bottom-innerHeight+12));
    drag.frame=requestAnimationFrame(scrollDrag);
  }
  function tileAt(e){
    const b=$('grid').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
    if(x<0||x>=b.width||y<0||y>=b.height)return;
    return Math.floor(y*side/b.height)*side+Math.floor(x*side/b.width);
  }
  let suppressClick=false;
  $('desk').addEventListener('pointerdown',e=>{
    if(drag||!e.isPrimary||running||modal||finished||e.button!==0)return;
    suppressClick=false;
    const node=e.target.closest('.unit,.cell');
    if(!node||node.disabled||node.dataset.unit===undefined)return;
    const id=Number(node.dataset.unit),cue=instruction();
    if(cue){
      const source=cue.action==='drag'?'.unit':cue.action==='move'?'.cell':null;
      if(!source||!node.matches(source)||id!==cue.place.id)return;
    }
    if(lesson&&!cue&&activeTask()?.id!==id)return;
    drag={id,x:e.clientX,y:e.clientY,pid:e.pointerId,moving:false};
  });
  window.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pid)return;
    if(!drag.moving){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      drag.moving=true;
      drag.frame=requestAnimationFrame(scrollDrag);
      drag.previous={chosen,turn,movingFinal};
      const p=inCase(drag.id);
      if(chosen!==drag.id){
        chosen=drag.id;movingFinal=!!p?.evolved;turn=p?.rot??orientations[chosen];
      }
      $('desk').setPointerCapture(e.pointerId);
      $('demoHand').hidden=true;
      $('drag').innerHTML=mini(chosen,turn,movingFinal);
      $('drag').firstElementChild.style.setProperty('--sq',$('grid').firstChild.clientWidth*.88+'px');
      $('grid').querySelectorAll('[data-unit="'+chosen+'"]').forEach(b=>b.classList.add('lifting'));
    }
    drag.clientY=e.clientY;
    $('drag').style.left=e.clientX+'px';$('drag').style.top=e.clientY+'px';
    $('drag').hidden=!!hover(tileAt(e));
  });
  function endDrag(e){
    if(!drag||drag.pid!==e.pointerId)return;
    if(!drag.moving){drag=null;return}
    cancelAnimationFrame(drag.frame);
    suppressClick=true;
    $('drag').hidden=true;clearHover();
    $('grid').querySelectorAll('.lifting').forEach(b=>b.classList.remove('lifting'));
    const k=e.type==='pointerup'?tileAt(e):undefined;
    if(e.type==='pointerup'&&fits(k))put(k);
    else{
      ({chosen,turn,movingFinal}=drag.previous);
      if(e.type==='pointerup'){
        if(mandatory())stepNotice();
        else if(k!==undefined)notice('这里放不下，换个位置或点卡片上的 ↻。');
      }
    }
    drag=null;
    positionHand();
  }
  window.addEventListener('pointerup',endDrag);
  window.addEventListener('pointercancel',endDrag);
  window.addEventListener('blur',()=>{if(drag)endDrag({pointerId:drag.pid,type:'pointercancel'})});
  $('desk').addEventListener('click',e=>{
    if(modal||running||finished||suppressClick&&e.detail)return;
    const info=e.target.closest('[data-detail]');
    if(info)return details(+info.dataset.detail);
    const evo=e.target.closest('[data-evolve]');
    if(evo&&!evo.disabled)return evolutionMenu(+evo.dataset.evolve);
    const button=e.target.closest('[data-rotate]');
    if(button)return rotate(Number(button.dataset.rotate));
    const node=e.target.closest('.cell,.unit');
    if(!node)return;
    if(mandatory())return stepNotice();
    if(movingFinal&&node.matches('.cell')&&node.dataset.unit===String(chosen))put(+node.dataset.k);
    else if(node.dataset.unit!==undefined)pick(Number(node.dataset.unit));
    else if(node.dataset.k!==undefined)put(Number(node.dataset.k));
  });
  $('empty').onclick=()=>{if(pack.length){savePack();pack=[];resetSelect();paint()}};
  $('undo').onclick=undo;
  $('hint').onclick=hint;
  $('levels').onclick=chooseLevel;
  $('atlas').onclick=book;$('help').onclick=()=>help();
  $('reset').onclick=()=>confirmLoad(level.index,lesson);
  $('exitGuide').onclick=()=>{
    if(mandatory())return;
    if(lesson||suggestion||evoTip>=0||readyHint){lesson=false;resetSelect();paint()}
    else help();
  };
  window.addEventListener('keydown',e=>{
    if(drag?.moving)return;
    if(evolving){if(e.key==='Escape'||e.key===' ')endEvo();return}
    if(home&&!modal)return;
    if(e.key==='Escape'){if(modal)close();else if(!running&&!lesson){resetSelect();paint()}return}
    if(modal||running||finished||e.repeat)return;
    if(e.code==='KeyR'&&!e.ctrlKey&&!e.metaKey)rotate();
    if(e.code==='KeyZ'&&(e.metaKey||e.ctrlKey)){e.preventDefault();undo()}
  });
  let trips=[];
  function recall(){
    if(!trips.length)return;
    ({done,road,stones}=trips.pop());pack=[];history=[];finished=false;lesson=false;
    resetSelect();notice('已撤回上趟');valley?.set(level,road);paint();
  }
  function runningUI(active){
    running=active;score.drive(active);$('cast').hidden=true;
    $('demoHand').hidden=true;
    $('app').classList.toggle('running',active);
    $('drive').hidden=$('live').hidden=$('speedPanel').hidden=!active;
    $('app').querySelector('header').inert=active;
    $('toast').hidden=true;
  }
  $('launch').onclick=()=>{
    if(finished)return result();
    if(!pack.length||running||modal||$('launch').disabled)return;
    score.hit('leave');lesson=lesson&&level.index===1;resetSelect();runs++;$('runs').textContent=runs;
    const {hits:checks,next}=stageCheck();
    const pts=valley?[]:checks.map((_,i)=>{
      const p=(i+1)/(checks.length+1);
      return {p,r:.05,cue:p-.101};
    });
    drive={p:0,shown:new Set(),impacts:new Set(),advanced:!!evolved(pack),next,hits:checks,fail:-1,pts,wait:0,fall:0,running:true};
    $('driveTitle').innerHTML='第 '+runs+' 趟　·　'+pack.map(p=>'<span>'+unit(p).name+'</span>').join('、');
    $('driveDetail').textContent='行李箱出发，宝可梦将自动使用能力';
    live('出发！');$('journey').style.setProperty('--progress',0);
    window.scrollTo(0,0);runningUI(true);
    resize();
    valley?.draw(drive);
    lastFrame=performance.now();
  };
  $('fast').onclick=()=>{speed=speed===1?2:1;$('fast').textContent=speed+'×'};
  $('skip').onclick=()=>{if(running)stopDrive(drive.hits.findIndex(h=>!h.ok))};
  function live(text){
    if($('live').textContent!==text)$('live').textContent=text;
  }
  function advance(dt){
    const f=drive;
    if(f.fail>=0||f.p>=1){
      f.wait+=dt;f.fall=Math.min(1,f.wait*1.56);
      if(f.wait>.78)return stopDrive(f.fail);
    }else{
      // The approach ends at the first skill cue. Cruise on a clear stretch
      // of road for two seconds of game time, even on the five-stop routes.
      const approach=f.pts[0].cue;
      const casting=f.pts.some(({p,r},i)=>f.hits[i].who&&Math.abs(f.p-p+r)<.026);
      const rate=f.p<approach ? approach/2.05 : (casting?.53:1)/(3.35+road.length*1.29);
      f.p=Math.min(1,f.p+dt*rate);
      const blocked=f.hits.findIndex(h=>!h.ok);
      if(blocked>=0){
        const pt=f.pts[blocked],stop=pt.block??(pt.p-pt.r*.68);
        if(f.p>=stop){
          f.p=stop;f.fail=blocked;
          score.hit(['crystal','wall'].includes(f.hits[blocked].type)?'stone':'fail');
          if(f.hits[blocked].type==='crystal')score.hit('ice');
        }
      }
      f.pts.forEach(({p,r,cue},i)=>{
        const h=f.hits[i];
        if(!h.who||!h.ok||blocked>=0&&i>blocked)return;
        if(!f.shown.has(i)&&f.p>=cue){
          f.shown.add(i);cast(h);
        }
        const hitAt=p-r+(['wall','crystal'].includes(h.type)?-.015:.012);
        if(h.action.to&&!f.impacts.has(i)&&f.p>=hitAt){
          f.impacts.add(i);score.hit(h.after==='rocks'||h.type==='crystal'?'stone':h.after==='ice'?'reveal':'land');
        }
      });
      const current=f.fail>=0?f.fail:f.pts.findIndex(({p,r})=>f.p>=p-r-.026&&f.p<=p+r+.016);
      if(current>=0){
        const ch=f.hits[current],t=terrain[ch.type],pt=f.pts[current];
        if(f.fail===current){
          f.fail=current;live(t.fail+'！');$('driveDetail').textContent='缺少通过'+t.name+'的能力';
        }else if(ch.ok){
          const linking=ch.link&&f.p>pt.p;
          live(linking?ch.link.why:ch.cause&&!ch.who?ch.cause.why:path(ch));
          $('driveDetail').textContent=explain(ch)+(ch.link?'　联动 · '+ch.link.why:ch.cause?'　'+ch.cause.why:'');
        }
        else live('前方是'+t.name);
      }else{
        const next=f.pts.findIndex(pt=>pt.p>f.p);
        const ahead=f.hits[next];
        if(!ahead)live(f.p===1?'顺利送达！':'奔向终点');
        else if(ahead.cause)live(ahead.cause.why);
        else live(f.p<approach?'出发！':'前方是'+name(ahead.type));
      }
    }
    $('journey').style.setProperty('--progress',f.p*100+'%');
    valley?.draw(f);
    if(!valley)$('viewport').style.setProperty('--p',f.p*90+'%');
  }
  function stopDrive(fail){
    const {hits,next}=drive,ch=hits[fail],direct=ch?.type;
    runningUI(false);drive=null;
    if(!ch){
      trips.push({done,road,stones,load:[...pack]});
      if(evolved(pack))stones--;
      road=next;done|=packMask(pack);pack=[];history=[];
      readyHint=false;
      if(done===level.mask){
        lesson=false;finished=true;
        best[level.index]=Math.min(best[level.index]||Infinity,runs);
        cleared=Math.max(cleared,level.index+1);
        try{localStorage.setItem('pack.best.v4',JSON.stringify(best));localStorage.setItem('pack.unlocked.v1',String(cleared))}catch{}
      }
    }
    valley?.set(level,road);paint();
    if(finished){score.hit('win');return result()}
    score.hit(ch?'fail':'land');
    if(ch){
      const t=terrain[direct],helpers=level.ids.filter(i=>!(done&bit(i))).flatMap(i=>stones?[all[i],finals[i]]:[all[i]]).filter(c=>c.types.includes(direct));
      const tips=helpers.map(helper).join('');
      dialog(t.fail+'，本趟未送达','<p>'+(ch.cause?ch.cause.who.name+'触发'+ch.cause.why+'。':'')+explain(ch)+'。本趟已计入，地形已还原，进化石不会扣除。</p>'+tips,[['帮我重配',hint],['再调整一下',null,true]]);
    }else if(!solveBox([])){
      dialog('送达了，但下一趟走不通','剩下的宝可梦无法应对整段路线。你可以撤回刚送出的一趟，或重开本关重新规划。',[['重开本关',()=>load(level.index)],['撤回上趟',recall,true]]);
    }
  }
  function result(){
    const last=level.index===stages.length-1;
    const crew=trips.flatMap(t=>t.load.map(unit));
    const art=crew.map(c=>'<span title="'+c.name+'" class="'+(c.evolved?'raised':'')+'">'+portrait(c)+'</span>').join('');
    const destination=last?'十关全部完成':('已解锁　第 '+stageNum(level.index+1)+' 关 · '+stages[level.index+1].name);
    const stamp='<div class="finishStamp">'+icon('medal')+'<div class="summary">'+runs+' 趟</div>'+
      '<div>送达 '+crew.length+' 只　·　本关最佳 '+best[level.index]+' 趟</div>'+
      '<div class="arrivals">'+art+'</div><b>'+destination+'</b></div>';
    dialog('全部送达 · '+level.name,stamp+(level.index===0?'<p>下一关试试“分趟跟练”。让穿山鼠炸开岩墙，看看飞出去的石块落在哪里。</p>':level.index===1?compareButton:''),[
      ['再玩一次',()=>load(level.index)],...(level.index===0?[['分趟跟练',()=>load(1,true)]]:level.index===1?[['进化跟练',practice]]:[]), [last?'选择关卡':'下一关',last?chooseLevel:()=>load(level.index+1),true]]);
  }
  function resize(){
    if(home)return;
    valley?.resize();
    if(running&&valley)drive.pts=valley.route();
    else if(!running)renderRoute();
  }
  window.addEventListener('resize',resize);
  function frame(now){
    const dt=Math.max(0,Math.min(.09,(now-lastFrame)/1000));lastFrame=now;
    if(!document.hidden&&!modal){
      if(home){if(now-lastDraw>31){lobbyArt?.draw(now);lastDraw=now}}
      else if(running)advance(dt*speed);
      else if(now-lastDraw>54){valley?.draw({});lastDraw=now}
    }
    requestAnimationFrame(frame);
  }
  lobby();
  if(location.hash==='#atlas')book();
  requestAnimationFrame(frame);
})();
