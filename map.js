// 《灯下认路》  夜里先到茶棚添油，过沟后的行程交给护送关卡。
(() => {
  'use strict';

  const capacity = 7;
  // 地名仅为剧情示意，坐标与 1440 × 810 的纸面对应。
  const stops = [
    ['grain','粮站',150,389],
    ['bridge','石桥',309,237],
    ['willow','柳湾',309,548],
    ['tea','茶棚',486,389],
    ['ridge','风口',662,237],
    ['grove','背风林',662,548],
    ['ditch','沟口',836,389]
  ];
  // 起点、终点、耗油格数、数字位置与手绘的路。所有小路都可双向选择。
  const ways = [
    ['grain','bridge',2,221,308,'M165 352Q185 316 211 312T274 275'],
    ['grain','willow',3,222,467,'M178 439Q198 466 222 466T269 514'],
    ['bridge','willow',2,302,389,'M309 308Q291 344 302 388T303 479'],
    ['bridge','tea',3,402,311,'M347 269Q357 302 394 310T451 352'],
    ['willow','tea',1,402,471,'M354 513Q363 473 405 470T459 436'],
    ['bridge','ridge',2,486,247,'M367 238C438 222 426 270 484 248S550 259 595 238'],
    ['willow','grove',2,486,534,'M367 543Q408 555 446 542T526 531 601 535'],
    ['tea','ridge',2,567,312,'M518 350Q544 313 568 313T625 269'],
    ['tea','grove',3,571,478,'M514 437Q529 474 572 477T623 518'],
    ['ridge','ditch',2,759,317,'M697 274Q724 310 761 317T796 353'],
    ['grove','ditch',3,754,473,'M705 520Q716 475 751 473T810 437']
  ];
  const names = Object.fromEntries(stops);
  const roads = new Map(stops.map(([id]) => [id, new Map()]));
  for (const [a, b, cost] of ways) {
    roads.get(a).set(b, cost);
    roads.get(b).set(a, cost);
  }

  const skin = `
#map { color:#302618; font-family:KaiTi,STKaiti,"Kaiti SC",FangSong,serif }
#map .chart { position:absolute; inset:0 auto 0 0; width:960px; height:810px; }
#map h2 {left:91px;top:68px;letter-spacing:7px;font-size:55px}
#map .mapLead {position:absolute;left:397px;top:95px;font-size:25px;font-weight:bold;letter-spacing:1px}
#map .seal {position:absolute;left:342px;top:81px;width:33px;height:52px;background:#a22616;color:#ffe5b3;box-shadow:0 0 0 2px #a22616;border:1.5px solid #f3c787;border-radius:3px;transform:rotate(-4deg);font:bold 22px/24px KaiTi,serif;text-align:center}
#map .legend {position:absolute;left:97px;top:673px;width:794px;display:flex;align-items:center;justify-content:space-between;height:58px;font-weight:bold;font-size:23px;letter-spacing:1px}
#map .legend span {display:flex;align-items:center;gap:11px}
#map .mRoad {fill:none;stroke:#674022;stroke-linecap:round;stroke-width:3.7;stroke-dasharray:8 8}
#map .marked .mRoad {stroke:#a02613;stroke-dasharray:none;stroke-width:6}
#map .cost {fill:#542f18; font:bold 27px Georgia,serif; text-anchor:middle}
#map .marked .cost {fill:#a02613}
#map .stop {position:absolute; width:132px;height:126px;margin:-66px 0 0 -66px;display:flex;flex-direction:column;gap:0;cursor:pointer;isolation:isolate}
#map .stop svg {overflow:visible;width:112px;height:87px;flex-shrink:0}
#map .stop span {display:flex;align-items:center;justify-content:center;height:38px;min-width:92px;padding:1px 10px 0;font-size:28px;letter-spacing:2px;font-weight:bold;line-height:1;white-space:nowrap;color:#251f16;text-shadow:1px 1px #ffd18c,0 0 8px #ffda9e}
#map .stop.pick span,#map .stop.used span,#map .stop.current span {color:var(--ivory);background:var(--ink);clip-path:var(--cut);text-shadow:none}
#map .stop.used span,#map .stop.current span {background:#a22816}
#map .stop.current::before {content:"";position:absolute;top:-6px;left:1px;width:120px;height:95px;transform:rotate(-10deg);border:4px solid #a92a13;border-radius:55% 48% 57% 44%;z-index:-1;box-shadow:3px -3px 0 -2px #982013, -1px 1px 0 -1px #ae3517}
#map .stop:focus-visible {outline-color:#80210c;border-radius:12px;box-shadow:none}
#map .key {position:absolute;left:983px;top:294px;width:435px;height:459px;isolation:isolate;color:#ffeeca;font-size:24px;font-weight:bold}
#map .key::before {content:"";position:absolute;inset:-12px -5px -15px -4px;background:linear-gradient(178deg,#0b1c24ee,#081920ec 70%,#0b1720f5);clip-path:var(--cut);z-index:-1}
#map .oil {position:absolute;left:34px;top:28px;display:flex;align-items:center;width:367px;height:48px;justify-content:space-between;color:#ffe4b3;font-size:26px}
#map .oil strong {font: bold 26px Georgia,serif}
#map .drops {display:flex;gap:7px;color:#ffb647}
#map .drops svg {width:24px;height:35px}
#map .drops .empty {color:#809195}
#map .oil::after {content:"";position:absolute;top:63px;width:100%;height:1.4px;background:#cea57199}
#map .plan {position:absolute;left:36px;top:111px;font-size:24px;line-height:38px}
#map .plan em {font-style:normal;color:#ffc476}
#map .advice {position:absolute;left:36px;top:206px;width:363px;min-height:72px;line-height:33px;color:#ffcd8a;font-size:24px}
#map .edits {position:absolute;left:24px;right:24px;top:278px;display:flex;justify-content:space-between}
#map .edits button {height:62px;width:126px;gap:8px;font-size:24px}
#map .edits svg {width:26px;height:26px}
#map button:disabled {opacity:.54;cursor:default;scale:1;filter:none}
#map #mapGo {position:absolute;left:40px;top:356px;width:354px;height:73px}
#map #mapGo:disabled {background-color:#435053;color:#ddd3ba}
#map .stop.pick:focus-visible span {background-color:var(--red)}
@media(hover:hover) {
  #map .stop.pick:hover span {background-color:var(--red)}
  #map .edits button:hover:not(:disabled) {color:#ffcb7c}
}
#map .stop.suggest span {background:#962313;color:#ffedbd;clip-path:var(--cut);text-shadow:none}
#map .stop.suggest {filter:drop-shadow(0 0 9px #fffa99);outline:3px dashed #963615;outline-offset:1px;border-radius:8px}
#map .stop.suggest:focus-visible {outline:5px solid #963615}
#map .stop.suggest::after {content:"";position:absolute;top:-16px;left:54px;border:12px solid transparent;border-top:17px solid #962313}
#map .stop:not(button) {cursor:default}
#map .marked .mRoad {animation:mapLine .36s ease-out}
@keyframes mapLine {from {opacity:.12; stroke-width:1}}
`;
  const symbols = {
    grain: `<use href="#mRoof"/><path d="M44 80V57L63 54 64 77M71 52L85 50V62L71 64Z" fill="#372918"/>
<path d="M22 19V-3" stroke-width="2.5"/><path d="M24-3Q37 4 53-2L46 4 52 8Q39 14 24 9Z" fill="#a32113" stroke="#a32113"/>
<path d="M21 58L42 64M55 58V76M75 52V62M80 51V61" stroke="#efc985" stroke-width="1.3"/>
<path d="M4 76Q0 71 9 62L8 57 18 59 16 63Q26 75 20 78ZM13 81Q10 76 20 66L19 61 27 63 26 66Q36 78 31 81Z" fill="#dc9f57"/><path d="M90 78L109 77M84 81L101 80"/>`,
    bridge: `<use href="#mWave" x="18" y="55"/><use href="#mReeds" x="99" y="66"/>
<path d="M6 60Q53 2 104 52L104 63 83 62Q54 27 30 66L6 70Z" fill="#f4c984"/>
<path d="M6 60Q53 2 104 52L104 63 83 62Q54 27 30 66L6 70Z" fill="url(#mShade)"/>
<path d="M6 49Q52-9 103 41M9 43V63M22 28V48M39 16V36M58 13V31M78 17V36M98 31V51M0 70L22 67M83 67L111 64" stroke-width="3"/>`,
    willow: `<use href="#mWave" x="7" y="57"/>
<path d="M34 73L48 65Q40 47 47 36L32 26 49 32 55 24Q72-2 90 19Q69 10 57 32Q82 12 98 38Q81 17 53 40Q46 50 57 65L71 69Z" fill="#392c1b"/>
<path d="M49 33Q11-7 11 47M46 28Q17-4 24 50M49 28Q21-33 16 50M50 27Q67-1 98 15L102 38M54 40Q92 10 74 49M49 26Q42 3 30 6M35 20L33 46M27 17Q22 24 31 38M61 29Q61 3 85 15L90 51M70 8L65 36M78 16L82 36M66 25L68 48M11 56L8 59M83 58L87 63" stroke="#293627"/>
<path d="M9 47l-4 8 6-3M17 44l-5 12 6-4M37 36l-5 14 4-3M90 42l-4 13 5-3M100 25l3 17 2-4" fill="#293627"/>`,
    tea: `<path d="M15 74L16 34M73 75V33M94 60V30M50 47V62M14 73L80 77 94 65M26 58L58 60M30 58V68M57 59V69M58 35L26 58M31 35L59 55" stroke-width="3.2"/>
<path d="M2 32L30 8 86 12 104 34 76 41Z" fill="#302c1f"/>
<path d="M7 31L30 13M15 31L36 14M27 31L43 15M38 35L48 17M47 35L54 21M57 37L62 16M64 38L67 20M72 36V17M80 35L78 18M94 33L84 18" stroke="#e1b271" stroke-width="1.4"/>
<path d="M10 72L1 77M35 81H76M85 2V13M23 6L94 10"/><path d="M81 32L105 30V68L95 65 82 70Z" fill="#a12914" stroke="#a12914"/>
<text x="93" y="57" fill="#ffecbe" stroke="none" text-anchor="middle" font-size="20">茶</text>`,
    ridge: `<use href="#mHills" transform="translate(0 24) scale(.55)"/>
<path d="M5 18H65Q85 18 77 8Q73 2 63 10M23 25L95 24Q113 24 106 12Q101 6 95 15M6 32H27Q40 32 37 40Q35 45 29 40" stroke-width="3"/>
<path d="M31 75H4M39 79H16M84 80L109 81" stroke-width="2.5"/>`,
    grove: `<use href="#mPine" transform="translate(25 71) scale(.78)"/><use href="#mPine" transform="translate(82 73) scale(.89)"/>
<use href="#mPine" transform="translate(51 80) scale(1.11)"/><path d="M18 73H39M67 76H96M25 81L68 80M87 79H101"/>`,
    ditch: `<path d="M14 5V68M8 21L9 5 58 4 68 13 58 19Z" fill="#edc486" stroke-width="3"/><path d="M24 9L58 11M21 15H42M7 61L34 55M2 69L37 59 53 34 40 34 30 49 4 55M105 41L86 40 63 52 54 81 106 65M75 45L70 34 91 28M56 78L68 55 97 47M81 50L64 72M87 50L69 71M92 52L77 69" fill="url(#mShade)"/>
<path d="M31 81L40 72 52 66M23 77L35 69M41 50L39 55M53 51L63 32M36 79L49 72" stroke-width="2"/>
<use href="#mReeds" transform="translate(95 38) scale(.78)"/>`,
    rescue: `<use href="#mRoof" transform="translate(0 13) scale(.87)"/><path d="M40 79V59L57 56V76M62 55L74 53V64L62 66Z" fill="#402b19"/>
<path d="M76 27V0M83 78L110 72"/><path d="M78 1L111 5 108 21 78 18Z" fill="#f9d194"/>
<path d="M88 4H95V8H101V14H94V18H88V13H83V8H88Z" fill="#473327" stroke="none"/><use href="#mReeds" transform="translate(98 69) scale(.78)"/>`
  };
  const icon = id => `<svg aria-hidden="true" viewBox="0 0 110 86" stroke="#30261b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${symbols[id]}</svg>`;
  const drop = '<svg aria-hidden="true" viewBox="0 0 24 34" fill="currentColor"><path d="M14 1Q13 7 20 16C29 31 9 39 3 27Q-1 20 5 13Z"/><path d="M6 18Q4 24 10 27" fill="none" stroke="#182732" stroke-width="1.9" stroke-linecap="round"/></svg>';
  const segments = ways.map(([a,b,cost,x,y,line]) => `
    <g data-path="${a} ${b}"><path class="mRoad" d="${line}"/>
      <g transform="translate(${x} ${y})">
        <circle r="18" fill="#ffe1a4" stroke="#784f27" stroke-width="1.9"/>
        <text class="cost" y="9">${cost}</text>
      </g>
    </g>`).join('');
  const markers = stops.map(([id,name,x,y]) => `
    <button class="stop" style="left:${x}px;top:${y}px" data-stop="${id}">${icon(id)}<span>${name}</span></button>`).join('');
  const layout = `<style>${skin}</style>
<svg class="chart" aria-hidden="true" viewBox="0 0 960 810" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <pattern id="mShade" width="5" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(29)">
      <path d="M0 0V4" stroke="#483422" stroke-width="1.5"/>
    </pattern>
    <g id="mPine" fill="#243229" stroke="#243229">
      <path d="M0 1L1-34 -2-2 -3 2ZM-1-70Q-5-54-14-46L-6-49 -17-36 -8-38 -14-28 -23-22 -10-25 -18-17 -26-12 -13-15 -16-11 -2-16 14-10 9-14 24-10 11-21 16-19 9-28 21-23 6-40 14-36 5-50 10-47Z"/>
      <path d="M-9-33L-2-39 -5-32M-14-19L-7-23M-1-58L0-52M4-28L11-24M0-20L6-17" stroke="#edd09d" fill="none" stroke-width="1.45"/>
    </g>
    <g id="mReeds" stroke="#524425" stroke-width="1.4">
      <path d="M0 0l-7-17M2-1L-1-22M3-1l6-17M4 0L15-10M-2-2L-13-11M-12 2H16M15-1L23-5M24 0L28-7"/>
      <path d="M-10-23l3 6M-2-29l1 7M8-16l2-6" stroke-width="2.8"/>
    </g>
    <g id="mHills" fill="#503c24" stroke="#49321f">
      <path d="M1 94Q21 81 34 64L46 59 63 30 76 50 90 43 113 7 124 20 136 45 146 33 157 44 168 68 183 76 200 98" fill-opacity=".12" stroke-width="2.5"/>
      <path d="M0 94L35 66 46 59 62 35 52 63 41 71 26 76 18 87ZM67 84L90 45 112 8 104 37 92 52 95 56 75 77ZM125 75L145 34 142 50 150 59 144 55 142 65Z" fill-opacity=".67"/>
      <path d="M118 23L127 42M115 30L94 73M113 39L106 56M63 47L47 73 28 90M83 59L64 75M129 48L131 55M147 44L155 60M154 65L186 91M166 83L178 90M23 97Q35 85 49 88L69 79 80 83 87 78 96 81 114 72 137 83 152 81 175 96M3 99L21 98M45 99H65M58 94H88M110 94L148 97M72 102L157 101M27 93L50 89M82 89L108 84" fill="none" stroke-width="1.7"/>
      <path d="M3 62H40M1 66H24M119 48H185M157 44H199M49 53H100M83 33H95" fill="none"/>
    </g>
    <g id="mWave" stroke="#315155" fill="none" stroke-width="1.6">
      <path d="M0 6q12 8 24 0t24 0t24 0M13 15q9 5 18-1t18 0M0 23h16M49 20q9 5 16-1M71 11l10-4"/>
    </g>
    <g id="mRoof" stroke="#262116" stroke-width="2.2">
      <path d="M15 45L93 37 93 73 30 82 15 74Z" fill="#e5b273"/>
      <path d="M31 48L93 37V73L31 82Z" fill="#f7d098"/>
      <path d="M15 45L31 50 30 82 15 74Z" fill="url(#mShade)"/>
      <path d="M4 49Q13 42 22 23L86 16Q96 35 105 37L30 49 21 39 14 48Z" fill="#29261f"/>
      <path d="M22 23Q27 37 36 44M29 26L39 41M35 25L43 40M41 24L47 36M48 23L56 38M54 23L62 39M61 21L69 36M67 20L74 34M72 20L78 31M79 19L87 33M85 21L93 32M11 46L20 34M37 45L98 36" stroke="#e4b675" stroke-width="1.4"/>
      <path d="M17 23Q47 18 69 17L89 13M30 53L95 44M35 77L45 76M84 69L92 68M11 78L23 80M1 82H10"/>
    </g>
  </defs>
  <g fill="#513219">
    <path d="M89 152L861 150 907 153 655 155 144 154Z M90 663L843 661 906 663 681 664 125 666Z"/>
  </g>
  <g opacity=".49">
    <use href="#mHills" transform="translate(66 181) scale(.82 .94)"/>
    <use href="#mHills" transform="translate(913 189) scale(-.83 .97)"/>
    <use href="#mHills" transform="translate(429 162) scale(.56 .52)"/>
    <use href="#mPine" transform="translate(174 283) scale(.48)"/>
    <use href="#mPine" transform="translate(189 286) scale(.37)"/>
    <use href="#mPine" transform="translate(771 293) scale(.42)"/>
    <use href="#mPine" transform="translate(799 301) scale(.62)"/>
    <use href="#mPine" transform="translate(816 300) scale(.51)"/>
    <path d="M376 186q-12-11-22-6 14-2 21 9 7-11 20-12-11-3-19 9M388 198q-5-5-12-4 7 4 11 8 4-7 12-8-7-2-11 4" fill="#463120"/>
    <path d="M56 510C141 495 97 573 209 571Q242 568 248 560M60 502C145 487 104 561 215 562M362 572Q438 588 473 634L580 629M57 605C132 576 164 642 267 616T430 650M64 611C109 593 190 639 262 625S357 604 397 637M876 332Q914 303 940 254M881 342Q908 333 938 288M892 357Q921 330 942 312" stroke="#405044" stroke-width="1.7"/>
    <use href="#mWave" x="153" y="575"/>
    <use href="#mWave" x="307" y="584"/>
    <use href="#mWave" x="99" y="550"/>
    <use href="#mWave" x="450" y="591"/>
    <use href="#mReeds" x="93" y="496"/>
    <use href="#mReeds" transform="translate(184 559) scale(.81)"/>
    <use href="#mReeds" x="363" y="639"/>
    <use href="#mReeds" x="440" y="601"/>
    <use href="#mReeds" x="920" y="312"/>
    <path d="M410 465l14-9m-3 8 14-8M551 323l16-10m-9 10 10-5M231 405l14-7m-4 9 16-8M713 388l15-8m-4 10 16-9M532 555l10-6m-6 11 13-7M404 306l8-4m-3 9 17-9" stroke="#553e22" stroke-width="2.5"/>
    <path d="M91 469L75 480M100 473L92 480M72 322L97 309M82 325L121 307M366 252L388 243M375 255L403 241M549 484L570 469M560 484L568 480M535 287L556 277M195 628L242 625M498 617H530M144 645L165 640M688 640L728 636M736 638L765 632" stroke="#695028" stroke-width="1.3"/>
  </g>
  <g opacity=".76" transform="translate(857 226)" stroke="#432d19" fill="#432d19">
    <text x="0" y="-29" text-anchor="middle" font-size="21">北</text>
    <path d="M0-21L13 30 0 19 -13 30Z M0-11V17L8 23Z" fill-rule="evenodd" stroke-width="1.7"/>
  </g>
  <path d="M839 468Q825 490 839 514M829 506L840 518 845 499" stroke="#854329" stroke-width="3.2"/>
  ${segments}
</svg>
  <h2>灯下认路</h2><b class="seal">护送</b><p class="mapLead">过了沟口，还有一程才到救护站。</p>
  ${markers}
  <div class="stop" style="left:836px;top:582px;pointer-events:none">${icon('rescue')}<span>救护站</span></div>

    <div class="legend"><span><svg width="60" height="20"><path class="mRoad" d="M4 10H58"/></svg>沿虚线选路</span><span><svg width="34" height="34" viewBox="-19 -19 38 38"><circle r="18" fill="#ffe1a4" stroke="#784f27" stroke-width="1.9"/><text class="cost" y="9">2</text></svg>耗油格数</span><span>地名与路线为剧情示意</span></div>
    <div class="key">
    <div class="oil"><span>灯油</span>
    <div class="drops">${drop.repeat(capacity)}</div><strong id="mapOil">7 / 7</strong></div>
    <div class="plan">先去<em>茶棚</em>添三格油，再到<em>沟口</em>。<br>风口近，风大。林里远，背风。</div><p class="advice" id="mapAdvice" role="status">从粮站出发，点一处相邻的地标。</p>
    <div class="edits">
      <button id="mapUndo"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M9 4L3 10 9 16M3 10H14Q21 10 21 16Q21 20 17 20"/></svg>撤回</button>
      <button id="mapReset"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M4 4V10H10M4 10A8.5 8.5 0 1 1 5 17"/></svg>重来</button>
      <button id="mapHint"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M10 21H14M9 18H15M9 15C9 12 5 12 5 8A7 7 0 1 1 19 8C19 12 15 12 15 15"/></svg>提示</button></div>
      <button id="mapGo" class="brush" disabled>推车出发<svg aria-hidden="true" width="26" height="26" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><path d="M3 12H21M14 5L21 12 14 19"/></svg></button></div>`;

  // 只记录经过的地标，每次从路径重算油量。撤到茶棚以前时，油量和添油机会一同恢复。
  function remaining(path) {
    let oil = capacity;
    for (let i = 1; i < path.length; i++) {
      oil -= roads.get(path[i - 1]).get(path[i]);
      if (path[i] === 'tea') oil = Math.min(capacity, oil + 3);
    }
    return oil;
  }

  function problem(path, id) {
    const at = path.at(-1);
    if (path.includes(id)) return '这段路已选过。点撤回可退一步。';
    if (at === 'ditch') return '已选到沟口。要换条路，先撤回。';
    const cost = roads.get(at).get(id);
    if (!cost) return '两地间没有小路。请沿虚线选路。';
    if (id === 'ditch' && !path.includes('tea')) return '还没添油，得先去茶棚。';
    if (remaining(path) < cost) return '这一段要用 ' + cost + ' 格油，剩下的油不够。请撤回换路。';
    return '';
  }

  // 七个地标的小图只需搜索不重复的路径。先看能否避风，再比较余油。
  function best(path) {
    if (path.at(-1) === 'ditch') return path;
    let choice;
    const rank = p => (p.at(-2) === 'grove' ? capacity : 0) + remaining(p);
    for (const id of roads.get(path.at(-1)).keys()) {
      if (problem(path, id)) continue;
      const next = best([...path, id]);
      if (next && (!choice || rank(next) > rank(choice))) choice = next;
    }
    return choice;
  }

  window.startMap = (root, done) => {
    root.innerHTML = layout;
    const byId = id => root.querySelector('#map' + id);
    const buttons = [...root.querySelectorAll('[data-stop]')];
    const segments = [...root.querySelectorAll('[data-path]')];
    const drops = [...root.querySelectorAll('.drops svg')];
    const advice = byId('Advice'), oil = byId('Oil'), go = byId('Go');
    const undo = byId('Undo'), reset = byId('Reset'), hint = byId('Hint');
    const fx = event => window.sound?.fx(event);
    const path = ['grain'];
    let left = false;

    function explain(message) {
      for (const btn of buttons) btn.classList.remove('suggest');
      advice.textContent = message;
    }

    function render() {
      const at = path.at(-1), spare = remaining(path), ready = at === 'ditch';
      const tea = path.includes('tea');
      undo.disabled = reset.disabled = path.length === 1;
      go.disabled = !ready;
      oil.textContent = spare + ' / ' + capacity;
      drops.forEach((drop, i) => drop.classList.toggle('empty', i >= spare));
      for (const edge of segments) {
        const [a, b] = edge.dataset.path.split(' ');
        const i = path.indexOf(a), j = path.indexOf(b);
        const marked = i !== -1 && j !== -1 && Math.abs(i - j) === 1;
        edge.classList.toggle('marked', marked);
      }
      for (const b of buttons) {
        const id = b.dataset.stop, here = id === at, visited = path.includes(id);
        const cost = roads.get(at).get(id);
        const pick = !problem(path, id);
        b.classList.toggle('pick', pick);
        b.classList.toggle('used', visited && !here);
        b.classList.toggle('current', here);
        b.setAttribute('aria-current', here ? 'step' : 'false');
        const detail = here ? '当前地标' : visited ? '退回这里' :
          cost && !ready ? '耗油 ' + cost + ' 格' + (pick ? '' : '，暂不可走') : '尚不相连';
        b.setAttribute('aria-label', names[id] + '，' + detail);
        b.tabIndex = pick ? 0 : -1;
      }
      if (ready) explain(path.at(-2) === 'grove' ? '走林间小路，树能挡些风。到沟口后继续护送伤员。' :
        '沿大路穿过风口。迎风时推稳些，别让伤员受凉。');
      else if (!best(path)) explain(!tea && (at === 'ridge' || at === 'grove') ?
        '这条路绕过了茶棚。撤回一步，先去添油。' :
        '灯油撑不到沟口了。点提示，看看从哪儿改道。');
      else if (at === 'tea') explain(spare >= 6 ?
        '老乡添了三格油。走林间用六格，走风口用四格。' :
        '老乡添了三格油。算一算，剩下的油够走哪条路？');
      else if (at === 'grain') explain('从粮站出发，点一处相邻的地标。');
      else if (tea) explain(at === 'grove' ? '背风林里路长，能挡住寒风。再走三格就到沟口。' :
        '走大路近，风口冷。再走两格就到沟口。');
      else explain('到了' + names[at] + '，还剩 ' + spare + ' 格油。记得到茶棚添油。');
    }

    function rewind(count) {
      path.length = count;
      fx('tap');
      render();
    }
    function choose(id) {
      if (left) return;
      const old = path.indexOf(id);
      if (old >= 0 && old < path.length - 1) return rewind(old + 1);
      const why = problem(path, id);
      if (why) {
        fx('wrong');
        return explain(why);
      }
      path.push(id);
      fx(id === 'tea' ? 'lantern' : id === 'ditch' ? 'correct' : 'tap');
      render();
    }

    function suggest() {
      fx('tap');
      if (path.at(-1) === 'ditch') return explain('这条路能到沟口。点推车出发，就可以上路了。');
      let i = path.length;
      while (i && !best(path.slice(0, i))) i--;
      const route = best(path.slice(0, i));
      const target = i === path.length ? route[i] : path[i - 1];
      explain(i < path.length ?
        '点红色的“' + names[target] + '”退回去，再选' + names[route[i]] + '。' :
        '下一处可选' + names[target] + '，耗油 ' + roads.get(path.at(-1)).get(target) + ' 格。');
      root.querySelector('[data-stop="' + target + '"]').classList.add('suggest');
    }

    for (const b of buttons) {
      b.onclick = () => choose(b.dataset.stop);
    }
    undo.onclick = () => rewind(path.length - 1);
    reset.onclick = () => rewind(1);
    hint.onclick = suggest;
    go.onclick = () => {
      if (left || path.at(-1) !== 'ditch') return;
      left = true;
      for (const b of root.querySelectorAll('button')) b.disabled = true;
      fx('lantern');
      done(path.at(-2));
    };
    root.onkeydown = e => {
      if (left || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (!e.repeat && path.length > 1) undo.click();
        return;
      }
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      const choices = buttons.filter(b => b.classList.contains('pick'));
      choices.push(...[undo, reset, hint, go].filter(b => !b.disabled));
      const at = choices.indexOf(document.activeElement);
      const step = ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 1;
      choices[(at < 0 ? 0 : (at + step + choices.length) % choices.length)].focus({preventScroll: true});
    };
    render();
  };
})();
