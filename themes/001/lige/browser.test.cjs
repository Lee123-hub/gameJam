// Optional integration check: PLAYWRIGHT_MODULE may point at an installed Playwright.
// Start a static HTTP server first. No test API is present in the shipped game.
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const BASE=process.env.GAME_URL||'http://127.0.0.1:8000/lige/001/';
const executablePath=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const errors=[];
async function prepare(context){
  const page=await context.newPage();
  await page.addInitScript(()=>{
    window.__connections=[];const Native=window.RTCPeerConnection;
    window.RTCPeerConnection=class extends Native{constructor(...args){super(...args);window.__connections.push(this);}};
  });
  await page.route('**/game.js*',async route=>{
    const response=await route.fetch();let source=await response.text();
    source=source.replace(/\}\)\(\);\s*$/,`window.__coastTest={get state(){return state},get players(){return players},get player(){return player},get entities(){return entities},update,finish,publish};})();`);
    await route.fulfill({response,body:source});
  });
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(BASE);await page.waitForFunction(()=>!document.getElementById('room-host').disabled);
  return page;
}
(async()=>{
  const browser=await chromium.launch({executablePath,headless:true,args:['--enable-unsafe-swiftshader']});
  let safari;
  try{
    const hostContext=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
    if(process.env.TEST_WEBKIT)safari=await webkit.launch({headless:true});
    const guestContext=await (safari||browser).newContext({viewport:{width:412,height:915},hasTouch:true,isMobile:true});
    const host=await prepare(hostContext),guest=await prepare(guestContext);
    if(!await guest.evaluate(()=>typeof RTCPeerConnection==='function'))throw new Error('This WebKit build has no RTCPeerConnection; use a WebRTC-enabled build or real Safari for cross-engine networking.');
    await fs.mkdir(path.join(__dirname,'releases'),{recursive:true});
    await host.screenshot({path:path.join(__dirname,'releases/coop-title.png')});
    await host.locator('#room-host').click();
    await host.waitForFunction(()=>document.getElementById('room-status').textContent.includes('等朋友'),null,{timeout:30000});
    const code=await host.locator('#room-code').textContent();assert.match(code,/^[A-HJ-NP-Z2-9]{4}$/);
    const invite=new URL(BASE);invite.hash=`room=${code}`;await guest.goto('about:blank');await guest.goto(invite.href);
    await guest.waitForFunction(()=>!document.getElementById('room-join').disabled);
    assert.equal(await guest.locator('#room-input').inputValue(),code);
    await guest.locator('#room-input').fill(code.toLowerCase());await guest.locator('#room-join').click();
    await host.waitForFunction(()=>!document.getElementById('start').disabled,null,{timeout:30000});
    await guest.waitForFunction(()=>document.getElementById('net-badge').textContent.includes('已连接'));
    assert.equal(await guest.locator('#game').evaluate(el=>el.classList.contains('force-landscape')),true);
    console.log('PASS real WebRTC room: two separate browser contexts, landscape + rotated portrait');
    const thirdContext=await browser.newContext({viewport:{width:844,height:390}}),third=await prepare(thirdContext);
    await third.locator('#room-input').fill(code);await third.locator('#room-join').click();
    await third.waitForFunction(()=>document.getElementById('room-status').textContent.includes('最多两人'));
    assert.equal(await host.locator('#start').isEnabled(),true);await thirdContext.close();
    console.log('PASS third player rejected without interrupting the two-player room');
    await host.locator('#start').click();
    await guest.waitForFunction(()=>window.__coastTest.state.mode==='play');
    // Both clients render the same world; the guest camera follows player 2.
    assert.equal(await guest.evaluate(()=>window.__coastTest.player.slot),1);
    const p0=await host.evaluate(()=>({...window.__coastTest.players[0]}));
    const startX=await guest.evaluate(()=>window.__coastTest.player.x);
    await guest.keyboard.down('d');await guest.waitForTimeout(250);await guest.keyboard.up('d');
    await host.waitForFunction(x=>window.__coastTest.players[1].x>x+.1,startX);
    assert.equal(await host.evaluate(()=>window.__coastTest.players[0].x),p0.x);
    // Exercise the touch joystick on the portrait-rotated page.
    const joy=await guest.locator('#joystick').boundingBox();
    await guest.mouse.move(joy.x+joy.width/2,joy.y+joy.height/2);await guest.mouse.down();await guest.mouse.move(joy.x+joy.width/2,joy.y+joy.height*.8);await guest.waitForTimeout(180);await guest.mouse.up();
    // Put both characters beside one resource, then compete via actual inputs.
    await host.evaluate(()=>{const g=window.__coastTest;g.entities.splice(4);g.entities.push({kind:'item',type:'gold',x:6,y:7});for(const p of g.players)Object.assign(p,{x:6,y:8,dir:0,held:null});g.publish();});
    await guest.waitForFunction(()=>window.__coastTest.player.y===8);
    await guest.locator('#interact-action').dispatchEvent('pointerdown',{pointerId:7});
    await host.waitForFunction(()=>window.__coastTest.players[1].held?.type==='gold');
    await host.keyboard.press('j');
    assert.equal(await host.evaluate(()=>window.__coastTest.players.filter(p=>p.held?.type==='gold').length),1);
    await guest.locator('#interact-action').dispatchEvent('pointerdown',{pointerId:8});
    await host.waitForFunction(()=>!window.__coastTest.players[1].held);
    // Move the same chest onto a raft, through a wave, and finally into the bow.
    await guest.locator('#interact-action').dispatchEvent('pointerdown',{pointerId:9});
    await host.waitForFunction(()=>window.__coastTest.players[1].held?.type==='gold');
    await host.evaluate(()=>{const g=window.__coastTest;g.entities.push({kind:'item',type:'raft',x:6,y:8,placed:true});Object.assign(g.players[1],{x:7,y:8,dir:3});g.publish();});
    await guest.waitForFunction(()=>document.getElementById('touch-label').textContent==='放到浮台上');
    await guest.locator('#interact-action').dispatchEvent('pointerdown',{pointerId:10});
    await host.waitForFunction(()=>window.__coastTest.entities.find(e=>e.type==='raft')?.cargo?.type==='gold');
    await host.evaluate(()=>{const g=window.__coastTest;for(const p of g.players)p.x=9;Object.assign(g.state,{phase:'high',time:5,swept:false});g.update(.05);Object.assign(g.state,{phase:'low',time:30,swept:false});Object.assign(g.players[1],{x:7,y:8,dir:3});g.publish();});
    await guest.waitForFunction(()=>document.getElementById('touch-label').textContent==='取金币箱');
    assert.equal(await guest.locator('#gold').textContent(),'金币 0');
    await guest.locator('#interact-action').dispatchEvent('pointerdown',{pointerId:11});
    await host.waitForFunction(()=>window.__coastTest.players[1].held?.type==='gold');
    await host.evaluate(()=>{const g=window.__coastTest;Object.assign(g.players[1],{x:5,y:0,dir:3});Object.assign(g.players[0],{x:6,y:2});g.publish();});
    await guest.waitForFunction(()=>document.getElementById('touch-label').textContent==='装船 +10 金币');
    await guest.locator('#interact-action').dispatchEvent('pointerdown',{pointerId:12});
    await host.waitForFunction(()=>window.__coastTest.entities.find(e=>e.kind==='ship').gold===10);
    await guest.waitForFunction(()=>document.getElementById('gold').textContent==='金币 10');
    await host.screenshot({path:path.join(__dirname,'releases/treasure-playing.png')});
    await guest.screenshot({path:path.join(__dirname,'releases/treasure-portrait.png')});
    console.log('PASS separate movement, rotated joystick, chest pickup/drop, raft storage through a wave, shared gold deposit');
    // Guest requests a shared pause. Time must freeze on the host too.
    await guest.locator('#pause').click();await host.waitForFunction(()=>window.__coastTest.state.mode==='pause');
    const paused=await host.evaluate(()=>window.__coastTest.state.time);await host.waitForTimeout(250);
    assert.equal(await host.evaluate(()=>window.__coastTest.state.time),paused);
    await host.locator('#start').click();await guest.waitForFunction(()=>window.__coastTest.state.mode==='play');
    // Actual RTC transport teardown, not a mocked connection callback.
    await guest.evaluate(()=>window.__connections.forEach(pc=>pc.close()));
    await host.waitForFunction(()=>window.__coastTest.state.mode==='pause');
    await host.waitForFunction(()=>!document.getElementById('start').disabled,null,{timeout:25000});
    await host.locator('#start').click();await guest.waitForFunction(()=>window.__coastTest.state.mode==='play');
    console.log('PASS shared pause, real data-channel disconnect, automatic rejoin and host resume');
    await guest.locator('#pause').click();await host.waitForFunction(()=>window.__coastTest.state.mode==='pause');
    await guest.locator('#room-retry').click();
    await guest.waitForFunction(()=>document.getElementById('net-badge').textContent.includes('已连接'),null,{timeout:30000});
    await host.waitForFunction(()=>!document.getElementById('start').disabled);await host.locator('#start').click();
    await guest.waitForFunction(()=>window.__coastTest.state.mode==='play');
    const retryX=await guest.evaluate(()=>window.__coastTest.player.x);await guest.keyboard.down('d');await guest.waitForTimeout(180);await guest.keyboard.up('d');
    await host.waitForFunction(x=>window.__coastTest.players[1].x>x+.1,retryX);
    console.log('PASS manual rejoin preserves progress and accepts new input sequence');
    // Fractional placement and teammate overlap must be rejected in the real UI and on host.
    await host.evaluate(()=>{const g=window.__coastTest;g.entities.splice(4);Object.assign(g.state,{phase:'low',time:30,swept:false});Object.assign(g.players[0],{x:6.42,y:8,dir:1,held:{kind:'item',type:'wall',dir:0}});Object.assign(g.players[1],{x:9,y:8});g.publish();});
    await host.waitForFunction(()=>document.getElementById('touch-detail').textContent.includes('压住人'));
    assert.equal(await host.locator('#interact-action').isDisabled(),true);await host.keyboard.press('k');
    assert.equal(await host.evaluate(()=>window.__coastTest.player.held?.type),'wall');
    await host.evaluate(()=>{const g=window.__coastTest;Object.assign(g.players[0],{x:7,y:8,held:null});Object.assign(g.players[1],{x:6,y:8,dir:1,held:{kind:'item',type:'wall',dir:1}});g.publish();});
    await guest.waitForFunction(()=>document.getElementById('touch-detail').textContent.includes('压住人'));await guest.keyboard.press('k');await host.waitForTimeout(100);
    assert.equal(await host.evaluate(()=>window.__coastTest.players[1].held?.type),'wall');
    await host.evaluate(()=>{window.__coastTest.player.x=9;window.__coastTest.publish();});
    await guest.waitForFunction(()=>!document.getElementById('interact-action').disabled);await guest.keyboard.press('j');
    await host.waitForFunction(()=>window.__coastTest.entities.some(e=>e.type==='wall'));
    await guest.keyboard.down('d');await guest.waitForTimeout(600);await guest.keyboard.up('d');
    assert.ok(await host.evaluate(()=>window.__coastTest.players[1].x<6.71));
    await guest.keyboard.down('s');await guest.waitForTimeout(500);await guest.keyboard.up('s');
    await guest.keyboard.down('d');await guest.waitForTimeout(500);await guest.keyboard.up('d');
    await host.waitForFunction(()=>window.__coastTest.players[1].x>7.2);
    // Even an injected legacy overlap can be escaped without picking up the wall.
    await host.evaluate(()=>{const g=window.__coastTest;Object.assign(g.player,{x:7.1,y:8,dir:1,held:null});g.publish();});
    await host.keyboard.down('d');await host.waitForTimeout(300);await host.keyboard.up('d');
    assert.ok(await host.evaluate(()=>window.__coastTest.player.x>7.5));
    console.log('PASS builder/teammate placement guards, blocked front, sliding around wall, existing-overlap escape');
    // Force a real losing wave, then restart and run a protected full three-round win.
    await host.evaluate(()=>{const g=window.__coastTest;g.entities.find(e=>e.kind==='ship').hp=1;Object.assign(g.state,{phase:'high',round:3,time:5,swept:false});g.update(.05);g.publish();});
    await guest.waitForFunction(()=>window.__coastTest.state.mode==='end');
    assert.equal(await guest.evaluate(()=>window.__coastTest.state.won),false);assert.equal(await guest.evaluate(()=>window.__coastTest.state.goldLost),10);assert.equal(await guest.locator('#gold').textContent(),'金币 0');
    await host.locator('#start').click();await guest.waitForFunction(()=>window.__coastTest.state.mode==='play');
    await host.evaluate(()=>{const g=window.__coastTest;for(const e of g.entities)if(e.kind==='ship')e.gold=10;for(const p of g.players)Object.assign(p,{aboard:2,x:4,y:2});for(let r=0;r<3;r++){for(const y of [0,2,4])g.entities.push({kind:'item',type:'wall',x:2,y,placed:true,dir:1});for(let i=0;i<800;i++)g.update(.05);}g.publish();});
    await guest.waitForFunction(()=>window.__coastTest.state.won===true);
    assert.equal(await guest.evaluate(()=>window.__coastTest.state.escapedGold),30);assert.equal(await guest.evaluate(()=>window.__coastTest.state.stars),1);await guest.screenshot({path:path.join(__dirname,'releases/treasure-result.png')});console.log('PASS synchronized cargo loss, restart, rebuild each tide, cooperative win and gold star scoring');
    await guest.locator('#room-leave').click();assert.equal(await guest.evaluate(()=>window.__coastTest.players.length),1);
    assert.deepEqual(errors,[]);console.log('PASS no page errors, exit restores solo');
  }finally{await safari?.close();await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
