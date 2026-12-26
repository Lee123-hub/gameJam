// Moon, shoulder paths, glove pivots and release points share a 166px frame.
// Back of the glove, with a separately articulated finger. The cuff is (34,54)
// in the same 63-pixel coordinate system as the other glove pivots.
function saluteGlove(){
 return `<svg viewBox="0 0 63 63" class="salute14" fill="#ffebcb" stroke="#352036" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <g class="saluteBody20">
    <ellipse cx="34" cy="54" rx="17" ry="6.5" fill="#bf8382"/>
    <path d="M12 36C6 27 10 19 16 18Q21 16 24 23L39 22Q44 18 49 23Q56 22 56 30Q56 38 45 47L22 48Q14 45 12 36Z"/>
    <path d="M49 28Q54 20 58 27Q62 36 45 46L43 38Z" fill="#e9b69d"/>
    <g class="digit14">
      <path d="M24 30Q25 16 22 -1L21 -10C20 -24 36 -25 37 -12Q40 3 39 29"/>
      <path d="M33 -18Q37 -15 37 5Q37 14 34 24L38 26Q40 0 36 -14Z" fill="#d79e94" stroke="none"/>
      <path d="M24 -8Q23 -16 28 -17" stroke="#fff8e3" stroke-width="3" fill="none"/>
      <path d="M25 -3Q30 -1 34 -4M26 1Q29 2 31 1M29 13Q34 11 37 13" fill="none" stroke-width="1.25"/>
    </g>
    <path d="M14 22Q9 29 14 37Q18 45 23 47L44 48Q53 42 54 32L46 31Q42 42 30 41Q19 41 14 22" fill="#dca098" stroke="none"/>
    <path d="M10 29C7 15 23 10 25 23L25 28C26 35 15 37 12 31Z"/>
    <path d="M39 28L39 22C39 13 51 15 51 25Q50 36 41 32Q39 31 39 28Z"/>
    <path d="M48 32C48 24 54 20 57 26Q61 35 52 38Q48 38 48 32Z"/>
    <path d="M16 23Q14 20 19 19M42 23Q42 20 45 20M52 30L54 28" stroke="#fffbe1" stroke-width="2.8" fill="none"/>
    <path d="M14 27Q18 30 22 27M42 26Q44 28 47 26M51 33L54 32M22 39L20 36M32 39L32 34M42 39L44 36" fill="none" stroke-width="1.55"/>
    <path d="M16 48C17 43 48 42 51 48Q54 54 46 56Q32 60 20 56Q14 54 16 48Z"/>
    <path d="M18 52Q31 57 50 51Q46 57 27 56Q18 55 18 52" stroke="none" fill="#cc918f"/>
    <path d="M21 49L33 47.5" stroke="#fff9e5" stroke-width="2.5"/>
    <g class="zing14" stroke="#60374b" stroke-width="1.7" fill="#ffca70">
      <path d="M10 -13L-5 -22L-4 -12Z M20 -28L15 -37L22 -37Z M44 -12L50 -23L54 -18Z"/>
      <path d="M-6 0L-3 6L4 7L-2 10L-4 18L-7 11L-13 8L-8 6Z" fill="#fff1bf"/>
    </g>
    </g>
 </svg>`;
}
// Keep the master drawing. Only the eyes and jaw articulate on a throw.
// Coordinates stay in the 166-unit disc, with the same eyebrows and tooth line.
function castFaces16(){
 return `<svg class="ink16" viewBox="0 0 166 166" aria-hidden="true">
  <defs>
   <clipPath id="lids16"><path d="M24 57Q41 49 58 52L90 53Q116 54 122 60L122 93L92 93L76 96L61 95L30 102Z"/></clipPath>
   <clipPath id="teeth16"><path d="M41 105Q52 92 74 96Q111 83 116 108L117 119L95 117L66 117L41 115Z"/></clipPath>
   <image id="master16" width="166" height="166" href="art/moon.png"/>
  </defs>
  <g class="grit16">
    <path d="M39 71Q49 77 65 87L64 91Q40 93 39 71M111 69Q113 91 85 91L85 87Q96 80 111 69" fill="#ffddbc"/>
    <path fill="#492339" d="M38 74Q47 84 60 85Q49 84 39 88Q55 86 60 89Q66 90 70 86Q54 83 38 74M112 73Q104 83 89 85Q99 83 112 87Q99 85 91 89Q84 90 80 86Q98 83 112 73"/>
    <path d="M36 82L32 81M113 81L117 79M61 65L55 58M88 63L94 57" stroke="#603449" stroke-width="1.3" fill="none"/>
    <g transform="translate(76 104) scale(1.06 1.14) translate(-76 -104)" clip-path="url(#teeth16)"><use href="#master16"/></g>
    <path d="M37 108Q35 115 42 117M120 109Q123 117 117 120" fill="none" stroke="#633349" stroke-width="1.4"/>
  </g>
  <g class="roar16">
    <g transform="translate(75 90) scale(1.025 1.12) translate(-75 -90)" clip-path="url(#lids16)"><use href="#master16"/></g>
    <g stroke="#44243b" stroke-width="2.1" fill="#fff0d6">
      <path d="M41 68C43 63 50 67 58 73Q69 83 70 83C65 97 34 92 41 68Z"/>
      <path d="M108 66C102 61 94 68 89 73L80 83C87 98 120 90 108 66Z"/>
    </g>
    <path d="M32 65C41 55 57 70 61 75Q71 87 70 74Q77 93 60 79Q42 58 32 65M118 63C108 55 96 61 88 72Q75 87 77 73Q72 92 89 77Q109 54 118 63" fill="#45233a"/>
    <g class="stare16" fill="#3f2035">
      <ellipse cx="56" cy="82" rx="4.8" ry="6.3"/><ellipse cx="94" cy="82" rx="4.8" ry="6.3"/>
      <circle cx="55" cy="80" r="1.45" fill="#ffeac6"/><circle cx="93" cy="80" r="1.45" fill="#ffeac6"/>
    </g>
    <g class="jaw16">
      <path d="M44 112Q50 93 62 98C76 104 83 91 98 95Q111 96 114 114Q112 133 87 134Q60 137 44 112" fill="#422039" stroke="#48233b" stroke-width="2"/>
      <path d="M56 122Q66 111 84 119Q99 113 106 124Q84 142 56 122" fill="#cb6864"/>
      <path d="M64 121Q70 118 77 121" fill="none" stroke="#f9ac87" stroke-width="2.4"/>
      <path d="M55 107Q53 96 62 98C74 104 85 94 96 95Q105 95 108 107Q80 102 55 107" fill="#ffe2c3" stroke="#48233b" stroke-width="1.65"/>
      <path d="M63 99L63 106M74 100L74 105M90 96L90 105M101 97L102 106M76 138Q89 141 97 137" fill="none" stroke="#49243b" stroke-width="1.6"/>
    </g>
  </g>
 </svg>`;
}
// One rotating forearm. Broken dry-brush arcs trail the real glove.
function turbine16(){
 return `<svg class="spin16" viewBox="0 0 166 166" aria-hidden="true">
  <g class="rotor16" fill="none" stroke-linecap="round">
   <g class="wash16">
    <path d="M-77 -16Q-62 -86 27 -71M74 11Q63 83 -16 72M-40 65L-49 59" stroke="#fff3d3" stroke-width="2.4"/>
    <path d="M-67 -40Q-44 -74 -4 -76M30 65Q75 46 70 -26M-59 36Q-75 11 -68 -12" stroke="#e6c39e" stroke-width="1.4"/>
    <path d="M41 40Q-16 89 -52 22M54 11Q49 -44 4 -53M-49 -19Q-20 -64 27 -36M13 55Q-29 66 -54 37" stroke="#42283e" stroke-width="2" opacity=".73"/>
   </g>
   <g class="blades16">
    <path d="M-32 54C-85 16 -63 -72 2 -71L-3 -52Q-68 -48 -55 22L-60 11Q-53 40 -32 54" fill="#3b2037" opacity=".84"/>
    <path d="M-70 18Q-85 -56 0 -79L2 -52Q-47 -49 -59 -5L-55 -30Q-69 -9 -70 18" fill="#ffead0" opacity=".89"/>
    <path d="M-70 -23Q-51 -64 -5 -68M-56 -41L-28 -62M-59 52Q-29 84 27 67" stroke="#fff2ce" stroke-width="3"/>
    <path d="M15 64Q73 52 58 -36Q98 33 15 64" fill="#3d243f" opacity=".72"/>
    <path d="M66 33Q76 -2 60 -26M31 59Q65 35 59 4M26 52Q49 40 50 27" stroke="#f6dabb" stroke-width="2.5"/>
    <path d="M61 -29L57 -43M45 -45L37 -51M-68 -41L-62 -49" stroke="#fff8de" stroke-width="2"/>
   </g>
  </g>
 </svg>`;
}
function lunarActor(){
 const hand=side=>`<div class="arm9 ${side}">
   <svg viewBox="0 0 166 166" class="rope9"><g fill="none" stroke-linecap="round">
   <path stroke="#2b1b38" stroke-width="11"/><path stroke="#533447" stroke-width="7.3"/><path stroke="#ad7a87" stroke-width="1.45" transform="translate(0 -2.5)"/></g></svg>
   <i class="mitt9"><b></b>${saluteGlove()}<canvas class="digits20" width="320" height="320" style="position:absolute;display:none;left:-48.5px;top:-48.5px;width:160px;height:160px;pointer-events:none"></canvas><img hidden style="display:none" class="atlas20" src="art/parts.png" alt=""></i>
 </div>`;
 const dust='<path fill="#fff7cf" d="M-2 -8H2V-2H7V2H2V8H-2V2H-7V-2H-2Z"/>';
 return hand('left')+hand('right')+`
 ${turbine16()}
 <div class="moonDisc">
   <img alt="" src="art/moon.png"><img class="pooped" alt="" src="art/tired.png">
   ${castFaces16()}
   <canvas class="sphere17" width="332" height="332" aria-hidden="true"></canvas>
   <svg class="expression11" viewBox="0 0 166 166" aria-hidden="true">
    <defs>
     <radialGradient id="f11" cx=".43" cy=".3" r=".8">
       <stop stop-color="#ffe9c8"/><stop stop-color="#ffdfc3" offset=".53"/><stop stop-color="#efc4b3" offset="1"/>
     </radialGradient>
     <pattern id="grain11" width="3.6" height="3.6" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r=".45" fill="#7b384f" opacity=".22"/><circle cx="2.8" cy="2.8" r=".4" fill="#7b384f" opacity=".18"/>
     </pattern>
     <filter id="soft11"><feGaussianBlur stdDeviation="2.7"/></filter>
     <path id="cheek11" d="M32 64Q44 53 76 46C89 29 91 27 102 29Q113 30 116 50Q140 66 129 90Q130 117 108 122Q65 124 43 114Q31 110 29 92Q28 73 32 64Z"/>
    </defs>
    <use href="#cheek11" fill="url(#f11)" filter="url(#soft11)"/><use href="#cheek11" fill="url(#grain11)"/>
    <g class="blush20" fill="#e69285" opacity=".53"><ellipse cx="54" cy="92" rx="13" ry="7"/><ellipse cx="112" cy="92" rx="13" ry="7"/></g>
    <g class="whistle11" stroke="#45263d" stroke-linecap="round" fill="none">
      <path d="M46 65Q56 57 64 63M94 61Q102 55 114 62" stroke-width="2.7"/>
      <path d="M45 76Q56 87 69 76M94 75Q107 86 118 73" stroke-width="3.6"/>
      <path d="M43 75L40 74M45 78L41 79M116 74L121 71M115 77L121 77M59 85L63 84M101 84L104 85"/>
      <g class="pucker11"><path d="M81 90C87 83 97 88 96 94C100 102 92 107 84 103" fill="#ec9b85" stroke-width="2.2"/>
      <ellipse cx="92" cy="96" rx="3" ry="4.7" fill="#48233c"/>
      <path d="M78 92Q73 99 78 103M98 87L101 83M100 103L103 106" stroke-width="1.5"/></g>
    </g>
    <g class="smirk14" stroke="#432539" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <g class="brow20">
       <path d="M32 60Q45 43 59 58Q63 62 66 61C58 69 46 45 32 60Z" fill="#432539" stroke-width="1.3"/>
       <path d="M40 50Q49 45 55 49" stroke-width="1.4"/>
      </g>
      <path d="M78 65Q79 74 90 66C101 57 114 55 120 64Q112 59 100 67C89 75 77 78 78 65Z" fill="#432539" stroke-width="1.5"/>
      <g class="sneerEyes20">
        <path d="M38 70Q52 72 69 76C64 91 40 89 38 70ZM84 79Q99 75 114 68C114 87 91 91 84 79Z" fill="#fff1d5" stroke-width="2.15"/>
        <path d="M53 73C51 83 63 90 63 75ZM91 78C91 88 103 87 101 73Z" fill="#412038" stroke-width="1.45"/>
        <path d="M34 68Q49 70 70 76M82 79Q103 74 117 66" stroke-width="3.4"/>
        <path d="M55 76L56 76M94 79L95 78" stroke="#fff1d6" stroke-width="2.1"/>
        <path d="M37 76L33 75M44 86L50 88M111 82L116 78M74 73L73 78M73 89L77 87" stroke-width="1.5"/>
      </g>
      <g class="lip20">
        <path d="M53 103Q64 102 73 105C88 108 97 91 111 91Q103 108 92 109Q83 110 73 107L58 105Z" fill="#48233b" stroke-width="1.7"/>
        <path d="M78 106C93 104 99 94 109 93Q103 102 97 104L93 101L93 106Q86 108 78 106Z" fill="#ffebcc" stroke-width="1"/>
        <path d="M49 105Q52 99 61 101M105 89Q114 87 117 96M83 114Q95 115 104 107" stroke-width="1.9"/>
        <path d="M52 109L55 108M115 101L119 96M113 104L116 103" stroke-width="1.35"/>
      </g>
    </g>
    <g class="taunt11" stroke="#462639" stroke-linecap="round" fill="none">
      <path d="M43 76Q55 53 69 72M93 71Q104 53 118 73" stroke-width="4"/>
      <path d="M43 85Q80 98 120 79C115 125 60 134 43 85Z" fill="#fff5d6" stroke-width="3.4"/>
      <path d="M48 96Q80 109 115 93M60 91L63 112M78 92L81 118M99 88L101 111M118 80L123 82M43 84L39 86" stroke-width="1.9"/>
      <path d="M44 61Q51 54 56 55M101 52Q113 50 119 59" stroke-width="2.7"/>
    </g>
   </svg>
 </div>
 <div class="huff"><i></i><i></i><i></i></div>
 <canvas width="512" height="512" class="rim20" aria-hidden="true"></canvas>
 <svg class="motion11" viewBox="0 0 166 166" aria-hidden="true" fill="none">
  <g class="notes11" stroke="#352339" stroke-width="4.8" paint-order="stroke" stroke-linejoin="round">
   ${['#a6efdc','#fdda94','#ffaf95'].map(shade=>'<path fill="'+shade+'" d="M-2 -9L9 -13L10 -5L2 -3V8C2 14 -10 15 -10 9Q-10 4 -2 4Z"/>').join('')}
  </g>
  <g class="alert11" stroke="#55283a" stroke-linejoin="round" fill="#ffbe77" stroke-width="2">
   <path d="M-23 5L-17 -14L-10 0L3 -16L2 -3L19 -7L8 5L19 10L-3 14L-6 5Z"/>
  </g>
  <g class="wind11" stroke-linecap="round">
   <path d="M-35 -3Q-32 -37 -5 -39M34 -6Q31 28 6 39" stroke-width="4"/>
   <path d="M-30 -27L-37 -1L-23 -13M30 21L35 -4L21 10" stroke-width="3.5"/>
   <path d="M-49 11L-56 15M41 -20L51 -27M-37 -34L-45 -40" stroke-width="3"/>
  </g>
  <g class="wisp11" stroke-linecap="round">
   <path stroke-width="11" opacity=".48" stroke="#ffc874"/><path stroke-width="4" stroke="#fff3bf"/><path stroke-width="3" stroke="#ffa67c"/>
  </g>
  <g class="meteor11">
   <g class="flame11">
    <path fill="#fa7659" opacity=".93" d="M-102 -18L-54 -17L-72 -29L-15 -16L7 -6L6 18L-76 23L-50 10L-126 -2L-70 -5Z"/>
    <path fill="#fdbf72" d="M-63 -12L-20 -12L-42 -22L-3 -8L5 8L-55 18L-34 6L-92 0L-38 -3Z"/>
    <path fill="#fff7c2" d="M-28 -14L2 -9L12 6L-37 12L-23 4L-54 1L-21 -4Z"/>
    <path d="M-116 20L-86 15M-88 -22L-123 -27M-116 7L-145 9" stroke="#ffb872" stroke-width="3"/>
   </g>
   <g class="stone11">
    <path d="M-18 -8L-9 -18L7 -16L17 -10L21 4L10 17L-6 20L-19 10Z" fill="#ab7274" stroke="#362441" stroke-width="3.3"/>
    <path d="M-15 -8L-8 -16L7 -14L12 -11L-4 -9L-9 2L-16 8Z" fill="#f7c49b"/>
    <path d="M-13 12L3 13L11 4L16 -7L19 4L9 16L-5 18Z" fill="#654768"/>
    <path d="M-7 -14L-1 -6L-5 -2L1 1L0 8M15 4L9 5L8 0" stroke-width="2.5" stroke="#4a304d"/>
    <ellipse cx="-5" cy="9" ry="2.8" rx="4" fill="#694364"/><ellipse cx="8" cy="-7" ry="3" rx="3.6" fill="#694364"/>
   </g>
   <g class="spark11">${Array.from({length:5},()=>'<g>'+dust+'</g>').join('')}</g>
  </g>
  <g class="cracks11" stroke="#ffdb88" stroke-linecap="round" stroke-width="3">
   <path d="M-29 -6L-47 -13M-18 -24L-31 -42M9 -26L16 -44M25 -12L42 -24M26 8L48 15M15 22L25 41M-6 27L-10 44M-24 15L-44 26"/>
  </g>

 </svg>`;
}
const poseLabel11={
 whistle:'吹口哨的月亮',wake:'月球突然惊醒',idle:'气鼓鼓的月球',block:'月球伸手截击',throw:'月球伸手抓取航天器，收臂后抛出',
 tired:'月球垂下双手喘气',pitchPrep:'月球伸手抓住目标，准备投出变速球',pitch:'月球投出变速球',
 sweepPrep:'月球压低手掌，准备横扫',sweep:'月球挥手横扫',meteorPrep:'月球伸手接住流星',meteor:'月球捏碎流星',
 retort:'月亮双臂下伸，手背朝发射中心，双手中指朝上',taunt:'月球指着基地嘲笑',rockPrep:'月球举起石块',rock:'月球抛出石块'
};
let battleSpeech=null;
function speak11(quip,x,pose){
 if(!quip)return;
 if(page==='plan'||page==='build'){
    const key=page==='plan'?'plan'+period:(facility==='gun'?'buildGun':'buildPad');
    const line=speech.line(key);
    if(quip.textContent!==line)quip.textContent=line;
    return;
 }
 if(page!=='battle')return;
 const time=x.seconds;
 const q=battleSpeech??={from:-10,kind:'',pending:'',loss:x.damage,pose:null,line:''};
 const kind=pose==='retort'?'hit':pose==='wake'?(x.wakeReason==='count'?'wakeByCount':'wakeByAge'):pose.replace(/Prep$/,'');
 const wake=pose==='wake'&&q.pose!=='wake';
 const instant=(pose==='whistle'&&q.pose!=='whistle') ||
     (pose==='retort'&&q.pose!=='retort'&&(q.kind!=='hit'||time-q.from>=2.55));
 if(x.damage>q.loss){q.pending='hit';q.loss=x.damage}
 if(wake||instant)q.pending=kind;
 else if(q.pose!==pose&&pose!=='idle'&&pose!=='retort'&&q.pending!=='hit'&&
         !(q.pose===pose+'Prep'&&q.kind===kind))q.pending=kind;
 q.pose=pose;
 const age=time-q.from;
 if(!q.kind||wake||instant||q.pending&&age>=2.55||!q.pending&&age>=4.8){
   const next=q.pending||kind;
   q.line=speech.next(Object.hasOwn(jamCopy.scenes,next)?next:"idle");
   q.from=time;q.kind=next;q.pending='';
 }
 // Leave the left-hand wind-up unobstructed. Prefer existing speech pauses.
 const line=q.line.length>10?q.line.replace(/^(.{1,8}?(?:[。，？！]|……))(.{2,10})$/,'$1\n$2'):q.line;
 if(quip.textContent!==line)quip.textContent=line;
}

