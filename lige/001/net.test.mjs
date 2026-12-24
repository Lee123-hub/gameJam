import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {Room,PROTOCOL,normalizeCode,validCode,roomCode} from './net.mjs';
class Connection extends EventEmitter{
  constructor(token='ABCDEFGH23456789',protocol=PROTOCOL){super();this.metadata={token,protocol};this.peer='guest';this.open=false;this.sent=[];this.dataChannel={bufferedAmount:0};}
  send(value){this.sent.push(value);}
  close(){if(this.closed)return;this.closed=true;this.open=false;this.emit('close');}
  ready(){this.open=true;this.emit('open');}
}
class Peer extends EventEmitter{
  constructor(id){super();this.id=id;this.destroyed=false;this.disconnected=false;this.connections=[];}
  connect(id,options){const conn=new Connection(options.metadata.token);conn.peer=id;this.connections.push(conn);return conn;}
  destroy(){this.destroyed=true;}
  reconnect(){this.disconnected=false;this.emit('open');}
}
function fixture(t){const status=[],connections=[],messages=[],room=new Room({Peer,onStatus:s=>status.push(s),onConnection:c=>connections.push(c),onMessage:m=>messages.push(m)});t.after(()=>room.close());return {room,status,connections,messages};}
test('room codes normalize input and reject incomplete / ambiguous codes',()=>{
  for(let i=0;i<20;i++)assert.ok(validCode(roomCode()));assert.equal(normalizeCode(' ab-2d '),'AB2D');assert.ok(validCode('AB2D'));
  for(const invalid of ['','1234','OOOO','IIII','ABC!','ABC','ABCDE','ABCD2345'])assert.equal(validCode(invalid),false);
});
test('four-character room codes keep teammate identity separate and usable',t=>{
  const {room:host}=fixture(t),{room:guest}=fixture(t);
  host.create();host.peer.emit('open');assert.equal(host.code.length,4);
  assert.equal(guest.join(host.code.toLowerCase()),true);guest.peer.emit('open');
  assert.equal(guest.conn.peer,host.peer.id);assert.equal(guest.token.length,16);
  host.peer.emit('connection',guest.conn);guest.conn.ready();assert.equal(host.connected,true);
});
test('invalid codes do not open a connection; occupied codes can be recreated',t=>{
  const {room,status}=fixture(t);assert.equal(room.join('ABCD2345'),false);assert.equal(room.peer,null);assert.match(status.at(-1),/4 位/);
  room.create();const first=room.peer;first.emit('error',{type:'unavailable-id'});assert.match(status.at(-1),/重新创建/);
  room.create();assert.equal(first.destroyed,true);room.peer.emit('open');assert.ok(validCode(room.code));assert.match(status.at(-1),/房间已创建/);
});
test('host accepts one teammate, rejects third/version mismatch and keeps game data connected',t=>{
  const {room,connections,messages}=fixture(t);room.create();room.peer.emit('open');
  const first=new Connection();room.peer.emit('connection',first);first.ready();assert.deepEqual(connections,[true]);assert.equal(first.sent[0].type,'welcome');
  const third=new Connection('ZZZZZZZZ23456789');room.peer.emit('connection',third);third.ready();assert.equal(third.sent[0].type,'reject');assert.equal(room.conn,first);
  const old=new Connection('ABCDEFGH23456789','old-version');room.peer.emit('connection',old);old.ready();assert.equal(old.sent[0].type,'reject');
  first.emit('data',{type:'input',seq:1});assert.deepEqual(messages,[{type:'input',seq:1}]);
  first.dataChannel.bufferedAmount=70000;assert.equal(room.send({type:'snapshot'}),false);assert.equal(room.send({type:'notice'}),true);
});
test('same teammate can replace a stale channel; old close callbacks cannot drop new connection',t=>{
  const {room,connections}=fixture(t);room.create();room.peer.emit('open');const first=new Connection();room.peer.emit('connection',first);first.ready();
  const replacement=new Connection();room.peer.emit('connection',replacement);replacement.ready();first.emit('close');
  assert.equal(room.conn,replacement);assert.equal(room.connected,true);assert.deepEqual(connections,[true,false,true]);
});
test('guest handshake, heartbeat timeout, automatic retry and cleanup',t=>{
  t.mock.timers.enable({apis:['setTimeout','setInterval','Date']});
  const {room,connections}=fixture(t);room.join('AB2D');room.peer.emit('open');const first=room.conn;first.ready();assert.equal(room.connected,false);
  first.emit('data',{type:'welcome',protocol:PROTOCOL});assert.equal(room.connected,true);
  t.mock.timers.tick(5001);assert.equal(room.connected,false);assert.deepEqual(connections,[true,false]);
  t.mock.timers.tick(1800);assert.notEqual(room.conn,first);const second=room.conn;second.ready();second.emit('data',{type:'welcome',protocol:PROTOCOL});assert.equal(room.connected,true);
  const peer=room.peer;room.close();t.mock.timers.tick(30000);assert.equal(peer.destroyed,true);assert.equal(room.conn,null);assert.equal(room.role,'solo');
});
test('a missing room ends with retryable feedback; leaving ignores late peer events',t=>{
  t.mock.timers.enable({apis:['setTimeout','setInterval','Date']});
  const {room,status}=fixture(t);room.join('AB2D');const peer=room.peer;peer.emit('error',{type:'peer-unavailable'});assert.match(status.at(-1),/找不到房间/);
  room.close();const count=status.length;peer.emit('open');peer.emit('disconnected');t.mock.timers.tick(30000);assert.equal(status.length,count);
});
