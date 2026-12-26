const art=(name,cl='')=>`<img class="art ${cl}" src="art/${name}.png" alt="" draggable="false">`;
const part=name=>`<span class="part ${name}" aria-hidden="true"></span>`;
const drawings={
 rocket:'<path d="M10 14C11 7 16 3 25 2c0 8-4 13-12 16zM10 12l-7 1 5-5 5-1m3 10-1 7 5-5 1-5M9 18l-5 5m8-3-3 4m-2-8-4 3"/><circle cx="19" cy="8" r="2" fill="currentColor"/>',
 pause:'<path d="M9 6v16M19 6v16" stroke-width="5"/>',
 time:'<circle cx="14" cy="15" r="10"/><path d="M14 9v6l4 2M11 2h6m4 4 2-2"/>',
 data:'<ellipse cx="14" cy="6" rx="10" ry="4"/><path d="M4 6v16a10 4 0 0 0 20 0V6M4 14a10 4 0 0 0 20 0"/>',
 flag:'<path d="M5 25V3m1 1c7-5 13 5 19 0v12c-6 4-13-5-19 0z" fill="currentColor"/>',
 cash:'<path d="M2 6h24v16H2z"/><circle cx="14" cy="14" r="4"/><path d="M6 14h.5m15 0h.5"/>',
 build:'<path d="M11 4a8 8 0 0 0 7 11l7 7-4 4-8-8a8 8 0 0 1-10-9l5 5 5-5-4-5z" fill="currentColor"/><path d="M18 7l4-4 3 3-4 4-2 0-3 3M9 18l-6 6"/>',
 left:'<path d="M16 5 6 14l10 9M7 14h18"/>',
 next:'<path d="M5 4l10 10L5 24m11-20 10 10-10 10" stroke-width="4"/>',
 plus:'<path d="M14 4v20M4 14h20" stroke-width="5"/>',
 check:'<path d="m4 15 7 7L24 6" stroke-width="4"/>',
 target:'<circle cx="14" cy="14" r="9"/><path d="M14 1v7m0 12v7M1 14h7m12 0h7"/><circle cx="14" cy="14" r="2" fill="currentColor"/>',
 alert:'<path d="M14 2 1 25h26z" fill="currentColor"/><path d="M14 10v6m0 4v.4" stroke="var(--ink)" stroke-width="3.5"/>',
}
function icon(id){if(badgeArt[id])return badge(id);return `<svg viewBox="0 0 28 28" class="symbol ${id}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${drawings[id]}</svg>`}
const jump=(to,str,cl='')=>`<button class="${cl}" data-to="${to}">${str}</button>`;
const back=()=>jump('battle',icon('left'),'back');
const edge='<div class="stripe"></div>';
const check=`<i class="checkmark">${icon('check')}</i>`;
const money=(v='1,260')=>`<span class="coin">¥</span><b class="digits">${v}</b>`;
const tag=`<div class="official">${icon('rocket')} 全球航天中心</div>`

const keycap=t=>'<kbd>'+t+'</kbd>';
// Navigation belongs to the page. Only the action key travels with the cursor.
const navigation=(keys,label)=>'<span>'+[...keys].map(keycap).join('')+' '+label+'</span>';
const choiceHint='<div class="inputStrip">'+navigation('AD','左右选择')+'</div>';
const directionHint=target=>'<div class="inputStrip">'+navigation('WS','上下移动')+navigation('AD','左右选择')+navigation('QE',target)+'</div>';
const tutorial=directionHint('切换目标');
const opener=([moon,first,second])=>`<section class="screen intro stars">
  ${tag.replace("全球航天中心","全球航天中心　·　第 "+levelSpec.id+" 关　"+levelSpec.name+(isTrial?" · 测试":""))}
  ${art('cover','keyart')}
  <h1 class="logo9" aria-label="${jamCopy.title} · ${jamCopy.english}"><span data-word="No refunds，">No refunds，</span><span data-word="thanks">thanks</span></h1>
  <div class="zh9" aria-hidden="true"><i></i>${jamCopy.title}<i></i></div>
  <div class="say">${moon}</div>
  <div class="story"><p>${first}<br>${second}</p>
  <div class="task">${resumable?"本局暂停　剩余 "+clock(Math.ceil(missionRules.seconds-Live.state.seconds))+" · 已着陆 "+Live.state.landed+" / "+missionRules.landings+" 艘":jamCopy.objective(missionRules.seconds,missionRules.landings)+"　起始 ¥"+fmt(Live.economy.cash)+" · "+initialLayout.filter(k=>k==="lot").length+" 块空地"}</div></div>
  ${jump('battle',icon('rocket')+'<span>继续游戏</span>'+icon('next'),'go start')}
  <p class="deviceKeys">电脑端　鼠标点击　·　WASD 移动　 Q/E 切换　 空格确认</p>
  ${enableLab?'<button class="labEntry" data-console="1"><svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="4" width="24" height="20" rx="3"/><path d="m7 10 4 4-4 4m7 0h7"/></svg>控制台</button>':''}
</section>`;
