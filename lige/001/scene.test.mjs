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
function fixture(){return {state:{mode:'play',round:1,phase:'low',time:30},player:{x:6,y:2.2,walk:0,dir:3,held:null,respawnTime:0,washAge:0,aboard:null},entities:[{kind:'bench',x:7,y:2,parts:[],job:0,output:null},...['船头','船舱','船尾'].map((name,i)=>({kind:'ship',id:i+1,name,x:4,y:i*2,hp:4,maxHp:4,raised:false,flash:0}))],clock:.016,target:null,guide:{to:null},placement:[5,2],protectedAt:()=>false};}
test('3D scene builds all ship sections and reacts to damage, platforms and boarding',()=>{
  const coast=createCoast({}),data=fixture();coast.resize(844,390);coast.draw(data);
  const sections=rendered.scene.children.filter(m=>m.userData.planks);assert.equal(sections.length,3);
  data.entities[2].hp=1;data.entities[2].raised=true;data.player.aboard=2;data.player.x=4;data.player.y=2;data.clock=.1;coast.draw(data);
  assert.equal(sections[1].userData.planks.filter(p=>p.visible).length,3);assert.equal(sections[1].userData.floats.visible,true);
  const actor=rendered.scene.children.find(m=>m.userData.carry);assert.ok(actor.position.y>.6);assert.ok(actor.visible);
});
test('full-beach flood and swept-player animation update without scene errors',()=>{
  const coast=createCoast({}),data=fixture();data.state={mode:'play',round:3,phase:'high',time:5};data.player.respawnTime=18;data.player.washAge=2;coast.draw(data);
  const actor=rendered.scene.children.find(m=>m.userData.carry);assert.equal(actor.visible,false);
  const water=rendered.scene.children.find(m=>m.geometry?.attributes?.color?.count>1000);assert.ok(water);
  const positions=water.geometry.attributes.position;let front=-Infinity;for(let i=0;i<positions.count;i++)front=Math.max(front,positions.getX(i));assert.ok(front>8.4&&front<8.7);
  data.player.respawnTime=0;data.player.washAge=0;data.player.x=9;data.clock=1;coast.draw(data);assert.equal(actor.visible,true);
});
