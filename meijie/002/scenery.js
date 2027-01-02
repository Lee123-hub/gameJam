// 旅行箱逃走计划 · 五组走廊共用同一张 720 × 560 的路线图。
(() => {
  'use strict';
  const ink = '#25233a';
  const wings = ['hotel','garden','coast','train','night'];
  const palettes = [
    ['#328e81', '#20917f', '#167979', '#0e575e', '#ffd393', '#df794d'],
    ['#3f8e94', '#268a99', '#196b87', '#164964', '#ffc583', '#df7152'],
    ['#568575', '#408977', '#217469', '#124e51', '#ffdb95', '#d88456'],
    // 植物园温室
    ['#81ab79', '#5b9869', '#427951', '#2a5946', '#eaf8b5', '#7fc499'],
    ['#64a485', '#389076', '#2c6f61', '#1f4d4a', '#fff4bf', '#8cc997'],
    ['#89a95b', '#70934e', '#577a49', '#3c563a', '#ffe993', '#a6c574'],
    // 海滨客房
    ['#39a59e', '#2296a0', '#227e93', '#16586b', '#fff0b4', '#eb9574'],
    ['#629ab1', '#457ca4', '#375f94', '#25456d', '#ffd494', '#df716e'],
    ['#478899', '#337da1', '#296587', '#153d60', '#ffc39c', '#d46367'],
    // 卧铺车厢
    ['#b65f61', '#a44b55', '#903f49', '#5e2e37', '#f8e2b4', '#b29270'],
    ['#568da1', '#397288', '#315975', '#223854', '#fff4cc', '#a5c4c3'],
    ['#91658a', '#845174', '#6c3e5a', '#452644', '#ffdba6', '#d7987b'],
    // 夜景顶楼
    ['#7175a8', '#556494', '#3e527f', '#27385c', '#a69ad7', '#74619f'],
    ['#637199', '#475f8d', '#364776', '#252952', '#a896da', '#695494'],
    ['#695e97', '#4d508d', '#333f72', '#25244c', '#dea6c9', '#905597']
  ];
  const n = x => +x.toFixed(2);
  const field = y => 144 - (y - 70) * 82 / 490;
  const wall = y => 360 - (360 - field(y)) * 1.17;
  const zoom = y => (360 - field(y)) / 216;
  const stripe = (offset, color, weight, opacity=1) =>
    `<path d="M${144+offset} 70L${n(62+offset*zoom(560))} 560" stroke="${color}" stroke-width="${weight}" opacity="${opacity}"/>`;

  function floorboards() {
    let out = '';
    for(let y=70,i=0;y<560;i++){
      const dy = 21*zoom(y)**2;
      const x = field(y)-(i%2 ? 18 : 29)*zoom(y);
      out += `<path d="M0 ${n(y)}H${n(field(y))}M${n(x)} ${n(y)}l${n(-dy*.2)} ${n(dy)}" fill="none" stroke="#713733" stroke-width="1.4" opacity=".48"/>
        <path d="M0 ${n(y+2)}H${n(field(y))}" stroke="#ffe0a9" stroke-width="1.5" opacity=".53"/>`;
      y += dy;
    }
    return out;
  }

  function trim(color, wing) {
    const motif = {
      hotel: `<path d="M0-8L5 0 0 8-5 0Z" fill="#f5bc58"/><path d="M0-4L2 0 0 4-2 0Z" fill="${color}"/>`,
      garden: '<path d="M0 5Q-9 0-5-8Q3-4 0 5Q-1-3 5-5Q7 4 0 5" fill="#d7f0a3"/>',
      coast: '<path d="M-5 -6Q0 1 5 -6M-5 0Q0 7 5 0" stroke="#a4ffeb" fill="none" stroke-width="2.5"/>',
      train: '<path d="M-3-7V7M3-7V7M-5-4H5M-5 4H5" stroke="#eca965" fill="none" stroke-width="1.8"/>',
      night: '<path d="M0-9 1.5-2 6 0 1.5 2 0 9-1.5 2-6 0-1.5-2Z" fill="#ffdd9f"/>'
    }[wing];
    let braid='';
    for(let y=82;y<570;y+=25*zoom(y)**2){
      braid+=`<g transform="translate(${n(field(y))} ${n(y)}) matrix(${n(zoom(y))} 0 ${n(-.167*zoom(y)**2)} ${n(zoom(y)**2)} 0 0)">
        ${motif}
        <circle r="1.4" cy="12" fill="#ffeda2"/>
      </g>`;
    }
    return `<path fill="#241e37" opacity=".26" d="M132 71L44 560H86L153 71Z"/>
      <path fill="${color}" d="M135 70L49.6 560H76L154 70Z"/>
      ${stripe(-9,ink,2.7)}${stripe(-7,'#fdc964',2.4)}
      ${stripe(-5.5,'#f6e9a6',1)}${stripe(6.1,'#ffe6a2',2.4)}
      ${stripe(9,ink,1.6,.8)}${stripe(12,'#fff2c7',1.2,.5)}
      ${braid}
      <path d="M288 70L260.67 560" fill="none" stroke="#2c3047" opacity=".23" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="11 13"/>
      <path d="M288 70L260.67 560" fill="none" stroke="#f2f4ca" opacity=".5" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="11 13"/>`;
  }

  function sconce(x,y,s,light){
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cy="3" rx="45" ry="48" fill="url(#${light})"/>
      <path d="M-14-11L-22-34H22L14-11M-11 0L-19 30H19L11 0" fill="#ffed97" opacity=".22"/>
      <g stroke="${ink}" stroke-width="2.5">
        <path fill="#aa5433" d="M-7-5H7V19Q0 28-7 19Z"/>
        <path d="M0 0V16" stroke-width="6"/><path d="M0 0V16" stroke="#ffc452" stroke-width="2.4"/>
        <path fill="#ffc653" d="M-8 0H8Q8 9 0 9T-8 0Z"/>
        <path fill="#ffc95f" d="M-10-18Q0-22 10-18L15 1Q0 5-15 1Z"/>
        <path fill="#fff1af" stroke="none" d="M-8-17H4L7 1H-12Z"/>
        <path d="M-6-16L-8-3" stroke="#fffbd5" stroke-width="3.7"/>
      </g>
    </g>`;
  }

  // Doors are recessed into the two side walls, with foreshortened brass fittings.
  function door(x,y,scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale}) skewY(-33)" stroke="${ink}" stroke-width="2.5">
      <path d="M-8 0V-127Q-8-132-3-132H57L64-124V1Z" fill="#713c3c"/>
      <path d="M-3-126H59V-2H-3Z" fill="#b05c3e"/>
      <path d="M3-2V-119H54V-3Z" fill="#4e3040"/>
      <path d="M11-115H53V-4H11Z" fill="#9d4e38"/>
      <path d="M14-111H51V-9H14Z" fill="#cb7145" stroke="none"/>
      <path d="M18-64V-101Q31-115 45-101V-64ZM18-15V-50H45V-15Z" fill="#ae5738" stroke="#753736" stroke-width="2"/>
      <path d="M17-64V-102Q30-116 44-102M17-17V-51H44" fill="none" stroke="#f09b55" stroke-width="2"/>
      <path d="M30-103L41-87 30-72 20-87Z" fill="#e7983b"/>
      <path d="M27-87L30-93 34-87 30-82Z" fill="#ffe698" stroke="none"/>
      <path d="M39-65H48V-44H39Z" fill="#db8b37"/>
      <circle cx="43" cy="-59" r="5.2" fill="#ffd462"/>
      <circle cx="41" cy="-61" r="1.5" fill="#fff6cf" stroke="none"/>
      <path d="M-10-135H59L62-129H-8Z" fill="#eba04e"/>
      <path d="M-6 0H61L67 5H-4Z" fill="#e49a4c"/>
    </g>`;
  }

  function palm(x,y,s,tilt) {
    let fronds='';
    for(const [angle,len,w,c] of [[-61,49,13,'#23645f'],[49,44,14,'#23645f'],[14,62,12,'#34835d'],[-23,65,13,'#57a25c'],[64,47,12,'#65b35d'],[-46,53,13,'#6eb75f'],[27,49,11,'#85c664'],[-6,45,13,'#489e66']]){
      fronds+=`<g transform="rotate(${angle})">
        <path d="M0 0Q${-w*1.35}-27 0-${len}Q${w*1.55}-27 0 0Z" fill="${c}" stroke="${ink}" stroke-width="2.4"/>
        <path d="M0-7Q-1-25 0-${len-8}" fill="none" stroke="#cae685" stroke-width="1.6" opacity=".68"/>
      </g>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cy="-2" rx="27" ry="8" fill="#221b36" opacity=".38"/>
      <g transform="translate(0 -28) rotate(${tilt})">${fronds}</g>
      <g stroke="${ink}" stroke-width="3">
        <path fill="#c35d3f" d="M-21-33L-15-4Q0 6 15-4L21-33Z"/>
        <path fill="#f78f50" stroke="none" d="M-16-25H4L2-3H-11Z"/>
        <path d="M-24-37Q0-33 24-37L22-28Q0-22-22-28Z" fill="#ffc257"/>
        <path d="M-16-32L2-31" stroke="#fff09e"/>
        <path d="M-8-22L-7-12" stroke="#ffcc78" stroke-width="4"/>
        <path d="M-15-6Q0-1 15-6" fill="none" stroke="#74363a" stroke-width="2"/>
      </g>
    </g>`;
  }

  function lobby(id) {
    return `<g stroke="${ink}" stroke-width="3">
      <path d="M277 70V0H443V70Z" fill="#7e3940"/>
      <path d="M283 70V0H437V70Z" fill="#e4953d"/>
      <path d="M289 70V0H431V70Z" fill="#ffd466"/>
      <path d="M294 69V13H426V69Z" fill="#8b5541"/>
      <path d="M303 65V19H417V65Z" fill="url(#${id}door)"/>
      <path d="M310 63L329 21H345L327 63ZM378 63L396 21H402L384 63Z" fill="#fff" stroke="none" opacity=".41"/>
      <path d="M285 70L294 65H426L435 70Z" fill="#ffcf62"/>
      <path d="M299 68H421" stroke="#ffed95" stroke-width="1.5"/>
      <path d="M298 1H422V26H298Z" fill="#482d3a"/>
      <rect x="304" y="1" width="112" height="26" rx="6" fill="#f8b242"/>
      <rect x="308" y="4" width="104" height="20" rx="3" fill="#09775d" stroke-width="1.5"/>
      <g stroke="#fff5c9" stroke-width="3.4" stroke-linecap="square" fill="none">
        <path d="M331 9H323V19H331M323 14H330M338 9L347 19M338 19L347 9M355 9V19M364 9H374M369 10V19"/>
        <path d="M394 20V9M389 13L394 8 399 13"/>
      </g>
      <path d="M284 10V57M436 10V57" stroke="#fff0a3" stroke-width="2"/>
    </g>
    <path d="M302 73H418L480 151H240Z" fill="url(#${id}beam)"/>`;
  }

  // 海滨与顶楼沿用底图的镜像侧墙，窗景限制在墙内。
  function vista(night,i) {
    if(!night) {
      const sky=['#83d5e7','#ffbd8f','#f69791'][i%3];
      return `<path fill="${sky}" d="M-42-47H42V10H-42Z"/>
        <circle cx="-16" cy="${-19+i%3*7}" r="10" fill="#fff1a4"/>
        <path fill="#fff9e8" d="M3-12q2-6 7-5q3-11 13-6q3 3 3 6q6 0 7 5Z"/>
        <path fill="#3eb6bb" d="M-42 4Q-36-2-24 4T0 4T24 4T48 4V47H-42Z"/>
        <path fill="#2589a7" d="M-42 15Q-32 10-20 16T4 16T28 16T42 14V47H-42Z"/>
        <path d="M-29 9h14m-11 5h7M-3 25h15m1-9h9" stroke="#ffefd8" stroke-width="2"/>
        <path d="M3 6h19l-5 6H7Z" fill="#9d5047" stroke="${ink}" stroke-width="1.7"/>
        <path d="M11 4V-9L20 4Z" fill="#fff7cf" stroke="${ink}" stroke-width="1.5"/>`;
    }
    const heights=[-5,3,-14,-2,9,-8,2];
    const city=heights.map((_,k)=>{
      const x=-42+k*12,y=heights[(k+i)%heights.length];
      return `<path fill="${k%2?'#26325b':'#302556'}" d="M${x} ${y}h12V47h-12Z"/>
        <path stroke="${k%3?'#ffcf7d':'#7ad9ef'}" stroke-width="2.7" stroke-linecap="butt" stroke-dasharray="3 5" d="M${x+3} ${y+4}v27M${x+8} ${y+7}v22"/>`;
    }).join('');
    return `<path fill="#313166" d="M-42-47H42V47H-42Z"/>
      <path fill="#715c9e" d="M-42 8V-4h14v-6h8v10h10v-18h8v6h6v8h16v-9h6v8h16V25H-42Z"/>
      <path fill="#fff0b5" d="M10-27a9 9 0 1 0 12 12q-14 3-12-12Z"/>
      <path stroke="#ffe2b0" stroke-width="2.8" d="M-21-18h.2M0-24h.2M-9-31h.2M27-8h.2"/>
      <path d="M-10-14l1.7-6 5 .7-4.7-2.9.3-6-2 5.6-5.5-.5 5.3 3Z" fill="#fff4cf"/>${city}`;
  }

  function windowView(x,y,s,id,night,i) {
    const rim=night?'#d99978':'#f4ad50';
    const frame=night?'<rect x="-37" y="-44" width="74" height="88" rx="15"/>':'<circle r="39"/>';
    return `<g transform="translate(${x} ${y}) scale(${s} ${n(s*1.12)}) skewY(-20)">
      <g fill="${rim}" stroke="${ink}" stroke-width="4">${frame}</g>
      <g clip-path="url(#${id}pane)">${vista(night,i)}
        <path fill="#fffad7" opacity=".19" d="M-43 32L-12-42H0L-30 32ZM-22 32L10-42h5L-17 32Z"/>
      </g>
      <g fill="none" stroke="${ink}" stroke-width="2.5">
        ${night?'<rect x="-30" y="-37" width="60" height="74" rx="10"/><path d="M-30 17H30"/>':
          '<circle r="31"/><path d="M0-35h.1M0 35h.1M-35 0h.1M35 0h.1" stroke-width="4"/>'}
      </g>
      <path stroke="#fff0b0" stroke-width="2.5" fill="none" d="${night?'M-33-23V-30Q-33-40-23-40H14':'M-31-15Q-23-33-6-35'}"/>
    </g>`;
  }

  function coastalPost(t) {
    if(t===1)return `<g transform="translate(34 368) rotate(-13)" stroke="${ink}" stroke-width="3.4">
      <path d="M0-60Q-30-43-12 61H12Q30-43 0-60Z" fill="#ff875b"/>
      <path d="M0-55V59" stroke="#ffebaa" stroke-width="5"/>
      <path d="M-16-27L16-5V14L-17-8Z" fill="#fff1ca"/>
      <path d="M-16-18L16 5" stroke="#4fbeb4" stroke-width="5"/>
      <path d="M1 37L8 56H-2Z" fill="#266b75"/>
    </g>`;
    if(t===2)return `<g transform="translate(38 360) rotate(-10)" fill="none">
      <path stroke="#815136" stroke-width="9" d="M10-80Q-18-61 0-43"/>
      <path stroke="#ffbf61" stroke-width="4" d="M10-80Q-18-61 0-43"/>
      ${[ink,'#84aeae'].map((c,j)=>`<g stroke="${c}" stroke-width="${j?6:12}">
        <circle cy="-37" r="9"/><path d="M0-26V32M-18-16H18M-28 5Q-10 52 0 32Q10 52 28 5M-29 20V6L-15 11M29 20V6L15 11"/>
      </g>`).join('')}
    </g>`;
    return `<g transform="translate(44 380) rotate(-10)">
      <ellipse cy="25" rx="32" ry="8" fill="${ink}" opacity=".3"/>
      <g stroke="${ink}" stroke-width="3">
        <path d="M-8 20V-64H8V20M-24 17H24L29 25H-29Z" fill="#cc6d45"/>
        <circle cy="-64" r="9" fill="#ffcb66"/>
        <circle r="29" cy="-23" fill="none" stroke-width="20"/>
        <circle r="29" cy="-23" fill="none" stroke="#fff5d2" stroke-width="14"/>
        <circle r="29" cy="-23" fill="none" stroke="#e85f47" stroke-width="14" stroke-dasharray="19 26.55" stroke-dashoffset="9.5" stroke-linecap="butt"/>
      </g>
    </g>`;
  }

  function floorLight(id,t) {
    const stars=t===0?'':`<g stroke="${ink}" stroke-width="2" fill="#ffcf73">
      ${(t===1?[[16,38],[69,57],[89,30]]:[[18,65],[89,48],[189,32],[261,51]]).map(([x,y])=>`<g transform="translate(${x} ${y})">
        <path d="M0-80V-10"/><path d="M0-13L4-4L12-3L6 3L8 12L0 7L-8 12L-6 3L-12-3L-4-4Z"/>
      </g>`).join('')}
    </g>`;
    const globe=[
      '<circle r="23" cy="-72" fill="#ffc761"/><circle r="18" cy="-74" fill="#fff1b2" stroke="none"/><path d="M-12-77Q-10-84-3-85" stroke="#ffffef" fill="none" stroke-width="5"/>',
      '<path d="M-24-72L-12-93H12L24-72L12-51H-12Z" fill="#f4b3c4"/><path d="M-10-72L0-92L10-72L0-52Z" fill="#fff4bb" stroke-width="1.7"/>',
      '<path d="M-5-106Q-26-82 8-70Q19-68 24-82Q27-47-8-51Q-47-67-5-106Z" fill="#ffdd86"/><path d="M3-85L7-98L12-86L20-82L10-80L5-70L1-79L-7-82Z" fill="#fff2b2" stroke-width="1.7"/>'
    ][t];
    return `${stars}<g transform="translate(39 393)">
      <ellipse cy="-2" rx="31" ry="10" fill="${ink}" opacity=".4"/>
      <circle cy="-72" r="78" fill="url(#${id}glow)"/>
      <g stroke="${ink}" stroke-width="3">
        <path d="M-5-57H5V-9H-5Z" fill="#eea55b"/>
        <path d="M-19-5L-8-11H8L19-5V1H-19Z" fill="#d58049"/>
        ${globe}
        <path d="M-16-52H16L8-44H-8Z" fill="#f5a943"/>
      </g>
    </g>`;
  }

  function arch(x,y,w,h) {
    return `<g transform="translate(${x} ${y}) scale(${w/80} ${h/140})">
      <path d="M-40 0V-96A40 40 0 0 1 40-96V0Z" fill="#a9e5e0" stroke="${ink}" stroke-width="5"/>
      <path fill="#fbfff0" d="M-37-60v-10q13-25 24-12q9-16 22-3q11-9 28 12v16Z"/>
      <path d="M-38-13V-54Q-23-59-17-44Q0-75 15-48Q26-60 38-52V-5Z" fill="#aad270"/>
      <path d="M-38-1V-43Q-21-30-9-40Q6-52 11-22Q24-44 38-36V-1Z" fill="#59b18b"/>
      <path d="M-36-64L-6-130Q1-132 9-130L-36-30ZM0-51L27-119L33-110L5-45Z" opacity=".33" fill="#fffff2"/>
      <g stroke="#29605b" stroke-width="4.2" fill="none">
        <path d="M0 0V-135M-37-94H37M-37-49H37M-25-125L0-94L25-125"/>
        <path d="M-36 0V-96A36 36 0 0 1 36-96V0Z"/>
      </g>
    </g>`;
  }

  function flower(x,y,s,kind) {
    const blossom=[
      '<path d="M0-7C-20-25-28-3-11 0C-27 15-10 27 0 8C9 26 27 14 11 0C30-7 13-23 0-7Z" fill="#fffadc"/><circle r="7" fill="#ffc041"/>',
      '<path d="M-15-18Q-4-15-4-9L2-21L8-10L17-17Q18 14 1 14Q-16 14-15-18Z" fill="#fc7270"/><path d="M-9-6Q-8 6-3 6" stroke="#ffcb95" stroke-width="4" fill="none"/>',
      '<path d="M0-13C-14-21-25-9-15 4C-13 20 12 24 15 6Q25-19 0-13Z" fill="#fd95bd"/><path d="M-11-6Q-4 7 7-5Q11 6-2 10M-9-9Q1-19 9-8" stroke="#933869" fill="none"/>'
    ][kind];
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="2.6">${blossom}</g>`;
  }

  function spray(x,y,s,kind) {
    const greens=['#29674e','#3e8c57','#74af59','#a4d461'];
    const leaves=[[-58,48],[-20,76],[12,60],[48,48],[69,41],[-78,44],[-34,58],[27,51]];
    return `<g transform="translate(${x} ${y}) scale(${s})">
      ${leaves.map(([angle,h],j)=>`<g transform="rotate(${angle})">
        <path d="M0 0Q-28-14 0-${h}Q29-19 0 0Z" fill="${greens[j>>1]}" stroke="${ink}" stroke-width="2.5"/>
        <path d="M0-4L1-${h-10}" stroke="#e1ee94" opacity=".73" stroke-width="2.4"/>
      </g>`).join('')}
      ${flower(-9,-59,.9,kind)}${flower(20,-44,.77,kind)}${flower(-23,-31,.68,kind)}
    </g>`;
  }

  function greenhouse(t) {
    const backWindows=[135,190,245].map(x=>arch(x,53,54,56)).join('');
    return `<path d="M105 0H277V69H105Z" fill="#367a66"/>
      ${backWindows}
      <path d="M115 54H277V66H115Z" fill="#36745d" stroke="${ink}" stroke-width="3"/>
      <path d="M115 57H277" stroke="#ceefa0" stroke-width="3"/>
      ${arch(43,163,82,163)}${arch(29,340,76,167)}${arch(8,523,69,167)}
      <path d="M0 165H82M0 342H52" stroke="${ink}" stroke-width="9"/>
      <path d="M0 165H82M0 342H52" stroke="#d2e485" stroke-width="4"/>
      ${spray(154,69,.44,t)}${spray(246,69,.52,t)}
      ${spray(25,178,.66,t)}${spray(67,167,.54,t)}
      ${spray(6,340,.79,t)}${spray(43,356,.61,t)}
      ${spray(8,503,.89,t)}${spray(11,565,.78,t)}
      ${t===1?`<path d="M25 0L5 48H45L25 0" stroke="#354551" stroke-width="2" fill="none"/>
          <path d="M5 48H45Q40 86 9 65Z" fill="#cc7854" stroke="${ink}" stroke-width="3"/>${spray(25,54,.49,t)}`:''}
      ${t===2?`<g transform="translate(73 -4) rotate(178)">${spray(0,0,.83,t)}</g>`:''}`;
  }

  function trainWindow(x,y,s,id,t) {
    const sky=['#91d2e8','#ffd6a1','#797eba'][t];
    const curtain=['#ba4851','#467194','#913f64'][t];
    const landscape=[
      '<path d="M-7 78V46L8 36L23 46V78Z" fill="#fff6d8"/><path d="M-10 46L8 31L26 46Z" fill="#c4503a"/><path d="M5 52h7v12H5Z" fill="#773d43"/>',
      '<path d="M0 66L6 31L10 31L18 66Z" fill="#965641"/><path d="M8 36L-10 20M8 36L24 17M8 36L27 52M8 36L-8 53" stroke="#fff5cd" stroke-width="6"/><circle cx="8" cy="36" r="4" fill="#6c3c42"/>',
      '<path d="M-31 62L-24 25L-17 62M-17 65L-7 34L2 65M16 66L24 19L33 66Z" fill="#275263"/><path d="M3 54h17m-27 5h15" stroke="#fee7b5" stroke-width="2"/>'
    ][t];
    return `<g transform="translate(${x} ${y}) scale(${s}) skewY(-15)" stroke="${ink}" stroke-width="3">
      <rect x="-39" width="78" height="114" rx="13" fill="#694b45"/>
      <rect x="-35" y="4" width="70" height="106" rx="11" fill="#ffe2ae"/>
      <g clip-path="url(#${id}view)" stroke="none">
        <path d="M-32 7H32V100H-32Z" fill="${sky}"/>
        <circle cx="-8" cy="25" r="11" fill="#fff2bb"/>
        <path d="M-35 42L-10 29L0 39L17 21L35 49V80H-35Z" fill="#6c92a3"/>
        <path d="M-35 65Q-11 41 7 49Q26 40 34 44V97H-35Z" fill="${t===2?'#779cb5':'#92b965'}"/>
        ${landscape}
        <path d="M-32 65Q-10 57 14 66Q21 70 32 63V105H-32Z" fill="${t===2?'#354f66':'#548957'}"/>
        <path d="M-32 73H-9M0 84H30M9 79H20" stroke="#f3f4db" stroke-width="3"/>
        <path d="M-11 10L-33 48V69L1 10ZM3 10L-31 79V87L10 10Z" opacity=".32" fill="white"/>
        <path d="M-32 7H-15Q-11 35-22 52Q-15 71-16 98H-32ZM32 7H15Q11 35 22 52Q15 71 16 98H32Z" fill="${curtain}" stroke="${ink}" stroke-width="2.5"/>
        <path d="M-32 52H-22M22 52H32" stroke="#f3bd69" stroke-width="5"/>
      </g>
      <rect x="-31" y="8" width="62" height="90" rx="8" fill="none" stroke-width="2"/>
      <path d="M-36 99H36V108H-36Z" fill="#dc9959"/>
      <path d="M-13 103H13" stroke="#ffeab3"/>
    </g>`;
  }

  function rack(x,y,s,t) {
    const luggage=[
      '<path d="M0-29V-35H16V-29" fill="none"/><rect x="-24" y="-30" width="67" height="29" rx="6" fill="#db9956"/><path d="M-12-29V-1M31-29V-1" stroke-width="5"/>',
      '<rect x="-31" y="-35" width="39" height="35" rx="6" fill="#98c0ba"/><path d="M-24-35V-40H-3V-35M13-1V-22Q25-31 37-22V-1Z" fill="#e39265"/>',
      '<rect x="-40" y="-30" width="45" height="30" rx="8" fill="#f2ce83"/><path d="M-26-28V-2M-10-28V-2M10-2L14-29L40-25L37-1Z" fill="#c36158"/><path d="M24-22L22-5" stroke="#fdd98b"/>'
    ];
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="2.8">
      ${luggage[t]}
      <rect x="-49" y="-3" width="98" height="8" rx="3" fill="#a05a39"/>
      <path d="M-42-19V-3M-15-19V-3M13-19V-3M42-19V-3" stroke="#574450" stroke-width="4"/>
      <rect x="-48" y="-20" width="96" height="5" rx="2" stroke-width="2" fill="#ffe2ac"/>
    </g>`;
  }

  function sleeper(id,t) {
    const fabric=['#b65559','#447391','#825176'][t];
    return `<path d="M108 0H277V66H108Z" fill="#805144"/>
      <path d="M110 43H277V62H110Z" fill="#472f39" stroke="${ink}" stroke-width="3"/>
      <path d="M118 51H268" stroke="#d59e60" stroke-width="8" stroke-dasharray="3 9"/>
      ${rack(158,37,.93,t)}${rack(242,37,.73,(t+1)%3)}
      ${rack(43,52,.96,t)}
      ${trainWindow(39,73,.96,id,t)}${trainWindow(25,238,.85,id,t)}
      ${rack(25,215,.75,(t+2)%3)}
      <g stroke="${ink}" stroke-width="3">
        <path d="M-5 346H48L14 527H-5Z" fill="#93533a"/>
        <path d="M-2 370H58L30 492H-2Z" fill="${fabric}"/>
        <path d="M-7 437L31 416L59 428L54 448L-7 463Z" fill="${fabric}"/>
        <path d="M-6 434L-5 386Q18 367 31 386L31 416Z" fill="#fff6d9"/>
        <path d="M1 398Q14 387 23 393M7 407L17 403" stroke="#cba878" fill="none"/>
        <path d="M-5 470L60 448V460L-5 486Z" fill="#bb7845"/>
        <path d="M-6 465L59 444V450L-6 471Z" fill="#ffda8c"/>
        <path d="M33 490L59 371Q62 362 51 361H2" stroke-width="8" fill="none"/>
        <path d="M33 490L59 371Q62 362 51 361H2" stroke-width="3.5" stroke="#e9ccb1" fill="none"/>
      </g>`;
  }

  function hotelAccent(t) {
    if(!t)return '';
    const wallArt=t===1?
      '<circle r="19" fill="#c5823a"/><circle r="15" fill="#fff4cf"/><path d="M0-10V0L7 5" fill="none"/>':
      '<rect x="-29" y="-17" width="58" height="34" rx="2" fill="#ce813f"/><rect x="-24" y="-12" width="48" height="24" fill="#ffc788"/><circle cy="-3" cx="7" r="6" fill="#fff5d5" stroke="none"/><path d="M-23 3L-10-3L9 7L23 2V11H-23Z" fill="#639181" stroke="none"/>';
    return `<g stroke="${ink}" stroke-width="2.7"><g transform="translate(160 22)">${wallArt}</g>
      <g transform="translate(56 168) rotate(${t===1?12:-17})">
        <path d="M-6 8V0Q-6-7 0-7T6 0V2" fill="none"/><rect x="-9" y="6" width="18" height="26" rx="4" fill="${t===1?'#5fcebe':'#ed7664'}"/>
        <path d="M-4 14H4M-4 19H1" stroke-width="2" stroke="#ffecbd"/>
      </g></g>`;
  }

  window.hotelArt = (level=1) => {
    const i = Math.max(0, Math.min(palettes.length-1, (Number(level)||1)-1|0));
    const [a,b,c,d,paper,orange]=palettes[i];
    const id = 'hotel'+i+'-';
    const wing=wings[Math.floor(i/3)], t=i%3, night=wing==='night', coast=wing==='coast';
    const garden=wing==='garden', train=wing==='train', classic=wing==='hotel';
    const decor = garden?greenhouse(t):train?sleeper(id,t):!classic?`${windowView(165,23,.56,id,night,i)}
      ${sconce(239,27,.81,id+'glow')}
      ${sconce(48,40,.91,id+'glow')}
      ${windowView(38,132,.81,id,night,i)}
      ${windowView(31,250,.7,id,night,i)}
      ${night?floorLight(id,t):coastalPost(t)}`:`${sconce(219,27,.78,id+'glow')}
      ${sconce(48,47,.88,id+'glow')}
      ${door(13,245,1.01)}
      ${sconce(41,287,1.09,id+'glow')}
      ${door(-47,531,1.32)}${hotelAccent(t)}`;
    const side = `
      ${floorboards()}
      <path d="M0 0H101L${n(wall(70))} 70 ${n(wall(560))} 560H0Z" fill="url(#${id}side)" stroke="${ink}" stroke-width="3"/>
      <path d="M0 0H101L${n(wall(560))} 560H0Z" fill="url(#${id}wallpaper)" opacity=".8"/>
      <path d="M107 0L${n(wall(560))} 560H${n(wall(560)+14)}L116 56Z" fill="#542642" opacity=".25"/>
      <path d="M101 0L${n(wall(560))} 560" stroke="${night?'#402956':garden?'#275948':coast?'#99503c':'#813e35'}" stroke-width="17"/>
      <path d="M95 0L${n(wall(560)-6)} 560" stroke="${night?'#f5b1a6':'#fac16b'}" stroke-width="4"/>
      <path d="M107 0L${n(wall(560)+6)} 560" stroke="#402435" stroke-width="3"/>
      <path d="M196 70H111L130 78H215Z" fill="#663538" opacity=".26"/>
      ${decor}
      ${trim(d,wing)}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 560" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
      <defs>${coast||night?`<clipPath id="${id}pane">${night?'<rect x="-30" y="-37" width="60" height="74" rx="10"/>':'<circle r="31"/>'}</clipPath>`:''}${train?`<clipPath id="${id}view"><rect x="-31" y="8" width="62" height="90" rx="8"/></clipPath>`:''}
        <linearGradient id="${id}carpet" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".41" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
        <linearGradient id="${id}wood" x2="0" y2="1"><stop stop-color="${night?'#b37c8a':'#f9b963'}"/><stop offset="1" stop-color="${night?'#624a77':'#cc7342'}"/></linearGradient>
        <linearGradient id="${id}door" x2="0" y2="1"><stop stop-color="#ffe17b"/><stop offset="1" stop-color="#fff9cf"/></linearGradient>
        <linearGradient id="${id}beam" x2="0" y2="1"><stop stop-color="#fff5b3" stop-opacity=".42"/><stop offset="1" stop-color="#fff4a3" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}side" x2="1" y2=".2"><stop stop-color="${night?'#47386c':garden?'#286453':train?'#735144':'#ae5541'}"/><stop offset=".85" stop-color="${orange}"/><stop offset="1" stop-color="${paper}"/></linearGradient>
        <radialGradient id="${id}glow"><stop stop-color="#fffed1" stop-opacity=".95"/><stop offset="1" stop-color="#ffdd6c" stop-opacity="0"/></radialGradient>
        <pattern id="${id}wallpaper" width="24" height="40" patternUnits="userSpaceOnUse" fill="none">
          <path d="M12 0L24 20 12 40 0 20Z" stroke="#8a4138" stroke-width="1.4" opacity=".22"/>
          <path d="M12 13L16 20 12 27 8 20Z" fill="#ffdf8f" opacity=".34"/>
        </pattern>
        <pattern id="${id}pile" width="36" height="48" patternUnits="userSpaceOnUse">
          ${night?'<path d="M18 16L20 22 25 24 20 26 18 32 16 26 11 24 16 22Z" fill="#ffe1c0" opacity=".085"/>':
            coast?'<path d="M0 8q9-9 18 0t18 0M0 32q9-9 18 0t18 0" fill="none" stroke="#c4fff6" stroke-width="2" opacity=".09"/>':
            garden?'<path d="M18 35Q-2 26 8 7Q22 14 18 35Q16 18 28 15Q31 32 18 35" fill="#ecffc3" opacity=".065"/>':
            train?'<path d="M0 24H36M18 0V48" stroke="#f7d7ae" stroke-width="3.5" opacity=".065"/>':
            `<path d="M18 2L34 24 18 46 2 24Z" stroke="${ink}" stroke-width="2" fill="none" opacity=".058"/>
          <path d="M18 14L24 24 18 34 12 24Z" fill="#fff5d4" opacity=".052"/>`}
        </pattern>
      </defs>
      <path fill="url(#${id}wood)" d="M0 0H720V560H0Z"/>
      <path d="M144 70H576L658 560H62Z" fill="url(#${id}carpet)"/>
      <path d="M144 70H576L658 560H62Z" fill="url(#${id}pile)"/>
      <path d="M144 70H576L580 94Q360 68 140 94Z" fill="${ink}" opacity=".15"/>
      <path fill="${paper}" d="M0 0H720V63H0Z"/>
      <path fill="url(#${id}wallpaper)" d="M0 0H720V63H0Z"/>
      <path d="M0 42H720V70H0Z" stroke="${ink}" stroke-width="2.5" fill="#975238"/>
      <path d="M0 46H720M0 62H720" stroke="#eda85e" stroke-width="3"/>
      <path d="M0 67H720" stroke="#64363c" stroke-width="4"/>
      <path d="M101 55H619" stroke="#713636" stroke-width="12" stroke-dasharray="2 15"/>
      ${side}<g transform="translate(720 0) scale(-1 1)">${side}</g>
      ${lobby(id)}
      ${classic||coast?palm(121,98,.67,-6)+palm(599,98,.69,8):''}${!classic?'':`
      ${palm(56,403,1.04,-13)}${palm(674,387,1.1,8)}`}
    </svg>`;
  };
})();
