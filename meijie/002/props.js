// 走廊道具和操作图标，全部内嵌，离线也可运行。
(() => {
  const drawings={
    sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
    left:'<path stroke-width="3.5" d="m15 5-7 7 7 7"/>',
    right:'<path stroke-width="3.5" d="m9 5 7 7-7 7"/>',
    reset:'<path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    run:'<path d="m5 4 7 8-7 8m10-16 7 8-7 8" stroke-width="4"/>',
    lock:'<path d="M7 10V8a5 5 0 1 1 10 0v2"/><rect x="4.5" y="10" width="15" height="11" fill="currentColor" rx="2"/><path d="M12 14v3" stroke="#fff6d6"/>',
    hint:'<path d="M9 17q-.1-2-2-3.7a7 7 0 1 1 10 0q-2 1.7-2 3.7Z" fill="#ffcf4b"/><path d="M10 21h4M9 8q.5-2 3-2"/>',
    up:'<path d="M12 21V4M5 11l7-7 7 7" stroke-width="3"/>',
    jump:'<path d="M3 19Q9-8 21 15M14 13l7 3 1-8" stroke-width="3"/>',
    bolt:'<path fill="currentColor" d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
    check:'<path d="m4 12 5 5 11-11" stroke-width="3.5"/>',
    book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14"/>',
    trash:'<path d="M4 6h16M9 5V3h6v2M6 7l1 14h10l1-14m-8 3v7m4-7v7"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
    bag:'<rect x="2" y="7" width="20" height="13" rx="3"/><path d="M9 7V4h6v3M7 8v11M17 8v11"/>',
    plus:'<path d="M12 4v16M4 12h16"/>'
  };
  window.ico=(id)=>'<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">'+drawings[id]+'</svg>';
  // 普通和复合路障使用同一只破木箱，落地点均为 y=92。
  const crate=`
    <path d="M15 27 23 15H87L95 27Z" fill="#ffe297"/>
    <rect x="15" y="27" width="80" height="65" rx="3" fill="#e8924b"/>
    <path d="M22 34H88V85H22Z" fill="#b86236" stroke="#87462c" stroke-width="3"/>
    <path d="M41 35V84M69 35V84" stroke="#804329" stroke-width="3"/>
    <path d="M21 43V33H32L89 76V86H78Z" fill="#ffbc59" stroke-width="3"/>
    <path d="M21 76 78 33H89V43L32 86H21Z" fill="#ffd274" stroke-width="3"/>
    <path d="M26 40H27M83 40H84M26 80H27M83 80H84" stroke-width="4"/>
    <path d="M61 26 55 43 66 41 50 62 61 60 45 90 50 67 39 70 54 47 46 50Z" fill="#332433" stroke-width="1.8"/>`;
  const whirlwind='M45 62C9 55 28 46 63 42S102 18 63 14C18 9 6 30 36 30Q49 30 52 24M73 52Q90 51 92 42M35 8 21 14';
  const spike=`
    <path d="M-15 75 0 26 15 75Z" fill="#ff6759"/>
    <path d="M0 34V73H12Z" fill="#ab2544" stroke="none"/>
    <path d="M-7 50 0 26 7 50 0 45Z" fill="#f4fbff" stroke-width="3"/>
    <path d="M-5 56 -9 68" stroke="#ffd899" stroke-width="3"/>`;
  const shapes={
    X:crate,
    K:`<g transform="translate(0 27.6) scale(1 .7)">${crate}</g>
      <path d="M24 32V45M86 32V45" stroke-width="7"/>
      <rect x="3" y="21" width="104" height="20" rx="3" fill="#fff4da"/>
      <path d="M6 38l11-14h13L19 38zm25 0 11-14h13L44 38zm25 0 11-14h13L69 38zm25 0 11-14h12L93 38Z" fill="#f14b37" stroke="none"/>
      <path d="M45 15 55 6 65 15" fill="none" stroke-width="10"/>
      <path d="M45 15 55 6 65 15" fill="none" stroke="#ffbb3d" stroke-width="4"/>`,
    W:`<path d="M7 72V80C8 101 102 101 103 80V72Z" fill="#38647d"/>
      <ellipse cx="55" cy="72" rx="48" ry="15" fill="#96e2de"/>
      <ellipse cx="55" cy="72" rx="37" ry="11" fill="#13354b" stroke-width="3"/>
      <path d="M55 72Q13 69 37 64Q47 63 55 72Q62 60 81 67Q85 70 55 72Q96 76 73 80Q62 82 55 72Q47 83 30 77Q23 74 55 72" fill="#39c2b9" stroke="none"/>
      <ellipse cx="55" cy="72" rx="8" ry="4" fill="#fff0ad" stroke-width="2.5"/>
      <g fill="none"><path d="${whirlwind}" stroke-width="10"/><path d="${whirlwind}" stroke="#fffef2" stroke-width="5.5"/></g>`,
    F:`<path d="M5 76 12 65H98L105 76Z" fill="#a9bdd1"/>
      <g transform="translate(24 0)">${spike}</g>
      <g transform="translate(86 0)">${spike}</g>
      <g transform="translate(55 -15) scale(1 1.2)">${spike}</g>
      <rect x="4" y="74" width="102" height="18" rx="4" fill="#d73745"/>
      <path d="M11 79H99" stroke="#ff9b78" stroke-width="3"/>
      <path d="M14 84H15M95 84H96" stroke-width="6"/>
      <path d="M32 86 37 80M50 86 55 80M68 86 73 80" stroke="#ffe49a" stroke-width="5"/>`,
    C:'<path d="M26 83v10h9l3-9m44-1v10h-9l-2-9" fill="#89464b"/><rect x="18" y="13" width="73" height="61" rx="19" fill="#cf3e48"/><rect x="19" y="11" width="67" height="53" rx="17" fill="#ff7669"/><path d="M28 34q-1-17 15-16h16" stroke="#ffb59b" fill="none"/><path d="M39 30l6 6m-6 0 6-6m15 0 6 6m-6 0 6-6" stroke="#d64c4a" stroke-width="2.6"/><rect x="15" y="57" width="80" height="30" rx="9" fill="#c83848"/><path d="M28 58q24-8 53-1l-2 14H29z" fill="#ffaf8c"/><path d="M30 74h50" stroke="#972a40"/><g fill="#f25c58"><rect x="8" y="48" width="22" height="36" rx="9"/><rect x="79" y="48" width="22" height="36" rx="9"/></g><path d="M14 60q0-6 7-6m64 6q0-6 7-6" stroke="#ffb89c"/>',
    P:'<path d="M56 65Q10 58 16 26q22-3 32 16Q34 18 55 4q17 5 13 35 9-18 29-15 5 33-41 41" fill="#56ba71"/><path d="M51 59Q21 64 9 46q26-9 42 13M61 58q16-23 41-9-11 17-41 9M55 51q-3-26 1-31" fill="#b7dd63"/><path d="M34 64h44l-6 27q-17 7-33 0Z" fill="#e9743e"/><path d="M43 72l3 13" stroke="#ffb76d"/><rect x="28" y="59" width="55" height="13" rx="5" fill="#ffac61"/><path d="M53 79l5 5 5-5" stroke="#ffe49a" fill="none"/>',
    B:'<rect x="10" y="57" width="90" height="35" rx="8" fill="#7b71b9"/><path fill="#ffce71" d="M23 57h8v35h-8zM78 57h8v35h-8z"/><path d="M45 67v7h16v-7" fill="none"/><g transform="rotate(-8 60 53)"><rect x="31" y="19" width="63" height="37" rx="8" fill="#e68b57"/><path d="M36 25h30" stroke="#ffca85"/><path d="M45 20v35m34-35v35M52 19v-8h18v8" fill="none"/><path fill="#fff2b9" d="M55 34l12-3 2 10-11 3z"/></g>',
    J:'<path d="M17 50v40m76-40v40M8 91h22m51 0h22" stroke-width="7"/><rect x="3" y="45" width="104" height="24" rx="3" fill="#fff4da"/><path d="M6 66l13-18h12L18 66zm25 0 13-18h12L43 66zm25 0 13-18h12L68 66zm25 0 13-18h10L92 66Z" fill="#fa6634" stroke="none"/><path d="M45 30 55 20 65 30" fill="none" stroke-width="12"/><path d="M45 30 55 20 65 30" fill="none" stroke="#ffbb3d" stroke-width="5"/>',
    S:'<path d="M6 90V27h98v63" stroke-width="10" fill="none"/><path d="M6 90V27h98v63" stroke-width="4" stroke="#99daff" fill="none"/><path d="M11 30h32v60H11zM67 30h32v60H67Z" fill="#529af3"/><path d="M19 38h16v45H19zm56 0h16v45H75z" fill="#96dcff" stroke-width="2"/><path d="M20 48l10-6m47 7 10-6" stroke="white"/><rect x="11" y="12" rx="5" width="88" height="20" fill="#4776db"/><path d="M60 6 44 24h10l-3 13 16-20H57z" stroke-width="3" fill="#ffd64b"/>',
    H:'<path d="M0 63 11 44h25l8 5 19-6h38l9 17-6 29-37-2-14 5-48-3Z" fill="#331e50"/><path d="M2 62 11 44h25l8 5 19-6h38l7 16-25 4-21-2-18 9-21-7Z" fill="#9662ce"/><path d="M33 78h11m24-5h27" stroke="#743a8a"/><path d="M30 31 40 20 50 31" fill="none" stroke-width="10"/><path d="M30 31 40 20 50 31" fill="none" stroke="#ffcd42" stroke-width="4"/><path d="M76 9 58 28h11l-3 12L83 21H72z" fill="#ffc432" stroke-width="3"/>'
  };
  window.obstacleArt=kind=>'<svg width="100%" height="100%" viewBox="0 0 110 100" stroke="#25233a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="55" cy="90" rx="53" ry="9" fill="#0f203d" opacity=".35" stroke="none"/>'+shapes[kind]+'</svg>';
})();
