// The scene uses a low resolution canvas so each pixel stays crisp at different viewport widths.
const Pixels = (() => {
  const night = matchMedia('(prefers-color-scheme: dark)')
  const ink = '#22233e'
  const paper = '#fffbea'
  function painter(canvas, width, height) {
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    return (x, y, w, h, color) => {
      ctx.fillStyle = color
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.round(w), Math.round(h))
    }
  }
  function sprite(box, x, y, rows, colors) {
    rows.forEach((row, dy) => [...row].forEach((c, dx) => {
      if (colors[c]) box(x + dx, y + dy, 1, 1, colors[c])
    }))
  }
  function logo(canvas) {
    const box = painter(canvas, 26, 17)
    sprite(box, 0, 0, [
      '....######......######....',
      '...#oooooo######oooooo#...',
      '..#oYYYYYYooooooYYYYYYo#..',
      '..#Yooooooooooooooooooo#..',
      '.#Yoowwwoooooooooooooooo#.',
      '.#Yoww#wwwooooooo##ooooo#.',
      '.#ooww#wwwoooooo#ww#oooo#.',
      '#Yoow###wwooooooo##oo##oo#',
      '#Yooww#wwwooo##ooooo#ww#o#',
      '#oowww#wwwooooooooooo##oo#',
      '#oosowwwoossssssoooooooso#',
      '#soooooosss####sssoooooss#',
      '#ssooooss##....##ssooooss#',
      '#sssssss#........#sssssss#',
      '.#sssss#..........#sssss#.',
      '..#####............#####..'
    ], { '#': night.matches ? paper : ink, w:paper, o:'#ff6448', s:'#bd354c', Y:'#ffae67' })
  }
  const digits = [
    ['0111110','1100011','1100011','1100011','1100011','1100011','1100011','1100011','0111110'],
    ['0001100','0011100','0111100','0001100','0001100','0001100','0001100','0001100','0111110'],
    ['0111110','1100011','0000011','0000011','0011110','0110000','1100000','1100000','1111111'],
    ['0111110','1100011','0000011','0000011','0011110','0000011','0000011','1100011','0111110'],
    ['0000110','0001110','0011110','0110110','1100110','1100110','1111111','0000110','0000110'],
    ['1111111','1100000','1100000','1111110','0000011','0000011','0000011','1100011','0111110'],
    ['0011110','0110000','1100000','1100000','1111110','1100011','1100011','1100011','0111110'],
    ['1111111','1100011','0000011','0000110','0001100','0011000','0011000','0011000','0011000'],
    ['0111110','1100011','1100011','1100011','0111110','1100011','1100011','1100011','0111110'],
    ['0111110','1100011','1100011','1100011','0111111','0000011','0000011','0000110','0111100']
  ]
  function clock(canvas, value) {
    const box = painter(canvas, (value.length - 2) * 8 + 9, 9)
    let x = 0
    for (const c of value) {
      if (c === ':') {
        const red = night.matches ? '#ff9b7c' : '#e84e40'
        box(x + 1, 2, 2, 2, red)
        box(x + 1, 6, 2, 2, red)
        x += 5
      } else {
        sprite(box, x, 0, digits[c], { 1: night.matches ? '#fff5da' : ink })
        x += 8
      }
    }
  }

  // Six little adventurers with individual silhouettes, clothing and palettes.
  function player(canvas, index) {
    const box = painter(canvas, 28, 26)
    box(4, 23, 20, 2, night.matches ? '#111329' : '#e6dfcb')
    box(7, 25, 14, 1, night.matches ? '#111329' : '#e6dfcb')
    const colors = [
      ['#ff9741','#d85836','#ffdd85','#30abb1','#18718b'],
      ['#f7f4e7','#b4aeee','#fffdf1','#ef5c5d','#b3325c'],
      ['#46c9ad','#219085','#a1f5ce','#ff5546','#be3050'],
      ['#73aff8','#4068b5','#a6e5ff','#e96240','#b53b35'],
      ['#ff99b5','#d85887','#ffd0d6','#945cd4','#653e9f'],
      ['#ffcf50','#ee913f','#ffef89','#46bda4','#157d83']
    ][index]
    const [a,b,c,d,e] = colors
    const palette = { x:ink, a,b,c,d,e, w:paper, p:'#ff887d', t:'#f79c45', h:'#664564', g:'#ffda4e' }
    const heads = [
      [ // Fox
        '..xx..........xx..',
        '.xccx........xccx.',
        '.xapaxx....xxapax.',
        '.xappaxxxxxxaapax.',
        '.xaacccaaaaaaaabx.',
        '.xcaaaaaaaaaaaabx.',
        '.xaaaaawwaaaaaabx.',
        'xaaaaxxwwxxaaaaabx',
        'xwaaxwawwaxwaaaawx',
        'xwaaxxawwaaxxaawwx',
        'xwwppwwxxwwwppwwwx',
        '.xwwwwwwwwwwwwwwx.',
        '..xxwwwwwwwwwwxx..',
        '....xxxxxxxxxx....'
      ],
      [ // Rabbit
        '...xxx......xxx...',
        '..xcacx....xcacx..',
        '..xapax....xapax..',
        '..xapax....xapax..',
        '..xapax....xapax..',
        '..xaabxxxxxxaabx..',
        '..xccaaaaaaaaabx..',
        '.xcaaaaaaaaaaaabx.',
        'xcaaaaaaaaaaaaaabx',
        'xcaaaxxaaaaxxaaabx',
        'xaaaaxwaaaaxwaaabx',
        'xaaaaxxaaaaxxaaabx',
        'xaappaaaxxaaappabx',
        '.xaaaaaaaaaaaaabx.',
        '..xxbbbbbbbbbbxx..',
        '....xxxxxxxxxx....'
      ],
      [ // Masked raccoon
        '........xx........',
        '..xxx.xxaxx..xxx..',
        '.xcacxxcaaxxxcacx.',
        '.xapbaacaaabbbpax.',
        '.xbaaaccaaaaaabbx.',
        '..xcawwaaaawwabx..',
        '.xawwwwwaawwwwwbx.',
        'xaxxxxxxwwxxxxxxbx',
        'xwxxwwxxxxxxwwxxwx',
        'xwxxxwxxxxxxwxxxwx',
        'xwppxxwwwwwwxxppwx',
        '.xwwwwwxxxxwwwwwx.',
        '..xwwwwwxxwwwwwx..',
        '...xxwwwwwwwwxx...',
        '.....xxxxxxxx.....'
      ],
      [ // Penguin
        '.......xxxx.......',
        '.....xxaccx.......',
        '...xxcacaaaxxx....',
        '..xccaaaaaaaabxx..',
        '.xcaaaaaaaaaaaabx.',
        '.xaawwwaabawwwabx.',
        'xaawwwwwwwwwwwwabx',
        'xaawwxxwwwwxxwwabx',
        'xawwwxwwwwwxwwwabx',
        'xawwwxxwttwxxwwwbx',
        'xawppwwttttwwppwbx',
        '.xbwwwwwttwwwwwbx.',
        '..xwwwwwwwwwwwwx..',
        '...xxxxxxxxxxxx...'
      ],
      [ // Cat
        '...xx........xx...',
        '..xccx......xccx..',
        '..xapaxxxxxxapax..',
        '..xappaaaaaappax..',
        '.xcaaaabababaaaax.',
        '.xcaaaaabaaaaaabx.',
        'xaaaaaxaaaaxaaaabx',
        'xaaaaxxaaaaxxaaabx',
        'xaaaaxwaaaaxwaaabx',
        'xwappawwxwwwappawx',
        'xaawwwwxwxwwwwaabx',
        '.xbwwwwwwwwwwwwbx.',
        '..xxwwwwwwwwwwxx..',
        '....xxxxxxxxxx....'
      ],
      [ // Chick
        '.......xx..xx.....',
        '......xccxxax.....',
        '......xaaaax......',
        '....xxccaaaaxx....',
        '..xxccaaaaaaaaxx..',
        '.xcaaaaaaaaaaaabx.',
        '.xcaaaaaaaaaaaabx.',
        'xcaaaxxaaaaxxaaabx',
        'xaaaaxwaaaaxwaaabx',
        'xaaaaxxxttxxxaaabx',
        'xaappaxttttxappabx',
        'xaaaaaaxxxxaaaaabx',
        '.xbaaaaaaaaaaaabx.',
        '..xxbbbbbbbbbbxx..',
        '....xxxxxxxxxx....'
      ]
    ]
    if (index === 0 || index === 4) {
      sprite(box, 0, 14, ['.xx....','xwwx...','xwwx...', 'xwaax..','xbaaxxx','.xbaaaa','..xxbbb','....xxx'], palette)
    }
    if (index === 2) {
      // Wind-swept cape and a gold star clasp.
      sprite(box, 0, 13, [
        '...xxx.......',
        'xxxppdxxxx...',
        'xdddddppdxxx.',
        '.xddddddddddx',
        '..xeedddddddx',
        '..xdddeeedddx',
        '.xdddddddeex.',
        'xddxxxeeeex..',
        'xxx...xxxx...'
      ], palette)
    }
    sprite(box, 5, 14, index === 2 ? [
      '...xxxxxxxxxxxx...',
      '..xdddddggdddddx..',
      '.xxeeeedggdeeeexx.',
      'xaxxaaggggggaaxxax',
      'xcaxaaagwwgaaaxacx',
      'xbaxaaggggggaaxabx',
      '.xxbbaggbbggabbxx.',
      '...xxxxxxxxxxxx...',
      '...xeedx..xdeex...',
      '...xxxxx..xxxxx...'
    ] : [
      '...xxxxxxxxxxxx...',
      '..xedddddddddddx..',
      '.xxeeeeeeeeeeeexx.',
      'xaxaadxxxxxxdaabax',
      'xaxaadxwwwwxdaabax',
      'xbxaaaawwwwaaaabbx',
      '.xxbaaaawwaaaabxx.',
      '...xxxxxxxxxxxx...',
      '...xhhhx..xhhhx...',
      '...xxxxx..xxxxx...'
    ], palette)
    sprite(box, 5, 16 - heads[index].length, heads[index], palette)
  }

  function scene(canvas, active) {
    const dark = night.matches
    const small = canvas.clientWidth <= 760
    const h = small ? 246 : 168
    const w = Math.round(canvas.clientWidth / canvas.clientHeight * h)
    const box = painter(canvas, w, h)
    const horizon = h - (small ? 30 : 35)
    const ground = horizon - (small ? 2 : 6)
    const center = Math.round(small ? w * .57 : w / 2 + Math.min(w * .235, 1160 * h / canvas.clientHeight * .28))
    let seed = 15
    function rand(max) {
      seed = (seed * 16807) % 2147483647
      return Math.floor(seed * max / 2147483647)
    }
    function ellipse(x, y, rx, ry, color) {
      for (let i = -ry; i <= ry; i++) {
        const r = Math.round(Math.sqrt(1 - (i/ry) ** 2) * rx)
        box(x - r, y + i, r * 2 + 1, 1, color)
      }
    }
    function block(x,y,bw,bh,r,color) {
      box(x+r, y, bw-2*r, bh, color)
      box(x, y+r, bw, bh-2*r, color)
      if (r>1) box(x+1, y+1, bw-2, bh-2, color)
    }
    function spark(x,y,s,color) {
      for (let i=-s; i<=s; i++) {
        const d = Math.floor((s - Math.abs(i)) ** 2 / s * .68)
        box(x-d,y+i,2*d+1,1,color)
      }
    }
    const sky = dark
      ? ['#272951','#323567','#3d427b','#515997','#515893','#595f9d','#626096','#87769b']
      : ['#82cefa','#8ad4fb','#94dafa','#a0dffc','#afe6fd','#bdedff','#cef3fd','#e5f8fe']
    sky.forEach((color,i) => box(0, Math.floor(horizon*i/8), w, horizon/8 + 2, color))
    if (dark) {
      for (let i=0; i< w * .22; i++) {
        const x = rand(w), y = rand(horizon-24)
        box(x,y,1,1,'#9798cd')
        if (i%15===1) spark(x,y,2,'#ffeebe')
      }
    }
    const yOffset = small ? 90 : 0
    const cloud = (x, y, size) => {
      for (let j=2; j>=0; j--) {
        const color = (dark ? ['#595b90','#505387','#444c82'] : ['#fffef2','#e3f8ff','#c9efff'])[j]
        const yy = y + 3 * j
        for (const [dx, r] of [[-.65, .26],[-.27,.48],[.14,.34],[.49,.21],[.74,.11]]) {
          const radius = Math.round(size * r)
          for (let i=0;i<=radius;i++) {
            const half = Math.round(Math.sqrt(radius ** 2 - i ** 2))
            box(x + Math.round(size * dx) - half, yy - i, 2*half + 1, 1, color)
          }
        }
        block(x - size, yy - 1, 2 * size, 3, 1, color)
      }
    }
    cloud(small ? -4 : -10, small ? 85 : 53, small ? 23 : 44)
    cloud(small ? w - 5 : center - 67, small ? 28 : 29, small ? 20 : 29)
    cloud(w - 3, yOffset + 60, small ? 34 : 53)
    if (!small) cloud(center + 18, 94, 39)
    for (let i=0; i<w; i += 38+rand(34)) cloud(i, horizon - 6 - rand(6), 26+rand(31))
    for (let i=0;i<3;i++) {
      const x=center-(small?64:73)+i*10, y=ground - 58 + [3,-2,0][i]
      box(x,y,2,1,ink)
      box(x+2,y+1,2,1,ink)
      box(x+4,y,2,1,ink)
    }
    // Mountain silhouettes and little patches of trees on the distant islands.
    for (let layer=0;layer<2;layer++) {
      const color = (dark ? ['#626394','#444e7f'] : ['#92d1e4','#66b4cf'])[layer]
      for (let x=0; x<w; x++) {
        const wave = Math.cos(x/22+layer*2)+.43*Math.cos(x/10)+.19*Math.cos(x/4)
        const depth = layer===0 ? 9 : 5
        const height = Math.round((wave+1.5)*depth*.65+rand(2))
        box(x, horizon-height, 1, height+2, color)
      }
    }
    const sea = dark ? ['#545a98','#464e8c','#3a4377','#343b6a'] : ['#6fcce3','#5ec0df','#53b5d7','#42a9d1']
    sea.forEach((color,i) => box(0,horizon+i*10,w,11,color))
    for (let i=0; i<w*.75; i++) {
      box(rand(w), horizon + rand(38), rand(11)+1,1,rand(3) ? sea[rand(4)] : dark ? '#b594be' : '#b7f3f3')
    }
    function woods(x, y, count) {
      for (let i=0; i<count; i++) {
        const v=rand(10)+4
        for (let j=0; j<v; j++) {
          const ww = Math.floor(j*.27 + j%4*.45)
          box(x-ww,y-v+j,ww*2+1,1,dark?'#2a3961':'#367b96')
          box(x-ww,y-v+j,ww,1,dark?'#364975':'#459ab1')
        }
        x+=3+rand(5)
      }
    }
    woods(0,horizon+3, Math.max(4,Math.round(w*.023)))
    woods(w-40,horizon,10)
    const cliff = center - (small ? 65 : 70)
    const shade = '#352d48'
    // Grass-topped cliff.
    for (let y=ground; y<h; y++) {
      const edge = cliff + (y-ground<8?1:Math.floor((y-ground)/5)*2+rand(3))
      box(edge, y, w-edge, 1, shade)
      box(edge+2, y, w-edge, 1, '#8e5160')
    }
    for (let y=ground+10; y<h; y+=6) {
      for (let x=cliff+4+(y-ground)*.45; x<w; x+=8+rand(12)) {
        const bw=5+rand(10)
        block(x, y+1, bw, 6, 2, '#683d56')
        block(x, y, bw, 5, 2, '#bc6a57')
        box(x+2, y, bw-4, 1, '#e08b5d')
        box(x+bw-3,y+2,3,3,'#9d555a')
      }
    }
    for(let x=cliff; x<w+4; x+=4) {
      const fringe = 6 + rand(7)
      box(x,ground,6,fringe+3,shade)
      box(x+1,ground,5,fringe+1,'#27725a')
      box(x+1,ground,5,fringe-1,'#5aaf49')
      box(x+1,ground,5,3+rand(4),'#8bd344')
    }
    box(cliff+1, ground-1, w-cliff, 2, '#2a7452')
    box(cliff+2, ground, w-cliff, 3, '#b5e860')
    for (let x=cliff+5; x<w; x+=rand(5)+2) {
      box(x,ground+rand(4),rand(6)+1,1,'#dff475')
      if (x>=center-40 && x<=center+42) continue
      const d=rand(4)+1
      box(x,ground-d,1,d+1,'#509e47')
      box(x+1,ground-d-1,1,2,'#98cf37')
      if(rand(6)===1) {
        const color = rand(2)?'#ff685c':paper
        box(x,ground-d-4,2,4,color)
        box(x-1,ground-d-3,4,2,color)
        box(x,ground-d-3,2,2,'#ffd042')
      }
    }
    // A pennant behind the chest.
    const pole = center + (small ? 34 : 40)
    const top = ground - (small ? 73 : 91)
    box(pole-1,top,4,ground-top,ink)
    box(pole,top+1,2,ground-top-1,'#b76b4f')
    box(pole,top+1,1,ground-top-1,'#ffe59b')
    block(pole-2,top-3,6,6,2,ink)
    block(pole-1,top-2,4,4,1,'#ffca48')
    const length = small ? 26 : 37
    for(let i=0;i<length;i++){
      const offset = Math.round(-Math.sin(i/5)*2)
      const y=top+5+offset
      const div=Math.max(0,i-length+10)
      box(pole+2+i,y,1,20,ink)
      box(pole+2+i,y+2,1,15,i>13&&i<23?'#e4413a':'#ff6041')
      box(pole+2+i,y+1,1,2,'#ff9970')
      box(pole+2+i,y+16,1,3,'#b93145')
      if(div>0) {
        const r=Math.round(div*.92)
        box(pole+2+i,y+10-r,1,r*2,ink)
        if (r>1) box(pole+2+i,y+11-r,1,r*2-2,sky[Math.min(7,Math.floor((y+10)*8/horizon))])
      }
    }
    spark(pole+12,top+13,5,paper)
    ellipse(center-1,ground+1,44,3,'#4b9847')
    ellipse(center-1,ground,38,2,'#256151')
    // Brass-bound treasure chest. The lid rises when the theme is announced.
    const x = center - 37, y = ground - 55
    const lid = y-(active ? 13 : 0)
    const gold = '#ffbd29', light = '#fff09a', copper = '#df722b', edge = '#95422c'
    const red = '#ea5434', deep = '#a93032'
    block(x+1,lid,72,33,7,ink)
    block(x+4,lid+3,66,26,5,copper)
    block(x+5,lid+3,63,24,5,gold)
    block(x+7,lid+4,60,5,2,light)
    box(x+4,lid+19,66,8,copper)
    for(const [left,width] of [[14,46],[4,3],[65,4]]){
      const sx=x+left
      box(sx,lid+9,width,16,edge)
      box(sx,lid+11,width,10,red)
      box(sx,lid+12,width,3,'#ff8851')
      box(sx,lid+19,width,4,deep)
    }
    box(x+15,lid+5,43,3,'#ff7741')
    box(x+17,lid+5,39,1,'#ffbc74')
    for(const dx of [9,61]){
      box(x+dx,lid+6,3,15,light)
      box(x+dx+3,lid+9,1,14,copper)
      box(x+dx+1,lid+14,2,2,edge)
    }
    block(x,lid+22,74,10,2,ink)
    box(x+3,lid+24,68,5,copper)
    box(x+3,lid+24,68,3,gold)
    box(x+4,lid+24,64,1,light)
    if(active) {
      block(x+2,lid+29,70,16,3,ink)
      box(x+5,lid+31,64,11,'#ffb525')
      for(let i=0;i<35;i++) ellipse(x+8+rand(58),y+22+rand(7),4,3,rand(2)?light:'#ffdd52')
      spark(center-9,y+13,7,paper)
      spark(center+17,y+9,4,light)
    }
    block(x+2,y+29,70,27,3,ink)
    box(x+5,y+32,64,20,copper)
    box(x+5,y+32,64,3,gold)
    for(let j=0;j<3;j++){
      box(x+8,y+34+j*5,58,5,deep)
      box(x+8,y+34+j*5,58,3,red)
      box(x+10,y+34+j*5,20+rand(16),1,'#ff8655')
    }
    for(const dx of [7,60]){
      box(x+dx,y+32,7,18,edge)
      box(x+dx+1,y+32,5,18,gold)
      box(x+dx+1,y+32,2,17,light)
      box(x+dx+2,y+40,2,2,edge)
    }
    box(x+5,y+48,64,4,gold)
    box(x+5,y+48,62,1,light)
    box(x+6,y+51,62,2,copper)
    block(x+25,y+19,24,26,4,ink)
    block(x+27,y+21,20,22,3,copper)
    block(x+27,y+21,20,19,3,gold)
    box(x+29,y+22,16,2,light)
    const symbol = active ? ['..xx..','..xx..','..xx..','..xx..','..xx..','......','..xx..'] :
      ['.xxxx.','xx..xx','....xx','...xx.','..xx..','......','..xx..']
    symbol.forEach((line,r)=>[...line].forEach((dot,col)=>{
      if(dot==='x') box(x+31+col*2,y+25+r*2,2,2,ink)
    }))
    for(const [dx,dy,s] of [[-47,-48,5],[-18,-72,4],[25,-64,3],[-54,-27,3],[53,-36,4],[4,-83,2]]) {
      if(small && dy < -73) continue
      spark(center+dx,ground+dy,s+1,'#ffae23')
      spark(center+dx,ground+dy,s,paper)
    }
  }
  return { night, logo, player, clock, scene }
})()
