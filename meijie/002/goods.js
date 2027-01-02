// 行李图集。所有轮廓使用同一坐标系，方便在背包、托盘和路线里复用。
window.CaseGoods = (() => {
  const icon = (angle, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 80 80" aria-hidden="true" focusable="false"><g transform="rotate(${angle} 40 40)" stroke="#25233a" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round">${body.trim()}</g></svg>`;

  return {
    passport: icon(-13, `
      <rect x="16" y="12" width="48" height="59" rx="5" fill="#534068"/>
      <path fill="#fff1c5" d="M19 58h43v10H22q-7 0-6-6Z"/>
      <path stroke="#bc977c" stroke-width="1.8" d="M27 64h33"/>
      <path fill="#38508f" d="M16 64V16q0-7 7-7h37q4 0 4 4v44q0 4-4 4H22q-5 0-6 3Z"/>
      <path fill="#677eca" stroke="none" d="M19 56V16q0-4 6-4h36L57 22H28Z"/>
      <path stroke-width="2.4" d="M25 10v49"/>
      <g stroke="#ffce5c" stroke-width="2.7">
        <circle cx="44" cy="32" r="12"/>
        <ellipse cx="44" cy="32" rx="5.3" ry="12" stroke-width="2"/>
        <path d="M33 32h22M34 50h20"/>
      </g>
    `),
    camera: icon(9, `
      <path fill="#687291" d="M9 31 15 21h52l6 8v27l-6 7H12Z"/>
      <path fill="#dae4e4" d="m7 29 7-10h16l5-7h17l5 7h10l6 10Z"/>
      <path fill="#ff7658" d="M16 22v-6h10v6Z"/>
      <rect x="7" y="26" width="61" height="37" rx="6" fill="#fff4d9"/>
      <path fill="#4c536c" d="M7 37h61v19H7Z"/>
      <path fill="#25233a" stroke="none" d="M12 35h7v23h-7z"/>
      <path fill="#97dfda" d="M31 24v-6h18v6Z"/>
      <path d="M56 31h6" stroke-width="3"/>
      <circle cx="41" cy="45" r="19" fill="#b8cace"/>
      <circle cx="41" cy="45" r="14" fill="#363450"/>
      <circle cx="41" cy="45" r="9" fill="#4489b1"/>
      <path fill="#70ddd5" stroke="none" d="M34 44q2-9 11-5Z"/>
      <circle cx="37" cy="40" r="3.5" stroke="none" fill="#fff"/>
      <circle cx="45" cy="48" r="1.8" stroke="none" fill="#fff"/>
    `),
    soap: icon(-14, `
      <path fill="#d56494" d="M9 38c-3 12-1 21 7 24q20 6 43 2c9-2 14-10 13-20L59 34Z"/>
      <path fill="#ff96b1" d="M9 38q8-16 21-16h25q12 1 16 17 4 12-9 16-22 5-45-1Q4 50 9 38Z"/>
      <ellipse cx="40" cy="40" rx="15" ry="8" fill="#f681a6" stroke="#d65d8d" stroke-width="2.5"/>
      <path d="M15 40q4-10 13-11M18 48l3 1" stroke="#fff2e1" stroke-width="4"/>
      <g fill="#a0eee4" stroke-width="2.8">
        <circle cx="52" cy="20" r="10"/>
        <circle cx="36" cy="25" r="6.5"/>
        <circle cx="23" cy="13" r="4.8"/>
      </g>
      <path stroke="white" d="M48 18q.5-2 3-3M34 24h.3"/>
    `),
    book: icon(10, `
      <path fill="#b14959" d="M14 51 55 35l13 25-6 8H19Q9 67 10 59Z"/>
      <path fill="#fff2c9" d="M15 50h48v14H18q-7-3-3-14Z"/>
      <path stroke="#c88d71" stroke-width="2" d="M28 60h33"/>
      <path fill="#4da79a" stroke-width="2.5" d="M42 56h10v15l-5-4-5 4Z"/>
      <path fill="#fa6251" d="m10 58 6-41q1-6 9-6h41q3 0 3 4l-6 39H18q-6 0-8 4Z"/>
      <path fill="#c74548" d="M10 58q1-5 11-4l6-43h-5q-5 0-6 6Z"/>
      <path d="M18 21h6M15 44h6" stroke="#ffce65" stroke-width="2.7"/>
      <path fill="#ffe6a3" stroke-width="2.5" d="M34 22h25l-2 11H32Z"/>
      <path d="M40 27h11" stroke-width="2.4"/>
      <path d="M31 16h32" stroke="#ffab75" stroke-width="2.4"/>
    `),
    bottle: icon(13, `
      <path fill="#c5f7e8" d="M30 14h20v9q13 5 12 19l-2 24q-2 7-20 7t-20-7l-2-24Q17 28 30 23Z"/>
      <path fill="#42c8cb" stroke="none" d="M20 35q8-5 21 0t19 0l-2 30q-4 6-18 6t-18-6Z"/>
      <path fill="#3986ad" stroke="none" d="M51 26q7 8 3 33-1 11-17 12 20 1 21-6l2-25q0-9-9-14Z"/>
      <path fill="#4e6db5" d="M27 8q13-4 26 0v9q-13 4-26 0Z"/>
      <path stroke="#90b9e8" stroke-width="2.4" d="M33 10v5m6-6v6"/>
      <path fill="#ffefc8" d="M18 41q20 5 44 0l-1 15q-21 5-42 0Z"/>
      <path fill="#3789b6" stroke-width="2" d="M40 41q-12 13 0 14 12-1 0-14Z"/>
      <path stroke="#fff" stroke-width="4.4" d="M26 36q0-4 5-7M27 62v3"/>
    `),
    spring: icon(-7, `
      <rect x="12" y="55" width="56" height="14" rx="4" fill="#716f9c"/>
      <rect x="12" y="51" width="56" height="11" rx="4" fill="#c7dae2"/>
      <path fill="#25233a" stroke="none" d="M20 63h7v5h-7zm33 0h7v5h-7z"/>
      <path stroke-width="10" d="M28 21 54 31 26 43 54 55"/>
      <path stroke="#7588ac" stroke-width="4.8" d="M28 21 54 31 26 43 54 55"/>
      <path stroke-width="11" d="M27 31 53 21M27 43 53 33M27 55 53 45"/>
      <path stroke-width="5.4" stroke="#9eece4" d="M27 31 53 21M27 43 53 33M27 55 53 45"/>
      <rect x="11" y="13" width="58" height="12" rx="4" fill="#c54951"/>
      <rect x="11" y="9" width="58" height="11" rx="4" fill="#ff7052"/>
      <path stroke="#ffcf94" d="M18 14h22"/>
    `),
    cola: icon(13, `
      <path fill="#f75e50" d="M19 26q0-6 5-11h32q5 5 5 11v33l-5 9q-16 7-32 0l-5-9Z"/>
      <path fill="#bc3855" stroke="none" d="M49 18q5 6 4 15v22q-1 11-9 14l11-2 4-8V24l-3-6Z"/>
      <path fill="#c4d2da" d="M23 9q17-5 34 0v8q-17 5-34 0Z"/>
      <path fill="#fff4d9" d="M23 9q17-5 34 0v3q-17 5-34 0Z" stroke-width="2.5"/>
      <path d="M39 10h8" stroke-width="2.8"/>
      <path d="M23 64q17 5 34 0v5q-17 6-34 0Z" fill="#c4d2da"/>
      <path fill="#fff3cb" stroke="none" d="M21 54V39q6 3 17-6 12-10 21-7v10q-10-1-19 9-10 10-19 9Z"/>
      <path d="M34 35h11l-3 6h7L32 57l4-11h-7Z" fill="#ffc145" stroke-width="2.7"/>
      <path d="M26 25v7M26 56v1" stroke="#ffb79a" stroke-width="4"/>
    `),
    mint: icon(-31, `
      <path fill="#4cc493" d="M22 22h37c9 0 15 8 15 18s-6 18-15 18H22Z"/>
      <path fill="#218b78" stroke="none" d="M72 41q-1 14-14 15H30v-8h28q9 0 14-7Z"/>
      <path fill="#f5ffd4" stroke="none" d="M33 24h10q-6 15-20 26l-6-4ZM54 24h8Q56 41 39 56H26Q44 44 54 24Z"/>
      <path fill="#fff4d6" d="M17 22h9c9 0 15 8 15 18s-6 18-15 18h-9Z"/>
      <ellipse fill="#bbebce" cx="18" cy="40" rx="13" ry="18"/>
      <ellipse fill="#fff7d8" cx="18" cy="40" rx="8" ry="12" stroke-width="2.4"/>
      <ellipse fill="#479d82" cx="18" cy="40" rx="3.2" ry="5" stroke-width="2"/>
      <path d="M41 28h17" stroke="white" stroke-width="3.5"/>
    `),
    fan: icon(-6, `
      <rect fill="#fa9d36" x="32" y="41" width="14" height="22"/>
      <path fill="#ffca48" d="M18 68q1-9 15-9h14q12 0 14 9v3H18Z"/>
      <path fill="#f56348" d="M46 63h6v4h-6Z" stroke-width="2"/>
      <circle fill="#eb8e39" cx="43" cy="32" r="25"/>
      <circle fill="#ffc33d" cx="37" cy="32" r="25"/>
      <circle fill="#fff0c4" cx="37" cy="32" r="19"/>
      <g fill="#4ecdb5" stroke-width="2.4">
        ${[0,120,240].map(a=>`<path transform="rotate(${a} 37 32)" d="M37 31Q26 23 33 18q9-5 15 3-1 6-11 10Z"/>`).join('')}
      </g>
      <circle fill="#ffac40" cx="37" cy="32" r="5.6" stroke-width="2.7"/>
      <path stroke="#fff4bc" d="M20 17q5-6 14-7"/>
    `),
    cell: icon(20, `
      <rect x="32" y="5" width="16" height="12" rx="3" fill="#c6d8e6"/>
      <rect x="21" y="12" width="38" height="60" rx="7" fill="#60ce86"/>
      <path d="M48 14h4q5 0 5 5v46q0 5-5 5H28l-4-6h19q7 0 7-8V24Z" stroke="none" fill="#238478"/>
      <path d="M21 27V18q0-6 7-6h24q7 0 7 6v9Z" fill="#ffb244"/>
      <path d="M30 17h13M28 33v14" stroke="#fff4c8" stroke-width="3.6"/>
      <path d="M36 33h13l-6 10h9L32 63l4-14h-8Z" fill="#fff29a" stroke-width="2.8"/>
      <path d="M24 65h32" stroke-width="2.5"/>
    `),
    cake: icon(5, `
      <path fill="#eca655" d="M9 33h62v24q-1 12-31 12T9 57Z"/>
      <path fill="#ff718a" d="M9 43q3 11 31 11t31-11v9q-4 10-31 10T9 52Z" stroke-width="2.4"/>
      <path fill="#fff1ce" d="M9 30q0-11 31-11t31 11v12q-6 10-9 1-4-5-6 3-5 10-10 0-2-3-5 1-7 10-11-1-2-7-7-3-6 4-8-4-5 4-6-3Z"/>
      <path stroke="#daa67e" stroke-width="2.5" d="M15 31q8 6 25 6t25-7"/>
      <path fill="#ff5d5d" d="M28 19q4-8 12-6 9-3 13 5 2 8-11 14-4 1-9-3-7-6-5-10Z"/>
      <path fill="#60bf78" stroke-width="2.5" d="m38 13 1-7 5 6 7-2-3 6-12 1-5-6Z"/>
      <path d="M35 21v.4m6 3v.4m5-4v.4" stroke="#fff2a5" stroke-width="2.8"/>
    `),
    shoe: icon(-13, `
      <path fill="#fb7256" d="M9 51V28q2-7 8-3 9 9 17-3l6-6q5-4 9 4l10 19q13 1 14 13l-5 5-53 1Z"/>
      <path fill="#fff3cc" d="M9 30q11 6 18 2L13 52H9Zm29-8 5-5q3 0 5 4l12 20-5 5ZM49 52q3-13 13-12 11 2 11 13Z" stroke-width="2.7"/>
      <path d="M8 51q39 4 65-1v7q-4 8-40 6L8 61Z" fill="#fff1ca"/>
      <path stroke-width="3" d="m36 31 10-4m-6 10 10-4m-5 10 8-4M15 59v2m9-1v2m28-2v2"/>
      <path d="m19 47 10-10 6 9Z" fill="#80e1d0" stroke-width="2.5"/>
    `),
    dumbbell: icon(-27, `
      <rect fill="#9aadc4" x="12" y="34" width="56" height="12" rx="3"/>
      <path d="M22 38h37" stroke="#f9f8ea" stroke-width="3"/>
      ${[0,1].map(i=>`<g transform="${i?'translate(80 0) scale(-1 1)':'translate(0 0)'}">
        <rect x="5" y="26" width="15" height="28" rx="6" fill="#555480"/>
        <rect x="14" y="17" width="14" height="46" rx="6" fill="#797ac2"/>
        <path d="M16 43q5 3 10-3v17q-1 4-5 4t-5-4Z" fill="#494d7b" stroke="none"/>
        <path d="M19 24v8" stroke="#d3dcfb" stroke-width="3.4"/>
      </g>`).join('')}
    `),
    balloon: icon(8, `
      <path stroke-width="2.8" d="M40 50q12 4 1 9t-2 10q6 3 0 6"/>
      <path fill="#fd494d" d="m40 43-6 10h12Z"/>
      <path fill="#fa5451" d="M19 24C19-2 61-2 61 24c0 12-11 24-21 24S19 36 19 24Z"/>
      <path fill="#c23851" stroke="none" d="M53 12c8 16-5 31-21 30 12 13 36-13 21-30Z"/>
      <path d="M26 21q1-6 7-8M26 28v1" stroke="#fff4de" stroke-width="4.6"/>
      <path fill="#ffcd4c" stroke-width="2.7" d="M11 60V45H5l10-12 10 12h-6v15Z"/>
      <path d="M64 54V40m5 10v-5" stroke-width="2.8"/>
    `),
    cat: icon(-6, `
      <path fill="#e57636" d="M45 66q17 2 16-12c0-7 10-6 11 1q1 18-28 17Z"/>
      <path fill="#ffad47" d="M13 38q-2-13 3-26 2-6 7-2l10 8q7-2 15 0l12-8q5-3 6 3 3 10 1 23 2 12-9 17l2 9q3 10-9 10H27q-11 0-9-9l3-10q-11-4-8-15Z"/>
      <path fill="#fff0d4" stroke="none" d="M24 49c-9-14 13-8 16-16 3 9 26 3 16 16l-8 5q5 6 4 15H27q-2-9 4-15Z"/>
      <path fill="#c55a39" stroke="none" d="m18 26 2-10 8 6Zm35-4 9-6 1 11ZM30 20l6-1q0 16-6 1m7-1h6q-3 22-6 0m8 0 6 1q-7 15-6-1"/>
      <path d="M27 34v3m25-3v3" stroke-width="5"/>
      <path fill="#e57a79" stroke-width="2.7" d="M36 39h7l-4 4Z"/>
      <path d="M32 44q3 6 7-1 5 7 8 1M6 38l13 3M6 48l13-2m40-5 14-3m-14 8 14 3M21 52q18 8 37 1M30 64v7m9-11v11m10-7v7" stroke-width="2.6"/>
      <circle cx="39" cy="56" r="4.3" fill="#66c9b5" stroke-width="2.3"/>
    `),
    box: icon(-5, `
      <path fill="#ffcd7b" d="m12 26 5-10 23-8 23 8 5 10-28 15Z"/>
      <path fill="#e49b51" d="M12 26l28-10 28 10v33L40 71 12 59Z"/>
      <path fill="#ffd07d" d="M12 26 40 37v34L12 59Z"/>
      <path fill="#764344" d="M12 26 40 16l28 10-28 11Z"/>
      <path fill="#a6603f" stroke="none" d="M40 18v16l23-8Z"/>
      <path fill="#fff2d2" stroke-width="2.4" d="m19 46 13 5v11l-13-5Z"/>
      <path d="m23 52 5 2" stroke-width="2.4"/>
      <path fill="#ffdb93" d="m12 26 28 11-9 10L4 36Zm28 11 28-11 8 10-28 11Z"/>
      <path d="m51 57 10-4m-10 9 10-4" stroke-width="2.4"/>
    `),
    umbrella: icon(15, `
      <path d="M40 8v51q0 12-9 12t-9-9" stroke-width="8"/>
      <path d="M40 8v51q0 12-9 12t-9-9" stroke="#fed064" stroke-width="3"/>
      <path d="M6 41a34 30 0 0 1 68 0q-8-8-17 0-17-9-34 0-9-8-17 0Z" fill="#ff695a"/>
      <path d="M23 41q1-22 17-30 15 9 17 30-17-9-34 0Z" fill="#ffcf48"/>
      <path d="M40 11q15 9 17 30 9-8 17 0a34 30 0 0 0-34-30Z" fill="#49cbbe"/>
      <path d="M15 29q2-6 9-10m11 6 2-4" stroke="#fff6ce" stroke-width="3.5"/>
      <path d="M6 41v3m17-3v3m34-3v3m17-3v3" stroke-width="3.1"/>
    `),
    tape: icon(-13, `
      <path fill="#c94647" d="M26 12h16q22 0 22 22T42 56H26Z"/>
      <path d="M39 18h8m-4 6h11" stroke="#ff9671" stroke-width="3"/>
      <ellipse cx="26" cy="34" rx="19" ry="22" fill="#ff805c"/>
      <ellipse cx="26" cy="34" rx="13" ry="16" fill="#df554c" stroke-width="2.3"/>
      <ellipse cx="26" cy="34" rx="7" ry="9" fill="#ffe3b5"/>
      <path d="M34 54q8-6 10-15h27v20H33q-8 0-10-4Z" fill="#ed604b"/>
      <path d="M45 44h23m-31 9h31" stroke="#ffd175" stroke-width="2" stroke-dasharray="3 4"/>
      <rect x="46" y="34" width="23" height="30" rx="4" fill="#a1afbd"/>
      <path d="M52 40h11v17H52Z" fill="#ec6b54" stroke-width="2.6"/>
      <path d="M46 49h11" stroke-width="3.6"/>
      <path d="M50 37h12" stroke="#fff" stroke-width="2.4"/>
    `),
    pillow: icon(-11, `
      <path fill="#fffaf0" d="M14 25C2 10 16 6 25 16q15-5 30 0 19-12 11 8 8 16 0 31 10 22-11 9-16 5-30 0-19 12-12-9-7-14 1-30Z"/>
      <path stroke="none" fill="#bdcee8" d="M64 26q8 16 0 29 8 17-9 7-16 5-30 0-13 9-11-3 7-5 14-1 30 3 36-32Z"/>
      <path d="m14 25 5 3m47-4-5 4m-48 27 6-5m47 5-6-4" stroke-width="2.7"/>
      <path fill="#ffce43" d="m40 24 5 10 11 2-8 8 2 11-10-5-11 5 3-11-8-8 11-2Z" stroke-width="3"/>
      <path d="m38 39-1 2m7-2-1 2" stroke-width="2.7"/>
    `)
  };
})();
