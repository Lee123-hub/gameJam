'use strict';
// Route effects share a clock and reusable geometry across preview, launch
// and replay. All transparent passes keep the runway's depth buffer intact.
function routeEffects(T){
  const time={value:0},power={value:1},cooling={value:0};
  const shared=`
    uniform float clockSec,voltage,chill;
    varying vec2 fxUV;
    float scramble(vec2 p){
      vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z);
    }
    float field(vec2 p){
      vec2 f=fract(p),a=floor(p);
      f=f*f*(3.-2.*f);
      return mix(mix(scramble(a),scramble(a+vec2(1.,0.)),f.x),
                 mix(scramble(a+vec2(0.,1.)),scramble(a+1.),f.x),f.y);
    }`;
  function paint(key,frag,vert='',transparent=false,extras={}){
    const m=new T.MeshBasicMaterial({side:T.DoubleSide,transparent,depthWrite:!transparent});
    m.customProgramCacheKey=()=>key;
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{clockSec:time,voltage:power,chill:cooling},extras);
      const declarations=Object.keys(extras).map(k=>'uniform float '+k+';').join('')+'\n';
      s.vertexShader=declarations+shared+'\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfxUV=uv;\n'+vert);
      s.fragmentShader=declarations+shared+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',
        '{\n'+frag+'\n}\n#include <opaque_fragment>');
    };
    return m;
  }
  const quad=new T.PlaneGeometry(1,1);
  const sheet=new T.PlaneGeometry(2,1,48,40);
  // Unwrap the top and the falling edge into one stream. The same molten
  // fissures and basalt rafts travel continuously over the rounded lip.
  const molten=paint('pool',`
    vec2 uv=fxUV;
    float tm=clockSec*.38;
    vec2 p=vec2(uv.x*5.36,uv.y*8.1+tm);
    float curl=field(p*.95+vec2(.18*tm,-.64*tm));
    float eddy=field(p*1.2+vec2(8.3,-tm));
    vec2 q=p+vec2(curl,eddy)*.9+field(4.1*p-tm)*.133+field(14.6*p+tm)*.059;
    vec2 cell=floor(q);
    float first=8.,second=8.,stone=0.;
    for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
      vec2 id=cell+vec2(float(a),float(b));
      vec2 seed=vec2(scramble(id),scramble(id+14.62));
      vec2 delta=(id-q)+.5+.39*sin(6.28*seed+tm*.43);
      float d=dot(delta,delta);
      if(d<first){second=first;first=d;stone=seed.x;}
      else second=min(second,d);
    }
    float fissure=sqrt(second)-sqrt(first);
    float grain=field(q*8.7)*.18+field(q*24.)*.06;
    float hot=1.-smoothstep(.016,.248,fissure+.071*grain);
    hot=clamp(hot*.81+curl*.52+.075*sin(tm*4.+eddy*9.)-.14,0.,1.);
    float basalt=smoothstep(.12,.235,fissure-.12*grain+.25*stone-.28*curl);
    vec3 rock=mix(vec3(.052,.008,.035),vec3(.39,.023,.036),grain+first*.47);
    vec3 lava=mix(vec3(.65,.014,.006),vec3(1.55,.165,.006),smoothstep(.0,.53,hot));
    lava=mix(lava,vec3(1.64,1.14,.16),smoothstep(.44,.993,hot));
    vec3 surface=mix(lava,rock,basalt);
    float lip=exp(-110.*abs(uv.y-.202));
    float rim=smoothstep(.44,.5,abs(uv.x-.5));
    surface+=vec3(1.05,.35,.04)*(lip*.59+rim*.85);
    surface*=.42+.58*smoothstep(0.,.132,uv.y);
    surface+=vec3(.496,.024,.006)*pow(1.-smoothstep(.015,.48,hot),3.)*grain;
    surface+=vec3(.94,.105,.018)*smoothstep(.6,1.,field(q*13.+tm))*.39;
    surface=mix(surface,vec3(.105,.045,.087),chill*.79);
    outgoingLight=surface;`,`
    float u=uv.x,v=uv.y,tm=clockSec;
    float crest=.039*sin(15.*u+13.*v+tm*2.2)+.025*sin(31.*u-21.*v+tm*3.1);
    float lip=smoothstep(.164,.236,v);
    transformed.y=-.061-.69*max(0.,1.-v/.206)+crest*(.4+lip*.62);
    transformed.z=1.441-3.57*max(0.,v-.20)+.018*cos(22.*u+tm*3.);
    transformed.z+=.038*sin((1.-lip)*3.14);`);
  // Heat haze at the back of the pool with flame tips breaking the surface.
  const corona=paint('flame',`
    vec2 p=fxUV;
    float t=clockSec, n=field(vec2(p.x*8.,p.y*2.8-t*1.94));
    float gust=field(vec2(p.x*15.+.51*n,3.3*p.y-3.63*t));
    float plume=pow(.57*n+.43*gust,2.4)*1.05;
    plume+=.139*field(vec2(p.x*29.,p.y*6.-5.*t))-.067;
    float e=smoothstep(-.038,.055,plume-p.y);
    float glow=pow(1.-p.y,3.)*(.5+n);
    outgoingLight=mix(vec3(1.28,.042,.007),vec3(1.45,.83,.026),e*pow(1.-p.y,2.));
    diffuseColor.a=(1.-chill)*smoothstep(0.,.18,min(p.x,1.-p.x))*clamp((.49*glow+e*.88),0.,1.);`,'',true);
  const fireflies=[];
  for(let k=0;k<54;k++)fireflies.push(quad.clone().translate(0,0,k));
  const cloud=T.mergeGeometries(fireflies,false);
  const embers=paint('embers',`
    vec2 v=fxUV-.5;
    float d=length(v);
    outgoingLight=mix(vec3(1.13,.085,.002),vec3(1.27,.99,.1),1.-smoothstep(.05,.24,d));
    diffuseColor.a=(1.-chill)*(1.-smoothstep(.11,.5,d));`,`
    float i=position.z;
    float seed=scramble(vec2(i,8.4));
    float rnd=scramble(vec2(i,2.2));
    float u=fract(clockSec*(.67+.64*seed)+i*.618);
    float spat=step(.73,rnd);
    float h=mix((.37+1.17*seed)*u,4.*u*(1.-u)*(.12+.52*seed),spat);
    vec2 sz=vec2(.055+.056*seed,.115+.093*rnd)*sin(3.14159*u);
    sz*=mix(.7,1.43,spat);
    transformed=vec3((scramble(vec2(i,.8))-.5)*1.79+sin(i+u*3.8)*.096+position.x*sz.x,
      h-.047+position.y*sz.y,(rnd-.5)*2.58);`,true);
  function layer(parent,g,m,x,y,z,w=1,h=1){
    const o=new T.Mesh(g,m);parent.add(o);
    o.position.set(x,y,z);o.scale.set(w,h,1);
    return o;
  }
  function lava(parent,r){
    layer(parent,sheet,molten,0,0,0,r);
    layer(parent,quad,corona,0,.503,-.94,r*2,1.22);
    const sparks=layer(parent,cloud,embers,0,0,0,r);
    sparks.frustumCulled=false;
  }
  // Each discharge is pinned to the two contacts. Branches share their
  // parent's displacement, diverging only after a short common path.
  function arcs(water,body=false){
    return paint(body?'body-spark':water?'live-pool':'live-gate',`
      vec2 p=fxUV;
      float t=clockSec,x=p.x,y=p.y;
      float live=${water?'1.':'voltage'};
      float u=min(x,1.-x);
      float spark=0.,glow=0.,core=0.,fork=0.;
      float bound=smoothstep(.0,.165,u);
      for(int k=0;k<3;k++){
        float row=float(k);
        float stepId=floor(9.*t+row*7.42);
        float phase=stepId*8.73+row;
        float anchor=.2+row*.30;
        float pulse=.66+.34*sin(13.1*t+row*4.9);
        float path=0.;
        for(int j=0;j<4;j++){
          float f=exp2(float(j))*5.;
          float p0=floor(x*f);
          float a=scramble(vec2(p0,phase+f)),b=scramble(vec2(p0+1.,phase+f));
          path+=(mix(a,b,fract(x*f))-.5)*1.16/f;
        }
        float mid=anchor+bound*(path+.055*sin(x*5.+t*4.+phase));
        float d=abs(y-mid);
        float aa=clamp(fwidth(y)*.63,.0015,.012);
        float sw=(.005+.0045*pulse)*live;
        core=max(core,1.-smoothstep(sw-aa,sw+aa,d));
        float start=.13+.39*scramble(vec2(row,phase));
        float branch=(x-start)*(.38+.25*pulse)*(k==1?-1.:1.);
        float forkDist=abs((y-mid)-branch);
        float reach=smoothstep(.0,.05,x-start)*(1.-smoothstep(.08,.27,x-start));
        fork=max(fork,(1.-smoothstep(.001,.005+aa,forkDist))*reach);
        glow+=pulse*(.81*exp(-d*36.)+.46*exp(-d*12.));
        spark+=exp(-length(vec2(u*.89,y-anchor))*29.)*(.94+.46*pulse);
      }
      float powerGlow=clamp(glow+spark,0.,1.);
      vec3 fieldColor=mix(vec3(.13,.05,.62),vec3(.075,.39,1.32),powerGlow);
      fieldColor=mix(fieldColor,vec3(.51,1.19,1.51),smoothstep(.68,1.43,glow+spark));
      outgoingLight=mix(fieldColor,vec3(1.5,1.58,1.72),max(core,fork));
      float glass=${water?'0.':'.18+.23*exp(-u*7.)'};
      diffuseColor.a=live*min(1.,glass+glow+spark+.69*core+fork)*smoothstep(.0,.07,min(y,1.-y))
        *${body?'smoothstep(.0,.22,u)*(1.-smoothstep(.34,.55,length(p-.5)))':water?'smoothstep(.0,.04,u)':'1.'};
    `,'',true);
  }
  const current=arcs(false),charged=arcs(true);
  // Ionized pinpoints and stray sparks at the six contacts.
  const discharge=paint('contacts',`
    vec2 d=abs(fxUV-.5);
    float k=1.-smoothstep(.02,.48,length(d));
    float shine=(1.-smoothstep(0.,.04,min(d.x,d.y)))*k;
    outgoingLight=mix(vec3(.058,.26,1.4),vec3(1.2,1.46,1.55),k*k+shine);
    diffuseColor.a=voltage*min(1.,k*k+shine);`,`
    float i=position.z,row=mod(i,3.);
    float s=mod(floor(i/3.),2.)*2.-1.;
    float f=scramble(vec2(i,6.13));
    float u=fract(clockSec*(1.23+1.13*f)+f*17.);
    float a=f*33.+floor(clockSec*3.)*.77;
    float flash=step(i,5.5);
    float r=(1.-flash)*(.13+.12*f)*u;
    float brightness=.78+.22*sin(clockSec*21.+i);
    float scale=mix((.068+.063*f)*sin(u*3.14159),.37*brightness,flash);
    transformed=vec3(position.x*scale+s*(.486-r),
      .615*(row-1.)+position.y*scale+r*sin(a)*1.61,.12+r*cos(a));`,true);
  function field(parent,w){
    const z=.84;
    const grid=layer(parent,quad,current,0,1.15,.056,Math.hypot(w,z)*2,2.05);
    grid.rotation.y=-Math.atan2(z,w);
    const ions=layer(parent,cloud,discharge,0,1.15,.076,Math.hypot(w,z)*2);
    ions.rotation.y=grid.rotation.y;ions.frustumCulled=false;
    return grid;
  }
  function liveWater(parent,r){
    const net=layer(parent,quad,charged,0,-.01,0,2*r,2.81);
    net.rotation.x=-Math.PI*.45;
    return net;
  }
  function jolt(parent){
    const electric=layer(parent,quad,arcs(true,true),0,.867,.842,2.32,1.75);
    electric.rotation.z=-.32;
    return electric;
  }
  // The front face samples the same water line as the surface. The flow
  // accelerates into a whirlpool while Cloyster drains the channel.
  const drain={value:0};
  function tide(electric){
    return paint(electric?'plasma-water':'water',`
      float t=clockSec;
      vec2 uv=fxUV;
      float v=uv.y;
      float bank=min(uv.x,1.-uv.x);
      vec2 p=vec2(uv.x-.5,(v-.603)*1.21);
      float r=length(p),ang=atan(p.y,p.x);
      float spin=drain*(.32/(.08+r)+t*3.6);
      p=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p;
      // Large moving patches of reflected sky, with a few short pearl highlights.
      vec2 q=p*4.5;
      float swell=field(q*.83+vec2(.29*t,-.34*t));
      q+=vec2(swell,field(q*.81+.29*t))*.8;
      float light=sin(q.x*3.2+t)+sin(q.y*3.5-.88*t)+.56*sin(dot(q,vec2(4.,3.1))-.75*t);
      float clear=field(q*.49-.18*t);
      float aa=min(.35,fwidth(light)*.56);
      float caustic=1.-smoothstep(.07,.29+aa,abs(light));
      float foam=1.-smoothstep(.008,.035,bank+.012*sin(v*29.+t*2.3));
      float ripples=0.;
      for(int k=0;k<3;k++){
        float id=float(k);
        vec2 centre=vec2(.285*cos(3.5*id),.23*sin(4.1*id));
        float life=fract(t*.61+.35*id);
        float d=length(p-centre)-.20*life;
        float arc=.58+.42*cos((p.x-centre.x)*23.+t*2.);
        ripples+=(1.-smoothstep(.004,.013,abs(d)))*sin(3.14*life)*arc;
      }
      vec3 deep=${electric?'vec3(.18,.16,.57)':'vec3(.054,.334,.69)'};
      vec3 blue=${electric?'vec3(.41,.35,.96)':'vec3(.077,.652,.94)'};
      vec3 crest=${electric?'vec3(.69,.60,1.)':'vec3(.26,.925,.92)'};
      vec3 pearl=vec3(.92,1.,1.);
      float facets=.39*clear+.29*smoothstep(.27,.37,clear)+.32*smoothstep(.61,.75,swell);
      vec3 top=mix(blue,crest,facets);
      top=mix(top,deep,.20*smoothstep(.15,.40,light));
      top=mix(top,pearl,.31*caustic+.22*smoothstep(.72,.84,swell));
      float glimmer=sin(q.y*6.1+q.x*.77+t*1.13);
      top=mix(top,pearl,.82*smoothstep(.74,.96,glimmer)*smoothstep(.56,.72,clear));
      top=mix(top,pearl,clamp(.85*ripples+.72*foam,0.,1.));
      float spiral=pow(.5+.5*sin(ang*4.+35.*r+11.*t),6.);
      top=mix(top,deep,drain*exp(-r*6.));
      top=mix(top,pearl,drain*spiral*exp(-r*2.));
      // Side glazing, softly layered depth and small pearly bubbles.
      float h=clamp(v/.20,0.,1.);
      float depth=h+.095*sin(13.*uv.x+t*2.1)+.056*sin(21.*uv.x-t*1.4);
      vec3 front=mix(deep,blue,.02+.50*h+.24*smoothstep(.27,.39,depth));
      front=mix(front,crest,.41*smoothstep(.61,.69,depth)+.12*h);
      float reflection=fract(uv.x*3.3-h*.12+.045*sin(t*1.8));
      front=mix(front,pearl,.10*(1.-smoothstep(.04,.064,abs(reflection-.32)))+.05*caustic);
      for(int i=0;i<2;i++){
        float j=float(i);
        vec2 grid=vec2(uv.x*7.+sin(t*1.34+j*3.)*.13+j*3.37,h*1.16-t*(.41+j*.24));
        grid.y+=scramble(vec2(floor(grid.x),4.+j));
        float value=scramble(floor(grid)+j);
        vec2 delta=(fract(grid)-.5)*vec2(.92,1.);
        float radius=.063+.085*value;
        float dist=length(delta);
        float edge=1.-smoothstep(radius-.018,radius+.025,dist);
        float glint=1.-smoothstep(.017,.064,length(delta-vec2(-.033,.042)));
        float shine=.16+.64*smoothstep(radius-.051,radius,dist)+.74*glint;
        front=mix(front,pearl,step(.36,value)*edge*shine*smoothstep(.17,.38,h)*(1.-smoothstep(.76,.99,h)));
      }
      float lip=.20+.006*sin(uv.x*22.-t*2.4);
      outgoingLight=mix(front,top,smoothstep(lip-.008,lip+.008,v));
      outgoingLight=mix(outgoingLight,pearl,.89*(1.-smoothstep(.003,.016,abs(v-lip))));
    `,`
      float t=clockSec;
      float x=uv.x,v=uv.y,z=1.47-3.68*max(v-.2,0.);
      float h=sin(12.*x+z*3.2+t*2.65)*.043+sin(24.*x-z*6.-t*2.1)*.021;
      float d=length(vec2(x-.5,z*.34));
      transformed.z=z+.021*cos(t*2.+x*18.);
      transformed.y=mix(-.635,-.077+h,clamp(v/.2,0.,1.));
      transformed.y-=drain*(.21+.36*exp(-d*8.))*smoothstep(.07,.21,v);`,false,{drain});
  }
  const water=tide(false),amethyst=tide(true);
  function pool(parent,r,electric){
    layer(parent,sheet,electric?amethyst:water,0,0,0,r);
    if(electric)parent.userData.arcs=liveWater(parent,r);
  }
  return {time,power,cooling,lava,field,pool,jolt,paint,drain};
}
