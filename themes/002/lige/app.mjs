import {Game,LEVELS,DIRS,ports,cellKey} from './core.mjs?v=3';
const $=id=>document.getElementById(id),canvas=$('board'),ctx=canvas.getContext('2d'),stage=canvas.parentElement;
let game=new Game(),layout={},w=0,h=0,clock=0,last=0,selected=null,rotations=new Map(),particles=[],burstUntil=0,noticeUntil=0;
const colors=['#ed835c','#efc455','#67b7ab','#819fc4','#b498ba'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const previousPaths=new Map();
function round(x,y,width,height,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,width,height,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}}
function line(points,color,width){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function label(text,x,y,size,color='#566c67',align='center'){ctx.font=`600 ${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,x,y);}
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const l=game.level,s=Math.min(w/(l.cols+1.8),h/(l.rows+1.1));layout={s,ox:(w-(l.cols-1)*s)/2,oy:(h-(l.rows-1)*s)/2};}
new ResizeObserver(resize).observe(canvas);
function toast(text){$('notice').textContent=text;noticeUntil=clock+1.6;}
function load(index){game=new Game(index,{avoidPath:previousPaths.get(index)});previousPaths.set(index,game.level.path);rotations=new Map();particles=[];selected=null;burstUntil=0;noticeUntil=0;stage.classList.remove('connected','shake');$('results').hidden=true;$('level-name').textContent=game.level.name;$('level-brief').textContent=game.level.brief;[...$('levels').children].forEach((b,i)=>{b.classList.toggle('active',i===game.level.index);b.setAttribute('aria-current',i===game.level.index?'step':'false');});resize();hud();}
LEVELS.forEach((level,i)=>{const b=document.createElement('button');b.innerHTML=`<span>${level.tag}</span><b>${level.name}</b>`;b.setAttribute('aria-label',`第 ${i+1} 关：${level.name}`);b.addEventListener('click',()=>load(i));$('levels').append(b);});
function primary(){if(game.mode==='ready')game.start();else game.pause();hud();}
$('primary').onclick=primary;$('resume').onclick=()=>{game.pause();hud();};$('restart').onclick=()=>load(game.level.index);$('retry').onclick=()=>load(game.level.index);$('next').onclick=()=>load((game.level.index+1)%LEVELS.length);
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('此浏览器不支持全屏，可横屏游玩');}catch{toast('无法进入全屏，可横屏游玩');}};
function hud(){
 $('saved').textContent=game.saved;$('lost').textContent=game.lost;$('spawned').innerHTML=`${game.spawned}<em>/20</em>`;
 $('paused').hidden=game.mode!=='pause';$('primary').textContent=game.mode==='ready'?'开始输送 →':game.mode==='pause'?'继续输送 →':'暂停';$('primary').disabled=game.mode==='end';
 $('status').textContent=game.mode==='ready'?'点开始后，点击传送带旋转接路。':game.boost?'全线接通，行李加速送往出口！':game.mode==='pause'?'休息一下，再接着转。':'箱子不停，赶在它前面接好下一段。';
}
function results(){
 $('result-title').textContent=game.saved===20?'一个都没落下！':game.saved>=15?'差一点就完美了':game.saved>0?'接通就有转机':'再试一次，先接近处';
 $('result-saved').textContent=game.saved;$('result-details').textContent=`掉落 ${game.lost} 箱 · ${game.connectedAt===null?'未接通全线':game.connectedAt.toFixed(1)+' 秒接通全线'}`;
 $('result-dots').replaceChildren(...Array.from({length:20},(_,i)=>{const el=document.createElement('i');el.className=i<game.saved?'delivered':'missed';return el;}));
 $('next').textContent=game.level.index===2?'回到第一关 →':'下一关 →';$('results').hidden=false;$('next').focus();hud();
}
function rotate(x,y){selected={x,y};const result=game.rotate(x,y);if(!result.ok&&result.reason==='locked'&&game.mode==='ready')toast('先点「开始输送」，再旋转传送带');}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.focus({preventScroll:true});const r=canvas.getBoundingClientRect(),{s,ox,oy}=layout,x=Math.round((e.clientX-r.left-ox)/s),y=Math.round((e.clientY-r.top-oy)/s);if(game.cells.has(cellKey(x,y)))rotate(x,y);});
canvas.addEventListener('keydown',e=>{if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key)){e.preventDefault();const [dx,dy]=DIRS[['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)];selected=selected||{x:0,y:game.level.path[0][1]};selected={x:Math.max(0,Math.min(game.level.cols-1,selected.x+dx)),y:Math.max(0,Math.min(game.level.rows-1,selected.y+dy))};}else if(e.key===' '||e.key==='Enter'){e.preventDefault();if(game.mode==='ready')primary();else if(selected)rotate(selected.x,selected.y);}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(game.mode==='play'||game.mode==='pause')){game.pause();hud();}});
function autoPause(){if(game.mode==='play'){game.pause();hud();}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});window.addEventListener('blur',autoPause);
function events(){for(const event of game.drainEvents()){
 if(event.type==='blocked')toast('箱子还在这段传送带上');
 if(event.type==='connect'){burstUntil=clock+1.5;stage.classList.add('connected');if(!reduced){stage.classList.remove('shake');void stage.offsetWidth;stage.classList.add('shake');}}
 if(event.type==='deliver')for(let i=0;i<7;i++)particles.push({x:event.x,y:event.y,vx:Math.random()*1.6-.8,vy:-Math.random()*2-.3,age:0,color:colors[event.id%colors.length]});
 if(event.type==='end')results();
}hud();}
function terminal(x,y,output){const {s,ox,oy}=layout;ctx.save();ctx.translate(ox+x*s,oy+y*s);round(-s*.31,-s*.39,s*.62,s*.78,s*.11,output?'#167d72':'#f6f4e9');round(-s*.25,-s*.20,s*.5,s*.4,s*.05,output?'#0d514c':'#687674');label(output?'✓':'→',0,0,s*.24,output?'#8ce4c7':'#fff');label(output?'到达':'出发',0,-s*.57,Math.max(10,s*.13));ctx.restore();}
function tile(cell,connected,dt){
 const {s,ox,oy}=layout;ctx.save();ctx.translate(ox+cell.x*s,oy+cell.y*s);
 round(-s*.46,-s*.42,s*.92,s*.92,s*.13,'#00000015');round(-s*.46,-s*.46,s*.92,s*.92,s*.13,connected?'#b8d5c3':'#c8ccc1');
 if(selected?.x===cell.x&&selected?.y===cell.y){ctx.lineWidth=2;round(-s*.465,-s*.465,s*.93,s*.93,s*.13,null,'#f6fbef');}
 let angle=rotations.get(cellKey(cell.x,cell.y))??cell.turn;angle+=(cell.turn-angle)*Math.min(1,dt*23);rotations.set(cellKey(cell.x,cell.y),angle);ctx.rotate(angle*Math.PI/2);
 const p=cell.type==='straight'?[0,2]:[0,1],a=DIRS[p[0]],b=DIRS[p[1]];
 function track(width,color){ctx.beginPath();ctx.moveTo(a[0]*s*.49,a[1]*s*.49);ctx.quadraticCurveTo(0,0,b[0]*s*.49,b[1]*s*.49);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}
 track(s*.63,connected?'#78ad9a':'#a4afa5');track(s*.51,'#334f4d');track(s*.40,connected?'#416a60':'#49605c');
 const phase=(game.time*(game.boost?2:.35))%1;
 for(let i=0;i<8;i++){const t=(i+phase)/8,u=1-t,x=(u*u*a[0]+t*t*b[0])*s*.49,y=(u*u*a[1]+t*t*b[1])*s*.49,dx=-u*a[0]+t*b[0],dy=-u*a[1]+t*b[1],len=Math.hypot(dx,dy);line([[x-dy/len*s*.17,y+dx/len*s*.17],[x+dy/len*s*.17,y-dx/len*s*.17]],connected?'#83b09e':'#798d82',Math.max(1,s*.022));}
 ctx.restore();ctx.save();ctx.translate(ox+cell.x*s,oy+cell.y*s);
 for(const [x,y] of [[-.35,-.35],[.35,.35]]){ctx.beginPath();ctx.arc(x*s,y*s,s*.025,0,Math.PI*2);ctx.fillStyle=cell.fixed?'#5e746a':'#e8ecdf';ctx.fill();}
 if(!cell.fixed&&game.mode==='ready')label('↻',s*.32,-s*.31,s*.17,'#627a70');ctx.restore();
}
function drawBag(b){const {s,ox,oy}=layout,p=game.position(b),fall=b.state==='fall'?b.fallAge/.62:0;ctx.save();ctx.translate(ox+p.x*s,oy+p.y*s+fall*s*.5);ctx.rotate(p.angle);ctx.scale(1-fall*.65,1-fall*.65);ctx.globalAlpha=1-fall;round(-s*.22,-s*.18+s*.045,s*.44,s*.36,s*.07,'#00000032');for(const y of [-.18,.18])round(-s*.15,s*y-s*.025,s*.08,s*.05,s*.015,'#253b3b');line([[s*.18,-s*.08],[s*.25,-s*.08],[s*.25,s*.08],[s*.18,s*.08]],'#273f3d',s*.027);round(-s*.21,-s*.17,s*.42,s*.34,s*.065,colors[(b.id-1)%colors.length]);line([[-s*.07,-s*.12],[-s*.07,s*.12]],'#ffffff70',s*.025);line([[s*.035,-s*.12],[s*.035,s*.12]],'#ffffff70',s*.025);round(s*.08,-s*.12,s*.09,s*.07,s*.012,'#fff6dc');ctx.restore();}
function draw(dt){
 ctx.clearRect(0,0,w,h);const {s,ox,oy}=layout;if(!s)return;
 ctx.strokeStyle='#7f958218';ctx.lineWidth=1;
 for(let x=-1;x<=game.level.cols;x++){ctx.beginPath();ctx.moveTo(ox+(x-.5)*s,0);ctx.lineTo(ox+(x-.5)*s,h);ctx.stroke();}
 for(let y=-1;y<=game.level.rows;y++){ctx.beginPath();ctx.moveTo(0,oy+(y-.5)*s);ctx.lineTo(w,oy+(y-.5)*s);ctx.stroke();}
 for(let y=0;y<game.level.rows;y++)for(let x=0;x<game.level.cols;x++)if(!game.cells.has(cellKey(x,y))){ctx.save();ctx.translate(ox+x*s,oy+y*s);round(-s*.31,-s*.26,s*.62,s*.52,s*.08,'#cdd1c331');label('·',0,0,s*.23,'#9aa99b');ctx.restore();}
 const connected=new Set(game.route.segments.map(c=>c.key));for(const cell of game.cells.values())tile(cell,connected.has(cellKey(cell.x,cell.y)),dt);
 const start=game.level.path[0],end=game.level.path.at(-1);terminal(start[0]-.96,start[1],false);terminal(end[0]+.96,end[1],true);
 for(const b of game.bags)drawBag(b);
 for(const p of particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*3;ctx.globalAlpha=Math.max(0,1-p.age/.7);round(ox+p.x*s,oy+p.y*s,s*.045,s*.045,1,p.color);}ctx.globalAlpha=1;particles=particles.filter(p=>p.age<.7);
 $('burst').classList.toggle('show',clock<burstUntil);$('notice').classList.toggle('show',clock<noticeUntil);
}
function frame(t){const dt=Math.min((t-last)/1000||0,.05);last=t;clock+=dt;game.tick(dt);events();draw(dt);requestAnimationFrame(frame);}
load(0);requestAnimationFrame(frame);
