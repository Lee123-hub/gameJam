'use strict';
// A side-on 3D diorama. All distances, camera motion and contacts use the
// same path coordinates, including while the player resizes the window.
function createValley(host,viewer=false){
  const T=THREE, scene=new T.Scene(), cam=new T.PerspectiveCamera(25,1,.08,130);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  host.append(renderer.domElement);

  scene.fog=new T.Fog(0xb6edff,36,81);
  scene.add(new T.HemisphereLight(0xfafcff,0xbae0ff,1.75));
  const sun=new T.DirectionalLight(0xfff2dc,2.34);sun.position.set(-7,14,9);scene.add(sun);
  const group=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o};
  const dark=0x3a587b,white=0xffffff,yellow=0xffce48;
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,7),cone=new T.CylinderGeometry(.08,1,1,8);
  const gem=new T.SphereGeometry(1,4,2);
  const geology=createGeology(T),effects=routeEffects(T);
  const materials=new Map(),geo=new Map();
  function mesh(p,g,c,x,y,z,a=1,b=1,d=1){
    if(!materials.has(c))materials.set(c,enamel({color:c}));
    const o=new T.Mesh(g,materials.get(c));p.add(o);o.position.set(x,y,z);o.scale.set(a,b,d);return o;
  }
  function box(p,c,x,y,z,w,h,d,r=0){
    if(!r)return mesh(p,cube,c,x,y,z,w,h,d);
    const key=[w,h,d,r].join();
    if(!geo.has(key))geo.set(key,new T.RoundedBoxGeometry(w,h,d,2,r));
    return mesh(p,geo.get(key),c,x,y,z);
  }
  function blob(p,c,x,y,z,w,h,d){return mesh(p,sphere,c,x,y,z,w,h,d)}
  const combined=enamel({vertexColors:true});
  const charred=enamel({color:0x673730,emissive:0x982206});
  function batch(p){
    p.updateWorldMatrix(true,true);
    const inv=p.matrixWorld.clone().invert(),bag=[];
    p.traverse(o=>{
      if(!o.isMesh)return;
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      g.deleteAttribute("joint");
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
      const col=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<col.length;i+=3)o.material.color.toArray(col,i);
      g.setAttribute('color',new T.Float32BufferAttribute(col,3));bag.push(g);
    });
    p.clear();
    if(bag.length)p.add(new T.Mesh(T.mergeGeometries(bag,false),combined));
    return p;
  }
  function discard(p){p.traverse(o=>{if(o.material===combined||o.material===skills.portal||o.material===charred)o.geometry.dispose()});p.clear()}
  let seed=11;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const {sin,cos,PI,exp}=Math;
  const ground=group(scene),land=group(scene),props=group(scene),decor=group(scene);
  let stage,road,width=34,height=8,stops=[],start,end,base=1,wheels=[],rock=[],prisms=[],islands=[],halos=[];
  const bag=group(scene),caseBody=group(bag);
  const jolt=effects.jolt(caseBody);
  const cases=[0,1,2].map(g=>travelCase(caseBody,g));
  // The portrait stays in the browser's image layer, so the same user
  // artwork works over HTTP and file:// without a texture readback.
  const skills=createSkills(T,scene,caseBody,cases,effects,geology);
  const peep=host.querySelector('.peek');
  const projected=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
  function projectGuest(){
    if(!peep||grade!==2)return;
    const {chassis,slit:{x,y,z,w,h}}=cases[grade];
    const [a,b,c]=projected;
    a.set(x-w/2,y+h/2,z+.04);
    b.set(x+w/2,y+h/2,z+.04);
    c.set(x-w/2,y-h/2,z+.04);
    for(const p of projected)p.applyMatrix4(chassis.matrixWorld).project(cam);
    const sx=renderer.domElement.width*.5/renderer.getPixelRatio();
    const sy=renderer.domElement.height*.5/renderer.getPixelRatio();
    const gate=stops.find(s=>s.shown==='gate'||s.shown==='open');
    const dist=gate?Math.abs(gate.x+gate.postX-bag.position.x-.094):10;
    peep.style.opacity=(1-skills.fogCase.value)*smooth((Math.cos(bag.rotation.y)-.5)*3)*(bag.position.y>2.1?1:smooth((dist-.35)/.49));
    peep.style.transform='matrix('+[(b.x-a.x)*sx/248,(a.y-b.y)*sy/248,
      (c.x-a.x)*sx/100,(a.y-c.y)*sy/100,(a.x+1)*sx,(1-a.y)*sy].join(',')+')';
  }
  let grade=0,bump=-10;
  function weight(g){
    if(g!==grade)bump=performance.now()/1000;
    grade=g;
    cases.forEach((o,i)=>{o.root.visible=g===i});
    wheels=cases[g].wheels;
  }
  weight(0);
  const day=[
    ['#afd5ff','#e5fcff',0x75e6dc,0x5caff1],['#ffd9cb','#fff5df',0xffbb9b,0xc299ed],
    ['#c4c8fa','#fff1f6',0xa293ec,0x78c6fc],['#a3dafa','#dffff8',0x56d8eb,0x55a3ea],
    ['#b1b2ed','#f9e6ff',0xd9a9fa,0x827ce5],['#acd7f3','#f4feff',0x8cd8ff,0x8eacee],
    ['#8eafe6','#d7f6ff',0x8a9efd,0x64e4ee],['#ffbcad','#f8eeff',0xffae77,0x9baffa],
    ['#9acff7','#f8fcff',0x87edc5,0x6698f4],['#738ed9','#bffff2',0x59f5da,0xc7abff]
  ];
  const sky=document.createElement('canvas'),ctx=sky.getContext('2d');
  const tex=new T.CanvasTexture(sky);tex.colorSpace=T.SRGBColorSpace;scene.background=tex;
  function atmosphere(){
    const [top,bottom]=day[stage.index];
    const h=Math.min(540,Math.floor(3840/cam.aspect)),w=Math.round(h*cam.aspect);
    if(sky.width!==w||sky.height!==h){tex.dispose();sky.width=w;sky.height=h}
    const fade=ctx.createLinearGradient(0,0,0,h);
    for(const [v,c] of [[0,top],[.43,bottom],[.65,'#fbffff'],[.91,'#d7eaff'],[1,'#b8d4f0']])fade.addColorStop(v,c);
    ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
    function halo(x,y,r,c){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,c);g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    halo(.25*w,.3*h,480,'#ffffffdb');halo(.82*w,.12*h,390,'#fff1df99');
    for(let j=0;j<15;j++){
      const x=rand()*w+100,b=rand()*125;
      ctx.fillStyle=j%2?'#ffffff1b':'#ffffff33';ctx.beginPath();ctx.moveTo(x,0);
      ctx.lineTo(x+b,0);ctx.lineTo(x+b-460,h);ctx.lineTo(x-480,h);ctx.fill();
    }
    for(let i=0;i<12;i++){
      ctx.strokeStyle=i%2?'#ffffffbf':'#ffffff62';ctx.lineWidth=i%3?1.5:6;
      ctx.beginPath();ctx.ellipse(w*(i%2?.15:.85),h*1.15+i*24,w*.7,280+i*16,i%2?.13:-.18,0,2*PI);ctx.stroke();
    }
    for(let i=0;i<w*.122;i++){
      const x=w*rand(),y=h*rand(),r=3+rand()*15;
      ctx.fillStyle='#ffffff4f';
      if(i%6===0){ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()}
      else{ctx.fillStyle='#ffffffc7';ctx.fillRect(x,y,2,2)}
    }
    scene.fog.color.set(bottom);scene.fog.near=31;scene.fog.far=56;
    tex.needsUpdate=true;
  }
  const arch=new T.TorusGeometry(1,.029,8,88),hairline=new T.TorusGeometry(1,.006,5,94);
  const arc=new T.TorusGeometry(1,.032,8,23,.79);
  const railFoot=new T.CylinderGeometry(1,.95,1,28);
  const pearl=0xf4fbff,slate=0x768fb2,deep=0x476a91,mint=0x56f2ca;
  function backdrop(){
    const env=day[stage.index];
    // Suspended arches in several planes create parallax behind the course.
    for(let j=-3;j<=3;j++){
      const x=j*width*.265,offset=rand()*1.2,z=-8-rand()*5;
      const o=group(land,x,-1.35+offset,z),r=2.65+rand()*1.86;
      o.rotation.y=j*.19+.28;o.rotation.x=-.22;
      mesh(o,arch,pearl,0,0,0,r,r,r);
      mesh(o,hairline,env[2],0,0,.05,r*.94,r*.94,r);
      mesh(o,hairline,pearl,0,0,.08,r*1.095,r*1.095,r);
      const halo=group(decor,o.position.x,o.position.y,z);
      halo.rotation.copy(o.rotation);
      const rotor=group(halo);
      for(let i=0;i<3;i++){
        const a=i*PI*2/3;
        mesh(rotor,arc,i===1?env[3]:env[2],0,0,.026,r,r,r).rotation.z=a;
        blob(rotor,0xffd578,r*cos(a),r*sin(a),.02,.116,.116,.116);
      }
      halos.push(batch(rotor));
      for(let k=0;k<18;k++){
        const a=k*PI/17;
        blob(o,white,1.095*r*cos(a),r*1.095*sin(a),.07,.054,.054,.054);
      }
    }
    for(let i=0;i<24;i++){
      const x=width*(rand()-.5)*1.68,z=-11-rand()*9;
      const h=1.15+rand()*2.4;
      const tower=group(land,x,-2.15,z);
      box(tower,i%3===0?env[2]:pearl,0,0,0,.7+rand()*1.7,h*2,.9,.34);
      if(i%3===0)box(tower,white,0,h-.34,.439,.65,.047,.028);
    }
    for(let i=0;i<12;i++){
      const co=group(decor,(i/11-.5)*width*1.36,1.16+rand()*2.18,-4-rand()*3);
      for(let k=0;k<3;k++){
        const v=mesh(co,gem,[env[2],0xffde82,env[3]][k],.35*(k-1),k?.067:-.19,0,.092,k===1?.33:.17,.1);
        v.rotation.z=(1-k)*.4;
      }
      co.userData.y=co.position.y;prisms.push(batch(co));
    }
    for(let i=0;i<10;i++){
      const x=(i/9-.5)*width*1.5,y=-1.8-rand()*.95,z=-4-rand()*2.4;
      const c=group(decor,x,y,z),r=.45+rand()*.94;
      mesh(c,railFoot,i%2?env[2]:pearl,0,0,0,r,.17,r);
      mesh(c,railFoot,white,0,.1,0,r*.96,.043,r*.96);
      mesh(c,gem,env[3],0,-.29,0,.16,.29,.16);
      c.userData.y=y;islands.push(batch(c));
    }
  }
  // Recycle the little meshes for each collision. The travel distance controls
  // the phase so fast-forward, background tabs and slow frames stay in sync.
  const particles=Array.from({length:38},(_,i)=>mesh(scene,gem,white,0,0,0));
  const wind=Array.from({length:32},(_,i)=>mesh(scene,gem,white,0,0,0));
  const wave=new T.Mesh(new T.TorusGeometry(1,.024,6,56),new T.MeshBasicMaterial({color:0xfffcdf,transparent:true,depthWrite:false}));
  scene.add(wave);
  const comet=Array.from({length:16},(_,i)=>{
    const o=new T.Mesh(i?sphere:gem,new T.MeshBasicMaterial({transparent:true,depthWrite:false}));
    scene.add(o);return o;
  });
  function projectile(cue,x,up){
    for(let i=0;i<comet.length;i++){
      const o=comet[i];
      o.visible=!!cue;if(!cue)continue;
      const {s,h,f}=cue,u=clamp(f*1.25-i*.018);
      const arc=Math.sin(PI*u);
      const rain=h.type==='fire'&&h.after==='water';
      const target=h.type==='wall'||h.type==='crystal';
      const dest=h.type==='wall'||h.type==='crystal'||h.type==='gate'?1.25:.12;
      const y=(1.05+up)*(1-u)+dest*u+arc*(rain?1.96:.73);
      o.position.set(x+.33+(s.x-x-.33-(target?.27:0))*u,y+.067*cos(i*5),.48+.14*sin(i*3)+(target?u*.64:0));
      const size=(i===0?.246:.15*(1-i/18))*Math.sqrt(arc);
      o.scale.set(size,size,size);o.rotation.z=9*u;
      o.material.color.set(i%3===1?white:h.who.color);o.material.opacity=1-i*.044;
    }
  }
  function tint(m,c){
    if(!materials.has(c))materials.set(c,enamel({color:c}));
    m.material=materials.get(c);
  }
  const dust=Array.from({length:20},()=>{
    const o=new T.Mesh(geology.plane,new T.MeshBasicMaterial({map:geology.blur,transparent:true,depthWrite:false}));
    scene.add(o);return o;
  });
  const flash=new T.Mesh(geology.plane,new T.MeshBasicMaterial({map:geology.blur,transparent:true,depthWrite:false}));
  scene.add(flash);
  function detonate(e){
    const vapor=e?.h.type==='fire'&&e.h.action.to;
    const show=e?.h.action.to&&['wall','crystal','rocks'].includes(e.h.type);
    flash.visible=!!show&&e.phase<.39;
    if(flash.visible){
      const u=e.phase/.39;
      flash.position.set(e.s.x-.23,1.24,1.37);
      flash.scale.setScalar(1.6+3*u);
      flash.material.color.set(e.h.type==='crystal'?0xf5eaff:0xfff5af);
      flash.material.opacity=.71*sin(PI*Math.sqrt(u));
    }
    for(let i=0;i<dust.length;i++){
      const o=dust[i];
      if(vapor){
        const u=clamp((e.phase-.02-(i%6)*.037)*1.33);
        o.visible=u>0&&u<1;
        const size=(.31+.83*u)*(.85+.32*cos(i*8));
        o.scale.set(size,size*1.3,1);
        o.position.set(e.s.x+sin(i*7)*e.s.r*.91+.24*u,.086+u*(.68+.95*(i%4)/3),cos(i)*1.12);
        o.material.color.set(0xf3fcff);o.material.opacity=.77*sin(PI*u);
        continue;
      }
      o.visible=!!show;if(!show)continue;
      const u=clamp((e.phase-.11-.29*(i%7)/7)*1.59),r=.55+.45*sin(i*5.34);
      o.visible=u>0&&u<1;
      const size=(.48+1.48*u)*(.68+r*.46);
      o.scale.set(size,size*.83,1);
      o.position.set(e.s.x+cos(i*2.4)*(.68+1.45*u)+.53*u,.14+(i%3?.54:1.58)*Math.sqrt(u)*r,.8+.44*cos(i*9));
      o.material.color.set(e.h.type==='crystal'?0xe6dbff:i%3?0xffefcf:0xd2def9);
      o.material.opacity=.84*sin(Math.sqrt(u)*PI)*(1-u*u);
    }
  }
  function impact(e){
    detonate(e);
    wave.visible=!!e;
    if(!e){particles.forEach(m=>m.visible=false);return}
    const {s,h,phase}=e,kind=h.type,to=h.after;
    const freeze=to==='ice',vine=to==='vine',burn=kind==='vine'&&to==='gap';
    const smash=['crystal','wall','rocks'].includes(kind)&&h.action.to;
    const energy=kind==='gate'||kind==='shock',rain=kind==='fire'&&to==='water';
    const steam=['water','ice','fire'].includes(kind)&&to==='road';
    const colors=smash?(kind==='crystal'?[0xe9ddff,0xa277ff,0x8c53fc]:[0xcad6ff,0x758bbd,0xffda79]):
      freeze?[0xeaffff,0x6ee5ff,0xa1ebff]:vine?[0x37c075,0x94df55,0xefe676]:
      burn?[0xff6c20,0xffdf69,0xeFA343]:energy?[0xffdc2a,white,0x8d8fff]:
      rain?[0x44bcff,0xc1f5ff,white]:steam?[0xebffff,0xf7f8ff,0xb1e2ff]:[white,0xd1feff,0xffeb93];
    wave.material.color.set(colors[1]);wave.material.opacity=.83*(1-phase);
    wave.position.set(s.x,smash?1.14:energy?.68:.12,smash?1.31:0);
    if(smash)wave.material.color.set(kind==='crystal'?0xffe8ff:0xffdc86);
    wave.rotation.x=smash||energy?0:PI*.48;wave.scale.setScalar(.1+1.98*phase);
    particles.forEach((m,i)=>{
      const u=clamp((phase-(i%7)*.049)*1.42),size=sin(u*PI);
      m.visible=u>0&&u<1;if(!m.visible)return;
      const a=i*2.4,edge=s.r*sin(a),z=.93*cos(a),rnd=.5+.5*sin(i*9.8);
      let x=edge*.27+sin(a)*u*1.8,y=sin(PI*u)*(.8+rnd*1.45),w=.048+rnd*.077,d=w,l=w*1.45;
      if(smash){
        y=.77+4*u*(1-u)*(1+rnd*1.5)-u;w*=1.4;d=w;
        m.geometry=kind==='crystal'||i%3===2?gem:geology.chips[i%6];
      }else if(rain&&i%3){
        x=edge;y=2.9*(1-u);l=.27;d=w=.035;m.geometry=gem;
      }else if(freeze){
        m.geometry=gem;x=edge;y=.12;l=.2+rnd*.8;d=w=.12+rnd*.08;
      }else if(vine||burn||steam){
        x=edge+u*.33*sin(a);y=.05+u*(1+rnd*1.25);m.geometry=steam?sphere:gem;
        if(steam){d=w=l=(.13+.16*rnd)*(.6+.6*u)}
      }else if(energy){
        m.geometry=cube;x=sin(a)*(.1+u*1.8);y=1.06+cos(a)*1.6*u;d=w=.028;l=.1+.16*rnd;
      }else m.geometry=gem;
      m.position.set(s.x+x,y,z*(.6+u));m.scale.set(w*size,l*size,d*size);
      m.rotation.set(0,a,freeze||rain?.23*sin(a):energy?-a:6*u+a);
      tint(m,colors[i%3]);
    });
  }
  const wings=group(caseBody);
  for(const s of [-1,1])for(let k=0;k<3;k++)box(wings,white,s*(.72+.07*k),.57+.14*k,0,.46+k*.14,.17,.24,.08).rotation.z=s*.32;
  const sparks=Array.from({length:14},(_,i)=>blob(scene,i%3?0x4bdeff:white,0,0,0,.1,.1,.1));
  const aura=Array.from({length:10},(_,i)=>{
    const star=group(scene);
    const c=i%2?0xb352ff:0xffec7a;
    box(star,c,0,0,0,.51,2.8,.38);
    box(star,c,0,0,0,1.96,.51,.39);
    return batch(star);
  });
  const shadow=geology.contact(scene,1);
  shadow.material=shadow.material.clone();shadow.position.z=.17;
  const trail=Array.from({length:14},(_,i)=>blob(scene,i%3?0xffec93:white,0,0,0,.1,.1,.1));

  let cur={p:0};
  function runway(p,x,length,accent=mint){
    const len=Math.max(.1,length);
    box(p,slate,x,-.571,0,len-.044,.38,2.64,.15);
    box(p,0xacc7e1,x,-.46,0,len-.025,.34,2.91,.13);
    box(p,accent,x,-.315,0,len,.133,3.04,.044);
    box(p,0xeaffff,x,-.257,0,len,.046,3.055,.016);
    box(p,pearl,x,-.123,0,len,.273,3.07,.09);
    box(p,0xb9d9f4,x,.012,0,len,.023,1.88);
    for(const z of [-1.12,1.12])box(p,0x9bcae6,x,.015,z,len,.029,.085);
    for(let i=0;i<len-.83;i+=1.04){
      const u=x-len*.5+i+.52;
      box(p,white,u,.032,0,.47,.029,.12);
      box(p,0xfcffff,u,-.475,1.458,.27,.061,.034,.015);
      if(i>0&&i<len-1)box(p,0xa7c7e0,u+.47,-.125,1.536,.022,.122,.012);
    }
  }
  function cliff(left,right){
    if(right-left<.1)return;
    const mid=(left+right)/2,len=right-left;
    runway(ground,mid,len);
    for(let i=.87;i<len-.5;i+=3.47){
      const x=left+i;
      for(const s of [-1,1])box(ground,0x75a7d1,x,.047,s*.24,.084,.02,.62).rotation.y=-s*.49;
      box(ground,0x9eb6d5,x,-.742,0,.9,.18,1.78,.08);
      box(ground,day[stage.index][2],x,-.865,0,.66,.113,1.23,.05);
    }
  }
  function pylons(){
    for(const sign of [-1,1]){
      const x=sign<0?start-1.12:end+.29,g=group(ground,x,0,-.98);
      box(g,deep,0,1.03,0,.088,2.18,.088,.037);
      box(g,pearl,0,.24,0,.224,.49,.22,.077);
      blob(g,0xffcc53,0,2.18,0,.122,.122,.122);
      if(sign<0){
        box(g,0x40dabb,.366,1.73,0,.774,.584,.082,.041);
        for(const s of [-1,1])box(g,white,.387,1.73+s*.073,.057,.25,.083,.031,.013,-s*.6);
      }else{
        box(g,white,.493,1.72,0,1.08,.758,.068,.033);
        for(let j=0;j<6;j++)for(let k=0;k<4;k++)if((j+k)%2)
          box(g,0x425f8d,.08+.166*j,1.972-k*.167,.042,.167,.168,.021);
      }
    }
  }
  function surface(s,type){
    if(s.parts[type])return s.parts[type];
    const obj=group(props,s.x,0,0),r=s.r;
    s.parts[type]=obj;
    if(['road','wall','crystal','rocks','gate','open'].includes(type)){
      const filled=stage.road[s.id]==='gap';
      runway(obj,0,2*r,filled?0xffd485:mint);
    }
    if(type==='wall'||type==='crystal'){
      rock.push(...geology.obstacle(props,s,type==='crystal'));
    }
    if(type==='gate'||type==='open'){
      const active=type==='gate',lamp=active?0x71edff:0x26e6a9;
      const w=Math.min(.929,r*.722),span=Math.hypot(w,1);
      s.postX=w;
      const frame=group(props,s.x);
      (s.portals??={})[type]=frame;
      const arch=group(frame);arch.rotation.y=-Math.atan2(1,w);
      const navy=0x253558,trim=0x7597c9,metal=0xc6e0ff;
      for(const sgn of [-1,1]){
        const post=group(arch,sgn*span,0,0);
        box(post,navy,0,1.19,0,.313,2.38,.408,.073);
        box(post,pearl,sgn*.074,1.26,.019,.245,2.31,.48,.088);
        box(post,metal,sgn*.071,1.225,.252,.16,1.68,.045,.017);
        box(post,navy,sgn*.073,1.239,.277,.097,1.51,.03,.012);
        box(post,lamp,sgn*.073,1.24,.301,.048,1.405,.021);
        for(const [y,h,c,d] of [[.11,.18,navy,.585],[.255,.23,trim,.542],[.379,.092,pearl,.499],[.416,.045,lamp,.486],[2.123,.096,navy,.531],[2.255,.264,metal,.575]]){
          box(post,c,0,y,0,d*.81,h,d,Math.min(.049,h*.4));
        }
        for(let j=-1;j<=1;j++)box(post,active?yellow:lamp,j*.106,.255,.278,.061,.138,.019,0,-.32);
        for(let j=0;j<3;j++){
          const y=.535+.615*j;
          box(post,navy,-sgn*.092,y,.012,.244,.255,.39,.059);
          box(post,trim,-sgn*.19,y,.038,.102,.194,.336,.039);
          box(post,active?yellow:metal,-sgn*.225,y,.046,.075,.146,.302,.025);
          blob(post,lamp,-sgn*.26,y,.047,.082,.068,.135);
          box(post,white,-sgn*.06,y,.216,.082,.056,.017,.008);
          if(j<2)for(let k=-1;k<=1;k++){
            box(post,trim,-sgn*.128,y+.308+.082*k,.014,.127,.043,.365,.019);
          }
        }
        box(post,navy,0,2.475,0,.347,.352,.55,.085);
        blob(post,active?0xff6c57:lamp,0,2.647,0,.134,.13,.123);
        box(post,white,0,2.604,0,.3,.07,.38,.034);
      }
      box(arch,navy,0,2.348,0,2*span+.353,.328,.514,.101);
      box(arch,pearl,0,2.434,0,2*span+.347,.244,.571,.113);
      box(arch,trim,0,2.291,.26,2*span-.12,.125,.061,.027);
      box(arch,lamp,0,2.278,.301,2*span-.186,.047,.028);
      box(arch,lamp,0,2.172,0,2*span-.374,.054,.349,.023);
      for(const side of [-1,1])for(let j=0;j<3;j++){
        box(arch,active?0xff9e49:0x4dd5a5,side*(.55+j*.164),2.435,.291,.091,.117,.022,0,side*.42);
      }
      // The medallion faces the player while the portal spans the lane.
      const badge=group(frame,0,2.45,.84);
      for(const [radius,z,c] of [[.393,.0,navy],[.359,.048,pearl],[.319,.072,active?0x5163ae:0x10bf9a]]){
        mesh(badge,railFoot,c,0,0,z,radius,.087,radius).rotation.x=PI/2;
      }
      const sign=new T.Shape();
      const path=active?[[-.041,.245],[.149,.245],[.019,.038],[.177,.038],[-.115,-.259],[-.038,-.04],[-.168,-.04]]:
        [[-.217,.012],[-.137,.086],[-.04,-.02],[.16,.167],[.226,.095],[-.04,-.163]];
      path.forEach(([x,y],j)=>j?sign.lineTo(x,y):sign.moveTo(x,y));
      sign.closePath();
      if(!geo.has(type))geo.set(type,new T.ShapeGeometry(sign));
      mesh(badge,geo.get(type),active?yellow:white,0,0,.122);
      batch(frame);frame.children[0].material=skills.portal;
      if(active){
        s.bars=group(props,s.x,0,0);
        effects.field(s.bars,w*.84);
      }
    }
    if(type==='gap'||type==='vine'){
      for(const side of [-1,1]){
        const u=side*(r+.13);
        box(obj,deep,u,.31,-.58,.168,.62,.184,.059);
        box(obj,pearl,u,.17,-.58,.24,.325,.25,.074);
        box(obj,type==='gap'?0xff907b:mint,u,.59,-.58,.226,.32,.223,.073);
        box(obj,white,u,.56,-.58,.251,.062,.238,.03);
        box(obj,0xffad71,u,.051,0,.16,.046,2.54,.021);
      }
      if(type==='vine')s.planks=[];
      if(type==='vine')for(let i=0;i<10;i++){
        const u=r*((i+.5)*.2-1);
        const plank=group(props,s.x+u);
        s.planks.push(plank);
        box(plank,i%2?0x72d69c:0xb9efbf,0,-.09,0,r*.2-.018,.218,1.62);
        for(const z of [-.73,.73]){
          box(plank,0x259c8c,0,-.13,z,r*.23,.156,.19);
          if(i%2)blob(plank,0x65e9ac,0,-.21,z,.29,.119,.13).rotation.z=i%3?.49:-.5;
        }
        batch(plank);
      }
    }
    if(type==='water'||type==='shock'){
      // A recessed pool connects to the runway's pearl rim and blue chassis.
      const trim=type==='shock'?0xb8a5ff:0x63e5dc;
      box(obj,slate,0,-.682,0,2*r-.016,.184,2.82,.085);
      box(obj,0xacc7e1,0,-.625,0,2*r,.127,3.01,.055);
      box(obj,pearl,0,-.555,0,2*r,.083,3.063,.037);
      box(obj,trim,0,-.598,1.526,2*r-.11,.041,.025,.011);
      for(const side of [-1,1]){
        const x=side*(r-.044);
        box(obj,pearl,x,-.308,1.48,.107,.533,.14,.046);
        box(obj,trim,x,-.296,1.549,.056,.19,.016,.008);
      }
    }
    if(type==='ice'){
      box(obj,0x79c3f9,0,-.367,0,2*r,.684,2.84,.11);
      box(obj,0xa7f4ff,0,-.097,0,2*r,.236,2.96,.09);
      for(let i=0;i<5;i++){
        const x=r*((i+.5)*.4-1);
        box(obj,white,x,.03,.52*cos(i*24),.067,.024,.66).rotation.y=.68;
        mesh(obj,cone,i%2?0x8deefa:0xdafcff,x,-.35,1.4,.19,.6,.12).rotation.x=PI;
      }
    }
    if(type==='fire'){
      box(obj,0x583852,0,-.757,0,2*r,.177,2.78,.068);
      for(let i=0;i<15;i++){
        const b=mesh(obj,geology.chips[(i+2)%6],i%3?0x553346:0x863943,
          ((i+.5)/7.5-1)*r,-.751+.044*sin(i*8),1.421,r*.135,.092+.068*(1+cos(i*7.1)),.134);
        b.rotation.z=sin(i*5.3)*.35;
      }
      // Chipped basalt banks leave a bright rim beside the road.
      for(const side of [-1,1]){
        for(let j=0;j<11;j++){
          const z=(j-5)*.273,size=.127+.084*(.5+.5*cos(j*19.47));
          const b=mesh(obj,geology.chips[j%6],j%2?0x824255:0x50344e,
            side*(r-.035-.08*sin(j*4.4)),-.032,z,size*.94,size*.89,size*1.38);
          b.rotation.set(sin(j*7),j*.63,j*3.35);
        }
      }
    }
    batch(obj);
    if(type==='fire')effects.lava(obj,r);
    if(type==='water'||type==='shock')effects.pool(obj,r,type==='shock');
    if(type==='wall'||type==='crystal'||type==='rocks'){
      geology.contact(obj,Math.min(1.42,r));
      if(type==='rocks')s.rubble=geology.rubble(obj,'loose',r);
      if(type==='wall')geology.rubble(obj,'base',Math.min(1,r*.83));
    }
    if(type==='road'&&stage.road[s.id]==='gap')geology.rubble(obj,'footing',r);
    return obj;
  }
  const cueDistance=2.4; // World units before the near edge, ahead of all skill effects.
  function build(){
    if(!stage)return;
    seed=stage.index*133+27;
    for(const p of [ground,land,props,decor])discard(p);
    rock=[];prisms=[];islands=[];halos=[];atmosphere();
    const n=road.length,unit=width/Math.max(width,23);
    start=-width*.411;end=width*.416;
    base=Math.min(1.31,unit*1.42,height/5.42);
    bag.scale.setScalar(base);
    stops=road.map((type,i)=>({type,x:width*((i+1)/(n+1)-.5)*.968,id:i,
      r:Math.min(1.74,width/(n+1)*.259),parts:{}}));
    // Extend only the launch view. Keep the packing overview and the
    // single-effect player framed around their original obstacle positions.
    if(!viewer&&host.closest('.running')){
      const first=stops[0];
      start=Math.min(start,first.x-first.r-cueDistance-Math.max(8.6,width*.37));
    }
    let prev=Math.min(-width,start-width*.36);
    for(const st of stops){
      cliff(prev,st.x-st.r);prev=st.x+st.r;
      surface(st,st.type);
    }
    cliff(prev,width);
    if(!viewer)pylons();
    backdrop();
    batch(land);batch(ground);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
    renderer.setSize(w,h,false);
    cam.aspect=w/h;
    width=viewer?19.6:Math.max(host.closest(".running")?25:17,Math.min(68,cam.aspect*8.25)); height=width/cam.aspect;
    build();draw(cur);
  }
  function set(level,current){stage=level;road=current;cur={};resize()}
  const clamp=n=>Math.min(1,Math.max(0,n)),smooth=n=>clamp(n)**2*(3-2*clamp(n));
  const point=(x,y)=>{const p=new T.Vector3(x,y,0).project(cam);return [(1+p.x)/2,(1-p.y)/2]};
  function draw(frame){
    cur=frame;
    if(!stage)return;
    const {p=0,running=false,hits=[],fail=-1}=frame;
    const x=start+(end-start)*p, t=frame.time??performance.now()/1000;
    // Keep the route readable at rest. On the move, lead the case just
    // enough to show the landing point of a linked demolition.
    let focus=0,kick=0,look=0;
    geology.heat.value=0;
    effects.time.value=t%2048;
    effects.power.value=1;
    effects.cooling.value=0;
    if(running)for(const s of stops){
      const h=hits[s.id];
      if(!h?.action?.to||!['wall','crystal'].includes(h.type))continue;
      const d=x-s.x+s.r+.72;
      if(h.type==='wall')geology.heat.value=smooth((d+.61)/.64)*(1-smooth((d-.04)/.88));
      focus=Math.max(focus,smooth((d+2.65)/2.32)*(1-smooth((d-.42)/2.8)));
      if(d>=0&&d<1.17)kick=sin(22*d)*.081*(1-d/1.17)**2;
      if(h.link)look=Math.max(look,smooth(d/2)*(1-smooth((x-s.x)/3.8)));
    }
    if(fail>=0&&['wall','crystal'].includes(hits[fail].type)){
      const f=frame.fall||0;
      kick+=sin(42*f)*exp(-7*f)*(hits[fail].type==='crystal'?.23:.15);
    }
    // Open on the passenger and start flag, then reveal the course as the
    // case rolls forward. At the first cue the normal camera takes over.
    const opening=!viewer&&running&&frame.pts?.length ? 1-smooth(p/frame.pts[0].cue) : 0;
    const scale=viewer?Math.max(frame.high?8.89:6.44,7.91/cam.aspect):running?Math.min(height,Math.max(7.06,7.69/cam.aspect))*(1-.116*focus)*(1-.23*opening):height;
    const span=scale*cam.aspect;
    const lead=span*(.162+.027*focus+.083*look);
    const track=viewer?x+Math.max(-.16*span,Math.min(.19*span,((frame.aim??0)-x)*.68))+kick:
      running?Math.max(start+(.31-.14*opening)*span,Math.min(end-.22*span,x+lead))+kick:0;
    cam.fov=2*Math.atan(scale/66)*180/PI;
    const cy=scale*(frame.high?.224:running?.176:.2)+.17*focus+kick*.67;
    cam.position.set(track,cy+6.03,32.45);
    cam.lookAt(track,cy,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    let up=0,tilt=0,fall=0,skid=0,turn=0,event=null,cue=null;
    jolt.visible=false;
    wings.visible=false;
    skills.reset();
    let compress=0,grip=0;
    const stop=fail>=0&&['crystal','wall','gate'].includes(hits[fail].type);
    for(const w of wheels)w.rotation.z=-p*154;
    aura.forEach((star,i)=>{
      star.visible=!!frame.advanced;
      const u=(t*.82+i*.1)%1;
      star.position.set(x+.91*base*Math.cos(u*2*PI),.25+base*(.3+1.65*((u*2+i*.23)%1)),.1+base*Math.sin(u*2*PI));
      star.rotation.z=t*2+i;
      star.scale.setScalar(base*(.076+.045*sin(t*6+i)));
    });
    for(const s of stops){
      const dx=x-s.x,h=hits[s.id],a=h?.action,id=h?.who?.id;
      const previous=stops[s.id-1];
      const arrival=h?.cause?smooth((x-previous.x+.43)/((s.x-previous.x)*.59)):0;
      const move=a?.verb;
      const distance=Math.abs(dx),across=smooth((s.r+1.49-distance)/1.19);
      const absorb=move==='吸水'||move==='绝缘排水';
      const melting=move==='熔穿';
      const breaking=h?.type==='vine'&&h.after==='gap';
      // Embers keep advancing after the case stops at the finish line.
      const burnX=breaking?x+2.92*(frame.wait||0):x;
      const change=a?.to?(breaking?smooth((burnX-s.x-s.r-1.20)/.92):
        absorb?smooth((dx+s.r+1.37)/2.62):smooth((dx+s.r+.82)/1.28)):0;
      if(move==='化雾穿过'&&distance<2.77)skills.vapor(s,x,t,1-smooth((distance-1.43)/1.32));
      if(move==='轮胎抓地'&&across>0){
        grip=across;
        skills.grip(grade,t,across,h.type==='ice');
      }
      if(move==='耐热'&&across>0)skills.heat(t,across);
      if(move==='隔热浮泡'&&across>0){
        skills.bubble(t,across);
        up=Math.max(up,across*(.409+.079*sin(t*6.2)));
      }
      if(move==='轻踏'&&across>0){
        skills.breeze(x,t,across);
        up=Math.max(up,across*(.51+.139*sin(t*4.3)));
        tilt=.068*sin(t*3.8);
      }
      if(move==='音波碎墙'){
        const d=dx+s.r;
        if(d>-2.33&&d<1.16)skills.resonate(s,x,t,smooth((d+2.33)/.65)*(1-smooth((d-.26)/.90)));
      }
      if(melting&&dx>-s.r-1.86&&dx<1.6)skills.burn(s,x,t,true);
      if(breaking&&dx>-s.r&&burnX-s.x<s.r+2.32)skills.burn(s,burnX,t,false);
      if(absorb){
        effects.drain.value=change;
        const drawIn=(dx+s.r+1.53)/3.05;
        if(drawIn>0&&drawIn<1)skills.absorb(s,x,t,drawIn);
      }
      let visible=s.type;
      const landing=h?.cause&&s.type==='gap';
      if(arrival>(landing?.54:.76))visible=h.type;
      if(a?.to&&a.to!==h.type){
        surface(s,h.type);surface(s,h.after);
        if(change>.38)visible=h.after;
      }
      if(h?.ok&&a){
        const phase=breaking?(dx-s.r+.35)/1.9:(dx+s.r+.76)/(1.95+s.r*.62);
        const f=(dx+s.r+1.97)/1.48;
        if(f>=0&&f<1&&!breaking&&!absorb&&!melting&&move!=='音波碎墙'&&a.to)cue={s,h,f};
        if(phase>=0&&phase<1&&!absorb&&!melting&&!breaking&&move!=='化雾穿过'&&move!=='轻踏'&&move!=='隔热浮泡'&&move!=='耐热'&&move!=='轮胎抓地')event={s,h,phase};
      }
      s.shown=visible;
      surface(s,visible);
      for(const [type,part] of Object.entries(s.parts)){
        part.visible=type===visible;
        const changing=change>0&&change<1&&a?.to&&h.type!==h.after;
        const sweep=changing&&!absorb&&!breaking&&['water','shock','ice','fire','gap','vine'].includes(h.type);
        const source=type===h?.type,target=type===h?.after;
        let grow=1;
        if(sweep&&(source||target)){
          grow=source?1-change:change;
          part.visible=grow>.001;
        }
        part.scale.x=Math.max(.001,grow);
        part.scale.y=1;
        const arcs=part.userData.arcs;
        if(arcs)arcs.position.y=-.01-(absorb&&source ? .67*change : 0);
        part.position.x=s.x+(source?1:-1)*s.r*(1-grow);
        part.position.y=0;part.rotation.z=0;
        if(absorb&&changing&&(source||target)){
          // The road rises from inside the basin, keeping its base flush.
          const rise=smooth((change-.23)/.64);
          part.visible=source?rise<.97:rise>0;
          if(target){
            part.position.y=-.61*(1-rise);
            part.scale.y=.18+.82*rise;
          }
        }
        if(landing&&type===h.type){
          const fill=smooth((arrival-.54)/.45);
          part.position.y=-1.47*(1-fill)+.18*sin(fill*PI);
        }
        if(sweep&&h.type==='vine'&&source)part.position.y=-change*1.6;
        if(type==='vine'&&!changing)part.position.y=.026*sin(t*3+s.x);
      }
      if(s.portals)for(const [kind,portal] of Object.entries(s.portals))portal.visible=visible===kind;
      if(s.planks){
        s.planks.forEach((board,i)=>{
          const local=s.r*((i+.5)*.2-1),age=burnX-s.x-local;
          const broken=breaking?smooth((age-.73)/1.18):fail===s.id?smooth((frame.fall||0)*1.65-i*.073):0;
          const grow=h?.after==='vine'&&h.type!=='vine'?smooth((change*12-i)/2):1;
          board.visible=broken<1&&grow>.001&&(visible==='vine'||grow<1&&h?.after==='vine'||breaking);
          board.children[0].material=breaking&&age>.5?charred:combined;
          board.position.y=-broken*broken*1.86-(1-grow)*.79+.031*sin(3*t+i*.49);
          board.rotation.z=broken*(i%2?1.7:-2.1);
          board.scale.set(1-.34*broken,Math.max(.001,grow*(1-broken)),1-broken*.78);
        });
      }
      if(s.rubble){
        const land=h?.after==='rocks'&&h.type!=='rocks'?smooth((dx+s.r+.16)/1.13):1;
        s.rubble.scale.y=Math.max(.001,land+.29*sin(land*PI));
      }
      if(s.type==='fire'&&a?.to)effects.cooling.value=change;
      if(s.bars){
        const opened=h?.after==='open',pass=move==='临时开锁';
        const pulse=pass?smooth((dx+1.79)/.9)*(1-smooth((dx-.8)/1.03)):0;
        const lift=opened?(h.cause?arrival:change):move==='化雾穿过'?skills.fogCase.value:pulse;
        effects.power.value=1-smooth(lift);
        s.bars.visible=lift<.99&&visible==='gate';
      }
      if(h?.ok&&h.who){
        const fly=a.verb==='飞越';
        const arc=s.r+.69;
        if(fly&&Math.abs(dx)<arc){
          const u=(dx/arc+1)/2;
          up=Math.max(up,sin(u*PI)*(h.type==='gate'||h.type==='wall'?3.28:1.68));
          tilt=-.26*cos(u*PI);wings.visible=fly;
        }
        if((h.type==='rocks'&&!fly&&!a.to||h.after==='rocks')&&Math.abs(dx)<s.r){
          const ridge=sin((dx/s.r+1)*PI*.5);
          up=Math.max(up,ridge*(.21+.096*Math.abs(sin(6*dx))));
          tilt+=.065*ridge*sin(8*dx);
        }
      }
      // Drive the miss animation from the same clock as the resolver.
      // Reset every frame so scrubbing backwards also restores the bridge.
      if(fail===s.id){
        const f=frame.fall||0,settle=smooth(f),bounce=sin(PI*f);
        if(h.type==='wall'||h.type==='crystal'){
          const crystal=h.type==='crystal';
          compress=sin(PI*clamp(f/.27));
          const impulse=1-(1-clamp(f/.82))**2;
          skid=-(crystal?.88:.64)*impulse+.068*bounce;
          up=(crystal?.29:.18)*sin(PI*clamp(f/.72))+.048*Math.abs(sin(PI*clamp((f-.72)/.28)));
          tilt=.34*sin(PI*clamp(f/.73))-.092*sin(PI*clamp((f-.68)/.32));
          contact(s);
          skills.collision(s,f,crystal);
        }else if(h.type==='fire'){
          skills.overheat(grade,t,f);
          skid=-.59*settle;
          tilt=.12*sin(f*26.)+.31*bounce;
          up=.36*bounce;
        }else if(h.type==='vine'||h.type==='gap'){
          if(h.type==='vine'){
            const bridge=s.parts.vine;
            bridge.position.y=-3.7*settle;bridge.rotation.z=.75*settle;
            bridge.visible=f<.81;
          }
          skid=.97*settle;fall=1.5*settle;
        }else if(h.type==='ice'){
          skid=1.85*settle;turn=settle*PI*1.82;
          tilt=-.19*bounce;
        }else if(h.type==='shock'||h.type==='gate'){
          jolt.visible=f<.93;
          skid=(h.type==='gate'?-.075*Math.abs(sin(36*f))-.73*settle:.075*sin(36*f)+.52*settle);
          up=.34*bounce;tilt=.12*sin(36*f);
        }else if(h.type==='water'){
          skid=.83*settle;fall=.4*settle;tilt=.16*sin(PI*2*f);
        }else{
          skid=-(h.type==='rocks'?.23:.67)*settle;
          up=bounce*.18;
          tilt=.37*bounce+.045*sin(28*f);
        }
      }
    }
    for(const b of rock){
      const st=stops[b.id],h=hits[b.id],dest=stops[b.id+1];
      const dx=x-st.x,j=b.j,crystal=st.type==='crystal';
      const melt=h?.action?.verb==='熔穿';
      const flying=h?.link&&dest&&j%4!==1;
      const strike=dx+st.r+.72,delay=(.54+.54*sin(j*4.42))*.185;
      const duration=melt?1.42:flying?(st.r+.42+(dest.x-st.x)*.56)*(1+.074*sin(j*6.91)):1.92+.54*sin(j*6.84);
      const u=h?.action?.to?clamp((strike-delay)/duration):0;
      const end=flying?dest.x+dest.r*.84*sin(j*23):b.x+1.09+sin(13*j)*.91;
      const pass=h?.action?.verb==='化雾穿过'?1-smooth((Math.abs(dx)-.79)/1.24):0;
      const drift=flying?1.14:2.35;
      const arch=4*u*(1-u);
      const lift=arch*(flying?1.92+1.02*cos(j*2.42):1.05+.45*sin(j*5));
      const driftX=flying?arch*(.85+.96*sin(j*28)):arch*.48;
      b.o.position.set(b.x+(end-b.x)*u+driftX+kick*.54,
        b.y*(1-u)+lift-u*(flying?.46:.21)+(crystal?.052*sin(2*t+j):0),
        b.z+drift*sin(7.8*j)*u-pass*1.56);
      b.o.rotation.set(3*u*sin(j),u*5*cos(j*9)+(crystal?.08*sin(2*t+j):0),u*(j%2?4:-4.6));
      const size=(1-.39*smooth(u/.31)-.43*smooth((u-.62)/.38))*(1-pass*.47);
      b.o.scale.set(size*b.span,size,size);
      if(melt){
        const slag=smooth(u);
        b.o.position.set(b.x,b.y*(1-slag)-.08*slag,b.z);
        b.o.rotation.set(0,0,0);
        b.o.scale.set(b.span*(1-.27*slag),1-slag,1);
      }
      if(fail===b.id){
        const impact=frame.fall||0;
        b.o.position.x+=sin(25*impact)*exp(-5*impact)*(crystal?.124:.074);
        b.o.rotation.z+=.046*sin(31*impact+j)*exp(-5*impact);
      }
      b.o.visible=u<1&&pass<.69;
    }
    sparks.forEach((o,i)=>{
      const str=stops.find(s=>hits[s.id]?.link&&hits[s.id].type!=='wall'&&x>=s.x-.54&&x<s.x+(stops[s.id+1].x-s.x)*.72);
      o.visible=!!str;
      if(!str)return;
      const to=stops[str.id+1],u=clamp((x-str.x+.54-i*.026)/((to.x-str.x)*.63));
      o.position.set(str.x+(to.x-str.x)*u,.4+(1.45+.4*sin(i))*sin(u*PI),.52*cos(i*12));
      o.scale.setScalar((.12+.05*sin(9*i))*sin(u*PI));
    });
    projectile(cue,x,up);impact(event);
    wind.forEach((o,i)=>{
      const u=(t*(.009+.006*(i%3))+i*.618)%1;
      let k=.026+.045*(i%5)*.25;
      const glint=i%3===0,snow=stage.index===5||stage.index===9;
      o.position.set(width*(u-.5),glint?-1.37:3.9-((i*.366+t*.117)%1)*4.05+.18*sin(t*2+i),glint?1.8+(i%7)*.47:i%2?1:-2);
      k*=.7+.35*sin(i+t*3.5);
      o.scale.set(k*(glint?4:1),glint?.018:snow?k:k*1.8,k);
      o.rotation.z=glint?0:t+i;
      if(!glint&&[2,6].includes(stage.index)){
        o.position.y=4.1-((i*.366+t*.89)%1)*5.75;
        o.rotation.z=-.22;o.scale.set(.015,.132,.015);
      }
      tint(o,glint||snow?white:i%2?0x86b9f9:0xffffff);
    });
    bag.position.set(x+skid,.059+up+.017*sin(6*t)-fall*2.1,.15);
    caseBody.rotation.z=.016*sin(t*(running?19:3))*(grade+1)*.34;
    const squash=running||viewer?0:Math.max(0,1-(t-bump)*2.6)*sin((t-bump)*17);
    cases[grade].chassis.scale.y=1+.063*compress-.1*squash+(running?.018:.009)*sin(t*(running?20:3.6));
    cases[grade].chassis.scale.x=1-.137*compress+.07*squash;
    for(const star of aura){
      star.position.y+=up;star.scale.multiplyScalar(1-skills.fogCase.value);
    }
    bag.rotation.z=tilt+kick*.9-.031*sin(3*t)-(running ? .08 : 0)-fall*.6;
    bag.rotation.y=turn+(running ? .22 : .36)-p*.2;
    if(grip>0){
      bag.rotation.z*=1-.79*grip;
      bag.position.y+=grip*.012;
    }
    if(stop){
      // A rocking case pivots on its lower wheel, never under the road.
      const foot=base*(.115-.114*cos(bag.rotation.z)+Math.abs(wheels[0].position.x*sin(bag.rotation.z)));
      bag.position.y=Math.max(bag.position.y,foot+.021);
      for(const w of wheels)w.rotation.z-=skid/(.115*base);
    }
    shadow.scale.set(base*(1.64+.17*grade+up*.18),.94+.12*grade+up*.13,1);shadow.position.x=x+skid;
    shadow.material.opacity=.55*(1-skills.fogCase.value)/(1+up*1.73);
    shadow.visible=!fall&&!stops.some(s=>s.shown==='gap'&&Math.abs(x-s.x)<s.r);
    wings.rotation.y=sin(15*t)*.41;
    trail.forEach((o,i)=>{
      const f=(t*2.2+i/14)%1;
      o.visible=running&&x>start+.1&&fail<0&&skills.fogCase.value<.28;
      o.position.set(x-.39-f*1.3,.181+up+.28*sin(f*PI+i*.41),.15+.34*cos(i*34));
      o.scale.setScalar(.113*(1-f));
    });
    islands.forEach((o,i)=>{o.position.y=o.userData.y+sin(t*.71+i)*.16});
    halos.forEach((o,i)=>o.rotation.z=t*.064*(i%2?1:-1)+i*2.4);
    prisms.forEach((o,i)=>{
      o.position.y=o.userData.y+sin(t*1.33+i)*.22;
      o.rotation.y=t*.73+i;o.rotation.z=.17*sin(t+i);
    });
    renderer.render(scene,cam);projectGuest();
  }
  function positions(){return stops.map(s=>point(s.x,s.type==='gate'?2.86:(s.type==='wall'||s.type==='crystal')?2.72:1.24))}
  // Build a silhouette from the actual shell and stop at the first
  // overlapping height band, including a bulky shell or a low crystal tip.
  function contact(s){
    const length=end-start;
    if(!['gate','wall','crystal'].includes(s.type))return (s.x-start-(s.r+.36)*.68)/length;
    s.contacts??=[];
    const prev=s.contacts[grade];
    if(prev){s.impact=prev.impact;return prev.p}
    const right=new Float32Array(60);
    const yaw=.22-.2*((s.x-start)/length);
    const ca=cos(yaw),sa=sin(yaw);
    for(const m of cases[grade].chassis.children){
      const v=m.geometry.attributes.position;
      for(let i=0;i<v.count;i++){
        const x=v.getX(i)*ca+v.getZ(i)*sa,y=v.getY(i);
        const k=Math.round((.06+base*(y-.08*x))*16);
        const reach=base*(x+.082*y);
        for(let j=Math.max(k-2,0);j<=Math.min(k+2,59);j++)right[j]=Math.max(right[j],reach);
      }
    }
    let space=0;
    if(s.type==='gate')space=s.postX+.232+Math.max(...right);
    for(const b of rock)if(b.id===s.id){
      const v=b.o.geometry.attributes.position;
      for(let i=0;i<v.count;i++){
        const y=b.y+v.getY(i);
        const edge=b.x-s.x+b.span*v.getX(i);
        const dist=(right[Math.round(y*16)]||0)-edge;
        if(dist>space){space=dist;s.impact={y,x:edge}}
      }
    }
    const p=(s.x-start-space-.019)/length;
    s.contacts[grade]={p,impact:s.impact};
    return p;
  }
  function route(){
    const length=end-start;
    return stops.map(s=>({
      p:(s.x-start)/length,r:(s.r+.36)/length,block:contact(s),
      cue:(s.x-s.r-cueDistance-start)/length
    }));
  }
  return {set,draw,positions,route,resize,weight};
}
