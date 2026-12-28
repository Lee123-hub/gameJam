'use strict';
const score=(()=>{
  const library=window.showcaseAudio;
  const file=name=>library?library[name]:'./pack/audio/'+name;
  const music=new Audio(file('voyage.mp3'));
  music.loop=true;music.preload='auto';
  const prefs={music:true,fx:true,mute:false};
  const demo=!!document.getElementById('reel');
  if(!demo)try{Object.assign(prefs,JSON.parse(localStorage.getItem('cargo.sound')||'{}'))}catch{}
  const bank={},samples={},effects=new Set();
  let context,enabled=false,driving=false;
  for(const key of ['snap','magic','break','shine']){
    const a=bank[key]=new Audio(file(key+'.wav'));
    a.preload='auto';
  }
  function update(){
    const active=enabled&&!document.hidden&&!prefs.mute;
    music.volume=driving?.22:.34;
    if(!active||!prefs.music)music.pause();
    else if(music.paused)music.play().catch(()=>{});
    if(!active||!prefs.fx){
      for(const a of effects){if(a.stop)a.stop();else a.pause()}
      effects.clear();
    }
  }
  function unlock(){
    if(!enabled){
      enabled=true;
      if(window.AudioContext){
        context=new AudioContext();
        if(location.protocol!=='file:')for(const [key,a] of Object.entries(bank)){
          fetch(a.src).then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b)).then(s=>samples[key]=s).catch(()=>{});
        }
      }
    }
    if(context?.state==='suspended')context.resume().catch(()=>{});
    if(music.paused)update();
  }
  const bindings={
    tap:['snap',1.45,.20],rotate:['snap',1.12,.44],pack:['snap',.74,.79],
    leave:['magic',.84,.48],land:['snap',.62,.68],win:['shine',.93,.7],
    stone:['break',.76,.81],ice:['shine',1.32,.51],spark:['magic',1.67,.53],
    wave:['magic',.72,.54],fly:['magic',1.32,.45],evolve:['magic',.82,.6],
    fail:['break',.48,.52],reveal:['shine',1.05,.76],
    award0:['shine',1.14,.34],award1:['shine',1.36,.39],award2:['shine',1.62,.46]
  };
  function hit(cue){
    if(!enabled||!prefs.fx||prefs.mute||document.hidden)return;
    const [key,rate,volume]=bindings[cue];
    let a;
    if(samples[key]&&context?.state==='running'){
      a=context.createBufferSource();const gain=context.createGain();
      a.buffer=samples[key];a.playbackRate.value=rate;gain.gain.value=volume;
      a.connect(gain);gain.connect(context.destination);a.start();
    }else{
      a=bank[key].cloneNode();a.volume=volume;a.preservesPitch=false;a.playbackRate=rate;
      a.play().catch(()=>effects.delete(a));
    }
    effects.add(a);a.onended=()=>effects.delete(a);
  }
  function set(key,value){
    prefs[key]=value;
    if(key!=='mute'&&value)prefs.mute=false;
    if(!prefs.mute&&!prefs.music&&!prefs.fx&&key==='mute')prefs.fx=prefs.music=true;
    if(!demo)try{localStorage.setItem('cargo.sound',JSON.stringify(prefs))}catch{}
    update();
  }
  document.addEventListener('visibilitychange',update);
  for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,true);
  document.addEventListener('click',e=>{
    if(e.target.closest('button:not(:disabled):not([data-rotate],.cell,#launch,#confirmEvo,#play,#mute)'))hit('tap');
  },true);
  return {prefs,hit,set,drive:v=>{driving=v;update()}};
})();
