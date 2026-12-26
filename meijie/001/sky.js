// The painted skyline is stationary. The overlaid far sky fades out above the hangars.
function starField(W,H,tall){
  let seed=665;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const groups=['','',''];
  const count=tall?48:114;
  for(let i=0;i<count;i++){
    const x=(W*(rand()*1.12-.06)).toFixed(1),y=(H*rand()).toFixed(1);
    const sz=(rand()*.88+.42)*(tall?.82:1);
    const tint=['#ffe0bd','#a1e3d7','#ffe7db','#c6bddf','#efb1bc'][i%5];
    const layer=i%3;
    if(i%8===0){
       groups[layer]+=`<g transform="translate(${x} ${y}) scale(${sz.toFixed(2)})" opacity=".86">
          <path d="M-5 -1H-2V-2H-1V-6H1V-2H2V-1H5V1H2V2H1V6H-1V2H-2V1H-5Z" fill="${tint}"/>
          <path d="M-1 -1h2v2h-2Z" fill="#fff8d8"/></g>`;
    }else{
       groups[layer]+=`<circle cx="${x}" cy="${y}" r="${sz.toFixed(2)}" fill="${tint}" opacity="${(.22+rand()*.68).toFixed(2)}"/>`
    }
  }
  return `<svg aria-hidden="true" class="starLayer" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    ${groups.map((stars,i)=>`<g class="depth${i}">${stars}</g>`).join('')}</svg>`;
}
function nightSky(W,H,deck,tall){
  return `<div aria-hidden="true" class="skyWindow"><div class="skyDrift"></div>
    ${starField(W,H-deck-24,tall)}</div>`;
}
