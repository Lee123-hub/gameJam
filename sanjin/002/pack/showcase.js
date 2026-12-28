'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const paths={
    shine:'M10 2l2.8 7.2L20 12l-7.2 2.8L10 22l-2.8-7.2L0 12l7.2-2.8L10 2ZM20 2v5m-2.5-2.5h5',
    case:'M9 6V3h6v3M5 6h14q2 0 2 3v9q0 2-2 2H5q-2 0-2-2V9q0-3 2-3ZM7 20v2m10-2v2M8 6v14m8-14v14m-5-7h2',
    quiet:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m-6 0 6-6',
    speaker:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q6 7 0 14',
    list:'M3 5h15M3 11h9M3 17h6m6-4 6 4-6 4Z',
    prev:'M5 5v14M19 5v14L8 12z',next:'M19 5v14M5 5v14l11-7z',play:'M6 4v16l14-8z',pause:'M8 5v14M16 5v14',
    replay:'M3 5v6h6M3 11a9 9 0 1 1 1 6',
    fire:'M13 2c2 5-1 6 2 9l3-4c7 8 0 15-6 15-8 0-11-8-6-13 1 4 3 3 3 3C7 7 13 6 13 2Zm-2 19q-4-3 1-7 5 5 1 7',
    gate:'M3 21V5h18v16M14 8l-5 6h5l-3 6M1 21h4m14 0h4',
    wall:'M2 20 4 9l6-6 7 2 5 10-2 5ZM4 9l9 2 4-6m-4 6-4 9m4-9 9 4',
    crystal:'M12 2 5 10l7 12 7-12Zm0 0v20M5 10h14M2 6l1-1m17 13 1-1',
    rocks:'m2 20 1-5 4-2 4 4-1 3Zm10-3 4-7 5 3 1 7H10M5 9l4-5 4 3-2 4Z',
    gap:'M2 20V8h7l-1 5-3 1 1 6M22 20V8h-7l1 5 3 1-1 6M10 3l3 2-2 2',
    vine:'M2 8q10 14 20 0M2 14q10 13 20 0M2 6v12m20-12v12M7 13v5m10-5v5M12 15v6M12 10q-1-7 6-7 0 6-6 7Z',
    water:'M12 2q-5 7-5 10a5 5 0 0 0 10 0q0-3-5-10ZM2 20q3-2 6 0t6 0 7 0',
    shock:'M14 2 7 11h5l-2 6 8-10h-5zM2 15q2-2 5 0m10 0q2-2 5 0M2 20q3-2 6 0t6 0 7 0',
    ice:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1m-18 0 4 1-1 4M18 5l-1 4 4 1',
    road:'M2 21 8 3h8l6 18M12 4v2m0 4v3m0 4v4',
    open:'M3 21V5h18v16M7 12l4 4 6-7M1 21h4m14 0h4',
    fail:'M12 3 2 20h20ZM12 9v4m0 3v.2',
    chain:'M11 7l3-3a5 5 0 0 1 7 7l-3 3M13 17l-3 3a5 5 0 0 1-7-7l3-3M8 16l8-8'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','prev','next'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3.6:2.15)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
  document.querySelectorAll('[data-symbol]').forEach(el=>el.innerHTML=icon(el.dataset.symbol));
  const colors={fire:'#e45830',gate:'#7164de',wall:'#6078aa',crystal:'#9f4de7',rocks:'#6574a2',gap:'#bd7640',vine:'#299263',water:'#2489d9',shock:'#6551dd',ice:'#119dbf',road:'#488297',open:'#129c89'};
  const themes={fire:2,gate:6,wall:1,crystal:4,rocks:4,gap:0,vine:8,water:3,shock:6,ice:5,road:1,open:3};
  const {creatures,finals,terrain,travel,bridgeLimit}=Cargo;
  const roster=[...creatures,...finals],name=k=>terrain[k].name;
  const art=id=>window.showcaseArt?.[id]||'./pack/art/'+id+'.png';
  const clips=[],groups={};
  // Use the game's own resolver with already-activated skills. Staging a
  // shot needs neither a player save nor a successful packing arrangement.
  for(const kind of Object.keys(colors)){
    const items=groups[kind]=[];
    const add=(title,label,actor,road=[kind],team=actor?[actor]:[],size=12,mode='skill')=>{
      const {hits,ok}=travel(road,team,size);
      const id=kind+'-'+items.length;
      const item={id,kind,mode,actor,team,hits,road,title,label,ok};
      items.push(item);clips.push(item);
    };
    add('原状','观察机关',null,[kind],[],0,'idle');
    for(const c of roster){
      const a=c.actions[kind];if(!a)continue;
      if(a.link){
        const [next,,why]=a.link;
        add(why,c.name+' · 联动',c,[kind,next],[c],12,'chain');
      }
    }
    for(const c of roster){
      const a=c.actions[kind];if(!a)continue;
      add(c.name,a.verb,c);
    }
    if(kind==='gate'){
      for(const helper of roster.filter(c=>!c.evolved&&c.actions.shock)){
        add('余电入水',helper.name+'接力',creatures[8],['gate','water'],[creatures[8],helper],14,'chain');
      }
    }
    if(['road','open','vine'].includes(kind)){
      add('直接通过',kind==='vine'?'重量 '+bridgeLimit:'无需技能',null,[kind],[],bridgeLimit,'normal');
    }
    if(terrain[kind].fail)add('失败',kind==='vine'?'重量 '+(bridgeLimit+1):terrain[kind].fail,null,[kind],[],bridgeLimit+1,'fail');
  }
  // Reuse the live clips, including their terrain, actor and outcome.
  const updates=[
    ['fire','耐热'],['fire','fail'],['gate','化雾穿过'],['wall','熔穿'],['wall','音波碎墙'],
    ['wall','fail'],['crystal','fail'],['ice','轮胎抓地'],['fire','隔热浮泡'],
    ['vine','烧断桥索'],['vine','轻踏'],['water','idle'],['water','吸水']
  ].map(([kind,action])=>groups[kind].find(c=>c.label===action||c.mode===action));
  let playlist=clips;
  const palette=(k)=>'style="--color:'+colors[k]+'"';
  $('sections').innerHTML=Object.keys(groups).map(k=>'<button data-kind="'+k+'" '+palette(k)+'><i>'+icon(k)+'</i>'+name(k)+'</button>').join('');
  $('summary').textContent=Object.keys(groups).length+' 种地形 · 共 '+clips.length+' 段';
  const view=createValley($('viewport'),true);
  let clip,idx=0,elapsed=0,duration=0,grade=2,playing=true,cycle=false,rate=1;
  let points=[],start,end,stop,stageKey='',prev=performance.now(),actorId=-1;
  const clamp=n=>Math.min(1,Math.max(0,n));
  const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value));
  function costume(){
    $('app').dataset.grade=grade;
    view.weight(grade);
    for(const b of document.querySelectorAll('[data-size]'))pressed(b,+b.dataset.size===grade);
    const guests=clip.team.length?clip.team:[creatures[5]];
    showPassenger($('app'),$('peep'),guests,art);
  }
  function choose(i,play=true){
    idx=(i+playlist.length)%playlist.length;
    const review=playlist===updates;
    clip=playlist[idx];elapsed=0;
    const {kind,mode,title,actor,road,hits}=clip;
    const key=road.join('/');
    if(stageKey!==key){
      stageKey=key;
      view.set({index:themes[kind],road},road);
    }
    costume();
    points=view.route();
    start=points[0].p-.269;
    end=points.at(-1).p+.212;
    const blocked=hits.findIndex(h=>!h.ok);
    stop=blocked<0?end:points[blocked].block;
    duration=mode==='idle'?4.8:(stop-start)*8.8+(blocked>=0?1.6:1.12);
    const visible=review?updates:groups[kind];
    pressed($('changes'),review);
    for(const b of $('sections').children)pressed(b,!review&&b.dataset.kind===kind);
    $('sectionName').textContent=name(kind);
    $('count').textContent=review?(idx+1)+' / '+visible.length:visible.length+' 段';
    $('badge').innerHTML=icon(kind);
    $('badge').style.setProperty('--color',colors[kind]);
    $('title').textContent=name(kind)+(mode==='chain'?' ＋ '+name(road[1]):'');
    $('mode').textContent=({chain:'机关联动',idle:'场景原状',normal:'直接通过',fail:'失败演出'})[mode]||
      (hits[0].after!==kind?'地形改造':'本趟通过');
    $('list').innerHTML=visible.map(c=>{
      const tag=c.mode==='fail'?'fail':c.mode==='normal'?'open':c.kind;
      const who=c.team.at(-1);
      const subject=review&&!who?name(c.kind):c.title;
      const img=who?'<img alt="" src="'+art(who.dexId)+'">':'<i>'+icon(tag)+'</i>';
      const style=who?.color||(tag==='fail'?'#d87566':colors[tag]);
      return '<button data-clip="'+c.id+'" style="--color:'+style+'" aria-pressed="'+(c===clip)+'">'+img+'<span>'+subject+'<small>'+c.label+'</small></span></button>';
    }).join('');
    const hash=(review?'#new-':'#')+clip.id;
    if(location.hash!==hash)history.replaceState(null,'',hash);
    actorId=-1;$('cast').hidden=true;
    setPlay(play);draw();prev=performance.now();
  }
  function setPlay(value){
    playing=value;prev=performance.now();
    $('toggle').innerHTML=icon(playing?'pause':'play');
    $('toggle').ariaLabel=playing?'暂停':'播放';
    $('peep').style.setProperty('--motion',value?'running':'paused');
  }
  function cutIn(h,u){
    const el=$('cast');
    if(!h?.who||u<0||u>=1){el.hidden=true;return}
    const c=h.who;
    if(actorId!==c.dexId){
      actorId=c.dexId;el.querySelector('img').src=art(actorId);
      el.querySelector('strong').innerHTML=c.name+'<small>'+h.action.verb+'</small>';
      el.style.setProperty('--cast',c.color);
    }
    el.hidden=false;
    const inSlide=(1-clamp(u/.22))**3,outSlide=clamp((u-.69)/.31)**2;
    el.firstElementChild.style.transform='translate('+(-106*inSlide+42*outSlide)+'%,'+(-50*outSlide)+'%) rotate(-6deg)';
    el.style.opacity=1-inSlide-outSlide;
  }
  function draw(last=elapsed){
    const {mode,hits,kind}=clip;
    const idle=mode==='idle';
    const tMove=(stop-start)*8.8;
    const tt=elapsed-.48;
    const p=idle?start+.077:start+clamp(tt/tMove)*(stop-start);
    const reached=tt>=tMove;
    const fail=idle||!reached?-1:hits.findIndex(h=>!h.ok);
    const fall=fail<0?0:clamp((tt-tMove)*1.56);
    const aim=points.length===1?0:3.16*(clamp((p-.31)/.31)*2-1);
    const high=hits.some(h=>h.action?.verb==='飞越'&&['gate','wall'].includes(h.type));
    const current=p>points[0].p+.078&&points.length>1?1:0;
    const h=hits[current];
    const cue=points[current].p-points[current].r;
    const startCue=(cue-start-.046)*8.8+.48;
    const hitTime=(cue-start)*8.8+.48;
    if(last<startCue&&elapsed>=startCue&&h.who){
      score.hit(h.action.verb==='飞越'?'fly':h.type==='gate'||h.type==='shock'?'spark':'leave');
    }
    if(last<hitTime&&elapsed>=hitTime&&h.action?.to){
      score.hit(['wall','crystal','rocks'].includes(h.type)?'stone':h.after==='ice'?'ice':h.type==='fire'?'wave':'land');
    }
    if(last<tMove+.48&&reached&&!idle){
      score.hit(fail<0?'land':['crystal','wall'].includes(h.type)?'stone':'fail');
      if(fail>=0&&h.type==='crystal')score.hit('ice');
    }
    cutIn(h,(elapsed-startCue)/1.14);
    view.draw({time:elapsed,p,wait:Math.max(0,tt-tMove),running:!idle,aim,high,hits:idle?[]:hits,fail,fall,
      advanced:hits.some(item=>item.who?.evolved)});
    let text;
    if(idle)text=name(kind)+' · '+(kind==='vine'?'承重 '+bridgeLimit+' 格':kind==='gate'?'持续放电':kind==='open'?'已断电':'原始状态');
    else if(fail>=0)text=terrain[h.type].fail+' · 本趟失败';
    else if(reached)text=hits.map(row=>row.before===row.after?name(row.after)+'保持原状':name(row.before)+' → '+name(row.after)).join('　·　');
    else if(mode==='chain'&&p>points[0].p&&(!h.who||current===0||elapsed<startCue))text=hits[0].link.why+' · '+name(hits[1].before)+' → '+name(hits[1].type);
    else if(h.who)text=h.who.name+' · '+h.action.verb+(h.after!==h.type?'　→ '+name(h.after):'');
    else if(!h.ok)text='未能应对'+name(h.type);
    else text=kind==='vine'?'重量 18 · 藤桥可承受':'道路畅通';
    if($('caption').textContent!==text)$('caption').textContent=text;
    $('seek').value=1000*elapsed/duration;
    $('seek').style.setProperty('--v',100*elapsed/duration+'%');
    $('elapsed').textContent=elapsed.toFixed(1)+' / '+duration.toFixed(1)+'s';
  }
  function update(now){
    const dt=Math.min(.08,Math.max(0,(now-prev)*.001));
    prev=now;
    if(playing&&!document.hidden){
      const last=elapsed;
      elapsed+=dt*rate;
      if(elapsed>=duration){
        if(cycle)choose(idx+1);
        else{elapsed=0;draw()}
      }else draw(last);
    }
    requestAnimationFrame(update);
  }
  $('sections').onclick=e=>{
    const k=e.target.closest('[data-kind]')?.dataset.kind;
    if(k){
      if(playlist===updates)setCycle(false);
      playlist=clips;choose(clips.indexOf(groups[k][0]));
    }
  };
  $('list').onclick=e=>{
    const id=e.target.closest('button')?.dataset.clip;
    if(id){
      choose(playlist.findIndex(c=>c.id===id));
      if($('reel').getBoundingClientRect().top<0)$('reel').scrollIntoView({block:'start'});
    }
  };
  document.querySelector('.load').onclick=e=>{
    if(e.target.dataset.size==null)return;
    const u=elapsed/duration;
    grade=+e.target.dataset.size;
    choose(idx,playing);elapsed=u*duration;draw();
  };
  $('toggle').onclick=()=>setPlay(!playing);
  $('prev').onclick=()=>choose(idx-1);
  $('next').onclick=()=>choose(idx+1);
  $('restart').onclick=()=>choose(idx);
  $('speed').onclick=()=>{
    rate=rate===1?.5:rate===.5?2:1;
    $('speed').textContent=rate+'×';
  };
  $('seek').oninput=()=>{
    setPlay(false);elapsed=duration*Number($('seek').value)/1000;draw();
  };
  function setCycle(value){
    cycle=value;pressed($('cycle'),cycle);
    $('cycle').querySelector('span').textContent=cycle?'连播中':'连续播放';
    if(cycle)setPlay(true);
  }
  $('cycle').onclick=()=>setCycle(!cycle);
  $('changes').onclick=()=>{
    playlist=playlist===updates?clips:updates;
    setCycle(playlist===updates);
    choose(playlist===updates?0:clips.indexOf(clip));
  };
  score.set('mute',true);
  $('sound').onclick=()=>{
    score.set('mute',!score.prefs.mute);
    $('sound').title=$('sound').ariaLabel=score.prefs.mute?'开启声音':'关闭声音';
    $('sound').innerHTML=icon(score.prefs.mute?'quiet':'speaker');
  };
  document.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT'||e.ctrlKey||e.altKey||e.metaKey)return;
    const command=({Space:'toggle',ArrowLeft:'prev',ArrowRight:'next'})[e.code];
    if(command){e.preventDefault();$(command).click()}
  });
  window.addEventListener('resize',()=>{view.resize();draw()});
  function byHash(){
    const id=location.hash.slice(1);
    const review=!id||id==='new'||id.startsWith('new-');
    playlist=review?updates:clips;
    const index=playlist.findIndex(c=>c.id===id.replace(/^new-/,''));
    setCycle(review);choose(Math.max(index,0));
  }
  window.addEventListener('hashchange',byHash);
  byHash();
  requestAnimationFrame(update);
})();
