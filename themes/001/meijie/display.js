// The game art keeps its native resolution in both lighting treatments.
const Retro=(()=>{
 const html=document.documentElement;
 const artwork=Promise.all(['base','moon','hands','fly','parts','cover','ending','tired'].map(async name=>{
   const img=new Image();
   img.src='art/'+name+'.png';
   await img.decode();
   return [name,img];
 })).then(Object.fromEntries);
 const palette=document.getElementById('twilight');
 function switchColor(bright){
   palette.disabled=!bright;
   html.dataset.color=bright?'dusk':'night';
   const control=document.querySelector('[data-palette]');
   if(control){
     control.setAttribute('aria-pressed',String(bright));
     control.querySelector('strong').textContent=bright?'青粉暮色':'灰紫夜色';
   }
 }
 switchColor(new URLSearchParams(location.search).get('tone')!=='old');
 const toggleColor=()=>switchColor(palette.disabled);

 document.addEventListener('click',e=>{if(e.target.closest('[data-palette]'))toggleColor()});
 function switchLook(on){
   html.dataset.retro=on?'on':'off';
   const key=document.querySelector('[data-retro-switch]');
   if(key){
     key.setAttribute('aria-pressed',String(on));
     key.querySelector('strong').textContent=on?'开启':'关闭';
   }
 }
 switchLook(new URLSearchParams(location.search).get('retro')!=='off');
 function flip(){switchLook(html.dataset.retro!=='on')}

 document.addEventListener('click',e=>{if(e.target.closest('[data-retro-switch]'))flip()});

 // A single fixed grain tile avoids flicker and costs no work per frame.
 function grain(){
   let state=91301;
   const noise=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
   const tile=document.createElement('canvas');
   tile.width=tile.height=211;
   const ctx=tile.getContext('2d'), rgba=ctx.createImageData(211,211);
   for(let i=0;i<rgba.data.length;i+=4){
     let n=noise()+noise()-1;
     rgba.data.set(n>0?[240,221,194,Math.round(23*n)]:[32,19,38,Math.round(-34*n)],i);
   }
   ctx.putImageData(rgba,0,0);
   html.style.setProperty('--phosphor-grain','url('+tile.toDataURL()+')');
 }
 grain();
 // Compact, hand-set bitmap numerals for the four large readouts. Keep Chinese labels at native resolution.
 const digits={
   '0':[14,27,27,27,27,27,27,27,14], '1':[4,12,28,12,12,12,12,12,30],
   '2':[14,27,3,3,6,12,24,24,31], '3':[30,3,3,3,14,3,3,3,30],
   '4':[2,6,14,22,22,31,6,6,6], '5':[31,24,24,30,3,3,3,27,14],
   '6':[14,24,24,30,27,27,27,27,14], '7':[31,3,3,6,6,12,12,12,12],
   '8':[14,27,27,27,14,27,27,27,14], '9':[14,27,27,27,15,3,3,3,14],
   ',':[0,0,0,0,0,0,6,6,4], ':':[0,0,6,6,0,6,6,0,0]
 };
 function counters(root){
   for(const el of root.querySelectorAll('.meter .digits')){
     const node=el.firstChild;
     if(!node||node.nodeType!==Node.TEXT_NODE)continue;
     const raw=node.textContent.trim();if(!/^[\d:,]+$/.test(raw))continue;
     let x=0,d='';
     for(const ch of raw){
       const narrow=ch===','||ch===':';
       digits[ch].forEach((row,y)=>{
         for(let col=0;col<5;col++) if((16>>col)&row) d+='M'+(x+col-(narrow?2:0))+' '+y+'h1v1h-1z';
       });
       x+=narrow?3:6;
     }
     const span=document.createElement('span');
     span.className='pixelDigits';
     span.innerHTML='<span>'+raw+'</span><svg aria-hidden="true" viewBox="0 0 '+(x-1)+' 9" preserveAspectRatio="none"><path d="'+d+'" fill="currentColor"/></svg>';
     node.replaceWith(span);
     if(el.querySelector('small'))span.after(' ');
   }
 }
 function render(root,bank){

   counters(root);
   const key=root.querySelector('[data-retro-switch]');
   if(key)key.insertAdjacentHTML('beforebegin','<button type="button" data-palette>画面色调 <kbd>C</kbd><strong></strong></button>');
   switchColor(!palette.disabled);
   switchLook(html.dataset.retro==='on');
 }
 return {artwork,render,counters}
})();
