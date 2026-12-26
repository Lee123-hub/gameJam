// Small screen symbols use a grid. Character and hardware illustrations stay at native resolution.
const badgeArt={
 gift:[
   "   iii  iii   ","  iyyyiiyyyi  ","  iyicyyiciy  ","   iryyyyri   "," iiiiiiiiiiii "," irpppyypppri "," irrrryyrrrri "," iiiiiiiiiiii ","  irrryyrrri  ","  ippoyyoppi  ","  ippoyyoppi  ","  irrryyrrri  ","  iiiiiiiiii  "],
 rocket:[
 '          ii  ','        iipii ','       irrrri ','      iccrrri ','     iccccrri ','    iccttcci  ',' iiiiicttcci  ',' irrricccsi   ','  iiricsi    ','   iicciri   ','   isiirri   ',' iyii iri    ','yoy   iri    ','yy     i     '],
 data:[
 '   iiiiiiii   ','  itttttttti  ',' itccccccctti ',' idttttttttdi ',' iddddddddddi ',' itddddddddti ',' idttttttttdi ',' iddddddddddi ',' itddddddddti ',' idttttttttdi ',' iddddddddddi ','  ittddddtti  ','   iiiiiiii   '],
 flag:[
 ' iii          ',' icyiiiiiii   ',' iiyrrrrppi   ','  icppprrrri  ','  isrrpppppii ','  isrrrrrrri  ','  isiiiiiii   ','  is          ','  is          ','  is          ','  is          ','  is          ','iiiiii        '],
 time:[
 '    iiiiii    ','  iicccccc ii ',' iccissssicci ','  iciddcdici  ',' icidddcddici ',' icidddcddici ',' icidddcccici ',' iciddddddict ',' iciddddddict ','  iciddddici  ','   iciiiici   ','  iiicccciii  ','  icii  iici  ','  ii      ii  '],
 cash:[
 '              ',' iiiiiiiiiiii ',' ittcccttttti ',' ictddtttddti ',' ittdiiyidtti ',' ittddyydttti ',' ittdyyyyddti ',' ittddyydttti ',' ittdiiyiddti ',' itddttttddti ',' itttttttttti ',' iiiiiiiiiiii '],
 target:[
 '      ii      ','     irri     ','   iiiiiiii   ','  irri  irri  ','  iri    iri  ',' iri  pp  iri ','irri prrp irri','irri prrp irri',' iri  pp  iri ','  iri    iri  ','  irri  irri  ','   iiiiiiii   ','     irri     ','      ii      '],
 build:[
 '    ii        ','   icci       ','  iccsc i     ','  iccsscci    ','   icsssci    ','    issccci   ','     icccci   ','   ioyicisii  ','  ioyii isci  ',' ioyii   ici  ','ioryi     ii  ',' iroii        ','  ii          '],
 coin:[
 '    iiiiii    ','   iyccccyi   ','  iycyooooyi  ',' iycyyyyyyoyi ',' icyyyccyyyoi ',' icyyyccyyyoi ',' iyyyyccyyyoi ',' iyyyyccyyyoi ',' iyyyyccyyyoi ',' ioyyyccyyyoi ',' ioyyyyyyyoyi ','  ioyyyyyoyi  ','   iooooooi   ','    iiiiii    ']
};
function badge(id){
 const rows=badgeArt[id];if(!rows)return '';
 const colors={i:'#271e34',s:'#a79baa',c:'#f1dec0',p:'#efa894',r:'#d2746e',d:'#41747d',t:'#8ec6b5',y:'#e7b66c',o:'#b57752'};
 const paths={};
 rows.forEach((row,y)=>[...row].forEach((col,x)=>{
   if(col!==' ')paths[col]=(paths[col]||'')+'M'+x+' '+y+'h1v1h-1z'
 }));
 return `<svg class="symbol bit ${id}" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true">${Object.keys(paths).map(k=>`<path fill="${colors[k]}" d="${paths[k]}"/>`).join('')}</svg>`
}
