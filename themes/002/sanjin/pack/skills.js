'use strict';
// Everything in this pool is a function of distance or impact time. No timers
// or hidden particle state: replay and scrubbing have the same contact frame.
function createSkills(T,scene,body,cases,fx,geology){
  const {PI,sin,cos,abs,exp}=Math;
  const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>clamp(n)**2*(3-2*clamp(n));
  const pool=[],plane=geology.plane,orb=new T.SphereGeometry(1,14,10);
  const sphere=new T.SphereGeometry(1,64,40);
  const ring=new T.TorusGeometry(1,.021,7,66);
  const group=(parent=scene)=>{const o=new T.Group();parent.add(o);pool.push(o);return o};
  const basic=(color,soft=false)=>new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,map:soft?geology.blur:null,side:T.DoubleSide});
  function mesh(p,g,m){
    const o=new T.Mesh(g,m);p.add(o);o.frustumCulled=false;
    return o;
  }
  function place(o,x,y,z,w,h=w,d=w){
    o.position.set(x,y,z);o.scale.set(w,h,d);
  }
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  function sprite(p,color){return mesh(p,plane,basic(color,true))}
  function band(p,paint,n=46){
    const g=new T.PlaneGeometry(1,1,n,1);
    const o=mesh(p,g,paint.isMaterial?paint:basic(paint)),v=g.attributes.position;
    o.trace=(path,width)=>{
      let last=path(0);
      for(let j=0;j<=n;j++){
        const u=j/n,pt=path(u),next=path(Math.min(1,(j+1)/n));
        const dx=next[0]-last[0],dy=next[1]-last[1];
        const f=width*Math.pow(Math.max(0,sin(PI*u)),.54)/(Math.hypot(dx,dy)||1);
        v.setXYZ(j,pt[0]-dy*f,pt[1]+dx*f,pt[2]);
        v.setXYZ(j+n+1,pt[0]+dy*f,pt[1]-dx*f,pt[2]);
        last=pt;
      }
      v.needsUpdate=true;
    };
    return o;
  }
  // A refractive-looking shell for the float and a separate tiled energy
  // shield for heat. View-space normals keep the reflections above the case.
  function shell(red){
    const parent=group(body);
    const mat=fx.paint(red?'heat-screen':'float-film',`
      vec3 n=normalize(shellNormal);
      float rim=1.-abs(n.z);
      float fresnel=pow(rim,1.45);
      float key=pow(max(dot(n,normalize(vec3(-.48,.74,.6))),0.),42.);
      float gleam=pow(max(dot(n,normalize(vec3(.64,-.67,.5))),0.),30.);
      float band=sin(17.*n.y+clockSec*1.9+n.x*4.);
      ${red?`
        vec2 p=fxUV*vec2(26.,13.)+vec2(0.,-.34*clockSec);
        vec2 grid=vec2(1.,1.732);
        vec2 a=mod(p,grid)-.5*grid,b=mod(p-.5*grid,grid)-.5*grid;
        vec2 h=abs(dot(a,a)<dot(b,b)?a:b);
        float edge=smoothstep(.447,.499,max(dot(h,vec2(.5,.866)),h.x));
        float line=edge*(.45+.35*sin(n.y*7.-clockSec*4.)+.2*n.x);
        outgoingLight=mix(vec3(1.,.004,.014),vec3(1.3,.19,.009),fresnel+.31*line);
        outgoingLight+=vec3(1.,.61,.075)*(key+line*.62+pow(fresnel,4.));
        diffuseColor.a*=.134+.87*fresnel+.46*line+.38*key;
      `:`
        vec3 pearl=mix(vec3(.005,.56,1.),vec3(.98,.5,1.),.44+.42*band);
        outgoingLight=mix(vec3(.13,.82,1.),pearl,.76)+vec3(.69,.94,1.)*(key+gleam+pow(rim,3.));
        diffuseColor.a*=.095+1.12*fresnel+.91*key+.86*gleam+.045*band;
      `}`,'',true);
    const compile=mat.onBeforeCompile;
    mat.onBeforeCompile=s=>{
      compile(s);
      s.vertexShader='varying vec3 shellNormal;\n'+s.vertexShader.replace('fxUV=uv;','fxUV=uv; shellNormal=normalMatrix*normal;');
      s.fragmentShader='varying vec3 shellNormal;\n'+s.fragmentShader;
    };
    mat.side=0;
    const globe=mesh(parent,sphere,mat);
    const rim=mesh(parent,ring,basic(red?0xff3f30:0x45bcff));
    const glints=many(4,i=>band(parent,red?(i%2?0xffb131:0xfff3ac):(i%2?0x88ffff:0xffffff)));
    const beads=many(11,i=>mesh(parent,red?geology.chips[i%6]:orb,basic(red?0xffbe26:0xc6faff)));
    return (t,strength)=>{
      parent.visible=true;
      const swell=1+.018*sin(t*5.2);
      place(parent,0,1.004,.081,1.208*swell,1.227/swell,1.147);
      globe.material.opacity=strength;
      rim.material.opacity=strength;
      rim.rotation.x=-.18;
      glints.forEach((o,i)=>{
        const a=[1.79,3.4,-.87,.21][i]+.046*sin(t*2+i);
        const radius=i%2?.962:.896;
        o.trace(u=>{
          const v=a+u*(i%2?1.34:.71);
          return [radius*cos(v),radius*sin(v),Math.sqrt(1-radius*radius)+.024];
        },i%2?.018:.029);
        o.material.opacity=strength;
      });
      beads.forEach((o,i)=>{
        const u=(i*.619+t*.51)%1,b=i%2?1:-1;
        const y=1.94*u-.94;
        const k=(.024+.017*sin(i*3.42))*sin(PI*u);
        place(o,b*(.11+Math.sqrt(1-y*y)),y,.12*cos(7*i),k,red?2.4*k:k,k);
        o.rotation.z=t+i;o.material.opacity=.95*strength;
      });
      parent.scale.multiplyScalar(.93+.07*strength);
    };
  }
  const heat=shell(true),bubble=shell(false);
  // A studded tread turns with each near-side wheel. Dust and ice are
  // thrown backwards from the contact patch, close to the road.
  const traction=group(body);
  const treads=many(2,()=>{
    const g=new T.Group();traction.add(g);
    mesh(g,new T.TorusGeometry(.115,.021,6,28),basic(0x29537b));
    for(let i=0;i<9;i++){
      const a=2*PI*i/9;
      const lug=mesh(g,orb,basic(0xffc429));
      place(lug,.131*cos(a),.131*sin(a),0,.026,.019,.044);
      lug.rotation.z=a;
    }
    return g;
  });
  const grit=many(18,i=>mesh(traction,geology.chips[i%6],basic(0xffffff)));
  function grip(grade,t,f,ice){
    traction.visible=true;
    const wheels=cases[grade].wheels;
    treads.forEach((g,i)=>{
      const w=wheels[2*i+1];
      place(g,w.position.x,w.position.y,w.position.z+.078,f);
      g.rotation.z=w.rotation.z;
    });
    grit.forEach((o,i)=>{
      const u=(t*2.91+i*.619)%1,w=wheels[1+2*(i%2)],k=.041*f*sin(PI*u);
      place(o,w.position.x-.073-u*(.54+.27*cos(9*i)),.034+.91*u*(1-u),w.position.z+.18+.13*sin(7*i),k,k*.63,k);
      o.rotation.z=9*u+i;
      o.material.color.set(ice?(i%3?0xf2ffff:0x36aeff):i%3?0xffc451:0xa98e81);
    });
  }
  const scorched=group(body);
  const wheelGlow=many(2,()=>[sprite(scorched,0xff2800),mesh(scorched,ring,basic(0xffb527)),sprite(scorched,0xff4200)]);
  const puffs=many(14,()=>sprite(scorched,0x797383));
  function overheat(grade,t,f){
    scorched.visible=true;
    const wheels=cases[grade].wheels;
    const hot=clamp(.42+f*2.1);
    for(let i=0;i<2;i++){
      const [glow,rim,fire]=wheelGlow[i],pos=wheels[i*2+1].position;
      const x=pos.x,y=pos.y,z=pos.z+.133;
      place(glow,x,y,z,.595);place(rim,x,y,z+.01,.105);place(fire,x,y,z+.025,.25);
      glow.material.opacity=.93*hot;rim.material.opacity=hot;fire.material.opacity=hot;
      wheels[i*2+1].children[0].material.emissive.setRGB(hot*1.56,.018,.001);
    }
    puffs.forEach((o,i)=>{
      const u=(t*1.56+i*.315)%1,side=i%2?1:-1;
      place(o,side*(.46+.26*u)+.082*cos(11*u+i),.16+u*.86,.631,.10+.36*u);
      o.material.opacity=.78*hot*sin(u*PI);
    });
  }
  // The wheel hubs have their own emission; the shell remains mint green.
  for(const c of cases)for(const j of [1,3]){
    const hub=c.wheels[j].children[0];
    hub.material=hub.material.clone();
  }
  const fogCase={value:0},fogGate={value:0};
  function fogMaterial(mat,amount,key){
    const base=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=>key;
    mat.onBeforeCompile=shader=>{
      base(shader);
      Object.assign(shader.uniforms,{vaporAmount:amount,fogClock:fx.time});
      shader.vertexShader='varying vec3 fogCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfogCoord=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='uniform float vaporAmount,fogClock;varying vec3 fogCoord;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(vaporAmount>0.){
          vec3 q=fogCoord;
          float f=.5+.18*sin(q.x*12.+fogClock*3.)+.19*cos(15.*q.y-8.*fogClock)+.09*sin((q.x+q.y)*22.);
          if(f<vaporAmount) discard;
          outgoingLight=mix(outgoingLight,vec3(.8,.61,1.),smoothstep(.0,.5,vaporAmount));
        }
        #include <opaque_fragment>`);
    };
    return mat;
  }
  const portal=fogMaterial(enamel({vertexColors:true}),fogGate,'vapor-door');
  for(const c of cases){
    const all=new Set();
    c.root.traverse(o=>{if(o.isMesh)all.add(o.material)});
    for(const m of all)fogMaterial(m,fogCase,'vapor-case');
  }
  const mist=group();
  const wispMaterial=fx.paint('vapor',`
    vec2 p=fxUV-.5;
    float t=clockSec;
    vec2 q=vec2(p.x+sin(7.*p.y+t*1.7)*.082,p.y-.29*t);
    float n=field(4.*q)*.43+field(8.*q-t*.3)*.29+field(19.*q)*.17;
    float cloud=smoothstep(.02,.36,n+.2-length(p)*1.53);
    outgoingLight=mix(vec3(.30,.105,.72),vec3(1.,.96,1.),smoothstep(.13,.73,n-p.y*.19));
    diffuseColor.a*=cloud*.69*(1.-smoothstep(.36,.51,length(p)));`,'',true);
  const wisps=many(19,()=>mesh(mist,plane,wispMaterial));
  const swirl=many(5,i=>band(mist,i%2?0x8154f1:0xf6eeff));
  function vapor(s,x,t,pass){
    mist.visible=true;
    fogCase.value=smooth(pass*1.18);
    fogGate.value=pass*.96;
    wispMaterial.opacity=pass;
    wisps.forEach((o,i)=>{
      const k=i%2,u=(i*.61+t*.62)%1;
      const size=(1.32+.71*sin(i*7.32)**2)*(.75+.34*sin(PI*u));
      place(o,(k?s.x:x)+sin(i*4.72+t*1.32)*(.84+.23*u),.39+u*1.97+.14*cos(i+t*2.8),
        sin(i*7.7)+.92,size,size*(.8+.17*cos(i*5)),1);
      o.rotation.z=i+.45*sin(t*1.21+i);
    });
    swirl.forEach((o,i)=>{
      o.trace(u=>{
        const a=u*4.1+i*4.17+t*4.5;
        return [x+1.38*cos(a),.23+i*.37+.67*u,.1+1.19*sin(a)];
      },.043);
      o.material.opacity=pass*.79;
    });
  }
  const whirlwind=group();
  const drafts=many(7,i=>band(whirlwind,i%2?0xffffff:0x41e9d5));
  const leaves=many(15,i=>mesh(whirlwind,orb,basic(i%2?0x38caab:0xffff96)));
  function breeze(x,t,f){
    whirlwind.visible=true;
    drafts.forEach((o,i)=>{
      const h=(t*.65+i*.16)%1;
      o.trace(u=>{
        const angle=u*5.6-t*7+i*2.33,r=1.38-.42*h;
        return [x+r*cos(angle),.09+1.27*h+.56*u,.07+r*sin(angle)];
      },i%2?.04:.027);
      o.material.opacity=f*(1-h*h);
    });
    leaves.forEach((o,i)=>{
      const u=(t*.89+.479*i)%1,a=u*7+i*3.35;
      place(o,x+1.37*cos(a),.06+u*1.97,1.17*sin(a),.117*sin(PI*u),.036,.022);
      o.rotation.set(a*.3,t*3,cos(2*a)*.81);o.material.opacity=f;
    });
  }
  const siphon=group();
  const current=fx.paint('pool-ribbon',`
    float u=fxUV.x,v=fxUV.y;
    float light=sin(u*26.-clockSec*12.+v*3.);
    float edge=smoothstep(.65,.95,abs(v*2.-1.));
    vec3 water=mix(vec3(.054,.36,.72),vec3(.19,.91,.93),.26+.36*v+.19*light);
    float shine=smoothstep(.80,.99,light)*.48+.46*edge+.4*pow(1.-abs(v-.75),18.);
    outgoingLight=mix(water,vec3(.94,1.,1.),clamp(shine,0.,1.));
    diffuseColor.a*=.88;`,'',true);
  const streams=many(6,i=>band(siphon,i%3===2?0xf1ffff:current,74));
  const droplet=enamel({color:0x65d2f3,transparent:true,opacity:.86,depthWrite:false});
  const drops=many(27,i=>mesh(siphon,orb,i%2?droplet:basic(0xceffff)));
  const mouth=sprite(siphon,0x47bfff);
  function absorb(s,x,t,phase){
    siphon.visible=true;
    const life=smooth(phase*5)*(1-smooth((phase-.72)/.28));
    function spout(u,i){
      const a=i*2.58+u*9.7-t*8,r=(1-u)**1.72*(.93+.17*sin(i*5));
      return [s.x+(x+.46-s.x)*u+r*cos(a),-.14+1.18*u+sin(PI*u)*1.05+.21*r*sin(a),.74*u+r*sin(a)];
    }
    streams.forEach((o,i)=>{
      o.trace(u=>spout(u,i),(i%3===2?.035:.143-i*.014)*life);o.material.opacity=.92*life;
    });
    drops.forEach((o,i)=>{
      const u=(i*.612+t*1.56)%1,k=(.041+.046*sin(i)**2)*life;
      const v=spout(u,i*3);
      place(o,v[0]+.21*sin(i),v[1]+.23*cos(5*i),v[2],k,k*1.48,k);
      o.rotation.z=u*PI;
    });
    place(mouth,x+.46,1.08,.81,1.02*life);
  }
  const sonic=group();
  const fronts=many(8,i=>mesh(sonic,ring,basic(i%2?0xc946ff:0x705dfd)));
  const waves=many(3,i=>band(sonic,i===1?0xffdbff:0xb23dff,82));
  function resonate(s,x,t,f){
    sonic.visible=true;
    const to=s.x+.41,from=Math.min(x+.54,to-.9);
    fronts.forEach((o,i)=>{
      const u=(t*1.86+Math.floor(i*.5)*.25)%1,r=.21+u*1.25+i%2*.046;
      place(o,from+u*(to-from),1.18,.36,r,r,1);
      o.rotation.y=1.21;o.material.opacity=f*sin(PI*u)**.56;
    });
    waves.forEach((o,i)=>{
      o.trace(u=>[from+u*(to-from),1.24+(.085+.245*u)*sin(37.*u-23*t+i*.69),.59+.23*i],i===1?.041:.025);
      o.material.opacity=f;
    });
  }
  const blaze=group();
  const fire=fx.paint('flame-trail',`
    vec2 p=fxUV;
    float tm=clockSec*1.9;
    float turbulence=field(vec2(p.x*5.1,p.y*3.5-tm*2.));
    float x=p.x-.5+.19*(turbulence-.5)+.076*sin(p.y*8.-tm*3.)*p.y;
    float tongue=field(vec2(x*8.7,p.y*3.4-tm*2.7))*.5+turbulence*.5;
    float fire=.58-abs(x)*1.24-.58*p.y+(tongue-.53)*.74;
    float core=smoothstep(-.06,.34,fire);
    outgoingLight=mix(vec3(1.03,.014,.001),vec3(1.54,.48,.003),core);
    outgoingLight=mix(outgoingLight,vec3(2.1,1.53,.39),smoothstep(.24,.5,fire));
    diffuseColor.a*=smoothstep(-.095,.026,fire)*smoothstep(0.,.18,p.y)*smoothstep(.0,.16,min(p.x,1.-p.x))*(1.-smoothstep(.68,1.,p.y));`,'',true);
  const flames=many(17,()=>mesh(blaze,plane,fire));
  const ashes=many(35,i=>mesh(blaze,orb,basic(i%2?0xff6d0b:0xffd34b)));
  function burn(s,x,t,melt){
    blaze.visible=true;
    const delta=x-s.x;
    const front=Math.min(s.x+s.r,x-.19);
    const intensity=melt?smooth((delta+s.r+1.86)/.88)*(1-smooth((delta+.92)/1.76)):1;
    const from=x+.62;
    flames.forEach((o,i)=>{
      const u=i/16;
      if(melt){
        if(i<6){
          const jet=intensity*(1-smooth((delta+s.r+.22)/1.02));
          const f=i/6;
          place(o,from+(s.x-from)*f,1.13+.16*sin(f*8+t*11),.68,(.54+f*.85)*jet,1.47*jet);
          o.rotation.z=-1.34+.23*sin(i*9+t*4);
        }else{
          const px=s.x+sin(i*7.2)*.86;
          const life=intensity*(1-smooth((x-px+1.14)/.98));
          const h=(2.03+.62*cos(i*2.3+t*6.))*life;
          place(o,px,.49*h+.1+.12*sin(i*3.4+t*5),i%3?1.05:.27,1.08*life,h);
          o.rotation.z=.16*sin(t*5+i);
        }
      }else{
        const px=s.x+s.r*(2*u-1),age=x-px;
        const life=smooth((age-.15)/.38)*(1-smooth((age-1.17)/.97));
        const h=(.94+.54*cos(i*73+t*4)**2)*life;
        place(o,px,h*.43-.09,sin(i*2.4)*.59,.84*life,h);
        o.rotation.z=.25+.18*cos(i*8.+t*6);
      }
    });
    ashes.forEach((o,i)=>{
      const u=(i*.327+t*1.48)%1;
      const px=melt?s.x+sin(i*7)*1.13:front-1.45*(.5+.5*cos(i*53));
      const age=x-px,life=melt?intensity:(px<s.x-s.r?0:smooth(age/.66)*(1-smooth((age-1.)/1.32)));
      const size=(.019+.023*(i%3)/2)*sin(PI*u)*life;
      place(o,px+.27*sin(i+u*6),u*(melt?3.31:1.49),1.03+sin(i*7)*.55,size,size*2.1,size);
    });
  }
  const hit=group();
  const flash=sprite(hit,0xfff6b4);
  const rays=many(18,i=>mesh(hit,orb,basic(i%3?0xffcd31:0xfffff1)));
  const chips=many(22,i=>mesh(hit,geology.chips[i%6],basic(0xffffff)));
  function collision(s,f,crystal){
    hit.visible=true;
    const cx=s.x+s.impact.x,cy=s.impact.y;
    const shock=1-smooth(f/.4);
    place(flash,cx,cy,1.33,1.81*shock);
    flash.material.color.set(crystal?0xf9e6ff:0xffef92);
    rays.forEach((o,i)=>{
      const a=i*2.4,r=.21+f*(1.7+cos(i*2.7));
      const size=shock*(.155+.125*cos(i*8)**2);
      o.material.color.set(i%3===0?0xffffff:crystal?0x56ddff:0xffbe17);
      place(o,cx+cos(a)*r,cy+sin(a)*r,1.29,size,.034*shock,.036*shock);
      o.rotation.z=a;
    });
    chips.forEach((o,i)=>{
      const u=clamp(f*(.98+.46*sin(i*7)**2)),k=sin(PI*Math.sqrt(u))*(.062+.067*cos(i*18)**2);
      place(o,cx-u*(.61+sin(i*5)*1.34),cy+u*(1.93+2.76*cos(i*1.5))-5.44*u*u,.88+sin(8*i)*u,k,k*(crystal?1.92:.83),k);
      o.visible=o.position.y>.046;
      o.material.color.set(crystal?[0x996aff,0x95e3ff,0xf3baff][i%3]:[0x5e7191,0x889ec7,0xffb256][i%3]);
      o.rotation.set(u*8+i,2*i,u*12+i);
    });
  }
  function reset(){
    pool.forEach(g=>g.visible=false);
    fogGate.value=fogCase.value=fx.drain.value=0;
    for(const c of cases)for(const j of [1,3])c.wheels[j].children[0].material.emissive.setRGB(0,0,0);
  }
  return {heat,bubble,grip,vapor,breeze,absorb,resonate,burn,overheat,collision,portal,reset,fogCase};
}
