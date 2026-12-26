// A two-pixel grid keeps the tiny figures legible in the service corridor.
const {crewMarkup,syncCrew}=(()=>{
  const palette={
    '#':'#251c36', p:'#59405b', n:'#39334e', y:'#f4b75c', g:'#cd7550', u:'#895065',
    a:'#fff0ce', w:'#fffbea', r:'#f97570', d:'#b9475e', i:'#a88384', s:'#efc098',
    b:'#50719a', t:'#71d2c9', c:'#c4ffeb', m:'#397985', h:'var(--shell)',
    j:'var(--shade)', l:'var(--glint)'
  };
  function sprite(name,rows){
    const pixels={};
    rows.forEach((line,y)=>{
      for(const {0:run,index:x} of line.matchAll(/(.)\1*/g)){
        const color=run[0];
        if(color!=='.')pixels[color]=(pixels[color]||'')+`M${x} ${y}h${run.length}v1h-${run.length}Z`;
      }
    });
    return `<g id="crew-${name}">`+Object.keys(pixels).map(color=>
      `<path fill="${palette[color]}" d="${pixels[color]}"/>`).join('')+'</g>';
  }
  const art=[
    sprite('suit',[
      '....######...',
      '...#llhhhj#..',
      '..#lwhhlhhj#.',
      '..#lhhhhhhh#.',
      '.##hj#######.',
      '.#j##bcbmmm##',
      '.#hh#cwbtnct#',
      '.#jl#btmnnnn#',
      '..#j########.',
      '.###jlllhj#..',
      '#hs#bbhhb#...',
      '#jj#tbynb#...',
      '#pp#mmttm#...',
      '.##nn#yy##...'
    ]),
    sprite('arms',[
      '.####.......',
      '#llhh###....',
      '#hhjjaa##...',
      '.#jj#si#....',
      '..######....'
    ]),
    sprite('stride',[
      '..###mm###...',
      '..#tnnnmt#...',
      '.#bnn##bn##..',
      '.#in#..#np##.',
      '..###..#iii#.',
      '.......#####.'
    ]),
    sprite('step',[
      '..###mm###...',
      '...#nbmm#....',
      '...#b#bt#....',
      '...###mn#....',
      '.....#si##...',
      '.....#####...'
    ]),
    sprite('parcel',[
      '.##########.',
      '#ayyylllyyg#',
      '#yggghhhggg#',
      '#yggghhhggg#',
      '#yggggggggg#',
      '#yggaaaaagg#',
      '#yggppppagg#',
      '#ygggaaaggg#',
      '#uggugguugu#',
      '.##########.'
    ]),
    sprite('spar',[
      '##########',
      '#cctcctcc#',
      '#tbbtbbtb#',
      '#tbbtbbtb#',
      '#tttttttt#',
      '#tbbtbbtb#',
      '#mbbmbbmb#',
      '##########'
    ]),
    sprite('radio',[
      '...#.........',
      '..#y#........',
      '...#....###..',
      '..##...#wa#..',
      '..#a###wa#...',
      '...#aas##....',
      '....###s###..',
      '...#aaayyy#..',
      '..#wy####yg#.',
      '..#ay#ct#yg#.',
      '..#yy#tm#gg#.',
      '..#gy####gg#.',
      '...#gyyyyg#..',
      '....######...'
    ]),
    sprite('lander',[
      '...........#......#..',
      '.........##r#...#ap#.',
      '..........##...#ws#..',
      '.......########sa#...',
      '......#aawwaaas##....',
      '.....#acmmm#ags##....',
      '....#actbmm#a#mbs#...',
      '...#atbbnn#a#riis#...',
      '...#aaaaasssiiiiu#...',
      '...#rd#ss#pp#dr#u#...',
      '...#i###########i#...',
      '..#s#.#yyyyyyg#.#s#..',
      '.#i#...#ggggg#...#i#.',
      '#yyg#...#####...#gyy#'
    ]),
    sprite('rig',[
      '..##########..',
      '..#yggggggy#..',
      '..#y######g#..',
      '..#i#....#i#..',
      '..#i#..##bi#..',
      '..#i###bb#i#..',
      '..#ibb#..#i#..',
      '..#i#....#i#..',
      '..#i######i#..',
      '..#tyygtyyg#..',
      '..##########..',
      '..#i#....#i#..',
      '.#yyg#..#gyy#.',
      '.#####..#####.'
    ]),
    sprite('glove',[
      '.###.',
      '#waa#',
      '#asi#',
      '.###.'
    ]),
    sprite('arc',[
      '.t.......y...',
      '..c....a....t',
      '.......y...c.',
      'a..cc.....t..',
      '.y...wwa.....',
      '....awwww...a',
      'g..taawc.....',
      '...c....ca...',
      '..y.......y..'
    ])
  ].join('');
  const part=(id,x,y,cl='')=>`<use href="#crew-${id}" x="${x}" y="${y}" class="${cl}"/>`;
  const bar=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${palette[color]}"/>`;
  const worker=(at,color,reverse=false)=>`<g class="crew-${color}" transform="translate(${at+(reverse?13:0)} 2) scale(${reverse?-1:1} 1)">
    ${part('stride',0,12,'crew-stride')}${part('step',0,12,'crew-step')}
    <g class="crew-bob">${part('suit',0,0)}${part('arms',4,9,'crew-arm')}</g></g>`;
  const cargo={
    satellite:bar(15,8,25,3,'#')+bar(15,9,25,1,'i')+part('spar',12,6)+part('spar',33,6)+part('radio',21,0),
    lander:part('lander',17,0),
    build:`<g class="crew-red">${part('parcel',15,4)}${part('rig',26,0)}</g>`
  };
  const team=(type,phase)=>{
    if(phase==='standby')return worker(21,'mint');
    if(phase==='return')return worker(7,'mint')+worker(30,type==='lander'?'red':'gold');
    if(phase==='weld')return worker(2,'gold')+worker(40,'red',true)+
      part('rig',22,6)+`<g class="crew-gold">${part('parcel',15,10)}</g>`+
      bar(32,10,9,2,'#')+bar(33,10,6,1,'t')+part('glove',39,9,'crew-bob')+part('arc',26,5,'crew-arc');
    return worker(1,type==='lander'?'red':'gold')+worker(41,type==='build'?'red':'mint',true)+
      `<g class="crew-bob">
        ${bar(11,13,33,3,'#')}${bar(11,14,32,1,'s')}
        <g class="crew-load">${cargo[type]}</g>
        ${part('glove',11,12)}${part('glove',39,12)}
      </g>`;
  };
  function crewMarkup(width){
    return `<div class="crew-hall" aria-hidden="true" data-width="${width}">
      <svg width="0" height="0"><defs>${art}</defs></svg>
      <div class="crew-jobs"></div>
    </div>`;
  }

  // Movement, steps, loading, crane and welding are all sampled from simulation
  // time. A re-render at the same tick recreates the exact same pose.
  const clamp=t=>Math.min(1,Math.max(t,0));
  const pixel=x=>2*Math.round(x/2);
  // All moving parts derive from work completed, including accelerated builds.
  // Slices share the actual final sprite so the last lift lands without a swap.
  const sections={
    pad:[
      [78,'inset(78% 0 0)'],
      [43,'inset(43% 0 22%)'],
      [6,'inset(0 0 57%)']
    ],
    gun:[
      [73,'inset(73% 0 0)'],
      [21,'polygon(0 0,44% 0,44% 34%,36% 40%,46% 54%,56% 62%,100% 62%,100% 73%,0 73%)'],
      [15,'polygon(44% 0,100% 0,100% 62%,56% 62%,46% 54%,36% 40%,44% 34%)']
    ]
  };
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function yardMarkup(type,flip){
    const slices=sections[type].map(([,mask])=>
      `<div class="yard-section"><i class="spr spr-${type} ${flip?'flip':''}" style="clip-path:${mask}"></i></div>`).join('');
    return `
    <svg class="yard-back" viewBox="0 0 160 132" stroke="#36263f" stroke-width="2" shape-rendering="crispEdges">
      <g class="yard-tower">
        <path fill="#925269" d="M17 135V28H30V135Z"/>
        <path fill="none" stroke="#f5ab62" stroke-width="3" d="${repeat(8,i=>'M19 '+(31+i*14)+'l9 7 -9 7')}"/>
        <path fill="none" stroke="#ffdb88" d="M18 31V134M29 31V134"/>
        <path fill="#594060" d="M10 132V122L16 115H31L37 122V132Z"/>
        <path fill="#fab767" d="M17 23L20 7H26L30 23Z"/>
        <path class="yard-lamp" fill="#ff7667" d="M20 7V2H26V7Z"/>
        <g class="yard-jib">
          <path stroke="#47334d" fill="none" d="M4 25L23 8L87 24M23 8L125 24"/>
          <path fill="#a35660" d="M3 24H145V32H3Z"/>
          <path fill="none" stroke="#ffd786" d="M4 25H144M4 30H144${repeat(13,i=>'M'+(8+i*10)+' 30l5 -5 5 5')}"/>
          <path fill="#80607a" d="M3 32H15V46H3Z"/>
          <path stroke="#e69872" d="M5 35H13M5 40H13"/>
        </g>
        <path fill="#f7ae63" d="M15 23H31V32H40L44 39V48H15Z"/>
        <path fill="#62969d" d="M27 34H39L41 38V42H27Z"/>
        <path stroke="#b4f7de" d="M29 39L32 36M33 40L37 36"/>
        <path stroke="#944e58" d="M18 39H23M18 43H23"/>
      </g>
      <g class="yard-rig">
        ${[42,106].map(x=>`<g transform="translate(${x},64)">
          <path stroke="#47334d" stroke-width="4" fill="none" d="M1 70V2H11V70"/>
          <path stroke="#89c5b7" fill="none" d="${repeat(4,i=>'M1 '+(3+i*17)+'l10 14M11 '+(3+i*17)+'l-10 14')}"/>
          ${repeat(4,i=>`<rect x="-2" y="${i*17}" width="16" height="4" fill="#f6c37d"/>`)}
        </g>`).join('')}
      </g>
    </svg>
    ${slices}
    <div class="yard-whole"><i class="spr spr-${type} ${flip?'flip':''}"></i></div>
    <svg class="yard-front" viewBox="0 0 160 132" stroke="#36263f" stroke-width="2" shape-rendering="crispEdges">
      <g class="yard-winch">
        <path fill="#dd795c" d="M-6 22H6V34H-6Z"/>
        <path stroke="#ffdd8f" d="M-4 26H4M-4 30H4"/>
        <path class="yard-wire" fill="none"/>
        <g class="yard-hook">
          <path fill="#ffb751" d="M-5 -7H5V-2L2 1H-2L-5 -2Z"/>
          <path d="M0 0V4Q5 7 5 2" fill="none"/>
          <path class="yard-sling" fill="none" d="M-11 13L1 4L12 13"/>
        </g>
      </g>
      <g class="yard-sparks" stroke="none">${part('arc',-6,-4)}</g>
      <g class="yard-fence">
        <path fill="#493449" d="M14 115H146V131H14Z"/>
        <path fill="#ffcc71" stroke="none" d="${repeat(8,i=>'M'+(15+i*16)+' 128l7 -10h8l-7 10Z')}"/>
        <path stroke="#fff2b4" d="M15 116H145"/>
        ${[13,76,139].map(x=>`<g transform="translate(${x},107)">
          <path fill="#ce765b" d="M0 25V5H8V25Z"/>
          <path stroke="#ffe5a0" d="M2 10H6M2 18H6"/>
          <path class="yard-lamp" fill="#ff7759" d="M-1 6V0H9V6Z"/>
        </g>`).join('')}
      </g>
    </svg>`;
  }
  const ease=(a,b,t)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
  function syncYard(root,site,p){
    const yard=root.querySelector('.sitework14');
    if(!yard)return;
    const type=site.type,flip=type==='gun'&&site.i>=kinds.length/2;
    const size=74*(type==='pad'?1:.87);
    if(!yard.firstElementChild){
      yard.innerHTML=yardMarkup(type,flip);
      yard.style.setProperty('--assembled-size',size+'px');
    }
    const get=sel=>yard.querySelector('.yard-'+sel);
    const lift=(sel,y)=>get(sel).setAttribute('transform','translate(0 '+pixel(y)+')');
    const blink=Math.floor(p*30)%2;
    yard.style.setProperty('--yard-blink',blink?'#ff7966':'#fff2a0');
    const fence=ease(.004,.077,p)-ease(.908,.997,p);
    const mast=ease(.059,.176,p)-ease(.811,.92,p);
    const brace=ease(.1,.2,p)-ease(.8,.895,p);
    lift('fence',28*(1-fence));
    lift('tower',132*(1-mast));
    lift('rig',72*(1-brace));
    // Three lifts. Raise a section on the clear side, swing into the
    // socket, seat with a short bounce, then take up the empty hook.
    const pass=clamp((p-.18)/.63)*3;
    const n=Math.min(2,Math.floor(pass)),u=pass-n;
    const offset=type==='gun'?[0,-12,11][n]*(flip?-1:1):0;
    const upper=132-size*(1-sections[type][n][0]/100);
    const travel=ease(.26,.60,u),pick=ease(.04,.37,u),land=ease(.58,.77,u);
    const x=(51-offset)*(1-travel),y=(139-upper)*(1-pick)-10*pick+10*land+2*Math.sin(land*Math.PI);
    const carrying=u>=.04&&u<.78;
    const target=80+offset+x,unload=ease(.79,.985,u),hookX=target+(131-target)*unload;
    const cable=clamp((p-.16)/.03)*(1-ease(.79,.812,p));
    const hookY=43+((upper+y-13)-43)*(1-unload)*cable;
    const boom=.53+.47*clamp((hookX-78)/53);
    get('jib').setAttribute('transform','translate(23 0) scale('+boom+' 1) translate(-23 0)');
    get('winch').setAttribute('transform','translate('+pixel(hookX)+' '+pixel(132*(1-mast))+')');
    get('wire').setAttribute('d','M-2 34V'+pixel(hookY-6)+'M2 34V'+pixel(hookY-6));
    lift('hook',hookY);
    get('sling').style.opacity=carrying?'1':'0';
    const done=pass>=2.77;
    get('whole').hidden=!done;
    yard.querySelectorAll('.yard-section').forEach((el,i)=>{
      el.hidden=done||i>n;
      el.style.transform=i===n?'translate('+pixel(x)+'px,'+pixel(y)+'px)':'none';
    });
    const sparks=get('sparks');
    sparks.style.opacity=(u>.73&&u<.79||u>.805&&u<.85)?'1':'0';
    sparks.setAttribute('transform','translate('+(n===1?59:99)+' '+pixel(Math.min(111,upper+12))+') scale(1.8)');
  }
  function syncCrew(root,state){
    const hall=root.querySelector('.crew-hall');
    if(!hall)return;
    const t=state.seconds;
    const width=+hall.dataset.width, pitch=width/kinds.length;
    const lane=hall.querySelector('.crew-jobs');
    const jobs=[];
    // When two cycles overlap on a quick pad, the next delivery supersedes
    // the empty-handed workers' walk back. Never show two payloads for a pad.
    const bySlot=new Map();
    for(const d of state.deliveries||[]){
      if(t<d.start||t>=d.end+1.5)continue;
      if(!bySlot.has(d.slot)||bySlot.get(d.slot).start<d.start)bySlot.set(d.slot,d);
    }
    for(const {slot,sat,start,end} of bySlot.values()){
      const duration=Math.max(1/60,end-start), age=t-start;
      const progress=clamp(age/duration), returning=t>=end-1e-7;
      const phase=returning?'return':progress<.77?'carry':'load';
      const distance=returning?clamp((t-end)/1.5):1-clamp(progress/.77);
      jobs.push({slot, type:sat?'satellite':'lander', phase, age,
        distance, lift:Math.round(20*clamp((progress-.80)/.19))});
    }
    const site=state.construction;
    if(site){
      const age=t-site.start;
      const p=clamp(1-site.left/(site.type==='pad'?20:12));
      const returning=site.left<1.3;
      jobs.push({slot:site.i,type:'build',phase:returning?'return':age<1.5?'carry':'weld',
        age,distance:returning?ease(0,1.3,1.3-site.left):1-clamp(age/1.5),lift:0});
      syncYard(root,site,p);
    }
    // Each half of the corridor serves its own platforms. Clamp neighboring
    // paths so parallel dispatches cannot draw two loads on top of each other.
    const scale=width<1400?.82:1;
    const draw=[];
    for(const dir of [1,-1]){
      const half=jobs.filter(j=>(j.slot<kinds.length/2)===(dir===1)).sort((a,b)=>(a.slot-b.slot)*dir);
      if(!half.length){
        draw.push({slot:dir===1?'left':'right',x:dir===1?36:width-36,face:dir,type:'idle',phase:'standby',age:0});
        continue;
      }
      let prev=-Infinity;
      for(const j of half){
        const index=dir===1?j.slot:kinds.length-1-j.slot;
        const target=(index+.5)*pitch, distance=pitch*(index===0?.70:1.10);
        const x=Math.max(target-j.distance*distance,prev+116*scale);
        prev=x;
        j.x=dir===1?x:width-x;
        j.face=j.phase==='return'?-dir:dir;
        draw.push(j);
      }
    }
    const key=draw.map(j=>j.slot+'-'+j.type+'-'+j.phase).join('|');
    if(key!==lane.crewKey){
      lane.crewKey=key;
      lane.innerHTML=draw.map(j=>`<svg class="crew-unit crew-${j.type} crew-${j.phase}"
        data-crew-slot="${j.slot}" width="110" height="40" viewBox="0 0 55 20" shape-rendering="crispEdges">
        ${j.phase==='standby'?bar(19,19,17,1,'#'):bar(7,19,41,1,'#')}${team(j.type,j.phase)}</svg>`).join('');
    }
    draw.forEach((j,i)=>{
      const unit=lane.children[i], welding=j.phase==='weld';
      const moving=j.phase==='carry'||j.phase==='return';
      const step=moving&&Math.floor(j.age*(j.phase==='return'||j.type==='build'?9:6))%2===1;
      unit.style.transform=`translateX(${pixel(j.x)-55}px) scale(${scale*j.face},${scale})`;
      unit.classList.toggle('crew-next',step);
      if(j.phase==='load')unit.style.setProperty('--load-y',(-j.lift)+'px');
      if(welding){
        const tap=(j.age-1.5)%.68;
        unit.classList.toggle('crew-strike',tap<.29);
        unit.classList.toggle('crew-flash',tap<.12||tap>.18&&tap<.24);
      }
    });
  }
  return {crewMarkup,syncCrew};
})();