// Glove pivot offsets are measured from each atlas cell's centre to its cuff.
const cuff11={salute:[2.5,22.5],fist:[13,21],palm:[9,24],grip:[-17,20],index:[21,-5]};
// Animated poses between the approved atlas extremes. Screen coordinates use
// the same local pixels as the arm, Z increases toward the camera.
const MoonHands20=(()=>{
 'use strict';
 const rad=Math.PI/180, clamp=t=>Math.min(1,Math.max(0,t));
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const key=(t,...k)=>{
   for(let i=2;i<k.length;i+=2)if(t<=k[i])return mix(k[i-1],k[i+1],ease(k[i-2],k[i],t));
   return k.at(-1);
 };
 // A short acceleration and a long coast distribute the return over the
 // whole elbow sweep. A single eased half-turn would peak in mid-recovery.
 function recover(t,begin,from,to){
   const duration=31-begin,u=Math.min(duration,Math.max(0,t-begin)),r=4;
   const travel=u<r?u*u/(2*r):u>duration-r?duration-r-(duration-u)**2/(2*r):u-r/2;
   return mix(from,to,travel/(duration-r));
 }
 // Angles in the plane are defined for the right arm. The projection mirrors
 // the entire local frame, including the thumb and all the depth tests.
 function throwPose(m,t){
   const side=m.route==='side',front=m.route==='front',fast=m.mode==='fast';
   const rock=m.style==='rock',burst=m.style==='meteor',heavy=rock||burst;
   const aim=Math.atan2(m.v[1],m.hand*m.v[0])/rad;
   const k=(...a)=>key(t,...a);
   if(fast){
     // A tucked elbow, then a straight drive with a short final finger lead.
     const rest=restDir(m.hand),arm=k(-10,aim-20,-5,aim-19,0,aim-6,5,aim*.56+34,11,82,16,69,22,rest+38,27,rest);
     const flex=k(-8,-5,0,6,6,8,13,-4,24,0);
     return {arm,heading:arm+flex,roll:k(-10,43,0,146,5,159,16,108,25,48),
       tilt:k(-10,-13,-3,13,0,29,4,10,16,42,26,8),settle:ease(19,27,t),
       curls:[0,.04,.27,.56].map((l,j)=>k(-4,1,j<2?0:-1,.045+l,7,.18+l,21,.98)),
       spread:k(-3,0,2,.29,8,.18,17,0),thumb:k(-5,1,-1,.12,9,.36,22,1),
       aim,heavy:false,contact:k(-4,0,-2,.5,0,1,5,1,12,0)};
   }
   const finish=heavy?9:8;
   // Drive the distal forearm first. The wrist adds only a local bend.
   // In a cross-body wind-up, travel through -180, never spin via zero.
   const cross=!side&&!front,ray=aim-(cross?360:0);
   const rest=m.hand>0?-26:-64;
   const held=side?-38:front?-45:-96,snap=side?ray-24:front?ray-5:ray+15;
   const through=side?72:front?79:-242;
   // One acceleration into release. Restarting an ease at each key creates
   // a false stop in the middle of a fast throw.
   const u=clamp((t+10)/10),drive=u+u*(1-u)*(.92*u-.31);
   const arm=t>=finish?recover(t,cross?11:14,through,cross?rest-360:rest):
     t<0?mix(held,snap,drive):mix(snap,through,ease(0,finish,t));
   const flex=side?k(-8,5,-4,18,0,24,finish,27,12,24,18,12,24,-4,28,0):
     front?k(-8,-10,-4,3,0,5,finish,13,12,10,18,4,26,0):
     k(-8,-5,-4,-11,0,-15,finish,7,12,11,17,10,27,0);
   const heading=arm+flex;
   // During recovery the fingers fold around the thumb and the projected
   // palm shortens before the forearm comes up. No flat half-turn to idle.
   const roll=side?k(-8,-15,-4,26,-1,86,1,139,finish,169,12,157,18,146,26,50):
     front?k(-8,26,-5,53,1,155,finish,187,12,177,19,147,26,50):
     k(-8,15,-4,-52,-1,-112,1,-157,finish,-188,12,-180,19,-157,26,-58);
   const tilt=side?k(-8,6,-3,28,0,7,finish,-16,12,-11,19,38,23,47,27,8):
     front?k(-8,12,-2,55,0,41,finish,-10,12,-14,19,39,23,46,27,8):
     k(-8,20,-4,38,0,13,finish,-18,12,-13,19,42,22,51,27,7);
   const peel=(a,b,lag)=>k(a,1,b,.045,finish,.075+lag,10,.14+lag,20-lag*6,.91,26,.98);
   // Thumb gives way first. The two propelling fingers finish together.
   const curls=[peel(-2,1,.02),peel(-2,0,.09),peel(-3,0,.29),peel(-4,-1,.52)];
   const fan=m.mode==='cluster'?1.4:burst?1.48:rock?.55:front?.63:side?.87:1.04;
   const twist=m.mode==='pitch'?k(-10,-14,-8,-33,-4,4,2,24,8,0)*(cross?-1:1):0;
   return {arm,heading,roll:roll+twist,tilt,curls,settle:ease(20,27,t),spread:k(-6,.02,0,fan*.54,3,fan,10,.42,18,.02),
     thumb:k(-6,1,-2,.1,2,0,12,.33,18,.68,23,.98),t,aim,heavy,contact:k(-5,0,-2,.66,0,1,3,1,11,0)};
 }
 // The idle drawing's axis from the cuff centre to the knuckles.
 function blendPose(base,dir,target,w,followArm=false){
   const a=base||{arm:dir,heading:dir,tilt:8,roll:48,spread:0,curls:[1,1,1,1],thumb:1,settle:1};
   const cross=(x,y)=>x+(((y-x+540)%360)-180)*w;
   const arm=followArm?mix(a.arm,target.arm,w):cross(a.arm,target.arm);
   return {arm,heading:arm+mix(a.heading-a.arm,target.heading-target.arm,w),
     // Roll keys already describe a continuous turn. Re-selecting the
     // shortest arc per frame would flip an inward slap during recovery.
     roll:mix(a.roll,target.roll,w),tilt:mix(a.tilt,target.tilt,w),
     thumb:mix(a.thumb,target.thumb,w),spread:mix(a.spread,target.spread,w),
     settle:mix(a.settle||0,target.settle||0,w),bow:mix(a.bow||0,target.bow||0,w),
     curls:a.curls.map((v,i)=>mix(v,target.curls[i],w))};
 }
 // The idle drawing's axis from the cuff centre to the knuckles.
 function restDir(sign){return 13+sign*19-Math.atan2(21,13)/rad}
 // A short slap. The wrist leads, the four pads catch up at contact,
 // then the knuckles turn towards the viewer as the fingers sweep past.
 function slapPose(h,sign,t,low=false){
   const a=h.bend[0]-h.p[0],b=h.bend[1]-h.p[1];
   const phi=Math.atan2(b,sign*a)/rad,turn=(phi>90?-1:1)*(low?-1:1);
   const k=(...pairs)=>key(t,...pairs);
   // If a cross-body throw already has the free forearm pointing down,
   // strike with fingers down on that side instead of flipping the wrist.
   const strike=phi-(turn>0?93:267)+(low&&turn<0?360:0);
   // On the two central lanes the rebound can point back inwards.
   // Pre-align the elbow during the draw so the wrist never has to flip.
   const aim=strike+turn*10;
   const draw=aim+Math.max(-34,Math.min(34,(low?69:-66)-aim));
   const extension=low?Math.max(45,strike-64):turn>0?-18:-134;
   const arm=k(-5,draw,-2,aim,0,strike+turn*21,6,extension,13,extension-8*turn,24,restDir(sign));
   const flex=turn*k(-5,-9,-2,-25,0,-21,3,-5,7,13,13,7,21,0);
   const fold=k(-5,.14,-1,.024,3,.03,8,.17,14,.42,22,.97);
   const lag=k(-5,.18,-1,.045,4,.06,10,.27,23,0);
   return {arm,heading:arm+flex,roll:turn*k(-5,7,-2,26,0,72,4,148,9,164,16,127,23,48),
     tilt:k(-5,21,-2,14,0,8,5,-18,10,-12,16,36,23,8),
     curls:[0,.17,.56,1].map(l=>clamp(fold+l*lag)),
     thumb:k(-5,.34,-1,.44,4,.20,10,.45,22,1),spread:k(-5,.36,-1,.09,3,.11,8,.45,20,0),
     settle:ease(15,23,t)};
 }
 function gesture({style,sign,cast,ct,active,pose,p,st,beat,power,wrench,lag,drop,wheel,grab,pointing=0,swipe}){
   const rest=restDir(sign);
   const open=(heading,roll,tilt,curl,spread,thumb=.2,trail=.12,arm=heading,settle=0)=>({
     arm,heading,roll,tilt,curls:[curl,curl+trail*.23,curl+trail*.65,curl+trail],spread,thumb,settle
   });
   if(active&&cast&&ct>=-10&&ct<28)return throwPose(cast,ct);
   // Keep the same four fingers, thumb and prop through capture and the
   // whole wind-up. Fit the last held poses to the start of the delivery.
   if(active&&cast&&ct< -10){
     const rock=cast.style==='rock',meteor=cast.style==='meteor',fast=cast.style==='pitch';
     const t=ct,u=t+(fast||rock||meteor?180:68);
     const from=1-ease(0,9,u),k=(...pairs)=>key(t,...pairs);
     const near=grab?1-ease(55,146,Math.abs(grab.contact[0]-800)):0;
     const catchDir=meteor?-24:rock?-47:-23-near*41;
     const take=meteor?ease(-89,-73,t):rock?ease(5,22,u):ease(16,23,u);
     const reach=meteor?ease(0,49,u):ease(0,15,u);
     const carry=meteor?ease(-74,-44,t):rock?ease(12,39,u):ease(26,42,u);
     const aim=mix(mix(rest,catchDir,reach),-51,carry);
     let arm=aim,roll=mix(42,16,take),tilt=8+reach*(1-take)*19;
     if(cast.mode==='cluster'){
       const tighten=k(-138,0,-104,1,-52,1,-29,0);
       arm=mix(aim,-114,tighten);
       roll=mix(roll,-38,tighten);tilt+=17*tighten;
     }else if(cast.mode==='fast'){
       arm=mix(aim,-18,ease(-139,-95,t));
       tilt-=32*ease(-100,-42,t);
     }else if(rock||fast){
       // Only the shoulder travels full turns. Dampen axial roll during
       // the tightest and fastest turns to keep the cuff on the arm.
       arm=wheel?-64+11*(1-Math.cos(wheel.theta))+4*Math.sin(wheel.theta):
         t< -87?mix(aim,k(-138,-51,-115,-9,-87,-64),carry):-64;
       if(wheel)tilt+=7*(1-Math.cos(wheel.theta));
     }
     const drive=ease(cast.mode==='fast'?-43:-18,-10,t),next=throwPose(cast,-10);
     arm=mix(arm,next.arm,drive);
     const flex=mix((1-from)*(1-carry)*mix(9,-6,near),next.heading-next.arm,drive);
     const curl=mix(mix(.055,.87,take),1,drive);
     if(cast.mode==='pitch')roll+=k(-30,0,-24,53,-18,-32,-12,0);
     const grip=open(arm+flex,mix(roll,next.roll,drive),mix(tilt,next.tilt,drive),curl,
       (1-from)*(1-take)*(meteor?1.18:.83),mix(mix(.04,1,take),1,drive),.13*(1-drive),arm,from);
     grip.clasp=take*(1-ease(-15,-10,t));
     grip.bow=near*reach*(1-carry)*.65+(wheel?.strength||0)*.31;
     if(cast.mode==='cluster'){
       const press=key(t,-104,0,-91,1,-78,0,-65,1,-52,0);
       const hold=key(t,-136,0,-104,1,-52,1,-30,0);
       grip.curls=grip.curls.map((f,i)=>mix(f,.56+.38*press+.02*i,hold));
       grip.thumb=mix(grip.thumb,.33+.64*press,hold);
       // Cup the outside of the payload. Leave its inside edge clear
       // for the other palm at both pressure peaks.
       grip.press=hold*(.5+.5*press);
     }
     return grip;
   }
   // The counterweight follows the same recovery as the throwing hand.
   // Stay articulated through the short pause between anticipation and drive.
   if(cast&&!active&&cast.mode==='cluster'&&ct>=-139&&ct< -27){
     const u=ease(-139,-104,ct)*(1-ease(-52,-27,ct));
     const squeeze=key(ct,-104,0,-91,1,-78,0,-65,1,-52,0);
     const dir=mix(rest,-128-12*squeeze,u);
     const support=open(dir-u*12,42+78*u,9+11*u,mix(.97,.13+.15*squeeze,u),
       .48*u*(1-squeeze),1-u*(.8-.33*squeeze),.12*u,dir,1-u);
     support.bow=.38*u;return support;
   }
   if(cast&&!active&&ct>=-27&&ct<23){
     const cross=cast.route==='cross',k=(...a)=>key(ct,...a),lift=cast.style==='pitch'||cast.style==='rock'?-11:-43;
     const arm=cross?k(-27,cast.mode==='cluster'?rest:lift,-15,63,-5,72,8,74,22,-45):
       k(-27,cast.mode==='cluster'?rest:lift,-15,57,-6,-34,1,-61,10,-57,22,-45);
     const flex=cross?k(-27,0,-11,12,3,6,22,0):k(-27,0,-12,9,1,-19,10,-14,22,0);
     const fold=k(-27,.96,-15,.24,-7,.49,0,.13,10,.25,22,.94);
     return open(arm+flex,k(-27,28,-16,54,1,cross?157:133,12,125,22,39),
       k(-27,9,-15,23,-6,41,0,cross?12:-16,10,4,17,38,22,12),
       fold,.69*(1-fold),.16+.84*fold,.22*(1-fold),arm,Math.max(1-ease(-27,-19,ct),ease(14,22,ct)));
   }
   if(pose==='taunt'&&sign>0&&pointing>0){
     const stretch=ease(.28,.97,pointing);
     const dir=mix(rest,60-beat*11,pointing);
     const index=open(dir,42+79*stretch,10-7*stretch,.94,0,.96,.025,dir-12*stretch,1-stretch);
     index.curls[0]=mix(1,.018,stretch);
     index.pointing=stretch;
     return index;
   }
   if(style!=='palm')return null;
   if(active&&(pose==='sweepPrep'||pose==='sweep')){
     const t=pose==='sweepPrep'?p-1:p;
     const k=(...a)=>key(t,...a);
     // Curl the short fingers first and rotate around the long axis.
     // Closing the hand moves its cuff back to the painted fist pivot.
     const close=Math.max(1-ease(-.613,-.435,t),ease(.59,.82,t));
     // Keep the fingers high, pitch them in depth and roll the striking
     // edge towards the actual rebound. An inside return uses the other edge.
     const [vx,vy]=swipe.arc.v,signRoll=vx<0?-1:1;
     const phi=Math.atan2(vy,vx)/rad,delta=.60*Math.min(phi,180-phi);
     const aim=phi-(signRoll>0?90+delta:270-delta);
     const roll=signRoll*Math.atan2(Math.sin(40*rad),Math.tan(delta*rad))/rad;
     const strike=aim+20;
     const arm=k(-.613,4,-.43,-33,-.25,-60,-.04,-73,.20,strike,.40,strike+17*signRoll,.56,-52,.82,-45);
     const flex=k(-.613,0,-.43,-7,-.25,-15,.06,-23,.20,-20,.39,-9,.58,-5,.82,0);
     const vertical=open(arm+flex,k(-.613,36,-.43,-18*signRoll,-.25,8*signRoll,.04,24*signRoll,
       .20,roll,10/45,mix(roll,104*signRoll,.32),12/45,104*signRoll,.414,155*signRoll,.51,146*signRoll,.82,42),
       k(-.613,8,-.45,34,-.08,9,.20,40,.37,-19,.67,34,.82,8),
       k(-.613,1,-.45,.53,-.29,.05,.3,.025,.56,.16,.69,.54,.82,1),
       k(-.613,0,-.23,.39,.17,.22,.36,.27,.63,.31,.8,0),
       k(-.613,1,-.25,.21,.17,.74,.38,.16,.67,.62,.82,1),.19,arm,close);
     vertical.bow=k(-.48,0,-.23,.51,.06,1,.18,0);
     return vertical;
   }
   if(pose==='tired'){
     const u=clamp(drop),arm=mix(rest,86,u);
     return open(arm+u*(13+9*lag),mix(32,136+18*lag,u),mix(10,5-19*lag,u)+42*Math.sin(u*Math.PI),
       mix(.94,.23+.09*lag,u),.09*u,1-.31*u,.34*u,arm,1-ease(.02,.61,u));
   }
   if(pose==='whistle')return open(61+8*st,42+21*beat*sign,19*st,.24,.24,.47,.27);
   if(pose==='wake'){
     const u=ease(0,.105,p),rest=ease(.2,.33,p);
     const arm=mix(mix(61+8*st,-60-11*sign,u),-45,rest);
     return open(arm,mix(42+21*beat*sign,15+26*sign,u)+54*rest,
       mix(19*st,16,u)+32*Math.sin(Math.PI*u),.24-.21*u+.87*rest,
       (.24+.98*u)*(1-rest),.47-.45*u+.93*rest,.24-.18*u,arm,ease(.25,.33,p));
   }
   return null;
 }
 function project(s,sign,scale){
   const a=s.heading*rad,c=Math.cos(a),d=Math.sin(a),b=s.tilt*rad,r=s.roll*rad;
   const cp=Math.cos(b),sp=Math.sin(b),cr=Math.cos(r),sr=Math.sin(r);
   // F runs wrist to knuckle, R across the pads to the thumb, N out of
   // the palm. Wrist roll turns both R and N around F, even edge-on.
   const point=(x,y,z)=>{
     const u=-x*cr+z*sr,v=x*sr+z*cr,f=y*cp-v*sp,depth=y*sp+v*cp;
     const q=220/(220-depth);
     return [sign*(c*f-d*u)*q,(d*f+c*u)*q,depth];
   };
   // As the hand closes, approach the rounded knuckles and crossing
   // thumb of hands.png in wrist coordinates. The cuff and every digit
   // share the same axial frame, including the last pose before the atlas.
   const closed=s.settle||0;
   const fist=(p,x,y,z)=>[mix(p[0],sign*(c*y+d*x),closed),
     mix(p[1],d*y-c*x,closed),mix(p[2],z,closed)];
   const fingers=[];
   const pads=[13.6,4.4,-4.7,-13.1],lens=[18,20,17.4,12.8];
   for(let j=0;j<4;j++){
     const x=pads[j],l=lens[j],bend=clamp(s.curls[j])*rad;
     const y=7-(j===3?2.3:0),f=j===0?.31:j===1?.07:j===2?-.15:-.40;
     const start=point(x*.84,y-3,0);
     let X=x,Y=y,Z=0;
     const joints=[start,point(X,Y,Z)];
     for(const [part,deg] of [[.46,43],[.32,113],[.22,171]]){
       X+=f*part*l*s.spread;
       if(s.pointing&&j===0){
         X+=part*6.3*s.pointing;
         Y+=part*9*s.pointing;
       }
       Y+=part*l*Math.cos(bend*deg);
       Z+=part*l*Math.sin(bend*deg);
       joints.push(point(X,Y,Z));
     }
     if(closed){
       const knuckle=[10.7,.9,-8.2,-11.8][j],high=[10.8,13.7,10.7,4.4][j];
       const pad=[[x*.64,-4,-1],[knuckle,high*.58,-1],[knuckle,high,2],
         [knuckle*.92,high-1.2,5],[knuckle*.82,high-5,8]];
       for(let n=0;n<5;n++)joints[n]=fist(joints[n],...pad[n]);
     }
     fingers.push({j,pts:joints,tip:joints[4],radius:mix(j===3?4.45:j===2?4.8:5,6.15,closed),depth:joints[3][2]});
   }
   const h=s.thumb;
   const thumb=[point(6,-9,2),point(13,-5,6),point(20-6*h,1,8+5*h),
     point(26-15*h,7,8+10*h),point(29-24*h,10,7+11*h)];
   if(closed){
     const pad=[[4,-10,4],[9,-8,8],[11,-2,11],[7,2,12],[1,.6,14]];
     for(let n=0;n<5;n++)thumb[n]=fist(thumb[n],...pad[n]);
   }
   fingers.push({j:4,pts:thumb,tip:thumb[4],radius:mix(5.85,6.7,closed),depth:thumb[2][2]});
   const offset=[sign*(s.press||0)*10,0];
   if(s.contact){
     // World-space centre stays at the gameplay anchor. Slide the pads
     // around the object until the middle fingertip touches its rear edge.
     const t=s.aim*rad,tip=fingers[1].tip,reach=(s.heavy?15:12)/scale+5;
     offset[0]=-s.contact*(tip[0]+reach*sign*Math.cos(t));
     offset[1]=-s.contact*(tip[1]+reach*Math.sin(t));
   }
   const wrist=fist(point(0,-18,0),0,-Math.hypot(13,21),0);
   return {point,fingers,offset,normal:cr*cp,sign,s,roll:cr,
     cuff:[wrist[0]+offset[0],wrist[1]+offset[1]],wrist};
 }

 const ink='#372136',cloth='#f6d9b9',shade='#ce9994';
 function paint(canvas,rig){
   if(!canvas?.getContext)return;
   const g=canvas.getContext('2d');
   if(!g)return;
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
   const {point:P,fingers,offset,wrist,normal,roll}=rig;
   const unit=canvas.width/160;
   g.setTransform(unit,0,0,unit,canvas.width*.5+offset[0]*unit,canvas.height*.5+offset[1]*unit);
   g.lineJoin=g.lineCap='round';
   function line(pts,width,color,ox=0,oy=0){
     const last=pts.at(-1);
     g.beginPath();g.moveTo(pts[0][0]+ox,pts[0][1]+oy);
     for(let i=1;i<pts.length-1;i++){
       const a=pts[i],b=pts[i+1];
       g.quadraticCurveTo(a[0]+ox,a[1]+oy,(a[0]+b[0])*.5+ox,(a[1]+b[1])*.5+oy);
     }
     g.lineTo(last[0]+ox,last[1]+oy);g.strokeStyle=color;g.lineWidth=width;g.stroke();
   }
   // Tapered brush marks match the atlas folds. On the back they run
   // along the metacarpals, on the palm they arc across the pads.
   function fold(a,b,c,w,color=ink){
     const dx=c[0]-a[0],dy=c[1]-a[1],f=w/Math.max(.01,Math.hypot(dx,dy));
     g.beginPath();g.moveTo(...a.slice(0,2));g.quadraticCurveTo(b[0]-dy*f,b[1]+dx*f,c[0],c[1]);
     g.quadraticCurveTo(b[0]+dy*f,b[1]-dx*f,a[0],a[1]);g.fillStyle=color;g.fill();
   }
   const palm=[],closed=rig.s.settle||0;
   // Convex envelope of the palm at the heel and at the knuckles.
   for(const [y,rx,rz] of [[-12-2*closed,8+2*closed,4],[-5,12.6,5.9],[3,13.4,5.6],[7,12,4.6]]){
     for(let i=0;i<16;i++)palm.push(P(rx*Math.cos(i*Math.PI/8),y,rz*Math.sin(i*Math.PI/8)));
   }
   palm.sort((a,b)=>a[0]-b[0]);
   const hull=[];
   for(let k=0;k<2;k++){
     const n=hull.length;
     for(const p of palm){
       while(hull.length>=n+2){
         const a=hull.at(-2),b=hull.at(-1);
         if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
         hull.pop();
       }
       hull.push(p);
     }
     hull.pop();palm.reverse();
   }
   function base(color,width,ox=0,oy=0){
     g.beginPath();
     for(const [x,y] of hull)g.lineTo(x+ox,y+oy);
     g.closePath();g.lineWidth=width;g.strokeStyle=g.fillStyle=color;g.fill();g.stroke();
   }
   // A single exterior contour. Only the visible portion of each knuckle
   // overlaps its neighbours. Keep the roots joined to the palm.
   const parts=[...fingers].sort((a,b)=>a.depth-b.depth);
   base(ink,14);
   for(const f of parts)line(f.pts,f.radius*2+4.3,ink);
   base(shade,9.6);
   for(const f of parts)line(f.pts,f.radius*2,shade);
   for(const f of parts){
     if(f.j===4&&f.depth>0)continue;
     const pts=f.pts,far=f.depth< -7;
     line(pts,f.radius*2-1.7,far?'#e7bdab':cloth,-.32,-.91);
   }
   base(cloth,7.5,-.4,-1.18);
   const crease=(1-closed)*clamp((Math.abs(normal)-.26)*1.8);
   if(normal>.26){
     fold(P(-14,0,5),P(-6,6,8),P(5,5,7),1.95*crease);
     fold(P(-4,-11,6),P(-1,-2,8),P(10,0,8),1.95*crease);
     fold(P(1,-12,6),P(2,-5,8),P(9,-2,8),1.38*crease);
   }
   const edge=1-Math.abs(roll);
   // Ink only the line shared by adjacent fingers. Perspective can put a
   // bent fingertip in front of the same finger's base.
   for(const f of parts){
     const {pts,tip,j,radius:r}=f;
     if(j===4){
       if(f.depth<0)continue;
       line(pts.slice(1),r*2+3.6,ink);
       line(pts,r*2,shade);
       line(pts,r*2-1.8,cloth,-.4,-1);
       fold(P(4,-11,7),P(6,-1,8),pts[2],1.85*(1-closed));
       if(closed){
         const a=rig.s.heading*rad,c=Math.cos(a),d=Math.sin(a);
         const pad=(x,y)=>[rig.sign*(x*c-y*d),x*d+y*c];
         fold(pad(-6,-10),pad(-8,1),pad(1,6),1.53*closed);
         fold(pad(-4,3),pad(-5,6),pad(-9,6),1.28*closed);
       }
       continue;
     }
     const nearer=j!==0&&f.depth>=fingers[j-1].depth?j-1:j<3&&f.depth>fingers[j+1].depth?j+1:-1;
     if(nearer>=0||edge>.57||rig.s.curls[j]>.45){
       const bent=rig.s.curls[j]>.45;
       const strip=bent?pts.slice(2):[pts[1].map((v,i)=>mix(v,pts[2][i],.33)),...pts.slice(2)];
       line(strip,r*2+3.25,ink);
       line(pts,r*2,shade);
       line(pts,r*2-1.55,cloth,-.34,-.86);
     }
     if(f.depth>3)fold([tip[0]-3,tip[1]-1],[tip[0]-2,tip[1]-4],[tip[0]+1,tip[1]-3],1.05,'#fff0d3');
   }
   if(normal<-.26){
     for(const x of [-7,0,7])fold(P(x*.74,-10,-6),P(x*.78,-2.5,-7),P(x,3.5,-6),1.69*crease);
   }
   // Rolled cuff has its own solid cross-section even when edge-on.
   const joint=mix(rig.s.arm,rig.s.heading,.33)*rad;
   const q=Math.atan2(-Math.sin(joint),-rig.sign*Math.cos(joint))+rig.sign*closed*6*rad;
   const w=(7.9-2.4*edge)*(1-closed);
   // A single rounded sleeve. The end caps lengthen into the painted
   // ellipse as the hand closes, with no second outline at the transition.
   g.save();g.translate(wrist[0],wrist[1]);g.rotate(q);
   const rim=(rx,ry,color,x=0)=>{
     g.beginPath();
     g.ellipse(x,w,rx,ry,0,0,Math.PI);
     g.ellipse(x,-w,rx,ry,0,Math.PI,Math.PI*2);
     g.closePath();g.fillStyle=color;g.fill();
   };
   rim(8.2-.7*closed,8.2+6.8*closed,ink);
   rim(6.2-.7*closed,6.2+6.8*closed,shade);
   const light=4.68+.82*closed,cap=4.68+8.32*closed,offsetX=-(1-closed)*1.25*Math.sin(q);
   rim(light,cap,cloth,offsetX);
   if(closed){g.globalAlpha=closed;rim(light,cap,'#ffebca',offsetX)}
   g.restore();
   const u=-Math.sin(q)*w,v=Math.cos(q)*w;
   fold([wrist[0]-u,wrist[1]-v-3],[wrist[0],wrist[1]-4],[wrist[0]+u,wrist[1]+v-3],1.7*(1-closed),'#fff3dd');
 }
 // Keep the final section of the arm straight inside the rolled cuff.
 // The elbow rounds off upstream, including when the elbow doubles back.
 function sleeve(sx,sy,ax,ay,wx,wy,dir,sign,bow=0){
   const u=sign*Math.cos(dir*rad),v=Math.sin(dir*rad);
   const span=Math.hypot(wx-sx,wy-sy);
   const reach=clamp((span-30)/160);
   const straight=10+reach*6;
   const length=mix(25,44,ease(10,47,span))+reach*68;
   const ex=wx-u*length,ey=wy-v*length;
   // Elevate a quadratic through the elbow to a cubic. Preserve some of
   // the shoulder's lead, especially on wide reaches, without a pointed elbow.
   const dx=(wx-sx)/Math.max(1,span),dy=(wy-sy)/Math.max(1,span);
   const skew=dx*v-dy*u,turn=clamp(.58-(dx*u+dy*v)*.74);
   const lead=length*turn;
   // The near elbow has to clear the returning forearm. Spread the
   // two halves of the U around the joint, leaving its tangent unchanged.
   const a=mix(mix(sx,ex,.58),ax,.2+.18*reach)+dy*skew*lead-sign*59*bow;
   const b=mix(mix(sy,ey,.58),ay,.2+.18*reach)-dx*skew*lead;
   return 'M'+sx+' '+sy+' C'+a+' '+b+' '+mix(wx,ex,.77)+' '+mix(wy,ey,.77)+' '+
     (wx-straight*u)+' '+(wy-straight*v)+' L'+wx+' '+wy;
 }
 function clasp(ctx,mitt,zoom){
   const rig=mitt?.fingers20,n=rig?.s.clasp||0;
   if(!n)return;
   const src=mitt.querySelector('.digits20');
   if(!src)return;
   ctx.save();ctx.scale(zoom,zoom);ctx.beginPath();
   for(const j of [0,1]){
     const f=rig.fingers[j],r=(f.radius+1.78)*ease(0,.54,n);
     const [a,b]=f.pts[2],t=n*(j===1 ? .61 : .96);
     const x=mix(a,f.tip[0],t),y=mix(b,f.tip[1],t);
     ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);
   }
   ctx.clip();
   ctx.drawImage(src,-80,-80,160,160);ctx.restore();
 }
 return {gesture,throwPose,project,paint,sleeve,restDir,slapPose,blendPose,clasp};
})();

