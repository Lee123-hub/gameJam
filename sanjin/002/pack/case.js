'use strict';
// A cool rim light and two broad soft-box reflections. The finish is computed
// in view space so the highlights travel around each bevel as it turns.
function enamel(options={}){
  const material=new THREE.MeshLambertMaterial(options);
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim = 1.0 - clamp(normal.z,0.0,1.0);
      float topPanel = max(dot(normal,normalize(vec3(-0.34,0.72,1.0))),0.0);
      float sidePanel = max(dot(normal,normalize(vec3(0.65,0.28,1.0))),0.0);
      vec3 pearl = mix(vec3(.28,.71,.96),vec3(.92,.74,1.),normal.y*.5+.5);
      outgoingLight += pearl * (.19*pow(rim,2.)+.24*pow(sidePanel,42.));
      outgoingLight += vec3(.56,.58,.62)*pow(topPanel,30.);
      #include <opaque_fragment>`);
  };
  return material;
}
// The rim and wheelbase keep their size while the centre of the shell
// stretches outwards. Project the fittings onto the same curved surface.
function travelCase(parent,grade=0,showcase=false){
  const T=THREE,root=new T.Group(),chassis=new T.Group(),wheels=[];
  parent.add(root);root.add(chassis);
  const ink=0x223e63,edge=0x416789,cream=0xfffff5,gold=0xffc543,chrome=0xd3e5ff;
  const shell=0x32d3bf,light=0x93ffdd,back=0x0da7ac;
  const full=grade===2,puff=[0,.48,1][grade];
  const width=1.14+.10*puff,depth=.61+.13*puff,front=depth/2+.052;
  const mat=enamel({vertexColors:true});
  let parts=[],owner=chassis;
  function join(){
    const g=T.mergeGeometries(parts,false);
    owner.add(new T.Mesh(g,mat));parts.forEach(o=>o.dispose());parts=[];
  }
  const round=(v,r)=>Math.max(0,1-(v/r)**2);
  function bow(x,y,z){
    const side=round(y-.835,.69),belly=round(x,.76);
    return [x*(1+puff*.366*side),y+puff*belly*Math.max(0,y-.83)*.205,
      z*(1+puff*(.23+.49*belly)*side)];
  }
  // A segmented fillet provides vertices along the flat panels as well as
  // the corners, so the bulge is visible in silhouette at every angle.
  function cushion(w,h,d,r){
    const n=v=>Math.max(2,Math.ceil(v*23));
    const g=new T.BoxGeometry(w,h,d,n(w),n(h),n(d)),p=g.attributes.position;
    const inset=(x,l)=>Math.max(-l*.5+r,Math.min(l*.5-r,x));
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const a=inset(x,w),b=inset(y,h),c=inset(z,d);
      const k=r/Math.hypot(x-a,y-b,z-c);
      p.setXYZ(i,a+(x-a)*k,b+(y-b)*k,c+(z-c)*k);
    }
    return g;
  }
  function part(geo,color,x,y,z,rx=0,ry=0,rz=0,soft=false){
    geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);
    if(soft&&grade){
      const v=geo.attributes.position;
      for(let i=0;i<v.count;i++)v.setXYZ(i,...bow(v.getX(i),v.getY(i),v.getZ(i)));
      geo.computeVertexNormals();
    }
    const g=geo.index?geo.toNonIndexed():geo;
    if(geo.index)geo.dispose();
    const arr=new Float32Array(g.attributes.position.count*3),c=new T.Color(color);
    for(let i=0;i<arr.length;i+=3)c.toArray(arr,i);
    g.setAttribute('color',new T.Float32BufferAttribute(arr,3));parts.push(g);
  }
  function box(c,x,y,z,w,h,d,r=0,rz=0,soft=false){
    const g=soft&&grade?cushion(w,h,d,Math.max(.002,Math.min(r,w*.48,h*.48,d*.48))):
      r?new T.RoundedBoxGeometry(w,h,d,showcase?4:2,r):new T.BoxGeometry(w,h,d);
    part(g,c,x,y,z,0,0,rz,soft);
  }
  function disk(c,x,y,z,r,len,ry=0){
    part(new T.CylinderGeometry(r,r,len,showcase?48:18),c,x,y,z,Math.PI/2,ry);
  }
  const softBox=(...args)=>box(...args,0,true);
  softBox(ink,0,.816,0,width-.014,1.278,depth,.143);
  softBox(chrome,0,.816,0,width+.003,1.29,.093,.044);
  for(const s of [-1,1]){
    softBox(s>0?shell:back,0,.816,s*(depth/4+.047),width,1.285,depth/2+.012,.146);
    box(ink,s*.244,1.625,-.156,.073,.61,.069,.02);
    box(chrome,s*.244,1.7,-.152,.049,.413,.05,.012);
    box(cream,s*.252,1.7,-.125,.014,.392,.006);
    box(ink,s*.244,1.91,-.154,.087,.13,.1,.03);
    for(let i=0;i<3;i++){
      const x=s*(.061+i*.126);
      softBox(back,x,.771,front-.003,.078,.944,.035,.017);
      softBox(i===2?light:shell,x,.781,front+.01,.07,.929,.034,.016);
    }
    for(const y of [.302,1.323]){
      const x=s*(width/2-.115);
      softBox(chrome,x,y,0,.23,.23,depth+.106,.078);
      softBox(cream,x,y,front,.19,.182,.042,.02);
      disk(gold,...bow(x,y,front+.029),.032,.012);
    }
    const axle=s*(width/2-.124);
    box(ink,axle,.19,0,.14,.13,depth*.86,.035);
    join();
    for(const j of [-1,1]){
      owner=new T.Group();root.add(owner);wheels.push(owner);
      owner.position.set(axle,.114,j*depth*.397);
      const radius=.115;
      disk(0x142335,0,0,0,radius,.113);
      disk(edge,0,0,.056,radius*.82,.02);
      disk(cream,0,0,.07,radius*.587,.012);
      disk(ink,0,0,.078,radius*.36,.015);
      box(gold,0,0,.088,.066,.018,.01);
      join();
    }
    owner=chassis;
    if(grade){
      // The restraining tapes follow the bulge all the way round the sides.
      softBox(ink,s*.352,.808,0,.079,1.314,depth+.178,.036);
      softBox(0xb2e1ff,s*.352,.81,front+.045,.04,1.213,.015,.006);
      const [x,y,z]=bow(s*.352,.53,front+.058);
      box(gold,x,y,z,.143,.133,.045,.018,-s*.12);
      box(ink,x,y,z+.025,.087,.081,.015,.006,-s*.12);
      box(cream,x,y,z+.035,.057,.015,.008,0,-s*.12);
    }
  }
  box(ink,0,1.968,-.15,.62,.112,.154,.047);
  box(edge,0,1.992,-.143,.488,.077,.143,.034);
  box(gold,0,2.019,-.14,.173,.032,.069,.015);
  box(ink,0,1.477+puff*.118,.089,.38,.082,.13,.04);
  box(gold,0,1.493+puff*.118,.09,.276,.064,.137,.027);
  softBox(ink,-width*.5-.018,.886,0,.089,.41,.148,.042);
  softBox(chrome,-width*.5-.047,.886,0,.044,.278,.105,.02);
  const faceY=1.009-.151*puff,faceZ=bow(0,faceY,front+.048)[2];
  box(light,0,faceY,faceZ,.92,.36,.09,.044);
  box(ink,0,faceY,faceZ+.032,.877,.321,.105,.052);
  box(0x264960,0,faceY+.087,faceZ+.087,.669,.023,.009,.004);
  const sealY=.56-.106*puff,sealZ=bow(0,sealY,front+.063)[2];
  for(const s of [-1,1]){
    if(full){
      for(const j of [-1,1])box(0xc8ffff,s*.19,faceY+j*.029,faceZ+.093,.132,.042,.02,.01,j*s*.52);
    }else{
      box(0xfaffff,s*.174,faceY,faceZ+.093,.062,.143,.02,.01,-s*puff*.48);
      box(0x64ffeb,s*.174,faceY-.048,faceZ+.106,.054,.033,.01,.005);
    }
    for(let i=0;i<3;i++)box(cream,s*(.184-i*.017),sealY+.03-i*.044,sealZ,.181-.036*i,.041,.027,.013,s*.18);
  }
  disk(ink,0,sealY,sealZ,.137,.044);
  disk(gold,0,sealY,sealZ+.027,.119,.029);
  disk(0xffdf73,0,sealY,sealZ+.043,.092,.012);
  box(cream,0,sealY,sealZ+.051,.099,.099,.011,0,.785);
  const tagX=-.52-.18*puff,tagZ=faceZ+.10;
  box(ink,tagX+.071,1.305,tagZ-.043,.022,.395,.019,0,-.39);
  box(cream,tagX,1.13,tagZ,.193,.32,.04,.019,-.37);
  box(0xff6862,tagX,1.13,tagZ+.026,.17,.295,.023,.011,-.37);
  disk(ink,tagX+.038,1.229,tagZ+.043,.021,.01);
  box(cream,tagX-.016,1.096,tagZ+.046,.117,.032,.008,0,-.37);
  box(cream,tagX-.033,1.056,tagZ+.046,.077,.011,.008,0,-.37);
  // The runners stay together at the ends. At peak load the teeth part
  // along two opposing arcs and reveal the passenger behind the lip.
  const slit={x:0,y:1.335,z:front+.291,w:.916,h:.369};
  if(full){
    const {y,z}=slit;
    box(back,0,y,z-.143,1.074,.463,.284,.138);
    const liner=new T.SphereGeometry(1,40,18);
    liner.scale(.542,.234,.073);
    part(liner,0x112441,0,y,z-.038);
    for(const s of [-1,1]){
      const point=u=>[u*.536,y+s*.212*(1-u*u),z-.025*u*u];
      for(let j=0;j<24;j++){
        const a=point(j/12-1),b=point((j+1)/12-1);
        const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
        const x=(a[0]+b[0])*.5,h=(a[1]+b[1])*.5,k=(a[2]+b[2])*.5;
        box(ink,x,h,k,.075,.056,.043,0,angle);
        box(s>0?light:shell,x,h+s*.037,k-.015,.068,.054,.053,0,angle);
        box(chrome,x,h,k+.026,.027,.032,.013,0,angle);
      }
      box(gold,s*.538,y,z,.105,.127,.081,.025,-s*.23);
      box(ink,s*.539,y,z+.043,.053,.057,.016,.006);
      box(gold,s*.565,y-.109,z+.069,.081,.194,.033,.016,s*.29);
      box(ink,s*.579,y-.155,z+.09,.035,.052,.011,.004,s*.29);
    }
  }else if(!showcase){
    const seam=1.279-puff*.032;
    softBox(ink,0,seam,front+.031,.81,.041,.039,.012);
    for(let j=-8;j<=8;j++)box(chrome,...bow(j*.042,seam,front+.052),.022,.022,.009);
    for(const s of [-1,1])box(gold,...bow(.29+s*.058,seam-.03,front+.072),.071,.133,.036,.015,s*.44);
  }
  join();
  return {root,chassis,wheels,slit};
}

