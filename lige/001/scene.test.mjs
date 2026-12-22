// Scene graph smoke checks. No browser or GPU is controlled by this test.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
let rendered;
class ProbeRenderer {
  constructor(){this.shadowMap={};}setPixelRatio(){}setSize(){}
  render(scene,camera){rendered={scene,camera};scene.updateMatrixWorld(true);}
}
globalThis.__CoastProbeRenderer=ProbeRenderer;
globalThis.devicePixelRatio=1;
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({beginPath(){},arc(){},fill(){},fillRect(){}})})};
let source=await readFile(new URL('./scene3d.js',import.meta.url),'utf8');
source=source.replace(/from '(\.[^']+)'/g,(_,path)=>`from '${new URL(path,import.meta.url).href}'`).replace('new THREE.WebGLRenderer','new globalThis.__CoastProbeRenderer');
const {createCoast}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
function fixture(){return {state:{mode:'play',round:1,phase:'low',time:30},player:{x:6,y:2.2,walk:0,dir:3,held:null,respawnTime:0,washAge:0,aboard:null},entities:[{kind:'bench',x:7,y:2,parts:[],job:0,output:null},...['船头','船舱','船尾'].map((name,i)=>({kind:'ship',id:i+1,name,x:4,y:i*2,hp:4,maxHp:4,gold:0,flash:0}))],clock:.016,target:null,guide:{to:null},placement:[5,2],protectedAt:()=>false};}
test('3D scene builds all ship sections and reacts to damage, treasure and boarding',()=>{
  const coast=createCoast({}),data=fixture();coast.resize(844,390);coast.draw(data);
  const sections=rendered.scene.children.filter(m=>m.userData.planks);assert.equal(sections.length,3);
  data.entities[2].hp=1;data.entities[2].gold=20;data.player.aboard=2;data.player.x=4;data.player.y=2;data.clock=.1;coast.draw(data);
  assert.equal(sections[1].userData.planks.filter(p=>p.visible).length,3);assert.equal(sections[1].userData.treasure.filter(c=>c.visible).length,2);
  const actor=rendered.scene.children.find(m=>m.userData.carry);assert.ok(actor.position.y>.5);assert.ok(actor.visible);
});
test('full-beach flood and swept-player animation update without scene errors',()=>{
  const coast=createCoast({}),data=fixture();data.state={mode:'play',round:3,phase:'high',time:5};data.player.respawnTime=18;data.player.washAge=2;coast.draw(data);
  const actor=rendered.scene.children.find(m=>m.userData.carry);assert.equal(actor.visible,false);
  const water=rendered.scene.children.find(m=>m.geometry?.attributes?.color?.count>1000);assert.ok(water);
  const positions=water.geometry.attributes.position;let front=-Infinity;for(let i=0;i<positions.count;i++)front=Math.max(front,positions.getX(i));assert.ok(front>8.4&&front<8.7);
  data.player.respawnTime=0;data.player.washAge=0;data.player.x=9;data.clock=1;coast.draw(data);assert.equal(actor.visible,true);
});
test('two distinguishable actors render separate carried items; camera follows local guest',()=>{
  const coast=createCoast({}),data=fixture(),first=data.player,second={...first,slot:1,x:8,y:10,held:{type:'wood'}};
  first.slot=0;data.players=[first,second];data.player=second;coast.draw(data);
  const actors=rendered.scene.children.filter(m=>m.userData.carry);assert.equal(actors.length,2);assert.ok(actors.every(m=>m.visible));
  assert.equal(actors[0].userData.carry.children.length,0);assert.equal(actors[1].userData.carry.children.length,1);
  assert.ok(rendered.camera.position.z>20);assert.ok(actors[1].position.z>actors[0].position.z);
  first.respawnTime=18;first.washAge=2;data.clock=.1;coast.draw(data);assert.equal(actors[0].visible,false);assert.equal(actors[1].visible,true);
});

test('treasure meshes appear on the beach, raft, hands and ship deck, and clear when emptied',()=>{
  const coast=createCoast({}),data=fixture();data.entities.push({kind:'item',type:'gold',x:2,y:3},{kind:'item',type:'raft',x:6,y:3,placed:true,cargo:{type:'gold'}});data.player.held={type:'gold'};data.entities[1].gold=30;coast.draw(data);
  const raft=rendered.scene.children.find(m=>m.userData.cargo);assert.ok(raft);assert.equal(raft.userData.cargo.children.length,1);
  const bow=rendered.scene.children.find(m=>m.userData.treasure);assert.equal(bow.userData.treasure.filter(c=>c.visible).length,3);
  const actor=rendered.scene.children.find(m=>m.userData.carry);assert.equal(actor.userData.carry.children.length,1);
  data.entities.at(-1).cargo=null;data.entities[1].gold=0;data.player.held=null;data.clock=.1;coast.draw(data);
  assert.equal(raft.userData.cargo.children.length,0);assert.equal(bow.userData.treasure.filter(c=>c.visible).length,0);assert.equal(actor.userData.carry.children.length,0);
});

test('placement preview uses the same blocked-by-player decision as the game rules',()=>{
  const coast=createCoast({}),data=fixture();data.player.held={type:'wall',dir:1};data.canPlace=false;coast.draw(data);
  const preview=()=>rendered.scene.children.find(m=>m.visible&&m.geometry?.parameters?.width===.94&&m.position.x===data.placement[0]&&m.position.z===data.placement[1]);
  assert.equal(preview().material.color.getHexString(),'e88476');
  data.canPlace=true;data.clock=.1;coast.draw(data);assert.equal(preview().material.color.getHexString(),'168cff');
});