// The satellite used to be baked into the closed atlas cell.
function drawSat20(mitt,rig,scale,t){
 const sheet=mitt.querySelector('.atlas20'),surface=mitt.querySelector('.digits20');
 if(!sheet?.naturalWidth||!surface?.getContext)return;
 const g=surface.getContext('2d'),unit=surface.width/160;
 if(!g)return;
 g.save();g.setTransform(unit,0,0,unit,surface.width/2,surface.height/2);
 const r=19/scale*Math.min(1,scale);
 g.beginPath();g.rect(-38,-38,76,76);
 if(t< -3){
   for(const f of rig.fingers.slice(0,2)){
     const x=f.tip[0]+rig.offset[0],y=f.tip[1]+rig.offset[1];
     g.moveTo(x+4.5,y);g.arc(x,y,4.5,0,2*Math.PI);
   }
 }
 g.clip('evenodd');g.rotate(rig.sign*(.13+.003*rig.s.roll));
 g.beginPath();g.moveTo(-r,-r);g.lineTo(r,-r);g.lineTo(r,.42*r);
 g.lineTo(.68*r,r);g.lineTo(-r,r);g.closePath();g.clip();
 g.drawImage(sheet,0,sheet.naturalHeight/2,sheet.naturalWidth/2,sheet.naturalHeight/2,-r,-r,2*r,2*r);
 g.restore();
}
function glove11(holder,sign,px,py,elbowX,elbowY,twist,style,y,shift=0,wide=1,high=1,tilt=0,bend=null,gesture=null,sat=false,ct=0,socket=null){
 const glove=holder.lastElementChild,theta=twist*Math.PI/180;
 const mirror=style==='grip'?sign:-sign,[ox,oy]=cuff11[style];
 const rig=gesture?MoonHands20.project(gesture,sign,wide):null;
 let wx=px+mirror*wide*(ox*Math.cos(theta)-oy*Math.sin(theta)),wy=py+high*(ox*Math.sin(theta)+oy*Math.cos(theta));
 if(rig){wx=px+wide*rig.cuff[0];wy=py+high*rig.cuff[1]}
 // An independent shoulder tangent and cuff tangent let the arm trail its hand.
 const rot=tilt*Math.PI/180,ax=83+(socket?socket[0]:shift+sign*53*Math.cos(rot)),
   ay=83+(socket?socket[1]:6+y+sign*53*Math.sin(rot));
 const ex=83+sign*elbowX,ey=83+elbowY;
 const [a,b]=bend?[83+sign*bend[0],83+bend[1]]:
    [ax+(ex-ax)*.67,ay+(ey-ay)*.67];
 const dir=rig?rig.s.arm:Math.atan2(py-wy,sign*(px-wx))*180/Math.PI;
 const curve=MoonHands20.sleeve(ax,ay,a,b,wx,wy,dir,sign,rig?.s.bow);
 const thickness=(1-Math.min(.21,Math.max(0,Math.hypot(wx-ax,wy-ay)-124)*.002))*
     (socket?1+Math.max(-.10,Math.min(.09,socket[2]*.002)):1);
 for(const path of holder.firstElementChild.firstElementChild.children){
   path.setAttribute('d',curve);
   path.style.strokeWidth=Number(path.getAttribute('stroke-width'))*thickness;
 }
 if(glove.dataset.style!==style){glove.dataset.style=style;glove.className='mitt9 '+style}
 const canvas=glove.querySelector('.digits20');
 glove.fingers20=rig;
 glove.style.backgroundImage=rig?'none':'';
 glove.querySelector('b').style.display=rig?'none':'';
 canvas.style.display=rig?'block':'none';
 if(rig){
   MoonHands20.paint(canvas,rig);
   if(sat)drawSat20(glove,rig,wide,ct);
 }
 glove.style.transform='translate('+px+'px,'+py+'px) scale('+(rig?wide:mirror*wide)+','+high+') rotate('+(rig?0:twist)+'deg) translate(-50%,-50%)';
}
const retortChoice20=typeof location==='undefined'?null:new URLSearchParams(location.search).get('retort');
// Live creates one object per reaction. The viewer rebuilds it when
// seeking backwards, so use the shot and start frame in the viewer.
const retortReplay20=typeof document!=='undefined'&&!!document.getElementById?.('reel');
const retortFaces20=retortReplay20?new Map():new WeakMap();
function reaction20(x){
 const choice=x.retort.expression||retortChoice20;
 if(choice==='taunt'||choice==='angry')return choice;
 const event=retortReplay20?location.hash+'/'+Math.round(x.retort.start*60):x.retort;
 if(!retortFaces20.has(event))retortFaces20.set(event,Math.random()<.5?'angry':'taunt');
 return retortFaces20.get(event);
}
// The arms reach down and towards the foreground. The back of each
// glove faces the deck. Its upper knuckles stay above a low, forward
// cuff, so the rising finger is independent of the arm's screen tangent.
function saluteArm20(holder,sign,p,time,shift,y,tilt){
 const lerp=(a,b,t)=>a+(b-a)*t;
 const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 const q=p-(sign<0?.032:0);
 const arm=ease(.027,.252,q)*(1-ease(.736,.950,q));
 const show=ease(.145,.261,q)*(1-ease(.725,.821,q));
 const finger=ease(.204,.287,q)*(1-ease(.701,.781,q));
 const pop=Math.sin(Math.PI*ease(.239,.372,q));
 const kick=pop+.74*Math.sin(Math.PI*ease(.451,.585,q));
 const flutter=kick*Math.sin(62*time+sign*.6);
 const az=tilt*Math.PI/180,base=53+16*arm;
 const ax=83+shift+sign*base*Math.cos(az),ay=89+y+sign*base*Math.sin(az);
 const rest=13+19*sign-Math.atan2(21,13)*180/Math.PI;
 const r=rest*Math.PI/180,beat=Math.sin(time*4.7),st=Math.sin(time*2.7);
 const x0=83+sign*(115+sign*beat*4-24.7*Math.cos(r));
 const y0=83-13+sign*(st*4+23)+st*6-24.7*Math.sin(r);
 const bow=Math.sin(Math.PI*arm);
 const wx=lerp(x0,83+sign*(55+1.6*flutter),arm)+sign*36*bow;
 const wy=lerp(y0,83+204+5*pop+4*flutter+2*sign,arm)-7*bow;
 // Present the knuckles by shortening the fist, then opening its width.
 // Only the finger flicks up. The cuff does not spin through a half-turn.
 const dir=lerp(rest,-101,arm)-3*show+1.8*flutter;
 const a=dir*Math.PI/180,ux=sign*Math.cos(a),uy=Math.sin(a);
 const size=1+.39*show+.105*kick,depth=1-.31*bow-.102*show;
 const len=lerp(24.7,22.5,show)*depth*size;
 const px=wx+ux*len,py=wy+uy*len;
 const glove=holder.lastElementChild;
 holder.style.zIndex='auto';holder.firstElementChild.style.zIndex='1';glove.style.zIndex='4';
 const extended=arm>.29;
 const style=extended?'salute':'fist';
 if(glove.dataset.style!==style){glove.dataset.style=style;glove.className='mitt9 '+style}
 holder.classList.toggle('reaching',true);
 glove.style.opacity=1;
 glove.style.backgroundImage='';glove.querySelector('b').style.display='';
 glove.querySelector('.digits20').style.display='none';glove.fingers20=null;
 const svg=glove.querySelector('.saluteBody20');
 // Widen the knuckles on approach and foreshorten their depth on the turn.
 const w=size*(.81+.19*show),h=size*depth;
 svg.setAttribute('transform','translate('+(31.5-ux*len)+' '+(31.5-uy*len)+') matrix('+
   [sign*uy*w,-sign*ux*w,-ux*h,-uy*h,0,0].join(' ')+') translate(-34 -54)');
 const digit=glove.querySelector('.digit14');
 digit.setAttribute('transform','translate(29 22) skewX('+(2.1*flutter)+') scale('+(1+.055*kick)+' '+(.15+finger*(.92+.10*pop))+') translate(-29 -22)');
 const zing=glove.querySelector('.zing14');
 zing.style.opacity=Math.min(1,kick*1.34)*finger;
 zing.setAttribute('transform','translate(29 -14) scale('+(.64+.36*kick)+') translate(-29 14)');
 const ang=extended?0:-dir-Math.atan2(21,13)*180/Math.PI;
 glove.style.transform='translate('+px+'px,'+py+'px) scale('+(extended?1:-sign*depth)+','+(extended?1:depth)+') rotate('+ang+'deg) translate(-50%,-50%)';
 // From the side of the face the elbow first clears the cheek. As the
 // arm straightens, its last section passes behind the enlarged fist.
 const ex=83+sign*95,ey=83+47+sign*12;
 const a1=lerp(ax+(ex-ax)*.67,ax+(wx-ax)/3,arm)+sign*39*bow;
 const b1=lerp(ay+(ey-ay)*.67,ay+(wy-ay)/3,arm);
 const a2=lerp(wx+(ex-wx)*.67,wx+(ax-wx)/3,arm)+sign*17*bow;
 const b2=lerp(wy+(ey-wy)*.67,wy+(ay-wy)/3,arm)+35*bow;
 const curve='M'+ax+' '+ay+' C'+a1+' '+b1+' '+a2+' '+b2+' '+wx+' '+wy;
 for(const path of holder.firstElementChild.firstElementChild.children){
   path.setAttribute('d',curve);
   path.style.strokeWidth=Number(path.getAttribute('stroke-width'));
 }
}
// Project a surface point using the same yaw/pitch convention as the atlas.
 function shoulder20(x,y,z,pose){
   const a=pose.yaw*Math.PI/180,b=pose.pitch*Math.PI/180;
   const u=x*Math.cos(a)+z*Math.sin(a),d=z*Math.cos(a)-x*Math.sin(a);
   const v=y*Math.cos(b)+d*Math.sin(b),depth=d*Math.cos(b)-y*Math.sin(b);
   const co=Math.cos(pose.rad),si=Math.sin(pose.rad);
   return [pose.shift+u*pose.squash*co-v/pose.squash*si,pose.y+u*pose.squash*si+v/pose.squash*co,depth];
 }
