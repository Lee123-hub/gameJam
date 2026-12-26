'use strict';
// The battle clock and countdown only start when this reel has left the screen.
window.startOpening=function(root,onFinish){
 const cover=root.querySelector('.intro');
 const layer=document.createElement('section');
 layer.className='openingReel';
 layer.setAttribute('role','dialog');
 layer.setAttribute('aria-modal','true');
 layer.setAttribute('aria-label','开场动画');
 layer.innerHTML='<span class="reelLoad" role="status">放映准备中…</span>'+
   '<video playsinline muted disablepictureinpicture aria-label="接连升空的卫星吵醒了月亮。登月舱一落地，它就抓起卫星，朝基地掷去。"></video>'+
   '<button type="button"><kbd>空格</kbd>跳过</button>';
 cover.inert=true;
 root.appendChild(layer);
 const clip=layer.querySelector('video'),skip=layer.querySelector('button');
 let closed=false,timer,last=-1;
 function finish(){
   if(closed)return;
   closed=true;
   clearTimeout(timer);
   document.removeEventListener('visibilitychange',visibility);
   clip.pause();
   clip.removeAttribute('src');
   clip.load();
   layer.remove();
   cover.inert=false;
   onFinish();
 }
 // Bypass an unavailable movie rather than leaving a black screen on a slow connection.
 function watch(){
   clearTimeout(timer);
   if(!closed&&!document.hidden)timer=setTimeout(finish,8500);
 }
 function visibility(){
   if(closed)return;
   watch();
   if(document.hidden){clip.pause();return}
   clip.play().catch(error=>{
     if(!closed&&!document.hidden&&error.name!=='AbortError')finish();
   });
 }
 clip.addEventListener('playing',()=>{layer.classList.add('playing');watch()});
 clip.addEventListener('timeupdate',()=>{
   if(clip.currentTime>last){last=clip.currentTime;watch()}
 });
 clip.addEventListener('ended',finish);
 clip.addEventListener('error',finish);
 skip.addEventListener('click',e=>{e.stopPropagation();finish()});
 skip.focus({preventScroll:true});
 document.addEventListener('visibilitychange',visibility);
 clip.muted=true;
 clip.src='art/opening.mp4';
 visibility();
 return {finish};
};
