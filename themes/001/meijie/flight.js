// Coordinates are in reference pixels. The pieces are separate so a small screen can reflow the scene.
const initialLayout=levelSpec.layout;
const kinds=initialLayout.slice();
const indices=type=>kinds.flatMap((item,i)=>item===type?[i]:[]);
let pads=indices('pad'), guns=indices('gun'), satPads=[];
const num=i=>String(i+1).padStart(2,'0');
const sprite=(id,size,extra='')=>`<i class="spr spr-${id} ${extra}" style="width:${size}px" aria-hidden="true"></i>`;
const at=(x,y)=>`left:${x}px;top:${y}px`;
function fieldMarkup(W,H,tall){
 const s=W<1400?.64:.70,mid=W*.5,moonY=188;
 // Deck positions are fixed offsets from the lower edge. Every site shares its row's baseline.
 const columns=kinds.length,deck=tall?207:(isEnd()?76:146),step=62;
 const base=i=>[W*((i%columns)+.5)/columns,H-deck+step*Math.floor(i/columns)];
 const padSize=tall?Math.min(38,W/columns-4):W<1400?60:74;
 let sites=kinds.map((kind,i)=>{
  const [x,y]=base(i),dest={pad:'plan',gun:'range',lock:'locked',work:'work',lot:'build'}[kind];
  const size=kind==='pad'?padSize:padSize*.87;
  const hp=kind==='pad'||kind==='gun'?'<span class="siteHP" hidden><i></i><span></span></span>':'';
  return `<button data-to="${dest}" data-slot="${i}" class="site ${kind} " style="${at(x,y)};--ss:${padSize}px">
    ${kind==='lock'?'<div class="sealed"><i></i></div>':kind==='work'?'<div class="sitework14" aria-hidden="true" style="--yard-scale:${padSize/74}"></div>':kind==='lot'?'<div class="plus">'+icon('plus')+'</div>':sprite(kind,size,(kind==='gun'&&x>mid)?'flip':'')}
    <span class="sitePlate"><b>${num(i)}</b>${hp}</span><small class="siteState" data-state="${i}"></small></button>`
 }).join('');


 const sky = isEnd()?'':`<svg class="flightlines" viewBox="0 0 1600 900" preserveAspectRatio="none" fill="none" aria-hidden="true"></svg>
  ${Demo.moonAt(mid,moonY)}
  <div class="range11" hidden aria-hidden="true">
    <svg viewBox="0 0 1600 900" preserveAspectRatio="none">
      <path id="gunSector"></path><use href="#gunSector"></use>
    </svg>
    <strong></strong>
  </div>
  <div class="liveStage"></div>
  <div class="say quip"></div>`;
 return `<div class="sky" style="--deck:${deck}px;--tier:${step}px;--slot:${Math.min(99,W/columns-1)}px">
 <img class="spaceport" src="art/base.png" alt="">${nightSky(W,H,deck,false)}${sky}${sites}${crewMarkup(W,H,false)}</div>`;
}