// Gloves and brush marks share integer ticks in the 1600 × 900 arena.
// Rounded Hermite joins pass each moving target. The last step and the
// follow-through share the exact tangent of the rebounding craft.
function sweepReach20(arc,t){
 const {knots,v,speed}=arc,last=knots.at(-1);
 if(t>=-1){
   const d=speed*(1+(t<0?t:8/3*(1-Math.max(0,1-t/8)**3)));
   return [last.p[0]+v[0]*d,last.p[1]+v[1]*d];
 }
 if(t<=knots[0].t)return knots[0].p;
 const i=knots.findIndex(o=>o.t>=t),a=knots[i-1],b=knots[i],h=b.t-a.t;
 const u=(t-a.t)/h,w=u*u*(3-2*u);
 function tangent(j,k){
   if(!j)return 0;
   if(j===knots.length-1)return speed*v[k];
   const l=knots[j-1],m=knots[j],r=knots[j+1];
   const inV=(m.p[k]-l.p[k])/(m.t-l.t),outV=(r.p[k]-m.p[k])/(r.t-m.t);
   return inV*outV<=0?0:2*inV*outV/(inV+outV);
 }
 return [0,1].map(k=>a.p[k]*(1-w)+b.p[k]*w+
   h*u*(1-u)*((1-u)*tangent(i-1,k)-u*tangent(i,k)));
}

