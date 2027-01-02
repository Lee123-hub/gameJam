// 《旅行箱逃走计划》 40 秒循环配乐，单独的拟音通道。随页面进入后台一起暂停。
(() => {
  'use strict';
  const bank=window.TravelBank;
  const buttons={music:document.getElementById('music'),fx:document.getElementById('audio')};
  const enabled={music:true,fx:true};
  let ctx,score,master,bus,fx,ready,rolling,playing=false;
  const voices=new Set();
  const note='<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M8 18V6L21 3v12M8 9l13-3" fill="none"/><ellipse cx="5" cy="18" rx="3.3" ry="2.6"/><ellipse cx="18" cy="15" rx="3.3" ry="2.6"/></svg>';
  function refresh(){
    for(const key in buttons){
      const button=buttons[key];
      button.classList.toggle('muted',!enabled[key]);
      button.setAttribute('aria-pressed',String(enabled[key]));
      button.title=(enabled[key]?'关闭':'打开')+(key==='music'?'配乐':'音效');
      button.innerHTML=key==='music'?note:ico(enabled.fx?'sound':'mute');
    }
    if(!ctx)return;
    const t=ctx.currentTime;
    score.gain.setTargetAtTime(enabled.music?(playing ? .49:.41):0,t,.035);
    bus.gain.setTargetAtTime(enabled.fx ? .65:0,t,.009);
  }
  function decode(data){
    return ctx.decodeAudioData(Uint8Array.from(atob(data),a=>a.charCodeAt(0)).buffer);
  }
  function unlock(){
    if(document.hidden)return;
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      ctx=new Audio();master=ctx.createDynamicsCompressor();
      master.threshold.value=-7;master.ratio.value=6;master.knee.value=5;
      master.connect(ctx.destination);
      score=ctx.createGain();bus=ctx.createGain();score.gain.value=0;bus.gain.value=0;
      score.connect(master);bus.connect(master);refresh();
      ready=decode(bank.fx).then(buffer=>{fx=buffer}).catch(()=>{});
      decode(bank.music).then(buffer=>{
        const bg=ctx.createBufferSource();
        bg.buffer=buffer;bg.loop=true;bg.loopEnd=Math.min(40,buffer.duration);
        bg.connect(score);bg.start();
      }).catch(()=>{});
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function play(name,volume,rate=1,delay=0,duration=0){
    if(!fx||!enabled.fx||document.hidden)return;
    const [offset,len]=bank.cues[name],t=ctx.currentTime+delay;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=fx;source.playbackRate.value=rate;
    const span=Math.min(duration||len/rate,len/rate);
    gain.gain.setValueAtTime(volume,t);
    gain.gain.setValueAtTime(volume,t+span-Math.min(span*.25,.065));
    gain.gain.linearRampToValueAtTime(0,t+span);
    source.connect(gain);gain.connect(bus);
    source.start(t,offset);source.stop(t+span);
    const voice={source,gain};
    voices.add(voice);source.onended=()=>{voices.delete(voice);source.disconnect();gain.disconnect()};
    return voice;
  }
  function fade(voice){
    if(!voice||!voices.has(voice))return;
    const t=ctx.currentTime;
    voice.gain.gain.cancelScheduledValues(t);
    voice.gain.gain.setTargetAtTime(0,t,.008);
    voice.source.stop(t+.04);
  }
  function effect(event){
    if(!enabled.fx||!ctx||document.hidden)return;
    if(!fx){
      const t=performance.now();
      ready.then(()=>{if(fx&&performance.now()-t<340)effect(event)});
      return;
    }
    switch(event){
      case 'click':play('snap',.32,1.35);break;
      case 'pick':play('snap',.35,.96);break;
      case 'place':play('thud',.60,1.2);break;
      case 'launch':play('snap',.56,.88);play('swish',.38,1.12,.12);break;
      case 'land':play('bump',.39,1.15);break;
      case 'drop':play('bump',.46,.93);play('swish',.47,1.38,.06);break;
      case 'jump':play('swish',.46,1.64,.25);break;
      case 'boost':play('swish',.53,.91);break;
      case 'crash':fade(rolling);play('crash',.79);break;
      case 'smash':play('crash',.46,1.65);break;
      case 'win':play('snap',.32,1.02);play('bump',.44,1.6,.15);break;
    }
  }
  function roll(ms,fast){
    fade(rolling);
    if(!ctx||!enabled.fx)return;
    const rate=fast?1.5:1.05;
    if(fx)rolling=play('wheels',fast ? .19:.135,rate,0,ms/1000);
    else{
      const t=performance.now();
      ready.then(()=>{if(fx&&playing&&performance.now()-t<250)roll(ms-(performance.now()-t),fast)});
    }
  }
  function running(on){
    playing=on;
    if(!on)voices.forEach(fade);
    refresh();
  }
  for(const key in buttons){
    buttons[key].onclick=()=>{
      unlock();enabled[key]=!enabled[key];
      refresh();
      if(key==='fx'&&enabled.fx)effect('click');
    };
  }
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden)ctx.suspend().catch(()=>{});
    else ctx.resume().catch(()=>{});
  });
  for(const key of ['pointerdown','keydown'])document.addEventListener(key,unlock,{capture:true});
  refresh();
  window.TravelAudio={effect,roll,running};
})();
