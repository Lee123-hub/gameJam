// 《假装没看见》正式版。三种配器同速同相位，音频时钟保持拍位，关卡状态控制配器。
window.A05=(()=>{
  'use strict';
  const duration=96, demoPeriod=48, gameVolume=.34, fade=.085;
  const keys=['sleep','normal','angry'];
  const cueLengths={count:3.82,win:3,lose:3};
  const wrap=t=>((t%duration)+duration)%duration;
  const demo=t=>{t%=demoPeriod;return t<6?'sleep':t>=12&&t<36?'angry':'normal'};
  const battle=x=>x.wake==null?'sleep':x.stage==='强攻'?'angry':'normal';
  function create(context) {
    let ctx=context,bus,loading,tracks,voice,paused=0,start=0,volume=gameVolume;
    let mode='auto',current='sleep',preview=true;
    let cues,cue,settled=false,countEnded=false;

    async function decode(data,key,seconds){
      const bytes=Uint8Array.from(atob(data[key]),c=>c.charCodeAt(0));
      const buffer=await ctx.decodeAudioData(bytes.buffer);
      if(Math.abs(buffer.duration-seconds)>.10)throw Error('A05 '+key+' 长度异常');
      return buffer;
    }
    async function load(){
      const parts=keys.map(async key=>{
        const buffer=await decode(window.A05Data,key,duration+.48);
        const offset=Math.round((buffer.length-duration*buffer.sampleRate)/2)/buffer.sampleRate;
        return {buffer,key,offset};
      });
      const clips=Object.entries(cueLengths).map(async ([key,seconds])=>
        [key,await decode(window.A05Cues,key,seconds)]);
      const [loops,shorts]=await Promise.all([Promise.all(parts),Promise.all(clips)]);
      return [loops,Object.fromEntries(shorts)];
    }

    async function unlock(){
      try{
        ctx??=new (window.AudioContext||window.webkitAudioContext)();
        const resume=ctx.state==='running'?null:ctx.resume();
        if(!bus){
          bus=ctx.createGain();
          bus.gain.value=volume;
          bus.connect(ctx.destination);
        }
        loading??=load();
        [[tracks,cues]]=await Promise.all([loading,resume]);
        return ctx.state==='running';
      }catch(error){
        loading=null;
        console.warn('A05 未能播放',error);
        return false;
      }
    }
    function position(){return voice?wrap(ctx.currentTime-start):paused}
    function pause(){
      stopCue();
      pauseLoop();
    }
    function pauseLoop(){
      if(!voice)return;
      paused=position();
      const now=ctx.currentTime;
      const gate=voice.gate.gain;
      gate.cancelScheduledValues(now);
      gate.setValueAtTime(Math.min(1,(now-voice.since)/.014),now);
      gate.linearRampToValueAtTime(0,now+.024);
      for(const part of voice.parts)part.source.stop(now+.025);
      voice=null;
    }

    function change(next){
      const prior=current;
      current=next;
      if(!voice)return;
      const now=ctx.currentTime;
      for(const {key,level} of voice.parts){
        const p=level.gain;
        if(!preview&&now>=voice.until){
          p.cancelScheduledValues(now);
          p.setValueAtTime(+(key===prior),now);
        }
        else if(p.cancelAndHoldAtTime){
          const value=p.value;
          p.cancelAndHoldAtTime(now);
          p.setValueAtTime(value,now);
        }
        else{
          const v=p.value;
          p.cancelScheduledValues(now);
          p.setValueAtTime(v,now);
        }
        p.linearRampToValueAtTime(+(key===next),now+fade);
      }
      voice.until=now+fade;
    }
    // 自动试听把所有切换点预先排到音频时钟上，切换手动模式时再撤销。
    function schedule(){
      if(!voice||!preview||mode!=='auto')return;
      const owner=voice;
      const now=ctx.currentTime;
      const cycle=Math.floor((now-start)/demoPeriod);
      for(let j=cycle;j<cycle+2;j++){
        for(const boundary of [6,12,36,demoPeriod]){
          const t=start+j*demoPeriod+boundary;
          if(t<=now||t<=owner.scheduled)continue;
          const from=demo(boundary-.01),to=demo(boundary);
          for(const {key,level} of owner.parts){
            const p=level.gain;
            p.setValueAtTime(+(key===from),t);
            p.linearRampToValueAtTime(+(key===to),t+fade);
          }
          owner.scheduled=t;
        }
      }
    }
    function setMode(value){
      if(value!=='auto'&&!keys.includes(value))return;
      mode=value;preview=true;
      change(mode==='auto'?demo(position()):mode);
      if(voice){voice.scheduled=-1;schedule()}
    }
    function begin(at,which){
      if(!tracks||ctx.state!=='running'||!Number.isFinite(at))return false;
      pause();
      const now=ctx.currentTime;
      const gate=ctx.createGain();
      gate.connect(bus);
      gate.gain.setValueAtTime(0,now);
      gate.gain.linearRampToValueAtTime(1,now+.014);
      start=now-wrap(at);
      current=which;
      const parts=tracks.map(({buffer,key,offset})=>{
        const source=ctx.createBufferSource(),level=ctx.createGain();
        source.buffer=buffer;
        source.loop=true;
        source.loopStart=offset;
        source.loopEnd=offset+duration;
        level.gain.setValueAtTime(+(key===which),now);
        source.connect(level).connect(gate);
        source.onended=()=>{source.disconnect();level.disconnect()};
        source.start(now,offset+wrap(at));
        return {source,level,key};
      });
      voice={parts,gate,since:now,scheduled:-1,until:now};
      schedule();
      return true;
    }
    function play(at=position()){
      preview=true;
      return begin(at,mode==='auto'?demo(wrap(at)):mode);
    }
    // 短句不循环。自然结束或新局替换旧声源时，回调只清理自己的节点。
    function stopCue(){
      if(!cue)return;
      const now=ctx.currentTime;
      const p=cue.gate.gain;
      p.cancelScheduledValues(now);
      p.setValueAtTime(Math.min(1,(now-cue.since)/.006),now);
      p.linearRampToValueAtTime(0,now+.012);
      cue.source.stop(now+.013);
      cue=null;
    }
    function playCue(key,offset){
      stopCue();
      const now=ctx.currentTime;
      const source=ctx.createBufferSource(),gate=ctx.createGain();
      source.buffer=cues[key];
      source.connect(gate).connect(bus);
      gate.gain.setValueAtTime(0,now);
      gate.gain.linearRampToValueAtTime(1,now+.006);
      cue={key,source,gate,since:now,origin:now-offset};
      source.onended=()=>{
        source.disconnect();gate.disconnect();
        if(cue?.source===source){
          if(key==='count')countEnded=true;
          cue=null;
        }
      };
      source.start(now,offset,cueLengths[key]-offset);
    }
    // 第三个参数仅供主线使用。倒数受 elapsed 驱动，结算只在实际胜负页触发一次。
    function sync(x,running,scene){
      if(!x?.result)settled=false;
      if(scene){
        const {page,countdown,audible}=scene;
        const count=page==='battle'&&countdown&&x&&!x.result&&!x.prompt;
        const end=(page==='win'||page==='lose')&&page===x?.result;
        if(!count)countEnded=false;
        if(page==='start'&&x?.result)settled=true;
        if(count||end){
          pauseLoop();
          paused=0;
          if(!audible||!cues||ctx.state!=='running'){stopCue();return}
          if(end){
            if(!settled){playCue(page,0);settled=true}
            return;
          }
          const at=countdown.elapsed;
          if(!Number.isFinite(at)||at<0||at>=cueLengths.count){stopCue();return}
          // 音频线程可能先于最后一帧结束，避免再触发几十毫秒的尾音。
          if(countEnded&&cueLengths.count-at<.06)return;
          countEnded=false;
          if(cue?.key!=='count'||Math.abs(ctx.currentTime-cue.origin-at)>.06)playCue('count',at);
          return;
        }
        running=running&&audible&&!countdown;
      }
      stopCue();
      if(!running||!x||x.result||(!scene&&x.prompt)){
        pauseLoop();
        if(!x||x.result||(!scene&&!x.seconds))paused=0;
        return;
      }
      if(!tracks||ctx.state!=='running')return;
      // 实战按 Web Audio 时钟连续播放。暂停时关卡秒数冻结，恢复时不回拨乐句。
      // 双参数的独立时间轴仍支持按模拟时间跳转。
      const next=battle(x),switching=preview;
      preview=false;
      if(!voice){begin(scene?paused:x.seconds,next);return}
      if(!scene){
        const drift=Math.abs(wrap(x.seconds)-position());
        if(Math.min(drift,duration-drift)>.16){begin(x.seconds,next);return}
      }
      if(switching||next!==current)change(next);
    }
    function setVolume(n){
      if(!Number.isFinite(n))return;
      volume=Math.min(1,Math.max(0,n));
      if(bus)bus.gain.setTargetAtTime(volume,ctx.currentTime,.012);
    }
    return {unlock,pause,play,setMode,sync,setVolume,
      position(){if(voice&&preview&&mode==='auto'&&voice.scheduled<ctx.currentTime+24)schedule();return position()},
      get currentMode(){return preview&&mode==='auto'?demo(position()):current},
      get playing(){return !!(voice||cue)&&ctx.state==='running'}};
  }
  return Object.freeze({duration,gameVolume,create});
})();
