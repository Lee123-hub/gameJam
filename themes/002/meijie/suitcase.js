// The suitcase has the same pivot in every pose, including its wheels.
window.caseArt = (pose = 'idle') => {
  const ink = '#25233a', ivory = '#fffbdf', honey = '#ffbc33', hot = '#f28723';
  const logo = pose === 'logo', run = pose === 'run' || logo;
  const jump = pose === 'jump', win = pose === 'win', crash = pose === 'crash';
  const path = (d, fill = 'none', sw = 3, stroke = ink) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const dot = (x, y, r, fill, sw = 0) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${sw}"/>`;
  const group = (x, y, rot, art, sx = 1, sy = sx) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})">${art}</g>`;
  const shine = (d, color = ivory, sw = 2.5) => path(d, 'none', sw, color);
  const star = (x, y, angle, s) => group(x,y,angle,
    path('M0 -11 3 -4 11 -4 5 2 7 10 0 6 -7 10 -5 2 -11 -4 -3 -4Z', '#ffdf43',3),s);
  const glove = (x, y, angle, scale, side, thumb = false) => group(x,y,angle,
    path('M-6 5 Q-11 6 -9 11 Q0 15 8 11 Q11 6 5 5Z', '#c5cee1',3) +
    path(thumb
      ? 'M-7 6 Q-14 -3 -8 -10 L-6 -16 Q-5 -20 -2 -19 Q2 -18 0 -9 Q12 -12 10 -5 Q13 -2 10 2 Q10 8 3 8Z'
      : 'M-7 6 Q-13 2 -10 -5 Q-11 -10 -5 -10 Q-1 -14 3 -11 Q11 -12 10 -3 Q14 1 9 6 Q5 10 -7 6Z',
      '#fffbed',3.2) +
    (thumb ? path('M9 -5 5 -5 M9 1 6 1','none',1.9)
      : path('M-8 1 Q-6 -7 1 -3 L4 0 M-4 -10 -4 -7 M3 -10 3 -7','none',2.1)) +
    shine('M2 5 Q5 6 8 3','#c9cfdb',2.5),scale*side,scale);
  const wheel = (x,y,angle,s) => group(x,y,angle,
    path('M-6 -13 H6 L10 -6 Q14 -4 12 4 Q11 11 1 11 H-3 Q-14 11 -13 -1 Q-13 -6 -7 -8Z',ink,2.4) +
    dot(2,1,7.8,'#a3c4c6',2.5) + dot(2,1,3.4,ink) + dot(3,0,1.3,ivory) +
    shine('M-9 0 Q-9 -4 -6 -5','#8e8ba1',2.2),s);
  const wheels = run
    ? path('M46 97 Q44 125 20 113 M96 100 Q104 124 130 116','none',8) +
      wheel(17,110,-52,.85) + wheel(131,116,59,1.05)
    : jump || win
      ? path('M46 95 Q38 113 23 108 M99 97 Q105 119 124 115','none',8) +
        wheel(23,108,-43,1) + wheel(125,115,42,1)
      : crash
        ? wheel(56,120,12,1) + wheel(115,105,87,.96)
        : path('M44 97 Q47 112 37 117 M99 96 Q107 114 114 115','none',8) +
          wheel(37,118,12,1.04) + wheel(113,117,-12,1.04);
  // Background arm curves and foreground fists meet at the cuffs.
  let arms, hands;
  if (jump || win) {
    arms = 'M30 69 Q5 67 14 41 M123 73 Q153 69 138 40';
    hands = glove(16,36,-16,.94,1) + glove(136,35,14,.96,-1,win);
  } else if (crash) {
    arms = 'M29 86 Q9 85 14 104 M120 54 Q141 43 140 65';
    hands = glove(14,108,160,.87,1) + glove(138,69,-165,.85,-1);
  } else if (run) {
    arms = 'M32 68 Q9 65 18 88 M121 73 Q149 99 137 65';
    hands = glove(18,90,-107,.91,1) + glove(134,62,-18,1.14,-1);
  } else {
    arms = 'M27 68 Q-2 70 20 92 M122 69 Q143 94 139 62';
    hands = glove(23,85,38,.88,1) + glove(138,56,-7,.92,-1);
  }
  const corner = (x,y,sx,sy) => group(x,y,0,
    path('M0 16 V8 Q0 0 8 0 H17 Q18 6 13 11 Q8 17 0 16Z','#a64d35',2.8) +
    dot(6,6,2.15,'#ffdc7b'),sx,sy);
  const buckle = x => group(x,30,0,
    path('M-6 -3 0 -8 H9 L5 -3 V7 Q0 10 -6 7Z','#d58837',2.5) +
    path('M-6 -3 H5 V4 H-6Z','#ffe484',2.1));
  const shell =
    path('M56 23 V17 Q56 7 66 7 H85 Q95 7 95 18 V24 H86 V18 Q86 15 82 15 H69 Q65 15 65 19 V23Z','#ab4931',4) +
    shine('M65 10 H83','#ef9860',2.4) +
    path('M31 21 L112 21 Q118 21 123 25 L131 33 V95 Q130 105 120 106 L40 108 Q32 108 25 102 L18 97 Q13 93 13 85 L14 38 Q14 27 22 23 Q26 21 31 21Z','#ba5429',4.8) +
    path('M19 29 Q22 23 33 23 H112 Q118 23 126 31 L37 34Z','#ffe284',0) +
    path('M16 36 Q16 31 20 30 L34 37 V103 L20 96 Q16 93 16 86Z','#e27a21',0) +
    path('M26 24 Q21 27 21 34 V91 Q21 96 26 99','none',2.5) +
    path('M29 42 Q29 31 40 31 H120 Q132 31 132 43 V95 Q132 106 120 106 H41 Q29 106 29 95Z',honey,4.1) +
    path('M32 77 Q37 96 59 96 H106 Q123 96 129 85 V95 Q129 104 120 104 H41 Q32 104 32 95Z',hot,0) +
    shine('M42 36 H113 M35 50 V66','#ffe278',4) +
    shine('M68 36 H87 M35 50 V56','#fff4ac',2.1) +
    corner(29,31,1,1)+corner(132,31,-1,1)+corner(29,106,1,-1)+corner(132,106,-1,-1)+
    buckle(52) + buckle(104) +
    group(114,87,-21,path('M-10 -7 H10 V7 H-10Z','#118989',2.1)+
      path('M-8 0 -4 -1 -6 -5 -3 -5 1 -1 7 -1 7 1 2 1 -2 5 -5 5 -3 1 -7 1Z',ivory,0)) +
    group(44,50,14,dot(0,0,8.3,'#cf5338',1.9)+dot(0,0,6.3,'#ffe69b')+
      path('M-6 2 -2 -4 0 0 2 -2 6 3 Q0 9 -6 2Z','#167780',0));
  const eye = (x, flip) => group(x,58,0,
    path('M-11 3 Q-11 -14 0 -14 Q10 -14 10 3 Q10 13 1 13 Q-10 13 -11 3Z',ivory,3) +
    group(flip ? -1 : 4,1,0,
      '<ellipse cx="0" cy="0" rx="5.9" ry="9.1" stroke="none" fill="#25233a"/>' +
      dot(1,-4,2.3,'#fff'),1,1),1,jump?1.06:1);
  const eyes=crash
    ? path('M59 51 74 66 M73 51 59 66 M89 51 104 66 M103 51 89 66','none',5.2)
    : eye(69,false)+(win ? path('M89 61 Q97 54 105 59','none',4.8) : eye(95,true))+
      path(jump || win ? 'M58 44 Q63 38 73 40 M89 40 Q102 38 106 45'
        : 'M54 42 Q65 41 79 52 M85 51 Q98 42 111 42','none',4.7);
  const grin=crash
    ? path('M63 86 70 78 78 85 86 77 96 83 103 77','none',4.6)
    : jump || win
      ? path('M60 74 Q78 80 103 71 Q100 97 82 96 Q66 94 60 74Z',ink,3) +
        path('M72 88 Q81 81 93 88 Q84 99 72 88Z','#f97971',0) +
        path('M63 76 Q81 80 100 74 L98 79 Q80 84 66 80Z',ivory,0)
      : path('M55 74 Q76 84 104 70 Q98 95 78 92 Q64 90 55 74Z',ink,2.7) +
        path('M59 77 Q76 85 102 72 L98 80 Q79 90 65 84Z',ivory,1.6) +
        path('M81 79 82 85 M94 76 94 81','none',1.6) +
        path('M51 77 Q52 72 58 71 M101 68 Q106 68 108 73','none',2.6);
  const cheeks=path('M48 64 46 69 M53 65 51 70 M112 65 114 61 M117 66 119 62','none',2.7,'#eb702d');
  const body=group(75,68,crash?-13:run?7:win?-7:jump?3:-4,group(-75,-68,0,shell+cheeks+eyes+grin));
  const moving = logo ? group(14,6,0,wheels+path(arms,'none',7.6)+body+hands,.90) :
    wheels+path(arms,'none',7.6)+body+hands;
  const fx = logo
    ? path('M9 47 H46 M6 62 H38 M13 76 H43','none',8) + shine('M9 47 H46 M6 62 H38 M13 76 H43',honey,3.7)
    : crash ? star(34,19,-20,.84)+star(123,14,10,.92)+star(141,30,20,.55) :
      win ? star(36,16,-13,.71)+star(111,10,14,.66) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 152 134" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${fx}${moving}</svg>`;
};
