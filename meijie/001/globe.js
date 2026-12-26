// Inverse projection of a rotating sphere using the approved drawing as the
// front hemisphere. No GPU, server, external assets or wall clock required.
const MoonGlobe=(()=>{
 'use strict';
 const N=332,T=664,CX=83.1,CY=86.9;
 const cache=new Map(),rim=new Float32Array(1024);
 const radius=(u,v)=>rim[(Math.round(Math.atan2(v,u)*512/Math.PI)+1024)&1023];
 let map;
 let master,texture,base,pixels,onReady;
 const ready=new Promise(resolve=>{onReady=resolve});
 function make(n,read=false){
   const c=document.createElement('canvas');
   c.width=c.height=n;
   return c.getContext('2d',{willReadFrequently:read});
 }
 function init(img){
   master=img;texture=make(T,true);const layer=make(N);
   texture.imageSmoothingQuality='high';
   texture.drawImage(master,0,0,T,T);
   base=texture.getImageData(0,0,T,T);
   layer.drawImage(master,0,0,N,N);
   pixels=layer.getImageData(0,0,N,N);
   // Follow the irregular silhouette in the PNG, including the raised crater.
   // Never pull its dark outline into the middle of a cheek.
   for(let i=0;i<rim.length;i++){
     const a=i*Math.PI/512,dx=Math.cos(a),dy=Math.sin(a);
     let r=85;
     for(;r>60;r-=.125){
       const p=((CX+r*dx)*4|0)+((CY+r*dy)*4|0)*T;
       if(base.data[p*4+3]>160)break;
     }
     rim[i]=r-2.65;
   }
   const coords=[];
   for(let i=0;i<N*N;i++){
     const u=(i%N+.5)/2-CX,v=((i/N|0)+.5)/2-CY;
     const r=radius(u,v),x=u/r,y=v/r,s=1-x*x-y*y;
     if(s>0)coords.push(i,x,y,Math.sqrt(s));
   }
   map=Float32Array.from(coords);onReady();
 }
 function offline(url){
   const img=new Image();img.onload=()=>init(img);img.onerror=onReady;img.src=url;
 }
 // On file: the browser blocks getImageData() on neighbouring PNG files.
 // Only that mode loads a packaged, origin-clean copy of the same artwork.
 document.addEventListener('DOMContentLoaded',()=>{
   if(location.protocol==='file:'){
     const tag=document.createElement('script');tag.src='art/moon-local.js';tag.onerror=onReady;document.head.append(tag);
   }else Retro.artwork.then(bank=>init(bank.moon));
 });
 // Reuse the SVG lids, tooth line, jaw and pupils verbatim. Paint them onto
 // the texture BEFORE projecting the visible hemisphere so they turn together.
 function stamp(node,ink){
   const ctx=texture,attr=k=>node.getAttribute(k);
   ctx.save();
   const list=node.transform?.baseVal;
   if(list)for(let i=0;i<list.numberOfItems;i++){
     const m=list.getItem(i).matrix;ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);
   }
   const clip=attr('clip-path');
   if(clip)ctx.clip(new Path2D(ink.querySelector(clip.slice(4,-1)+' path').getAttribute('d')));
   if(attr('fill'))ctx.fillStyle=attr('fill')==='none'?'transparent':attr('fill');
   if(attr('stroke'))ctx.strokeStyle=attr('stroke')==='none'?'transparent':attr('stroke');
   if(attr('stroke-width'))ctx.lineWidth=+attr('stroke-width');
   if(node.localName==='g'){
     for(const child of node.children)stamp(child,ink);
   }else if(node.localName==='use'){
     ctx.drawImage(master,0,0,166,166);
   }else{
     const path=new Path2D(attr('d')||'');
     if(node.localName==='ellipse'||node.localName==='circle')
       path.ellipse(+attr('cx'),+attr('cy'),+(attr('r')||attr('rx')),+(attr('r')||attr('ry')),0,0,Math.PI*2);
     ctx.fill(path);ctx.stroke(path);
   }
   ctx.restore();
 }
 function source(disc,mood){
   if(!mood)return base.data;
   const ink=disc.querySelector('.ink16');
   const key=mood==='grit'?mood:ink.querySelector('.jaw16').getAttribute('transform')+
      ink.querySelector('.stare16').getAttribute('transform');
   if(!cache.has(key)){
     texture.putImageData(base,0,0);texture.save();
     texture.scale(T/166,T/166);texture.strokeStyle='transparent';
     stamp(ink.querySelector('.'+mood+'16'),ink);texture.restore();
     if(cache.size>=8)cache.delete(cache.keys().next().value);
     cache.set(key,texture.getImageData(0,0,T,T).data);
   }
   return cache.get(key);
 }
 function render(disc,pose,mood){
   const canvas=disc.querySelector('.sphere17');
   if(!master||Math.abs(pose.yaw)+Math.abs(pose.pitch)<.05){
     disc.classList.remove('turning17');return;
   }
   const src=source(disc,mood),dst=pixels.data;
   if(canvas.pose17?.src===src&&canvas.pose17.a===pose.yaw&&canvas.pose17.b===pose.pitch){
     disc.classList.add('turning17');return;
   }
   canvas.pose17={src,a:pose.yaw,b:pose.pitch};
   const a=pose.yaw*Math.PI/180,b=pose.pitch*Math.PI/180;
   const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
   // (x,y,z) is the surface normal at this screen pixel. Rotate it back
   // into the drawing. At the newly exposed limb, use the unmarked material
   // beyond the last crater. The hand-inked outer contour stays intact.
   for(let j=0;j<map.length;j+=4){
     const i=map[j]*4,x=map[j+1],y=map[j+2],z=map[j+3];
     const v=y*cb-z*sb,h=y*sb+z*cb,u=x*ca-h*sa,d=x*sa+h*ca;
     const R=radius(u,v),f=d>=0?1:1/Math.sqrt(Math.max(.51,u*u+v*v));
     const tx=(CX+R*u*f)*4-.5,ty=(CY+R*v*f)*4-.5;
     const col=tx|0,row=ty|0,dx=tx-col,dy=ty-row;
     const off=(row*T+col)*4;
     // Keep the light source upper left even when the printed shadows turn.
     const light=Math.max(.84,Math.min(1.09,1+.105*(u+v-x-y)+.18*(z-Math.max(0,d))));
     const edge=Math.min(1,Math.max(0,(.20-d)*5));
     const dusk=Math.min(1,Math.max(0,.4+.36*x+.45*y));
     for(let c=0;c<3;c++){
       const k=off+c;
       const top=src[k]+dx*(src[k+4]-src[k]);
       const bot=src[k+4*T]+dx*(src[k+4*T+4]-src[k+4*T]);
       const tone=top+dy*(bot-top);
       dst[i+c]=(tone+edge*((c===0?252-44*dusk:c===1?214-49*dusk:190-34*dusk)-tone))*light;
     }
   }
   canvas.getContext('2d').putImageData(pixels,0,0);
   disc.classList.add('turning17');
 }
 return {render,offline,ready};
})();