function animateActor(root,x){
 const face=root.querySelector('.moon');if(!face)return;
 const get=s=>face.querySelector('.'+s);
 const incoming=Live.blockLead?.();
 const lead=incoming&&!incoming.secondary&&!x.grab?incoming:null;
 const time=x.seconds,retort=x.retort&&x.pose==='idle';
 const pose=retort?'retort':Object.hasOwn(poseLabel11,x.pose)?x.pose:'idle',side=x.side==='left'?-1:1;
 const strikeSide=lead?lead.hand:side;
 const p=Math.min(1,Math.max(0,retort?(time-x.retort.start)/x.retort.duration:x.phase||0));
 const quiet=pose==='whistle',wake=pose==='wake',tired=pose==='tired',block=pose==='block',casting=pose==='throw',taunt=pose==='taunt';
 const pitch=pose==='pitchPrep',meteor=pose==='meteorPrep',rock=pose==='rockPrep',prep=pitch||meteor||rock;
 const wind=pose==='sweepPrep',sweep=pose==='sweep',release=pose==='pitch'||pose==='rock'||pose==='meteor';
 const lerp=(a,b,f)=>a+(b-a)*f;
 const ease=(start,end)=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,(p-start)/(end-start)))))/2;
 const st=Math.sin(time*2.7),breath=Math.sin(2*Math.PI*(p*14-5*p*p)),beat=Math.sin(time*4.7);
 // Each row alternates a time within the pose and a value. Repeated values are
 // holds. Contacts, projectile detachment and glove recoil share the 60 Hz clock.
 const track=(u,...k)=>{
   if(u<=k[0])return k[1];
   for(let i=2;i<k.length;i+=2)if(u<=k[i])
     return lerp(k[i-1],k[i+1],(u-k[i-2])/(k[i]-k[i-2]));
   return k[k.length-1];
 };
 const key=(...k)=>track(p,...k);
 const ramp20=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 const charge=key(0,0,.07,.12,.13,.85,.16,1.10,.22,1,.8,1,.92,1.10,1,1);
 const anticipate=lead?ramp20(-17,-3,-lead.lead):0;
 const parry=block||!!lead;
 const swing=lead?anticipate:block?key(0,1,.18,1.04,.36,.97,.55,.84,.72,.24,.83,-.035,.94,0):0;
 const coil=wind?key(0,0,.08,.14,.16,.88,.21,1.13,.29,1,.71,1,.85,1.14,.97,1.14,1,1.1):0;
 const sweepTime=wind?p*84-93:sweep?p*45-9:0;
 const range=wind||sweep?ramp20(x.swipe.arc.knots[0].t-3,2,sweepTime):0;
 const returning=sweep?ramp20(5,28,sweepTime):0;
 const slap=range*(1-returning);
 const latched=x.grab;
 const pitcher=pitch||pose==='pitch', armThrow=casting||pitcher||rock||pose==='rock'||meteor||pose==='meteor';
 const cast=armThrow?x.cast:null,ct=cast?Math.round(time*60)-cast.release:0;
 // Only the free arm can reach for a second craft in mid-wind-up.
 const jab=x.aux,jabAge=jab?Math.round((time-jab.at)*60):999;
 const assisting=incoming?.secondary;
 const parryHand=assisting?incoming.hand:(jab?.hand||0);
 const assist=!parry&&!wind&&!sweep&&(assisting||jab?.secondary&&jabAge<23);
 const resume=!parry&&jab&&!jab.secondary&&jabAge<33;
 const elapsed=cast?ct+(cast.style==='normal'?68:180):tired?p*840:wind?p*84:taunt?p*90:33;
 const carry=resume?1-ramp20(0,13,elapsed):0;
 const q=jabAge/33;
 const traveling=carry?track(q,0,1,.18,1.04,.36,.97,.55,.84,.72,.24,.83,-.035,.94,0):0;
 const wheel=cast?Live.wheelAt(cast,ct):null;
 const fast=cast?.mode==='fast',cluster=cast?.mode==='cluster',curveball=cast?.mode==='pitch';
 const press=cluster?track(ct,-139,0,-104,1,-52,1,-27,0):0;
 const crush=cluster&&ct>=-104&&ct<=-52?Math.sin(Math.PI*(ct+104)/26)**2:0;
 const draw=fast?track(ct,-139,0,-73,.73,-43,.92,-15,1.08,-5,1,-1,0):0;
 const twist=curveball?track(ct,-27,0,-20,1,-12,-.65,-6,.56,-1,-.61,6,0):0;
 // The torso winds first. Its weight has already shifted when the wrist snaps.
 const loop=wheel?.strength||0;
 const load=wind?coil:sweep?1.10*(1-returning):0;
 const wrench=cast?track(ct,-33,0,-24,.25,-19,.97,-15,1.1,-13,1,-8,.16,-5,0):0;
 const power=cast?track(ct,-13,0,-9,.21,-5,.78,-2,.98,0,1,5,1.10,11,.94,14,.81,21,-.09,26,-.03,31,0):0;
 const hit=sweep?key(0,0,.14,0,.20,1,.3,1,.38,.45,.49,0):parry?Math.max(0,swing):Math.max(0,power);
 // Coordinates along and across the actual rebound, in arena pixels.
 // Quadratics join at full speed on tick zero. Neither side eases to a halt
 // at the craft. The follow-through lifts off the departing flight line.
 function strikeAt(event,t){
   const [x,y]=event.p,dx=event.bend[0]-x,dy=event.bend[1]-y;
   const len=Math.hypot(dx,dy),u=dx/len,v=dy/len,dir=Math.sign(u)||1;
   const along=t<0?60*(Math.max(0,1+t/5)**2-1):84*(1-Math.max(0,1-t/7)**2);
   const across=dir*(t<0?20*ramp20(0,5,-t):-52*ramp20(0,9,t)+24*ramp20(9,19,t));
   return [x+along*u-across*v,y+along*v+across*u];
 }

 const sag=tired?key(0,0,.012,-.15,.032,1.18,.047,.97,.065,1,.951,1,.973,1.14,.992,-.06,1,0):0;
 const rise=quiet?Math.cos(time*1.7)*3:0;
 const small=root.classList.contains("editor8"),widthScale=small?1048/1600/.83:1,heightScale=small?1/.83:1;
 let y=tired?sag*(25+breath*(8-4*p)):wake?key(0,0,.04,9,.083,-14,.16,-14,.205,4,.25,-2,.30,0):
   taunt?4*beat:wind||sweep?10*load-15*slap:prep||casting||release?-6*wrench+14*power:
   block?-6*swing:st*1.6+rise;
 let shift=wind||sweep?side*(-13*load+36*slap):prep||release||casting?(armThrow?side:1)*(13*wrench-17*power):block?-side*13*swing:0;
 let tilt=quiet?-7+1.5*beat:wake?key(0,0,.055,-9,.10,13,.18,13,.22,-6,.27,3,.38,0):
   tired?sag*(8+breath*(3-2*p)):block?-side*14*swing:taunt?8+3*beat:
   wind||sweep?side*(-19*load+43*slap):casting||prep||release?(armThrow?side:1)*(19*wrench-22*power):st*1.1;
 if(cast){
   // Transfer weight from the loaded shoulder into the actual lane. The
   // ribcage leads the palm, then sinks under the momentum of the empty arm.
   const lateral=cast.route==='side',cross=cast.route==='cross';
   const aim=side*(cast.target-800)/700;
   const loadTurn=lateral?-1:1;
   const carryX=fast?aim*27:cross?-26+aim*6:lateral?15+aim*12:aim*30;
   const roll=fast?-aim*12:cross?16:lateral?-10-aim*3:5-aim*13;
   const rise=track(ct,0,0,7,11,13,19,18,11,24,-2,31,0);
   const coil=cast.style==='rock'?track(ct,-180,0,-148,1,-124,.57,-101,0):0;
   y=(cross?16:9)*wrench+(fast?9:cross?20:lateral?9:17)*power+rise-8*loop+9*coil;
   shift=side*(17*loadTurn*wrench+carryX*power+12*loop+10*coil);
   tilt=side*(-14*loadTurn*wrench+roll*power-13*loop-8*coil);
   if(fast){
     shift=side*(23*draw+carryX*power);tilt=side*(-15*draw+roll*power);y+=5*draw;
   }else if(cluster){
     shift*=1-press;y+=16*press+7*crush;tilt*=1-press;
   }else if(curveball){tilt+=side*9*twist;shift-=side*8*twist}
   if(cast.style==='meteor'){
     // Roll back from the fan as all three fragments pass the far cheek.
     const clear=track(ct,-4,0,1,.21,7,1,11,1,19,0);
     shift+=side*33*clear;y-=16*clear;
   }
   if(wheel){
     shift-=side*wheel.strength*26;
     y+=wheel.strength*(7-1.8*Math.cos(wheel.theta));
     tilt+=side*wheel.strength*(10+1.8*Math.sin(wheel.theta));
   }
 }
 let sweepX=0,sweepY=0;
 if(wind||sweep){
   const {arc,last}=x.swipe,t=sweepTime;
   const start=arc.knots[0].t,open=ramp20(start-24,start,t),drive=open*(1-returning);
   const [u,v]=sweepReach20(arc,t);
   const peel=ramp20(5,15,t)*(1-ramp20(15,28,t));
   const back=arc.v[0]<0;
   const inside=back&&arc.marks.some(m=>Math.abs(m.p[0]-800)<95);
   sweepX=lerp(lerp(115,75,load),u*widthScale,drive)+(back?(inside?26:-42):62)*arc.v[1]*peel;
   sweepY=lerp(lerp(-13,75,load),v*heightScale,drive)-67*peel;
   // Pick the shoulder lane once, before moving. A high inside target
   // passes above the head; for a low one the moon ducks under the arm.
   const edge=side*(last[0]-800)*widthScale,down=(last[1]-188)*heightScale;
   const reach=Math.max(.20,1-192/Math.max(1,Math.hypot(edge,down)));
   const lean=edge*reach,bob=down*reach;
   const lead=ramp20(-9,2,t)*(1-returning);
   const near=1-ramp20(70,180,edge);
   shift=side*(lean*lead-15*load*(1-lead)-50*near*drive);
   y=bob*lead+8*load*(1-lead)-36*near*drive;
   if(arc.knots[0].p[0]<44)y-=38*drive*(1-lead);
   if(back){
     tilt=side*(18*load-39*slap);
     shift-=side*56*peel;
   }
   let ceiling=Infinity,dip=0;
   for(const m of arc.marks){
     const x=side*(m.p[0]-800)*widthScale,h=(m.p[1]-188)*heightScale;
     const avoid=1-ramp20(84,134,Math.max(0,x-lean));
     if(h<bob-23)dip=Math.max(dip,(h+122)*avoid);
     else ceiling=Math.min(ceiling,h-112+(1-avoid)*340);
   }
   if(dip&&ceiling>bob)y=lerp(y,dip,ramp20(-11,0,t)*(1-ramp20(12,28,t)));
   else y-=Math.max(0,y-Math.max(-90,ceiling))*ramp20(-18,-7,t)*(1-ramp20(12,27,t));
 }
 if(latched){
   const dist=(latched.contact[0]-800)*widthScale;
   shift+=latched.extent*side*Math.max(-16,Math.abs(dist)-179);
   y+=latched.extent*(latched.contact[1]-188)*heightScale*.24;
   const close=Math.max(0,1-Math.abs(dist)/84)*latched.extent;
   shift-=side*34*close;
   y-=39*close*(latched.contact[1]<188?-1:1);
   tilt+=latched.extent*side*6;
 }
 if(wake){
   const settle=key(0,0,.31,0,.45,1,.73,-.36,.9,.24,1,0);
   y+=4.5*settle;tilt+=2.3*settle;
 }
 const showOff=retort?key(0,0,.10,0,.148,.1,.208,1.15,.245,1.15,.32,1,.72,1,.79,1.05,.875,.91,.962,-.05,1,0):0;
 const dip=retort?key(0,0,.08,.74,.122,1,.19,0,.86,0,.933,.52,1,0):0;
 // The simulation reserves the whole gesture before either slap lead.
 // Both wrists and the face use the same uninterrupted clock.
 const reaction=retort?reaction20(x):null,angry=reaction==='angry';
 if(reaction){
   const snap=key(0,0,.18,0,.29,1,.38,0,.48,0,.53,.6,.63,0);
   const lift=ease(.16,.43)*(1-ease(.69,.96));
   const twitch=snap*Math.sin(time*57);
   shift=angry?2*twitch:4*dip-4*showOff;
   y=angry?-10*dip+8*showOff+4*twitch:6*dip-8*lift+2*snap;
   tilt=angry?-4*dip-1.5*showOff+2*twitch:3*dip+10*lift-2*snap;
   if(!angry){
     get('brow20').setAttribute('transform','translate(0 '+(-4*lift+2*snap)+')');
     get('sneerEyes20').setAttribute('transform','translate(0 78) scale(1 '+(1-.19*lift-.19*snap)+') translate(0 -78)');
     get('lip20').setAttribute('transform','translate('+(2*lift)+' '+(-1.6*snap)+')');
   }
 }
 if(parry){
   const dest=lead||jab;
   const recoil=Math.max(0,1-Math.abs(dest.p[0]-800)/114);
   const fade=block?1-ease(.73,1):anticipate;
   const weight=block?swing:1;
   const tuck=lead?ramp20(-17,-5,-lead.lead)*(1-ramp20(-5,0,-lead.lead)):0;
   const home=block?st*1.6:y;
   shift=lerp(block?0:shift,-strikeSide*(13+54*recoil)*weight,fade);
   y=lerp(home,-(6+32*recoil)*weight,fade);
   shift-=strikeSide*33*recoil*tuck;y-=25*recoil*tuck;
   tilt=lerp(block?st*1.1:tilt,-strikeSide*14*weight,fade)+strikeSide*18*tuck;
 }
 if(carry){
   const recoil=Math.max(0,1-Math.abs(jab.p[0]-800)/114);
   shift=lerp(shift,-parryHand*(13+54*recoil)*traveling,carry);
   y=lerp(y,-(6+32*recoil)*traveling,carry);
   tilt=lerp(tilt,-parryHand*14*traveling,carry);
 }
 // Conserve area while the body compresses, stretches and springs back.
 const volume=cast?track(ct,-32,1,-24,1.035,-19,1.065,-15,1.095,-10,1.085,
   -7,1.02,-4,.961,-1,.925,2,.925,6,.966,12,.98,18,1.065,23,.98,27,1.01,31,1)
   +.017*loop+.048*crush+.034*(latched?.extent||0):1+.065*load-.1*hit+(.08*dip-.036*showOff);
 const squash=lerp(volume,1-.1*Math.max(0,traveling),carry);
 let yaw=0,nod=0;
 if(cast){
   const reach=latched?.extent||0,look=cast.style==='meteor'?track(ct,-180,0,-133,.77,-77,1,-41,0):reach;
   const pull=curveball||cast.style==='rock'?track(ct,-125,0,-88,1,-28,.94,-16,0):0;
   const lock=track(ct,-14,0,-9,.25,-4,.9,0,1,7,1,19,.14,25,-.08,31,0);
   const lateral=cast.route==='side',front=cast.route==='front';
   const aim=lateral?24:front||fast?(cast.target-800)*side*.037:-23;
   const windTurn=fast?-17*draw:(lateral?-20:front?17:24)*wrench;
   const quarry=cast.style==='rock'?track(ct,-180,0,-146,15,-125,8,-103,0):0;
   yaw=side*(look*23+quarry-pull*(17+5*loop)+windTurn+aim*lock+twist*5);
   nod=(cast.style==='meteor'?-13:-4+20*ramp20(188,261,latched?.contact[1]||188))*look+
     pull*(4+loop*5)-8*wrench+(front||fast?17:12)*lock+press*14+crush*5;
 }else if(wind||sweep){
   yaw=side*(x.swipe.arc.v[0]<0?18*load-25*slap:11*load+10*slap);nod=7*(load+slap);
 }else if(parry&&!reaction){
   yaw=strikeSide*(21*swing+(lead?0:9*Math.sin(Math.PI*ramp20(0,13,jabAge))));
   nod=14*swing;
 }
 if(quiet||tired||taunt||reaction){yaw=0;nod=0}
 else{yaw=lerp(yaw,parryHand*21*traveling,carry);nod=lerp(nod,14*traveling,carry)}
 // Make room for a free-hand slap while the loaded hand keeps its anchor.
 if(assist){
   const [px,py]=(assisting?incoming:jab).p;
   const t=assisting?-incoming.lead:jabAge;
   const clear=1-ramp20(0,137,Math.hypot(px-800-shift,py-188-y));
   y-=(py>179?1:-1)*88*clear*ramp20(-13,-3,t)*(1-ramp20(3,21,t));
 }
 face.rim16={shift,y,squash,rad:tilt*Math.PI/180,yaw:Math.max(-22,Math.min(27,yaw)),pitch:nod};
 const facePose=pose;
 if(face.dataset.act!==facePose||face.dataset.reaction!==(reaction||'')){
   // Expose the original angry eyes and jaw. Keep the warm cheeks
   // for whistling and laughing, out of the half-lidded sneer.
   get('expression11').style.display=angry?'none':'';
   get('blush20').style.display=reaction==='taunt'?'none':'';
   face.dataset.reaction=reaction||'';
   face.dataset.act=facePose;
   const special=pitcher&&missionRules.throws.label[cast?.mode];
   face.setAttribute('aria-label',reaction?(angry?'愤怒咆哮。':'挑眉嘲讽。')+poseLabel11.retort:special?(pitch?'月球蓄力，准备投出':'月球投出')+special:poseLabel11[facePose]);
 }
 get('moonDisc').style.transform='translate('+shift+'px,'+y+'px) rotate('+tilt+'deg) scale('+squash+','+(1/squash)+')';
 speak11(root.querySelector('.quip'),x,pose);
 const transform=(node,txt)=>node.setAttribute('transform',txt);
 const pos=(a,b)=>'translate('+a+' '+b+')';
 // Retain the master face as the reach pose. Articulate only the lids,
 // teeth and jaw. The same timing applies to every held object.
 const trailWheel=wheel||(cast&&ct> -25&&ct< -21?Live.wheelAt(cast,-25):null);
 const spinning=trailWheel?Math.max(wheel?.strength||0,track(ct,-31,0,-28,.74,-26,.72,-25,.48,-21,0)):0;

 const mood=angry?'roar':block&&jabAge<10?'grit':cast?(ct>16?'':ct>=-4?'roar':ct>=-30||wheel||press>.32||draw>.34?'grit':''):
   wind&&p>.45?'grit':sweep&&p<.5?'roar':'';
 if(face.dataset.mood!==mood)face.dataset.mood=mood;
 if(mood==='roar'){
   const open=angry?key(0,.36,.14,.44,.245,.96,.30,1.12,.42,.84,.535,1.03,.69,.84,.87,.58,1,.36):cast?track(ct,-4,.47,-2,.9,0,1.04,5,1,11,.95,16,.48):.86;
   transform(get('jaw16'),'translate(0 95) scale(1 '+open+') translate(0 -95)');
   transform(get('stare16'),angry?pos(0,2.25):pos((cast?.target?Math.sign(cast.target-800):side)*1.9,1.1));
 }
 if(typeof MoonGlobe!=='undefined')MoonGlobe.render(get('moonDisc'),face.rim16,mood);
 const rotor=get('rotor16');
 rotor.style.display=spinning?'block':'none';
 if(spinning){
   const scale=trailWheel.r/66;
   transform(rotor,pos(83+side*trailWheel.cx*widthScale,83+trailWheel.cy*heightScale)+' scale('+(side*scale*widthScale)+' '+(scale*heightScale)+') matrix('+(trailWheel.ratio||.91)+' -.13 .20 1 0 0)');
   const deg=trailWheel.theta*180/Math.PI;
   transform(get('wash16'),'rotate('+(deg*.29)+')');
   transform(get('blades16'),'rotate('+deg+')');
   rotor.style.opacity=spinning;
 }
 if(quiet){
   transform(get('pucker11'),'translate('+(beat*1.5)+' '+st+')');
   [...get('notes11').children].forEach((note,i)=>{
    const n=(time*.52+i/3)%1;
    note.style.opacity=Math.sin(n*Math.PI)**.7;
    transform(note,pos(112+n*103,105-n*84+9*Math.sin(7*n)+rise)+' rotate('+Math.sin(8*n)*22+') scale('+(.65+.52*n)+')');
   })
 }
 if(wake||taunt)transform(get('alert11'),pos(150,14+st*3)+' rotate(22) scale('+(1+.13*beat)+')');

 face.held20=null;
 let rx=0,ry=0;
 for(const sign of [-1,1]){
   const holder=get(sign<0?'left':'right');
   const throwingHand=sign===side,turning=cast||wind||sweep||parry;
   const socket=turning?shoulder20(68*sign,17,10,face.rim16):null;
   let lag=0,drop=0,pointing=0,bend=null,dx=115,h=-13+sign*st*4,angle=-13,style='fist',bx=95,by=47;
   const idleX=115+sign*beat*4,idleY=-13+sign*(st*4+23)+st*6,idleAngle=-13-sign*19;
   if(pose==='idle'){
     dx+=sign*beat*4;h+=sign*23+st*6;angle-=sign*19;by+=sign*12;
   }else if(retort){
     saluteArm20(holder,sign,p,time,shift,y,tilt);
     continue;
   }else if(quiet){
     dx=123+sign*beat*5;h=77+sign*17+st*6;angle=-106-sign*14;style='palm';
     bend=[99,1,91+5*beat,57+sign*8];
   }else if(wake){
     const jolt=track(p-(sign>0?.022:0),0,0,.042,-.24,.092,1.15,.14,1,.21,1,.30,-.14,.36,.08,.45,0);
     const rising=ease(0,.096);
     dx=lerp(123+sign*beat*5,dx+31*jolt,rising);
     h=lerp(77+sign*17+st*6,h-46*jolt,rising);
     style=p<.33?'palm':'fist';angle+=22*jolt;
     bx+=44*jolt;by-=53*jolt;
     const home=ease(.45,.68);
     dx=lerp(dx,idleX,home);h=lerp(h,idleY,home);angle=lerp(angle,idleAngle,home);
   }else if(tired){
     // Five frames of offset between arms. Wrists settle after each breath.
     const f=p*840-(sign>0?5:0);
     drop=track(f,0,0,8,-.06,14,.34,23,1.11,30,.96,40,1,796,1,808,1.08,825,-.06,834,0);
     lag=Math.sin(2*Math.PI*(p*14-5*p*p)-.64+sign*.23);
     const sway=Math.sin(time*2.3+sign*.74)*8;
     dx=lerp(idleX,87+sign*6+sway,drop);
     h=lerp(idleY,183+sign*7+lag*(9-5*p),drop);
     angle=idleAngle;
     style=drop>.015?'palm':'fist';
     bend=[95+8*drop,y+45,dx-sway*.96,h-69*drop+32*(1-drop)];
   }else if(taunt){
     if(sign>0){
       const point=key(0,0,.12,1.05,.2,1,.81,1,.95,0);
       pointing=point;style=point>0?'palm':'fist';
       dx=lerp(115,126+10*beat,point);h=lerp(10,124+beat*13,point);
       angle=idleAngle;bx=lerp(95,177,point);by=lerp(59,-14,point);
     }
     else{
       const brace=ease(0,.13)*(1-ease(.82,.97));
       dx=lerp(115,98,brace);h=lerp(-36,52-6*beat,brace);
       angle=lerp(6,-74,brace);bx=lerp(95,166,brace);by=lerp(35,14,brace);
     }
     const start=ease(0,.1)*(1-ease(.9,1));
     dx=lerp(idleX,dx,start);h=lerp(idleY,h,start);
   }else if(cast&&sign===side){
     const g=latched,point=g?.pos||Live.wristAt(cast,ct);
     dx=sign*(point[0]-800)*widthScale;h=(point[1]-188)*heightScale;
     style=g&&!g.held||meteor&&p<.57||ct>=0&&ct<23?'palm':g?.sat?'grip':'fist';
     const arm=sign*socket[0],up=track(ct,-26,0,-13,1,0,0);
     const across=cast.route==='cross'?track(ct,-12,0,-5,1,6,1,20,0):0;
     const drive=track(ct,-9,0,-2,.76,5,1,13,.68,21,0);
     const sink=track(ct,-1,0,6,1,13,1.46,23,0);
     bend=[arm+33+29*up+27*draw-55*press+drive*(dx-arm)*.59,
       y+54-112*up-85*across+68*press-77*drive+69*sink,dx,h];
     if(wheel)bend=[arm+45,y+6,wheel.cx,wheel.cy];
     if(ct>=28)angle=-MoonHands20.throwPose(cast,ct).arm-Math.atan2(21,13)*180/Math.PI;
   }else if(cast){
     dx=sign*shift+115+20*wrench+25*power+12*loop;
     h=-13+98*wrench-43*power+64*loop;
     angle=-14-88*wrench+26*power-49*loop;
     style=wrench>.56||power>.58?'palm':'fist';
     bx=sign*shift+122+36*wrench;by=y+39-55*power;
     if(cluster&&ct< -27){
       const u=ramp20(-139,-104,ct)*(1-ramp20(-52,-27,ct));
       dx=lerp(115,38-21*crush,u);h=lerp(-13,133-13*crush,u);
       bx=lerp(99,146,u);by=lerp(52,133,u);
     }
     if(fast){dx-=34*draw;h+=112*draw;bx+=48*draw;by+=57*draw}
     if(cast.style==='rock'){
       const brace=track(ct,-180,0,-145,1,-115,.56,-88,0);
       dx+=21*brace;h-=27*brace;by-=28*brace;
     }
     if(cast.route==='cross'){
       // Tuck the free wrist behind the leading shoulder. Its old low
       // resting point lay right in the path of the descending fingers.
       const tuck=track(ct,-14,0,-5,1,10,1,20,0);
       dx=lerp(dx,sign*shift+46,tuck);h=lerp(h,y+18,tuck);
       bx=lerp(bx,sign*shift+106,tuck);by=lerp(by,y+18,tuck);
     }
   }else if((wind||sweep)&&sign===side){
     dx=sweepX;h=sweepY;
     angle=-13-49*load-76*slap;
     style=wind&&p<.386||sweep&&p>.82?'fist':'palm';
     bx=lerp(95+57*load,(dx+sign*shift+53)*.5-14,Math.min(1,slap*1.6));
     by=lerp(47+26*load,(h+y)*.5+44,Math.min(1,slap*1.6));

   }else if(wind||sweep){
     dx=sign*shift+115+14*load-22*slap;h=y-13-39*load+103*slap;angle=-13+44*load;
     bx=sign*shift+95;by=y+42;
   }
   if(cast){
     const t=ct+(cast.style==='normal'?68:180);
     const u=ramp20(0,sign===side?6:12,t)*(1-ramp20(23,31,ct));
     dx=lerp(115+sign*beat*4,dx,u);
     h=lerp(-13+sign*(st*4+23)+st*6,h,u);
     if(sign!==side)angle=lerp(-13-sign*19,angle,u);
   }
   // Settle the asymmetric idle arms before the wind-up and after the strike.
   if(wind||sweep){
     const u=wind?1-ease(0,.08):ease(.84,1);
     dx=lerp(dx,115+sign*beat*4,u);h=lerp(h,-13+sign*(st*4+23)+st*6,u);
     angle=lerp(angle,-13-sign*19,u);bx=lerp(bx,95,u);by=lerp(by,47+sign*12,u);
   }
   const active=sign===(sweep||wind||armThrow?side:parry?strikeSide:1);
   let gesture=MoonHands20.gesture({style,sign,cast,ct,active,pose,p,st,beat,wheel,grab:latched,power,wrench,lag,drop,pointing,swipe:x.swipe});
   if(parry&&sign!==strikeSide){
     const amt=block?1-ease(.78,.99):anticipate;
     dx=lerp(block?idleX:dx,sign*shift+115+23*(block?swing:1),amt);
     h=lerp(block?idleY:h,y-13-31*(block?swing:1),amt);
     angle=lerp(block?idleAngle:angle,-24,amt);bx=sign*shift+101;
     if(gesture)gesture=MoonHands20.blendPose(gesture,0,{arm:-34,heading:-34,roll:48,tilt:8,
       settle:1,thumb:1,curls:[1,1,1,1],spread:0},amt);
   }
   const supporting=assist&&sign===parryHand&&!(cast&&throwingHand&&elapsed>=18);
   const striking=parry&&sign===strikeSide;
   if(striking||supporting||carry&&sign===parryHand){
     const event=incoming||jab;
     const t=incoming?-incoming.lead:jabAge;
     const [tx,ty]=strikeAt(event,t);
     const w=supporting?ramp20(-13,-2,t)*(1-ramp20(4,23,t))*
       (throwingHand&&cast?1-ramp20(0,15,elapsed):1):
       ramp20(-17,-5,t)*(1-ramp20(8,31,t))*(striking?1:carry);
     if(block){dx=idleX;h=idleY;angle=idleAngle}
     dx=lerp(dx,sign*(tx-800)*widthScale,w);
     h=lerp(h,(ty-188)*heightScale,w);
     const dir=-angle-Math.atan2(cuff11.fist[1],cuff11.fist[0])*180/Math.PI;
     const low=supporting&&cast?.route==='cross'&&ct-t>=-16&&ct-t<=8;
     const pose=MoonHands20.slapPose(event,sign,t,low);
     const near=1-ramp20(43,152,Math.abs(event.p[0]-800));
     // Pass above an incoming lander when drawing the near hand inside.
     if(striking&&lead)h-=35*near*4*w*(1-w);
     pose.bow=near*1.35*(1-ramp20(-2,3,t));
     gesture=MoonHands20.blendPose(gesture,dir,pose,w,supporting);
     bx=lerp(bx,sign*shift+66,w);by=lerp(by,92,w);
     if(bend){bend[0]=lerp(bend[0],bx,w);bend[1]=lerp(bend[1],by,w)}
     style='palm';
   }else if(carry){
     const weight=carry*(1-ramp20(.78,.99,q));
     dx=lerp(dx,sign*shift+115+23*traveling,weight);
     h=lerp(h,y-13-31*traveling,weight);
     angle=lerp(angle,-24,weight);
     if(gesture)gesture=MoonHands20.blendPose(gesture,0,{arm:-34,heading:-34,roll:48,tilt:8,
       settle:1,thumb:1,curls:[1,1,1,1],spread:0},weight);
   }
   holder.classList.toggle("reaching",active&&(armThrow||retort||block));
   const pop=active?(parry ? .16*hit : retort ? .27*showOff : sweep||wind ? .10*load+.29*hit : release||casting ? .065*hit : 0):0;
   const cross=cast?.route==='cross';
   // Move the hand AND its cargo through the same depth plane. Never
   // switch layers at the instant of contact or during a secondary slap.
   const z=cast&&throwingHand?
     track(ct,-32,0,-18,fast?-96:-72,-12,-66,-7,-28,-3,38,1,cast.route==='front'?115:82,9,87,18,46,27,0)
     +(wheel?.dz||0):0;
   const behind=cast&&!supporting&&(throwingHand?z< -24:cross&&ct>=-13&&ct<=15);
   const front=socket&&socket[2]>17&&!behind&&!(throwingHand&&cross&&ct>=-10&&ct<=23);
   holder.firstElementChild.style.zIndex=front?'3':'1';
   holder.lastElementChild.style.zIndex=behind?'1':'4';
   holder.style.zIndex=turning?'auto':'';
   holder.lastElementChild.style.opacity=active?1-.2*spinning:1;
   const px=83+sign*dx,py=83+h;
   if(sign===(armThrow?side:1)){rx=px;ry=py}
   const reach=cast?(active?1+.0015*z-.09*draw*(1-ramp20(-40,-19,ct))+.082*press+.06*crush:1+.09*press):1+pop;
   const zoom=lerp(reach,1+(sign===parryHand?.16:0)*Math.max(0,traveling),carry);
   glove11(holder,sign,px,py,bx,by,angle,style,y,shift,zoom,zoom,tilt,bend,gesture,active&&latched?.held&&latched.sat,ct,socket);
   if(active&&cast)face.held20={mitt:holder.lastElementChild,zoom,behind};
 }
 if(prep){
   const ring=get('wind11');
   ring.setAttribute('stroke',cluster?'#ff9567':fast?'#a6ebff':curveball?'#ffb3cf':meteor?'#ffdc93':rock?'#ffc89d':'#ffe694');
   ring.style.opacity=(1-.91*press)*(pitch?Math.max(0,latched?.pulled||0)*.95:.35+.65*charge)*track(ct,-15,1,-8,0)*(1-spinning);
   const theta=fast?Math.atan2(cast.v[1],cast.v[0])*180/Math.PI:cluster?25*crush:p*560;
   const width=fast?.55:cluster?1.09-.31*crush:1+Math.sin(7*Math.PI*p)*.085;
   transform(ring,pos(rx,ry)+' rotate('+theta+') scale('+width+' '+(fast?1.24:1)+')');
 }
 const trails=get('wisp11');
 get('motion11').style.zIndex=wind||sweep||parry||face.held20?.behind?'1':'5';
 if(cast){
   const strength=fast?track(ct,-5,0,-2,.96,3,.97,8,0):track(ct,-12,0,-7,.6,-1,.9,3,.79,8,.26,12,0);
   trails.style.display=strength>0?'block':'none';
   trails.style.opacity=strength*.76;
   if(strength>0){
     // Subsample the last seven ticks so a fast whip leaves a smooth arc.
     const curve=Array.from({length:29},(_,n)=>Live.wristAt(cast,Math.max(fast?-5:-11,ct-8+n/4)));
     [...trails.children].forEach((path,i)=>{
       const d=curve.slice(i===1?0:8).map(([a,b],k)=>{
          const offset=(i-1)*(9-k/4);
          return (k?'L':'M')+(83+(a-800)*widthScale+side*offset)+' '+(83+(b-188)*heightScale+offset*.4);
       }).join(' ');
       path.setAttribute('d',d);
     });
   }
 }else trails.style.removeProperty('display');
 if(parry){
   const event=lead||jab,t=lead?-lead.lead:jabAge;
   const strength=ramp20(-3,1,t)*(1-ramp20(3,10,t));
   trails.style.display=strength>0?'block':'none';
   trails.style.opacity=strength*.84;
   if(strength>0)[...trails.children].forEach((path,i)=>{
     const start=Math.max(-5,t-6+i*.6),end=Math.min(t,8);
     const d=Array.from({length:15},(_,n)=>{
       const [x,y]=strikeAt(event,lerp(start,end,n/14));
       const f=(i-1)*(11-.4*n);
       return (n?'L':'M')+(83+(x-800)*widthScale)+' '+(83+(y-188)*heightScale+f);
     });
     path.setAttribute('d',d.join(' '));
   });
 }else if(sweep){
   const t=sweepTime,arc=x.swipe.arc;
   trails.style.opacity=ramp20(-9,-3,t)*(1-ramp20(2,10,t));
   [...trails.children].forEach((path,i)=>{
     const samples=[];
     for(let j=0;j<=20;j++){
       const [a,b]=sweepReach20(arc,t-5+j*.25);
       const off=(i-1)*(10-j*.26);
       samples.push((j?'L':'M')+(83+side*a*widthScale)+' '+(83+b*heightScale+off));
     }
     path.setAttribute('d',samples.join(' '));
   });
 }
 if(meteor||rock){
   const node=get('meteor11'),travel=key(0,0,.30,0,.4,.21,.50,.59,.57,1),glow=rock?ease(.10,.27):ease(.035,.16);
   const clutch=meteor?ease(.55,.59):ease(.14,.28);
   const mx=meteor?lerp(560,rx,travel):rx;
   const my=meteor?lerp(213,ry,travel)-30*Math.sin(Math.PI*travel):ry;
   node.style.opacity=glow;
   transform(node,pos(mx,my)+' scale('+((meteor?1-.31*clutch:.68)*(face.held20?.zoom||1))+')');
   transform(get('stone11'),'rotate('+(meteor?360*travel:60*p)+') scale('+(meteor?1:.91)+')');
   if(meteor){
     const cracks=get('cracks11'),shatter=ease(.82,.93);
     cracks.style.opacity=shatter*track(ct,-10,1,-3,.3);
     transform(cracks,pos(mx,my)+' scale('+(.7+.58*shatter)+')');
   }
   const flame=get('flame11');
   transform(flame,'rotate('+(215-24*travel)+') scale('+((1-ease(.54,.59))*(.98+.09*st))+' 1)');
   flame.style.opacity=1-ease(.51,.66);
   if(meteor)[...get('spark11').children].forEach((spark,i)=>{
     const a=2*Math.PI*(i/5+p*.15),d=22+Math.abs(Math.sin(i+time*4))*14;
     transform(spark,pos(Math.cos(a)*d,Math.sin(a)*d)+' scale('+(.3+.6*Math.abs(Math.cos(time*4+i)))+')')
   })
 }
 if(tired){
   get('huff').style.transform='translateY('+y+'px)';
   [...face.querySelectorAll('.huff i')].forEach((puff,i)=>{
    const f=(p*14-5*p*p+i*.19)%1;
    puff.style.opacity=String(Math.sin(f*Math.PI)*.8);
    puff.style.transform='translate('+(f*65+i*4)+'px,'+(f*15+Math.sin(Math.PI*f)*9+i*4)+'px) scale('+(f*.78+.39)+')'
   })
 }
}
