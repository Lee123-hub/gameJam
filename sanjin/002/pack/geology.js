'use strict';
// Original rock formations, cut in local coordinates. Every loose piece carries
// its part of the unbroken strata with it when the wall breaks apart.
function createGeology(T){
  let seed=7431;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const {sin,cos,PI}=Math;
  function slate(){
    const canvas=document.createElement('canvas'),size=512;
    canvas.height=canvas.width=size;
    const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(size,size);
    const noise=Float32Array.from({length:65536},()=>rnd()-.5);
    function sample(x,y){
      const i=Math.floor(x),j=Math.floor(y);
      const f=x-i,g=y-j,k=(a,b)=>noise[(a&255)+256*(b&255)];
      return (1-g)*(k(i,j)*(1-f)+k(i+1,j)*f)+g*(k(i,j+1)*(1-f)+k(i+1,j+1)*f);
    }
    for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++){
      const bed=y+x*.43+18*sample(x/98,y/68)+4*sample(x/16,y/20);
      const split=sample(x/110,bed/6),grain=sample(x/17,bed/2.1);
      const vein=sin(bed*.098+1.4*sample(x/120,y/65));
      const tone=11*grain+10*(rnd()-.5)+25*split+20*sample(x/62,bed/34)+
        (vein>.45?10:-8)+(vein<-.98?18:0);
      pixels.data[i++]=132+tone;
      pixels.data[i++]=151+tone;
      pixels.data[i++]=184+tone*.91;
      pixels.data[i++]=255;
    }
    ctx.putImageData(pixels,0,0);
    // Thin lit lips beside dark crevices, with occasional seams of pyrite.
    function fault(x,y,angle,count,thick,gold){
      let points=[[x,y]];
      for(let k=0;k<count;k++){
        const a=angle+(rnd()-.5)*1.21,l=6+rnd()*25;
        x+=l*cos(a);y+=l*sin(a);
        points.push([x,y]);
        if(thick>2&&rnd()<.27)fault(x,y,a+1.3,3,1,false);
      }
      ctx.lineJoin='bevel';
      for(const [shift,width,color] of [[2,thick+1,'#deeeff91'],[0,thick,'#28344fc4'],[0,thick*.65,'#ffce70']]){
        if(!gold&&shift===0&&width<thick)continue;
        ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]+shift);
        for(const [px,py] of points.slice(1))ctx.lineTo(px,py+shift);
        ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
      }
    }
    for(let i=0;i<29;i++)fault(rnd()*470,rnd()*480,i%3?-.43:1.85,3+6*rnd(),1+rnd()*2.2,false);
    fault(43,348,-.48,20,5,true);fault(207,153,-.3,11,3,true);
    for(let i=0;i<200;i++){
      const x=rnd()*512,y=rnd()*512,r=.6+rnd()*3;
      ctx.fillStyle=i%8?'#25395355':'#fff3c3';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-r,y+r);ctx.lineTo(x+2*r,y);ctx.fill();
    }
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
    return map;
  }
  const stone=new T.MeshLambertMaterial({map:slate(),vertexColors:true,side:T.DoubleSide});
  // The joint attribute follows the lips of the actual cut, not the screen.
  const heat={value:0};
  const fracture=stone.clone();
  fracture.onBeforeCompile=shader=>{
    shader.uniforms.heat=heat;
    shader.vertexShader='attribute float joint; varying float seam;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nseam=joint;');
    shader.fragmentShader='uniform float heat; varying float seam;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge = smoothstep(.31,.83,seam);
      outgoingLight += heat * (vec3(2.9,1.4,.36)*edge + vec3(.53,.21,.04)*seam + vec3(.13,.056,.01));
      #include <opaque_fragment>`);
  };
  const quartz=enamel({vertexColors:true,side:T.DoubleSide});
  function builder(origin){
    const xyz=[],uv=[],rgb=[],joint=[];
    function face(a,b,c,col){
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
      const nx=Math.abs(dy*(c[2]-a[2])-dz*(c[1]-a[1]));
      const ny=Math.abs(dz*(c[0]-a[0])-dx*(c[2]-a[2]));
      const nz=Math.abs(dx*(c[1]-a[1])-dy*(c[0]-a[0]));
      for(const p of [a,b,c]){
        xyz.push(p[0]-origin[0],p[1]-origin[1],p[2]-origin[2]);
        // Project steep side faces along their dominant normal to avoid
        // dragging the grain into stripes on tumbling blocks.
        const u=nx>Math.max(nz,ny)?p[2]:p[0],v=ny>Math.max(nz,nx)?p[2]:p[1];
        uv.push(.47+u*.36,.055+v*.36);
        joint.push(p[4]||0);
        const f=p[3]??1;
        rgb.push(col[0]*f,col[1]*f,col[2]*f);
      }
    }
    function finish(){
      const g=new T.BufferGeometry();
      for(const [k,data,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3],['joint',joint,1]])
        g.setAttribute(k,new T.Float32BufferAttribute(data,n));
      g.computeVertexNormals();
      return g;
    }
    return {face,finish};
  }
  const average=(points,axis)=>points.reduce((a,p)=>a+p[axis],0)/points.length;
  // Split a silhouette along an oblique joint and retain both matching edges.
  function split(points,m,d){
    const halves=[[],[]],height=p=>p[1]-m*p[0]-d;
    points.forEach((p,i)=>{
      const q=points[(i+1)%points.length],a=height(p),b=height(q);
      halves[a>0?1:0].push(p);
      if(a*b<0){
        const r=a/(a-b),edge=[p[0]+r*(q[0]-p[0]),p[1]+r*(q[1]-p[1])];
        halves.forEach(h=>h.push(edge));
      }
    });
    return halves.filter(h=>h.length>=3);
  }
  function boulder(poly,z,depth,light){
    const x=average(poly,0),y=average(poly,1),center=[x,y,z];
    const {face,finish}=builder(center);
    const ring=(radius,h,scatter,ao,seam=0)=>poly.map(([px,py])=>{
      const r=radius+rnd()*scatter;
      return [x+r*(px-x),y+r*(py-y),z+depth*(h+.12*rnd()),ao,seam];
    });
    const back=ring(.78,-.55,.19,.84,.19),rim=ring(1.001,.113,.018,.43,1);
    const lip=ring(.83,.358,.119,1,.11),front=ring(.52,.51,.3,1);
    const peak=[x-.024,y+.038,z+.62*depth,1];
    const tint=f=>[light*f,light*f,light*f*(.98+.06*rnd())];
    function band(a,b,i,j,v){
      face(a[i],a[j],b[j],tint(v));face(a[i],b[j],b[i],tint(v*(.84+.26*rnd())));
    }
    poly.forEach((p,i)=>{
      const j=(i+1)%poly.length,q=poly[j];
      const v=(p[0]-q[0]+(p[1]-q[1])*.31)/Math.hypot(p[0]-q[0],p[1]-q[1]);
      band(back,rim,i,j,.87);
      band(rim,lip,i,j,.91+v*.68);
      band(lip,front,i,j,1.02+v*.35);
      face(front[i],front[j],peak,tint(.87+rnd()*.23));
      face(back[j],back[i],[x,y,z-depth*.58],tint(.9));
    });
    return {geo:finish(),center};
  }
  const wall=[],crystals=[];
  function outcrop(outline,z,depth,light,...joints){
    let blocks=[outline];
    for(const [slope,offset] of joints)blocks=blocks.flatMap(p=>split(p,slope,offset));
    for(const poly of blocks)wall.push(boulder(poly,z,depth,light*(.87+rnd()*.21)));
  }
  outcrop([[-.83,.03],[.47,.03],[.76,1.23],[.53,2.12],[.17,2.52],[-.36,2.39],[-.67,2.02],[-.78,1.26]],
    -.24,1.4,.96,[.39,.96],[-.28,1.76],[3.4,1.92]);
  outcrop([[-1.14,.03],[-.43,.02],[-.16,.95],[-.48,1.6],[-.84,1.71],[-1.18,1.27],[-1.29,.59]],
    .26,.93,1.04,[.34,1.11],[-.62,.68]);
  outcrop([[-.23,.02],[1.04,.02],[1.29,.69],[1.14,1.42],[.89,1.79],[.48,1.61],[.08,1.11]],
    .36,1.1,.94,[-.52,1.24],[1.4,-.53]);
  outcrop([[-.73,.02],[.45,.02],[.37,.51],[.03,.91],[-.39,.8],[-.64,.59]],
    .78,.69,.91,[.28,.4]);
  function prism(x,z,h,r,lean){
    const center=[x,h*.5,z],{face,finish}=builder(center);
    const ring=(level,radius,glow)=>Array.from({length:6},(_,i)=>{
      const a=-PI*i/3+.33;
      return [x+lean*level+r*radius*cos(a),h*level+.035,z+r*radius*sin(a),glow];
    });
    const bottom=ring(0,.65,.52),waist=ring(.32,1,.92),top=ring(.79,.88,1.17);
    const tip=[x+lean,h,z,1.23],foot=[x,0,z];
    const shades=[0xa590ff,0xe9caff,0x9873ff,0x7859dc,0x91dfff,0xe0f9ff].map(v=>new T.Color(v).toArray());
    for(let i=0;i<6;i++){
      const j=(i+1)%6;
      face(bottom[j],bottom[i],foot,shades[3]);
      face(bottom[i],bottom[j],waist[j],shades[3]);
      face(bottom[i],waist[j],waist[i],shades[i]);
      face(waist[i],waist[j],top[i],shades[(i+2)%6]);
      face(waist[j],top[j],top[i],shades[i]);
      face(top[i],top[j],tip,shades[(i+4)%6]);
    }
    crystals.push({geo:finish(),center});
  }
  for(const info of [[0,-.31,2.64,.46,-.13],[-.53,-.35,2.04,.33,-.42],[.42,-.34,2.22,.38,.39],
    [-.35,.25,1.58,.35,-.18],[.31,.19,1.91,.36,.08],[-.78,.39,1.24,.26,-.47],
    [.86,.47,1.41,.3,.39],[.06,.6,1.14,.39,-.22],[.54,.74,.76,.22,.27]])prism(...info);
  // Clusters are baked once, then reused on the road, in the footing of
  // repaired bridges, and as small scree at the base of intact outcrops.
  function shard(){
    return boulder(Array.from({length:7},(_,i)=>{
      const a=i*2*PI/7,r=.48+.78*rnd();
      return [cos(a)*r,sin(a)*r];
    }),0,1.65,.71+.42*rnd()).geo;
  }
  const chips=Array.from({length:6},shard);
  function scatter(count,kind){
    const pieces=[];
    for(let i=0;i<count;i++){
      const g=chips[i%chips.length].clone();
      const footing=kind==='footing',loose=kind==='loose',large=i<count*.34;
      const size=footing?.41+rnd()*.21:(large?.23+rnd()*.26:.05+rnd()*.17)*(loose?1:.63);
      const x=large||footing?(i+.5)/(footing?count:Math.ceil(count*.34))*1.8-.9:rnd()*1.98-.99;
      const z=footing?1.03:loose?(large?cos(i*3.6)*.65:rnd()*2.2-1.1):.91+.26*sin(i*7);
      g.rotateZ(rnd()*PI);g.rotateY((rnd()-.5)*1.4);
      g.scale(size*.68,size*(.48+rnd()*.49),size*.86);
      g.translate(x,footing?-.62-rnd()*.11:.038+size*.32,z);
      pieces.push(g);
    }
    return T.mergeGeometries(pieces,false);
  }
  const piles={loose:scatter(36,'loose'),base:scatter(19,'base'),footing:scatter(9,'footing')};
  const plane=new T.PlaneGeometry(1,1);
  const sprite=document.createElement('canvas');sprite.width=sprite.height=96;
  const ctx=sprite.getContext('2d'),gradient=ctx.createRadialGradient(48,48,1,48,48,48);
  for(const [x,col] of [[0,'#ffffff'],[.38,'#ffffffdb'],[.77,'#ffffff44'],[1,'#ffffff00']])gradient.addColorStop(x,col);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
  const blur=new T.CanvasTexture(sprite);
  const shadow=new T.MeshBasicMaterial({color:0x2c375a,map:blur,transparent:true,opacity:.58,depthWrite:false});
  function rubble(parent,kind,w){
    const pile=new T.Mesh(piles[kind],stone);
    pile.scale.x=w;parent.add(pile);return pile;
  }
  function contact(parent,w){
    const o=new T.Mesh(plane,shadow);parent.add(o);
    o.position.set(0,.067,0);o.scale.set(w*2.85,2.85,1);o.rotation.x=-PI/2;
    return o;
  }
  function obstacle(parent,s,crystal){
    const span=Math.min(1,s.r*.83);
    return (crystal?crystals:wall).map(({geo,center},j)=>{
      const o=new T.Mesh(geo,crystal?quartz:fracture);
      const [dx,y,z]=center,x=s.x+dx*span;
      o.scale.x=span;o.position.set(x,y,z);parent.add(o);
      return {o,x,y,z,span,j,id:s.id};
    });
  }
  return {heat,obstacle,contact,rubble,chips,plane,blur};
}
