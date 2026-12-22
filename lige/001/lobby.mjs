import './vendor/peerjs.min.js';
import {Room,normalizeCode,validCode} from './net.mjs?v=12';
const $=id=>document.getElementById(id),game=window.TideGame;
const room=new Room({Peer:window.Peer,
  onStatus:message=>{$('room-status').textContent=message;},
  onConnection:connected=>{
    game.connectionChanged(connected);
    $('net-badge').textContent=`${room.role==='host'?'1P 橙衣':'2P 蓝衣'} · ${connected?'双人已连接':'等队友'}`;
  },onMessage:message=>game.receive(message)
});
function showRoom(){
  $('room-setup').hidden=true;$('room-active').hidden=false;$('net-badge').hidden=false;
  $('room-code').textContent=room.code;$('room-identity').textContent=room.role==='host'?'你是 1P · 橙衣房主':'你是 2P · 蓝衣队友';
  $('net-badge').textContent=room.role==='host'?'1P · 等队友':'2P · 连接中';
  $('room-copy').hidden=room.role!=='host';$('room-retry').textContent=room.role==='host'?'重新建房':'重新连接';
  game.configureNetwork(room.role,data=>room.send(data));
}
$('room-host').addEventListener('click',()=>{room.create();showRoom();});
$('room-join-form').addEventListener('submit',event=>{
  event.preventDefault();const code=normalizeCode($('room-input').value);
  if(!validCode(code)){$('room-status').textContent='请输入朋友的 8 位房间码。';$('room-input').focus();return;}
  $('room-input').blur();room.join(code);showRoom();
});
$('room-leave').addEventListener('click',()=>{
  room.close();game.configureNetwork('solo');$('room-setup').hidden=false;$('room-active').hidden=true;$('net-badge').hidden=true;
  $('room-status').textContent='双人需要联网；iPhone 用 Safari，安卓用 Chrome。';
});
$('room-retry').addEventListener('click',()=>{const role=room.role,code=room.code;if(role==='host')room.create();else room.join(code);showRoom();});
$('room-copy').addEventListener('click',async()=>{
  const url=new URL(location.href);url.hash=`room=${room.code}`;
  const local=['localhost','127.0.0.1','::1'].includes(url.hostname);
  const invite=local?`潮来搭去房间码：${room.code}`:`一起守船！房间码：${room.code}\n${url.href}`;
  try{await navigator.clipboard.writeText(invite);$('room-status').textContent=local?'房间码已复制。朋友需打开可访问的同版本游戏。':'邀请已复制，发给朋友打开，再点「加入」。';}
  catch{$('room-status').textContent=`复制不可用，请让朋友输入房间码：${room.code}`;}
});
const invited=normalizeCode(new URLSearchParams(location.hash.slice(1)).get('room'));
if(validCode(invited)){$('room-input').value=invited;$('room-status').textContent='已填好朋友的房间码，点「加入」即可。';}
window.addEventListener('pagehide',()=>room.send({type:'presence',away:true}));
