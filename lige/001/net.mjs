// Only connection metadata goes through PeerServer; game data uses WebRTC.
export const PROTOCOL='tide-coop-15';
const PREFIX='lige-tide-15-',ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function normalizeCode(value){return String(value||'').trim().toUpperCase().replace(/[\s-]/g,'');}
export function validCode(value){return /^[A-HJ-NP-Z2-9]{4}$/.test(value);}
function randomCharacters(length){const bytes=new Uint8Array(length);crypto.getRandomValues(bytes);return Array.from(bytes,b=>ALPHABET[b%32]).join('');}
export function roomCode(){return randomCharacters(4);}
export class Room {
  constructor({Peer,onStatus=()=>{},onConnection=()=>{},onMessage=()=>{}}){
    Object.assign(this,{Peer,onStatus,onConnection,onMessage,peer:null,conn:null,role:'solo',code:'',connected:false,token:randomCharacters(16),guestToken:null,guestId:null,generation:0});
  }
  status(text){this.onStatus(text);}
  create(){this.open('host',roomCode());}
  join(code){code=normalizeCode(code);if(!validCode(code)){this.status('请输入 4 位房间码。');return false;}this.open('guest',code);return true;}
  open(role,code){
    this.close();this.role=role;this.code=code;
    const generation=this.generation;
    this.status(role==='host'?'正在创建房间…':'正在寻找房间…');
    try{
      const peer=this.peer=new this.Peer(role==='host'?PREFIX+code:undefined,{debug:0});
      this.deadline=setTimeout(()=>{if(this.peer===peer&&!this.connected){this.status('连接超时，请确认两台手机能上网，再重试。');this.stopPeer();}},25000);
      peer.on('open',()=>{
        if(generation!==this.generation)return;
        if(role==='host'){clearTimeout(this.deadline);this.status('房间已创建，等朋友加入。');}
        else this.connectGuest();
      });
      peer.on('connection',conn=>{
        if(generation!==this.generation)return conn.close();
        if(role!=='host'||conn.metadata?.protocol!==PROTOCOL){conn.on('open',()=>{conn.send({type:'reject',reason:'版本不同，请双方刷新游戏。'});setTimeout(()=>conn.close(),100);});return;}
        const token=conn.metadata.token;
        if(typeof token!=='string'||token.length!==16||this.guestToken&&token!==this.guestToken){conn.on('open',()=>{conn.send({type:'reject',reason:'房间已有队友，最多两人。'});setTimeout(()=>conn.close(),100);});return;}
        if(this.conn)this.dropConnection('队友正在重连…');
        this.guestToken=token;this.guestId=conn.peer;this.attach(conn);
      });
      peer.on('error',error=>{
        if(generation!==this.generation)return;
        const messages={'peer-unavailable':'找不到房间，请核对房间码和房主是否在线。','unavailable-id':'房间码被占用，请重新创建。','network':'房间服务暂时不可达，请换个网络或重试。','browser-incompatible':'当前浏览器不支持联机，请用 Safari 或 Chrome。','webrtc':'无法直连，请换同一 Wi-Fi 后重试。'};
        this.status(messages[error.type]||'连接失败，请重试。');
        if(!this.connected&&role==='guest'&&this.guestId)this.scheduleRetry();
      });
      peer.on('disconnected',()=>{
        if(generation!==this.generation)return;
        // An existing data channel survives a signaling outage.
        this.status(this.connected?'队友仍已连接；房间服务重连中…':'房间服务重连中…');
        clearTimeout(this.signalRetry);this.signalRetry=setTimeout(()=>{if(this.peer===peer&&!peer.destroyed&&peer.disconnected)peer.reconnect();},2000);
      });
      this.monitor=setInterval(()=>{
        if(!this.connected)return;
        if(Date.now()-this.lastSeen>4000){this.dropConnection('队友暂时离线，已暂停，正在重连…');return;}
        this.send({type:'ping'});
      },1000);
    }catch{this.status('无法启动联机，请用 Safari / Chrome 重新打开。');this.stopPeer();}
  }
  connectGuest(){
    if(!this.peer||this.peer.destroyed||this.peer.disconnected||this.conn)return;
    this.attach(this.peer.connect(PREFIX+this.code,{reliable:true,serialization:'json',metadata:{protocol:PROTOCOL,token:this.token}}));
  }
  attach(conn){
    this.conn=conn;
    const active=()=>this.conn===conn;
    const timer=setTimeout(()=>{if(active()&&!this.connected)this.dropConnection('未能连接队友，请确认热点允许设备互通。');},15000);
    conn.on('open',()=>{
      if(!active())return conn.close();
      if(this.role==='host'){conn.send({type:'welcome',protocol:PROTOCOL});this.ready();}
    });
    conn.on('data',data=>{
      if(!active()||!data||typeof data!=='object')return;
      this.lastSeen=Date.now();
      if(data.type==='reject'){clearTimeout(this.deadline);this.status(data.reason);this.guestId=null;this.dropConnection(null);return;}
      if(data.type==='welcome'&&this.role==='guest'&&data.protocol===PROTOCOL){this.guestId=conn.peer;this.ready();}
      else if(data.type==='ping')this.send({type:'pong'});
      else if(data.type!=='pong'&&this.connected)this.onMessage(data);
    });
    conn.on('close',()=>{clearTimeout(timer);if(active())this.dropConnection('队友连接中断，已暂停，正在重连…');});
    conn.on('error',()=>{clearTimeout(timer);if(active())this.dropConnection('连接中断，已暂停，正在重连…');});
    conn.on('open',()=>clearTimeout(timer));
  }
  ready(){
    if(this.connected)return;
    this.connected=true;this.lastSeen=Date.now();clearTimeout(this.deadline);clearTimeout(this.retry);
    this.status(this.role==='host'?'队友已加入，可以开始了。':'已加入，等待房主开始。');this.onConnection(true);
  }
  send(data){
    if(!this.conn?.open)return false;
    // Skip stale snapshots rather than building an unbounded queue on a slow phone.
    if(data.type==='snapshot'&&this.conn.dataChannel?.bufferedAmount>65536)return false;
    try{this.conn.send(data);return true;}catch{return false;}
  }
  dropConnection(message){
    const conn=this.conn,was=this.connected;this.conn=null;this.connected=false;conn?.close();
    if(message)this.status(message);
    if(was)this.onConnection(false);
    if(this.role==='guest'&&this.guestId)this.scheduleRetry();
  }
  scheduleRetry(){clearTimeout(this.retry);this.retry=setTimeout(()=>this.connectGuest(),1800);}
  stopPeer(){clearTimeout(this.deadline);clearTimeout(this.retry);clearTimeout(this.signalRetry);clearInterval(this.monitor);this.dropConnection(null);clearTimeout(this.retry);this.peer?.destroy();this.peer=null;}
  close(){this.generation++;this.stopPeer();this.role='solo';this.code='';this.guestToken=null;this.guestId=null;}
}