function createLobby(host){
  const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(25,1,.1,30);
  const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  host.append(r.domElement);
  const sun=new T.DirectionalLight(0xfff6ea,2.18);sun.position.set(-4,7,4);
  const glow=new T.DirectionalLight(0x9ddfff,2.8);glow.position.set(2,3,-4);
  scene.add(sun,glow,new T.HemisphereLight(0xf4ffff,0xb8dafa,1.76));
  const pivot=new T.Group();scene.add(pivot);
  const hero=travelCase(pivot,0,true);hero.root.position.y=-.99;
  cam.position.z=6.5;
  let aimX=0,aimY=0,lift=0;
  const gems=[],g=new T.SphereGeometry(1,4,2);
  for(let k=0;k<17;k++){
    const m=new T.Mesh(g,new T.MeshLambertMaterial({color:[0x78eade,0xffca42,0x86b9fa,0xffb6bd][k%4]}));
    scene.add(m);gems.push(m);
  }
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const resize=()=>{
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(w,h,false);
    cam.aspect=w/h;cam.position.z=6.25/Math.min(1,cam.aspect*1.05);cam.updateProjectionMatrix();
  };
  const obs=new ResizeObserver(resize);obs.observe(host);resize();
  window.addEventListener('pointermove',e=>{
    aimX=e.clientX/innerWidth-.5;aimY=e.clientY/innerHeight-.5;
  },{passive:true});
  function draw(time){
    const t=media.matches?0:time*.001;
    lift*=.912;
    pivot.rotation.z=-.188+.049*Math.sin(1.43*t)+.16*lift;
    pivot.rotation.y+=(-.395+.115*Math.sin(t*.82)+(media.matches?0:aimX*.42)-pivot.rotation.y)*.11;
    pivot.rotation.x=.145+.052*Math.cos(t)+(media.matches?0:aimY*.24);
    pivot.position.y=.031+.059*Math.sin(t*1.62)+lift*.17;
    hero.wheels.forEach(w=>w.rotation.z=-t*1.9);
    gems.forEach((m,i)=>{
      const a=i*2.4+t*.04,r=.94+.32*(i%4)/3;
      m.position.set(Math.sin(a)*r*1.17,Math.cos(a)*r+.046*Math.sin(i+t),Math.sin(3*a)*.5);
      m.rotation.set(a*2,t*1.64+i,a*.55);
      const s=.018+.014*(i%3);m.scale.set(s,.09*(.68+.35*Math.sin(2*t+i)),s);
    });
    r.render(scene,cam);
  }
  pivot.rotation.y=-.42;
  return {draw,bounce:()=>{if(!media.matches)lift=1}};
}

