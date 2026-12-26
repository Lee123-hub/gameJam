// Incoming satellites use the same parts atlas and final orbital angles as Live.
// Everything is sampled from mission time so pausing or dropping a flight is exact.
window.SatelliteDeployment=(()=>{
  'use strict';
  const clamp=x=>Math.max(0,Math.min(1,x));
  function smooth(x){ x=clamp(x);return x*x*(3-2*x) }

  // Hinges and silhouettes in the 627 x 627 satellite cell of art/parts.png.
  const wings=[
    {hinge:[241,359],polygon:[[20,362],[208,280],[293,447],[99,537]]},
    {hinge:[427,253],polygon:[[383,182],[553,103],[642,254],[461,337]]}
  ];
  function outline(ctx,wing){
    ctx.moveTo(...wing.polygon[0]);
    for(let i=1;i<wing.polygon.length;i++)ctx.lineTo(...wing.polygon[i]);
    ctx.closePath();
  }
  function satellite(ctx,sprite,p,size,roll,open){
    ctx.save();
    ctx.translate(...p);ctx.rotate(roll);
    ctx.scale(size/627,size/627);ctx.translate(-313.5,-313.5);
    if(open>=1){
      ctx.drawImage(sprite,0,0,627,627);
    }else{
      // Rotate each panel around the hinge on its own inboard edge.
      // Orthographic projection foreshortens only the panel span.
      const span=Math.cos((1-open)*1.46);
      for(const wing of wings){
        const [x,y]=wing.hinge;
        ctx.save();ctx.translate(x,y);ctx.rotate(-.455);
        ctx.scale(span,1);ctx.rotate(.455);ctx.translate(-x,-y);
        ctx.beginPath();outline(ctx,wing);ctx.clip();
        ctx.drawImage(sprite,0,0,627,627);
        ctx.restore();
      }
      ctx.beginPath();ctx.rect(0,0,627,627);
      for(const wing of wings)outline(ctx,wing);
      ctx.clip('evenodd');ctx.drawImage(sprite,0,0,627,627);
    }
    ctx.restore();
  }
  function separate(ctx,origin,roll,age){
    const q=clamp(age/.72);
    ctx.save();ctx.translate(...origin);ctx.rotate(roll);
    ctx.globalAlpha*=1-smooth(q);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      ctx.translate(6+15*q,6+21*q*q);ctx.rotate(.13+q*1.7);
      ctx.beginPath();ctx.moveTo(-2,-9);ctx.lineTo(3,-4);ctx.lineTo(3,6);
      ctx.lineTo(-2,6);ctx.closePath();
      ctx.strokeStyle='#482e49';ctx.lineWidth=1.5;ctx.stroke();
      ctx.fillStyle='#ffdda3';ctx.fill();ctx.fillStyle='#dc7663';ctx.fillRect(-2,1,5,2);
      ctx.restore();
    }
    ctx.restore();
  }
  function draw(ctx,{f,now,u,art,orbitCount,streak}){
    const lead=Math.min(3.6,f.span*.3),release=f.eta-lead;
    if(!f.sat||now<release)return false;
    const age=now-release,progress=age/lead,p=u(now);
    if(age<.9){
      const from=u(release-.05),start=u(release);
      ctx.save();
      ctx.globalAlpha=1-smooth(age/.9);
      streak(ctx,u,Math.max(release-4.4,f.eta-f.span),release,'#96dfd2');
      ctx.restore();
      separate(ctx,start,Math.atan2(start[0]-from[0],from[1]-start[1]),age);
    }
    const count=f.payload.length;
    const orbitSize=Math.max(16,40-(orbitCount+count-5)*1.6);
    const size=43+(orbitSize-43)*smooth((progress-.76)/.24);
    for(let i=count-1;i>=0;i--){
      const {angle,end:endpoint}=f.payload[i];
      const split=smooth(progress/.45);
      const pos=i?[p[0]+(endpoint[0]-f.end[0])*split,p[1]+(endpoint[1]-f.end[1])*split]:p;
      const open=smooth((progress-.10-.08*i)/.50);
      const roll=.18*Math.sin(now+angle);
      const tilt=(f.side==='left'?.42:-.42)*(1-smooth(progress/.78));
      satellite(ctx,art.sat,pos,size,roll+tilt,open);
    }
    return true;
  }
  return {draw};
})();
