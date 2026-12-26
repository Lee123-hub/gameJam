import * as THREE from './vendor/three.module.min.js';
import {createFollowRig} from './camera-follow.mjs?v=6';
import {WORLD} from './world.mjs';
import {tideModel} from './tide.mjs?v=10';

// Original toy-like models. The camera looks across a continuous coast, not an island board.
export function createCoast(canvas) {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#50b8c2');
  const camera=new THREE.OrthographicCamera(-12,12,6,-6,.1,100);
  const ambient=new THREE.HemisphereLight('#e3f7ff','#b58d53',1.4);scene.add(ambient);
  const daySky=new THREE.Color('#e3f7ff'),nightSky=new THREE.Color('#8eafff'),dayGround=new THREE.Color('#b58d53'),nightGround=new THREE.Color('#354675');
  const dayKey=new THREE.Color('#fff1cb'),nightKey=new THREE.Color('#abc8ff');
  const campLight=new THREE.PointLight('#ffb65e',0,5,2);campLight.position.set(4,1.5,2);scene.add(campLight);
  const sun=new THREE.DirectionalLight('#fff1cb',2.8);sun.position.set(-5,14,8);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-14,right:16,top:12,bottom:-12,near:1,far:40});sun.shadow.normalBias=.04;sun.shadow.bias=-.0004;scene.add(sun,sun.target);
  const materials=new Map();
  function mat(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.85}));return materials.get(color);}
  const sphereGeo=new THREE.SphereGeometry(1,16,12),boxGeo=new THREE.BoxGeometry(1,1,1),cylGeo=new THREE.CylinderGeometry(1,1,1,16),coneGeo=new THREE.ConeGeometry(1,1,10);
  // Beveled unit cube reused by counters, planks, bodies and stones.
  const shape=new THREE.Shape();const r=.13;
  shape.moveTo(-.5+r,-.5);shape.lineTo(.5-r,-.5);shape.quadraticCurveTo(.5,-.5,.5,-.5+r);shape.lineTo(.5,.5-r);shape.quadraticCurveTo(.5,.5,.5-r,.5);shape.lineTo(-.5+r,.5);shape.quadraticCurveTo(-.5,.5,-.5,.5-r);shape.lineTo(-.5,-.5+r);shape.quadraticCurveTo(-.5,-.5,-.5+r,-.5);
  const roundGeo=new THREE.ExtrudeGeometry(shape,{depth:.76,steps:1,bevelEnabled:true,bevelSegments:2,bevelSize:.08,bevelThickness:.12,curveSegments:3});roundGeo.center();
  function mesh(group,geo,color,pos,scale,shadow=true){const m=new THREE.Mesh(geo,mat(color));m.position.set(...pos);m.scale.set(...scale);m.castShadow=shadow;m.receiveShadow=true;group.add(m);return m;}
  const box=(g,c,p,s)=>mesh(g,roundGeo,c,p,s);
  const ball=(g,c,p,s)=>mesh(g,sphereGeo,c,p,s);
  const cylinder=(g,c,p,s)=>mesh(g,cylGeo,c,p,s);
  function group(){return new THREE.Group();}
  function torus(g,c,p,radius=.3,tube=.1){const m=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,8,24),mat(c));m.rotation.x=Math.PI/2;m.position.set(...p);m.castShadow=true;g.add(m);return m;}
  function plane(w,d,color,x,z,y=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat(color));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;}
  plane(50,60,'#e0bb78',24.5,0,-.03);
  plane(30,60,'#8ca863',25,0,.015);
  plane(.8,60,'#b8bd79',9.7,0,.012);
  // A thin wet strip connects sand and water; no visible square island edges.
  plane(.7,60,'#c8bd88',-.25,0,.008);
  for(let i=0;i<65;i++){
    const x=.6+(Math.sin(i*11.13)*.5+.5)*8.5,z=-16+(Math.cos(i*7.17)*.5+.5)*38;
    const stone=mesh(scene,sphereGeo,i%3?'#e1c186':'#f4dfaa',[x,.015,z],[.025+i%3*.015,.015,.04],false);stone.rotation.y=i;
  }
  const umbrella=group();cylinder(umbrella,'#bda276',[0,1,0],[.035,2,.035]);const canopy=mesh(umbrella,coneGeo,'#e78a64',[0,2.05,0],[.75,.4,.75]);canopy.rotation.y=.3;umbrella.position.set(8.8,0,-1.6);scene.add(umbrella);
  const towel=box(scene,'#efdcb5',[8.8,.02,-1.5],[1.3,.025,.8]);
  const trees=[];
  for(let i=0;i<60;i++){
    const tree=group(),x=10.5+(i%3)*1.3+(Math.sin(i*13)*.3),z=-18+Math.floor(i/3)*2.3;
    cylinder(tree,'#9b754f',[0,.65,0],[.16,1.3,.16]);
    ball(tree,i%2?'#5d9258':'#719d58',[0,1.7,0],[.75,.9,.73]);
    ball(tree,'#85ae65',[-.34,2,.05],[.53,.55,.54]);ball(tree,'#518752',[.4,1.55,.13],[.55,.65,.55]);
    tree.position.set(x,0,z);tree.rotation.y=i;scene.add(tree);trees.push(tree);
  }
  for(let i=0;i<26;i++)ball(scene,i%2?'#819b5f':'#a9b979',[9.85+Math.sin(i*4)*.17,.2,-18+i*1.6],[.45,.3,.4]);
  // Small grass blades on the forest margin.
  for(let i=0;i<58;i++){const blade=mesh(scene,coneGeo,'#83994d',[9.5+(i%3)*.2,.14,-18+i*.75],[.07,.28,.07],false);blade.rotation.z=.25;}

  const nx=32,nz=56,waterGeo=new THREE.PlaneGeometry(1,1,nx,nz),waterPositions=waterGeo.attributes.position;
  const waterColors=new Float32Array(waterPositions.count*3),deep=new THREE.Color('#249ba9'),shallow=new THREE.Color('#85d5cd');
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i;const color=deep.clone().lerp(shallow,Math.pow(i/nx,5));waterColors.set([color.r,color.g,color.b],k*3);}
  waterGeo.setAttribute('color',new THREE.BufferAttribute(waterColors,3));
  const water=new THREE.Mesh(waterGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.05,side:THREE.DoubleSide}));scene.add(water);
  const foamGeo=new THREE.PlaneGeometry(1,1,1,nz),foam=new THREE.Mesh(foamGeo,new THREE.MeshBasicMaterial({color:'#e7f6e5',side:THREE.DoubleSide,transparent:true,opacity:.88}));scene.add(foam);
  const wavelets=[];
  for(let i=0;i<48;i++){const w=plane(.3+(i%5)*.12,.025,i%3?'#91d9d1':'#c7e9d9',-1.8-(i%8)*1.6,-10+Math.floor(i/8)*4,.08);wavelets.push(w);}
  // A stylized moon reflection on the sea, with broken shimmering light below it.
  const moonMaps=[0,1,2].map(phase=>{
    const surface=document.createElement('canvas');surface.width=surface.height=128;
    const ink=surface.getContext('2d');ink.fillStyle='#ecf4ff';ink.beginPath();ink.arc(64,64,49,0,Math.PI*2);ink.fill();
    ink.globalCompositeOperation='destination-out';
    if(phase===0){ink.beginPath();ink.arc(45,52,48,0,Math.PI*2);ink.fill();}
    if(phase===1)ink.fillRect(0,0,64,128);
    const texture=new THREE.CanvasTexture(surface);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  });
  const moonReflection=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.8),new THREE.MeshBasicMaterial({map:moonMaps[0],transparent:true,opacity:0,depthWrite:false}));
  moonReflection.rotation.x=-Math.PI/2;moonReflection.renderOrder=1;scene.add(moonReflection);
  const moonRipples=Array.from({length:14},(_,i)=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.3+i*.035,.04),new THREE.MeshBasicMaterial({color:'#b9daff',transparent:true,opacity:0,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.renderOrder=1;scene.add(m);return m;
  });
  const boat=group();box(boat,'#b28255',[0,.05,0],[1.35,.3,.65]);box(boat,'#e5ba7b',[0,.22,0],[1.1,.12,.5]);cylinder(boat,'#eee3bc',[0,.95,0],[.035,1.5,.035]);
  const sail=new THREE.Mesh(new THREE.PlaneGeometry(.75,1.1),new THREE.MeshStandardMaterial({color:'#fff0cc',side:THREE.DoubleSide}));sail.position.set(.38,1.05,0);boat.add(sail);boat.position.set(-6,.03,1);boat.rotation.y=-.3;scene.add(boat);
  const buoy=group();ball(buoy,'#ef8e6c',[0,.16,0],[.22,.3,.22]);cylinder(buoy,'#f7e3b7',[0,.24,0],[.23,.1,.23]);buoy.position.set(-2,0,4);scene.add(buoy);

  function prop(type){
    const g=group();
    if(type==='wood'){
      for(let i=0;i<3;i++){const b=box(g,i%2?'#d3a164':'#e4b779',[(i-1)*.09,.12+i*.065,0],[.75,.13,.2]);b.rotation.y=-.15+(i-1)*.12;}
      box(g,'#f5ddb1',[0,.22,0],[.09,.29,.37]);
    }else if(type==='metal'){
      box(g,'#799ca2',[0,.08,0],[.7,.08,.48]);for(let i=0;i<5;i++)box(g,'#bbd2d1',[(i-2)*.13,.14,0],[.05,.05,.47]);
    }else if(type==='ring'){
      torus(g,'#f7e6bd',[0,.15,0],.28,.105);for(let i=0;i<4;i++){const a=i*Math.PI/2;ball(g,'#ea8966',[Math.cos(a)*.28,.15,Math.sin(a)*.28],[.115,.11,.115]);}
    }else if(type==='fish'||type==='meal'){
      if(type==='meal')cylinder(g,'#fff3d5',[0,.05,0],[.43,.06,.28]);
      ball(g,type==='fish'?'#68b4c1':'#d69a56',[-.04,.17,0],[.32,.14,.15]);
      const tail=mesh(g,coneGeo,type==='fish'?'#4a97a9':'#ad6b43',[.31,.17,0],[.18,.2,.1]);tail.rotation.z=Math.PI/2;
      ball(g,'#294953',[-.24,.23,.1],[.028,.028,.028]);
      for(let i=0;i<3;i++){const slash=box(g,type==='fish'?'#b3dcd1':'#9e633d',[-.1+i*.12,.29,0],[.025,.018,.18]);slash.rotation.y=.4;}
    }else if(type==='gold'){
      box(g,'#9d6638',[0,.18,0],[.68,.35,.5]);box(g,'#603e28',[0,.37,0],[.56,.035,.39]);
      for(const x of [-.24,.24])box(g,'#ffd263',[x,.22,0],[.065,.4,.53]);
      box(g,'#f5c250',[0,.2,.27],[.13,.15,.05]);
      for(let i=0;i<7;i++)cylinder(g,i%2?'#ffdf75':'#eeb83e',[(i%3-1)*.15,.4+Math.floor(i/3)*.045,(i%2-.5)*.12],[.105,.035,.105]);
    }else if(type==='wall'){
      for(const z of [-.37,.37])box(g,'#986f47',[0,.45,z],[.13,.9,.13]);
      box(g,'#85aaa9',[0,.47,0],[.09,.6,.9]);for(let i=0;i<7;i++)box(g,'#c8d6c7',[-.065,.48,-.36+i*.12],[.035,.54,.035]);box(g,'#e1b071',[0,.81,0],[.18,.12,1]);
    }else if(type==='raft'){
      for(const x of [-.3,.3])torus(g,'#e79163',[x,.13,0],.25,.08);
      for(let i=0;i<4;i++)box(g,i%2?'#dfb479':'#e9c58b',[(i-1.5)*.21,.26,0],[.19,.1,.82]);
      for(const z of [-.27,.27])box(g,'#f5e3b9',[0,.32,z],[.9,.03,.045]);
      const cargo=group();cargo.position.y=.35;g.add(cargo);g.userData.cargo=cargo;
    }
    return g;
  }
  function character(buddy=false,slot=0){
    const g=group(),body=group(),parts={};g.add(body);
    parts.body=body;
    parts.leftLeg=box(body,'#526e66',[-.15,.15,0],[.19,.28,.26]);parts.rightLeg=box(body,'#526e66',[.15,.15,0],[.19,.28,.26]);
    ball(body,buddy?'#deb977':slot===1?'#65a9d7':'#ed925b',[0,.49,0],[.31,.37,.24]);
    box(body,'#fff0cc',[0,.43,.21],[.4,.4,.07]);
    const head=ball(body,buddy?'#edd0a0':'#f2cda2',[0,.97,.02],[.34,.31,.3]);
    for(const x of [-.12,.12]){ball(body,'#314746',[x,1,.295],[.035,.045,.025]);ball(body,'#e7a080',[x*1.7,.9,.265],[.065,.025,.02]);}
    ball(body,'#a87552',[0,.9,.31],[.04,.025,.02]);
    if(buddy){for(const x of [-.26,.26])ball(body,'#b68c5f',[x,1.18,.03],[.12,.14,.1]);box(body,'#e78769',[0,.74,0],[.55,.1,.48]);}
    else{ball(body,slot===1?'#5579bc':'#378d84',[0,1.21,-.025],[.35,.14,.31]);torus(body,'#5bafa0',[0,1.18,0],.29,.035);ball(body,'#f4da8f',[0,1.36,0],[.08,.08,.08]);}
    parts.leftArm=group();parts.leftArm.position.set(-.33,.65,0);parts.rightArm=group();parts.rightArm.position.set(.33,.65,0);body.add(parts.leftArm,parts.rightArm);
    for(const arm of [parts.leftArm,parts.rightArm]){ball(arm,buddy?'#d6ae70':slot===1?'#65a9d7':'#ed925b',[0,-.08,0],[.105,.2,.105]);ball(arm,'#f3cf9d',[0,-.24,0],[.105,.105,.105]);}
    parts.carry=group();parts.carry.position.set(0,1.55,.06);body.add(parts.carry);g.userData=parts;return g;
  }
  function station(kind){
    const g=group();
    if(kind==='bench'){
      box(g,'#a6774f',[0,.35,0],[.95,.65,.76]);box(g,'#f0cc8f',[0,.73,0],[1.12,.17,.91]);box(g,'#714f39',[0,.39,.4],[.65,.28,.045]);
      for(const x of [-.25,.25])ball(g,'#d7ad6b',[x,.4,.44],[.035,.035,.03]);
      const tool=prop('metal');tool.scale.setScalar(.4);tool.position.set(-.2,.81,0);g.add(tool);
      box(g,'#916141',[.25,.84,.08],[.3,.05,.06]);box(g,'#6d8b8e',[.36,.87,.08],[.1,.09,.2]);
    }else if(kind==='stove'){
      box(g,'#768f86',[0,.3,0],[.79,.6,.75]);box(g,'#bdc8ad',[0,.61,0],[.88,.14,.84]);cylinder(g,'#435c59',[0,.71,0],[.35,.07,.33]);
      for(let i=0;i<5;i++)box(g,'#8caaa3',[(i-2)*.12,.77,0],[.03,.03,.55]);
      ball(g,'#e88e50',[0,.33,.38],[.2,.12,.03]);for(const x of [-.25,.25])ball(g,'#dad6a9',[x,.53,.4],[.055,.055,.035]);
    }
    const contents=group();contents.position.y=.85;g.add(contents);g.userData.contents=contents;
    return g;
  }
  function shipSection(e){
    const g=group(),planks=[],cracks=[],patches=[];
    const hull=box(g,'#487980',[0,.23,0],[1.68,.42,1.9]);
    for(let i=0;i<6;i++)planks.push(box(g,i%2?'#d4aa70':'#e4be86',[(i-2.5)*.23,.49,0],[.21,.12,1.7]));
    for(const x of [-.78,.78])box(g,'#9b754d',[x,.71,0],[.1,.38,1.8]);
    for(let i=0;i<3;i++){const c=box(g,'#554638',[-.28+i*.27,.56,-.48+i*.36],[.035,.018,.45]);c.rotation.y=.7;cracks.push(c);}
    if(e.id===1){const bow=box(g,'#527e82',[0,.3,-.92],[1.35,.46,.55]);bow.rotation.y=.08;box(g,'#ecd1a4',[0,.65,-1.05],[.14,.5,.12]);}
    if(e.id===3)box(g,'#527e82',[0,.34,.86],[1.58,.55,.15]);
    if(e.id===2){
      for(const x of [-.65,.65])for(const z of [-.7,.7])patches.push(box(g,'#9c774e',[x,1.12,z],[.09,1.25,.09]));
      const roof=box(g,'#e0a875',[0,1.74,-.16],[1.85,.14,1.6]);roof.rotation.z=.08;patches.push(roof);
      const lamp=ball(g,'#ffe5a1',[.63,1.28,.72],[.12,.17,.12]);lamp.material=new THREE.MeshBasicMaterial({color:'#ffe5a1'});patches.push(lamp);
    }
    const treasure=Array.from({length:3},(_,i)=>{const chest=prop('gold');chest.scale.setScalar(.6);chest.position.set((i-1)*.42,.58,-.38);g.add(chest);return chest;});
    g.userData={hull,planks,cracks,patches,treasure};return g;
  }
  const playerModels=[0,1].map(slot=>{const m=character(false,slot);m.name=`player-${slot}`;m.scale.setScalar(1.18);m.visible=false;scene.add(m);return m;});
  const washRing=new THREE.Mesh(new THREE.RingGeometry(.45,.59,32),new THREE.MeshBasicMaterial({color:'#d8f6ff',transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));washRing.rotation.x=-Math.PI/2;scene.add(washRing);
  const steam=Array.from({length:6},()=>{const m=ball(scene,'#fff5db',[0,0,0],[.08,.1,.08]);m.castShadow=false;m.visible=false;return m;});
  const cache=new Map();let lastClock=0;
  const highlights=[];
  for(let i=0;i<WORLD.cols*WORLD.rows+8;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.94,.94),new THREE.MeshBasicMaterial({color:'#b7e7a0',transparent:true,opacity:.35,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=2;const outline=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.47,-.47,.002),new THREE.Vector3(.47,-.47,.002),new THREE.Vector3(.47,.47,.002),new THREE.Vector3(-.47,.47,.002)]),new THREE.LineBasicMaterial({color:'#a9eaff',transparent:true,opacity:.95,depthWrite:false}));m.add(outline);scene.add(m);highlights.push(m);}
  const follow=createFollowRig();
  const center=new THREE.Vector3(4.6,.45,2.2);
  let W=1280,H=760;
  function aim(){camera.position.set(center.x+1.4,center.y+18,center.z+14);camera.lookAt(center);camera.updateMatrixWorld();}
  function resize(w,h){
    W=w;H=h;renderer.setSize(w,h,false);
    const span=Math.max(12,Math.min(18,w/h*7.5)),vertical=span*h/w;
    camera.left=-span/2;camera.right=span/2;camera.top=vertical/2;camera.bottom=-vertical/2;
    camera.updateProjectionMatrix();aim();
  }
  function project(x,z,y=0){const v=new THREE.Vector3(x,y,z).project(camera);return {x:(v.x*.5+.5)*W,y:(-.5*v.y+.5)*H};}
  function movement(sx,sy){const a=project(0,0),b=project(1,0),c=project(0,1),ax=b.x-a.x,ay=b.y-a.y,bx=c.x-a.x,by=c.y-a.y;return{x:by*sx-bx*sy,y:-ay*sx+ax*sy};}
  function clearChildren(g){while(g.children.length)g.remove(g.children[0]);}
  function draw(data){
    const {state,player,entities,clock,target,guide,placement,protectedAt}=data;
    const dt=Math.min(.05,clock-lastClock);lastClock=clock;
    const focus=follow.update(player,dt,state.mode==='play'&&!player.respawnTime);center.set(focus.x,.45,focus.z);aim();
    sun.position.set(focus.x-5,14,focus.z+8);sun.target.position.set(focus.x,0,focus.z);
    const moon=tideModel(state),edge=moon.edge,night=moon.night;
    ambient.color.copy(daySky).lerp(nightSky,night);ambient.groundColor.copy(dayGround).lerp(nightGround,night);
    ambient.intensity=1.4*(1-night)+(.65+moon.light*.2)*night;
    sun.color.copy(dayKey).lerp(nightKey,night);sun.intensity=2.8*(1-night)+(.65+moon.light*.45)*night;
    renderer.toneMappingExposure=1.05-night*.12;campLight.intensity=night*5;
    moonReflection.material.map=moonMaps[Math.max(0,Math.min(2,state.round-1))];moonReflection.material.opacity=night*(.35+moon.light*.35);
    moonReflection.position.set(-2.8,.12,focus.z-2.1);moonReflection.scale.x=1+Math.sin(clock*2)*.035;
    moonRipples.forEach((m,i)=>{m.position.set(-2.8+Math.sin(clock*1.5+i)*.18,.12,focus.z-.8+i*.2);m.material.opacity=night*(.1+moon.light*.17)*(1-i/15);});
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const k=j*(nx+1)+i,z=-22+j/nz*48,front=edge+Math.sin(z*1.3+clock)*.06,x=-42+i/nx*(front+42);
      waterPositions.setXYZ(k,x,.035+Math.sin(x*1.2+z*.5+clock*(1.8+night*moon.light))*(.035+night*moon.light*.025),z);
    }
    waterPositions.needsUpdate=true;waterGeo.computeVertexNormals();
    const fp=foamGeo.attributes.position;
    for(let j=0;j<=nz;j++)for(let i=0;i<2;i++){const z=-22+j/nz*48;fp.setXYZ(j*2+i,edge+Math.sin(z*1.3+clock)*.06-i*(.1+Math.sin(z*2+clock)*.03),.085,z);}fp.needsUpdate=true;
    wavelets.forEach((m,i)=>{m.position.x=-1.8-(i%8)*1.6+Math.sin(clock*.4+i)*.12;m.position.y=.09+Math.sin(clock*2+i)*.014;});
    boat.rotation.z=Math.sin(clock*1.4)*.045;boat.position.y=Math.sin(clock*1.6)*.07;buoy.position.y=Math.sin(clock*2)*.08;
    trees.forEach((t,i)=>t.rotation.z=Math.sin(clock*1.2+i)*.018);
    const living=new Set(entities);
    for(const [e,m]of cache)if(!living.has(e)){scene.remove(m);cache.delete(e);}
    for(const e of entities){
      let m=cache.get(e);
      if(!m){m=e.kind==='item'?prop(e.type):e.kind==='ship'?shipSection(e):station(e.kind);m.userData.born=clock;m.userData.signature='';cache.set(e,m);scene.add(m);}
      m.position.set(e.x,0,e.y);
      const age=clock-m.userData.born,entrance=age<.35?1+Math.sin(age/.35*Math.PI)*.15:1;
      const base=e.kind==='item'?1.2:e.kind==='ship'?1:1.13;m.scale.set(base/Math.sqrt(entrance),base*entrance,base/Math.sqrt(entrance));
      if(e.kind==='item'){
        m.position.y=e.placed?0:Math.sin(clock*2+e.x)*.025;
        if(e.type==='wall'){m.rotation.y=(1-(e.dir||0))*Math.PI/2;m.rotation.z=e.spentRound?.045:0;}
        if(e.type==='raft'){
          const signature=e.cargo?.type||'';
          if(m.userData.signature!==signature){clearChildren(m.userData.cargo);if(signature){const cargo=prop(signature);cargo.scale.setScalar(.72);m.userData.cargo.add(cargo);}m.userData.signature=signature;}
        }
      }else if(e.kind==='ship'){
        const u=m.userData;u.treasure.forEach((chest,i)=>chest.visible=e.hp>0&&i<Math.ceil((e.gold||0)/10));
        u.planks.forEach((p,i)=>p.visible=i<2+e.hp);u.cracks.forEach((p,i)=>p.visible=i>=e.hp-1);u.patches.forEach(p=>p.visible=e.hp>=2);
        u.hull.material=mat(e.flash>0?'#d58f73':e.hp<=1?'#5b6868':'#487980');
        m.position.y=e.hp<=0?-.22:0;m.position.y+=night*Math.sin(clock*1.8+e.id)*.025;
        m.rotation.z=(4-e.hp)*.016+(e.flash>0?Math.sin(clock*35)*.04:0);
      }else{
        const signature=`${e.output||''}/${(e.parts||[]).join(',')}/${e.job>0}`;
        if(signature!==m.userData.signature){
          clearChildren(m.userData.contents);
          if(e.output){const p=prop(e.output);p.scale.setScalar(.65);m.userData.contents.add(p);}
          else if(e.parts)e.parts.forEach((t,i)=>{const p=prop(t);p.scale.setScalar(.45);p.position.x=i*.3-.15;m.userData.contents.add(p);});
          else if(e.job>0){const p=prop('fish');p.scale.setScalar(.7);m.userData.contents.add(p);}
          m.userData.signature=signature;
        }
        m.rotation.z=e.job>0?Math.sin(clock*20)*.016:0;
      }
    }
    const stove=entities.find(e=>e.kind==='stove');
    steam.forEach((m,i)=>{m.visible=!!stove?.job;if(m.visible){const rise=(clock*.65+i*.17)%1;m.position.set(stove.x+Math.sin(i*6+clock)*.13,1+rise*.7,stove.y+Math.cos(i)*.1);m.scale.setScalar(.05+rise*.07);}});
    playerModels.forEach(m=>m.visible=false);
    for(const [index,actor] of (data.players||[player]).entries()){
      const m=playerModels[index];if(!m)continue;
      const parts=m.userData,signature=actor.held?`${actor.held.type}/${actor.held.uid||''}`:'';
      if(parts.signature!==signature){parts.pop=.23;parts.signature=signature;}
      parts.pop=Math.max(0,(parts.pop||0)-dt);const bounce=parts.pop>0?Math.sin(parts.pop/.23*Math.PI)*.12:0;
      const deck=actor.aboard?entities.find(e=>e.kind==='ship'&&e.id===actor.aboard):null;
      const washing=actor.respawnTime>0,washed=washing?Math.min(1,actor.washAge/1.2):0;
      const x=actor.x-washed*4,z=actor.y;
      const blend=parts.lastActor!==actor||Math.hypot(x-m.position.x,z-m.position.z)>2||washing?1:1-Math.exp(-24*dt);
      parts.lastActor=actor;m.position.x+=(x-m.position.x)*blend;m.position.z+=(z-m.position.z)*blend;
      m.position.y=Math.abs(Math.sin(actor.walk))*.055+(deck?.hp>0?.57:0)-washed*.55;
      m.visible=!washing||washed<1;m.rotation.z=-washed*.9;
      parts.body.scale.set(1-bounce*.35,1+bounce,1-bounce*.35);
      const desired=[Math.PI,Math.PI/2,0,-Math.PI/2][actor.dir];let delta=desired-m.rotation.y;delta=Math.atan2(Math.sin(delta),Math.cos(delta));m.rotation.y+=delta*Math.min(1,dt*15);
      parts.leftLeg.rotation.x=Math.sin(actor.walk)*.55;parts.rightLeg.rotation.x=-Math.sin(actor.walk)*.55;
      const raised=actor.held?-2.6:Math.sin(actor.walk)*.55;parts.leftArm.rotation.x=raised;parts.rightArm.rotation.x=actor.held?raised:-raised;
      if(parts.heldType!==actor.held?.type){clearChildren(parts.carry);parts.heldType=actor.held?.type;parts.carryObject=parts.heldType?prop(parts.heldType):null;if(parts.carryObject){parts.carryObject.scale.setScalar(.8);parts.carry.add(parts.carryObject);}}
      if(parts.carryObject)parts.carryObject.rotation.y=parts.heldType==='wall'?(1-(actor.held.dir||0))*Math.PI/2-m.rotation.y:0;
    }
    const washing=player.respawnTime>0,washed=washing?Math.min(1,player.washAge/1.2):0;
    washRing.visible=washing&&washed<1;washRing.position.set(player.x,.14,player.y);washRing.scale.setScalar(1+washed*3);washRing.material.opacity=(1-washed)*.8;
    let hi=0;highlights.forEach(m=>m.visible=false);
    function mark(x,y,color,alpha=.35){if(x<0||y<WORLD.minRow||x>=WORLD.cols||y>WORLD.maxRow)return;const m=highlights[hi++];if(!m)return;m.visible=true;m.position.set(x,state.phase==='high'?.14:.045,y);m.material.color.set(color);m.material.opacity=alpha;}
    for(let y=WORLD.minRow;y<=WORLD.maxRow;y++)for(let x=0;x<WORLD.cols;x++)if((player.held&&!washing||state.phase==='high')&&protectedAt(x,y))mark(x,y,'#168cff',state.phase==='high'?.3:.38);
    if(target&&state.mode==='play')mark(target.x,target.y,'#fff0ab',.4);
    if(player.held&&!washing&&!player.aboard&&state.mode==='play'){
      const [x,y]=placement,ok=data.canPlace??(x>=0&&y>=WORLD.minRow&&x<WORLD.cols&&y<=WORLD.maxRow&&!entities.some(e=>e.x===x&&e.y===y));mark(x,y,ok?'#168cff':'#e88476',.62);
      if(player.held.type==='wall'&&player.held.dir===1)for(let d=1;d<=3;d++)mark(x+d,y,'#168cff',.45);
    }
    renderer.render(scene,camera);
  }
  resize(W,H);return {draw,resize,project,movement};
}