// Eye centres and crop widths on a 200-unit portrait. Prefer a passenger
// with a front-facing gaze when several are riding together.
const glances=[
  [54,91,61,103],[52,96,70,92],[90,87,110,103],[27,55,56,99],
  [86,80,142,80],[50,88,52,77],[109,100,73,119],[48,127,97,93],
  [91,92,110,86],[87,46,67,82],[102,99,69,77],[51,120,30,51],
  [100,139,110,118],[101,72,105,100],[110,87,79,104],[53,138,52,61],
  [58,108,61,55],[37,47,72,48],[129,54,83,73],[28,131,77,52],
  [21,119,51,47],[55,78,48,42],[59,50,59,48],[49,79,114,46],
  [103,79,111,44],[130,55,57,40],[38,127,48,36],[22,74,111,48],
  [120,84,99,80],[121,98,99,80]
];
function showPassenger(app,peep,riders,url=id=>'./pack/art/'+id+'.png'){
  const [id,x,y,w]=glances.find(([id])=>riders.some(c=>c.dexId===id));
  app.style.setProperty('--guest','url("'+new URL(url(id),document.baseURI).href+'")');
  app.style.setProperty('--zoom',20000/w+'%');
  app.style.setProperty('--eye-x',(50-x*100/w)+'%');
  app.style.setProperty('--eye-y',(50-y*248/w)+'%');
  peep.ariaLabel=riders.find(c=>c.dexId===id).name+'从拉链缝里往外看';
}
