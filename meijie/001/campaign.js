'use strict';
const campaignQuery=new URLSearchParams(location.search);
const clearKey='meijie.001.five.cleared';
const enableLab=false;
const testLevel=enableLab&&levels.find(l=>l.id===Number(campaignQuery.get('test')));
const isTrial=!!testLevel;
function clearedLevels(){
 try{
   const old=JSON.parse(localStorage.getItem(clearKey));
   if(Array.isArray(old))return levels.filter(l=>old.includes(l.id)).map(l=>l.id);
 }catch{}
 return [];
}
function nextUncleared(){
 const done=clearedLevels();
 return levels.find(l=>!done.includes(l.id))||levels[0];
}
const requestedLevel=levels.find(l=>l.id===Number(campaignQuery.get('level')));
const levelSpec=testLevel||(requestedLevel&&(enableLab||location.hash==='#continue'||clearedLevels().includes(requestedLevel.id-1))?requestedLevel:null)||nextUncleared();
function recordMissionClear(){
 if(isTrial)return;
 const done=clearedLevels();
 if(!done.includes(levelSpec.id)){
   try{localStorage.setItem(clearKey,JSON.stringify([...done,levelSpec.id]))}catch{}
 }
}
function openMission(id,testing=isTrial){
 location.href=id?'./index.html?'+(testing?'test':'level')+'='+id+'#continue':'./index.html';
}
