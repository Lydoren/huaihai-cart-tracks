/* 槐树庄里的手艺。三幅小版画共用纸张，动作和解法各自独立。 */
(() => {
'use strict';
const style=`
:host{display:block;position:absolute;inset:0;isolation:isolate;color:#192e37;--ink:#192e37;--red:#a4301d;--paper:#ffedc7;font:25px KaiTi,STKaiti,"Kaiti SC",FangSong,serif;-webkit-user-select:none;user-select:none;touch-action:none}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
button{color:inherit;border:none;background:none;font:inherit;font-weight:bold;cursor:pointer;touch-action:none}
button:focus-visible{outline:3px solid #9c311b;outline-offset:3px}
button:disabled{cursor:default}
.backdrop{position:absolute;inset:0;background:#071525b8}
.sheet{position:absolute;left:106px;top:72px;width:1228px;height:660px;background:radial-gradient(ellipse at 73% 52%,#faeac9,#f8e8c6 42%,#f2d7a9 94%,#e8c38b);border:1px solid #e6c088;box-shadow:0 2px 0 #875629,0 6px #edcc99,0 8px #a4723f,0 14px 0 8px #172d38,0 11px 0 13px #be9153,0 36px 54px 12px #09141e99}
.sheet:before{content:"";position:absolute;inset:16px;border:1px solid #aa7b4c88;outline:1px solid #efcc9280;outline-offset:4px;pointer-events:none}
.sheet:after{content:"";pointer-events:none;position:absolute;inset:0;background:repeating-linear-gradient(73deg,#67330c0d 0 .6px,transparent 1.1px 6px),repeating-linear-gradient(-13deg,#ffc35b0d 0 1px,transparent 1px 3px);mix-blend-mode:multiply}
.left{position:absolute;left:67px;top:64px;width:415px;height:550px}
.byline{display:flex;gap:15px;align-items:center;color:var(--red);letter-spacing:5px;font-weight:bold;font-size:23px}
.byline i{display:block;background:var(--red);height:2px;width:41px}
h2{position:absolute;top:63px;font-size:59px;letter-spacing:4px;white-space:nowrap}
.story{position:absolute;top:151px;line-height:1.65;font-size:26px;font-weight:bold;white-space:pre-line}
.rules{position:absolute;top:263px;line-height:1.53;font-size:24px;white-space:pre-line;padding-top:19px;border-top:1px solid #a1885d94;width:404px}
.message{position:absolute;top:407px;color:var(--red);display:flex;align-items:center;height:69px;line-height:1.4;font-weight:bold;font-size:24px;white-space:pre-line}
.secondary{position:absolute;bottom:0;display:flex;gap:38px;align-items:center}
.secondary button{padding:8px 0;border-bottom:1px solid;font-size:23px}
.leave{position:absolute;right:48px;top:31px;height:55px;line-height:55px;font-size:23px;letter-spacing:3px}
.leave i{font-style:normal;font-family:serif;font-weight:400;font-size:30px;vertical-align:middle;margin-left:6px}
.seam{position:absolute;left:519px;top:62px;bottom:55px;width:1px;border-left:1px dashed #93431f6b}
.seam:after,.seam:before{content:"";position:absolute;inset:-5px auto auto -5px;width:9px;height:9px;background:var(--red);transform:rotate(45deg)}
.seam:after{inset:auto auto -5px -5px}
.stage{position:absolute;left:539px;top:64px;width:640px;height:466px;touch-action:none}
.stage svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none;fill:var(--ink);stroke:var(--ink);stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.controls{position:absolute;left:541px;top:549px;width:640px;height:68px;display:flex;justify-content:center;align-items:center;gap:17px;font-weight:bold;letter-spacing:1px}
.controls button,.accept{min-width:215px;height:68px;letter-spacing:2px;font-size:26px;color:var(--paper);background:var(--red);padding:14px 28px;clip-path:polygon(2% 4%,14% 8%,25% 2%,37% 6%,83% 1%,95% 5%,100% 1%,99% 38%,100% 94%,94% 96%,63% 99%,53% 95%,14% 97%,1% 93%,2% 82%,0 31%)}
.controls button+button{background:var(--ink)}
.controls button:focus-visible,.accept:focus-visible{outline-color:#ffe79f;outline-offset:-8px}
.controls small{font-size:22px;letter-spacing:1px}
.accept{position:absolute;left:0;bottom:-3px}
@media(hover:hover){button:not(:disabled):hover{filter:brightness(1.2)}.secondary button:hover,.leave:hover{color:var(--red)}}
button:active:not(:disabled){filter:brightness(.85)}
`;
const copy={
 well:['井台','绞一桶水','“慢慢来，别崩了井绳。\n这壶水，给赶路的人带上。”','按住摇把，水桶就往上升。\n绳子绷紧时松手歇一歇。\n也可沿着摇把顺时针拖动。','水桶盛满，开始往上绞。'],
 wood:['木匠棚','合拢榫眼','“看车轮上这两枚红榫。\n一块儿对准顶上，才牢靠。”','敲左楔，两枚榫都顺转一格。\n敲右楔，外榫退一格，\n内榫顺转两格。','把两枚红榫都转到顶端。'],
 cloth:['红布院','织一方垫','“车板硌得慌。\n织块厚垫，谁坐上都能舒坦。”','对着右边的样布挑线。\n点一下交织处，这格和左右\n相邻的两格都会翻面。','对上了 8 处，还差 8 处。']
};
const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
function drawing(content){
 return `<svg viewBox="0 0 640 466" aria-hidden="true"><defs>
 <pattern id="wood" width="55" height="18" patternUnits="userSpaceOnUse"><rect width="55" height="18" stroke="none" fill="#bf8040"/><path d="M0 2L42 3L26 5M41 8L58 6M-1 6L13 7M4 14L40 11" stroke="#744126" stroke-width="1.6" fill="none"/><path d="M15 8L29 7M35 15l19 -1" stroke-width="1.5" stroke="#efbd72"/></pattern>
 <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(29)"><path d="M1 0V8" stroke-width="2" stroke="#2f261b"/></pattern>
 <pattern id="scarlet" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#a7331e" stroke="none"/><path d="M2 2v6M6 0v5" stroke-width="1.5" stroke="#d7653b"/></pattern>
 <pattern id="cotton" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#f4d498" stroke="none"/><path d="M2 1h6M0 6h5" stroke-width="1.4" stroke="#b8814e"/></pattern>
 <pattern id="blue" width="11" height="11" patternUnits="userSpaceOnUse"><rect width="11" height="11" fill="#264553" stroke="none"/><path d="M1 0L8 10M7 2L11 8" stroke="#5b7471" stroke-width="1.6"/></pattern>
 </defs>${content}</svg>`;
}
const bar='<path d="M-10 -17l5 -160L5 -178L10 -17Z" fill="url(#wood)"/><path d="M-3 -39L1 -161" stroke="#fac773" stroke-width="2"/>';
function wheel(){
 return drawing(`<g transform="translate(320 232)">
 <ellipse cy="211" rx="200" ry="11" fill="url(#hatch)" opacity=".36" stroke="none"/>
 <circle cy="6" r="201" fill="none" stroke-width="12"/>
 <g id="rim">
 ${many(8,i=>'<g transform="rotate('+i*45+')">'+bar+'</g>')}
 <circle r="186" fill="none" stroke-width="44"/><circle r="186" fill="none" stroke="#ae6b36" stroke-width="36"/>
 <circle r="200" fill="none" stroke="#f7c479" stroke-width="4"/><circle r="193" fill="none" stroke="#80411e" stroke-width="2"/>
 <circle r="174" fill="none" stroke="#71371e" stroke-width="6"/>
 ${many(8,i=>'<g transform="rotate('+i*45+')"><path d="M-67 -184Q-43 -192 -19 -194M-53 -171Q-44 -174 -33 -174M16 -186Q31 -186 72 -169M70 -185L86 -154" fill="none" stroke="#653116" stroke-width="2"/><path d="M-8 -205v37h16v-37" fill="url(#blue)"/><circle cy="-188" r="4" fill="#f2d292" stroke-width="1.6"/></g>')}
 <path d="M-22 -209H22V-164L0 -149L-22 -164Z" fill="url(#scarlet)" stroke="#651f12"/><path d="M-10 -180L0 -197L10 -180Z" fill="#ffe7a9" stroke="none"/></g>
 <g id="hub"><circle r="109" fill="url(#blue)"/><circle r="99" fill="url(#wood)"/><circle r="92" stroke-width="2" fill="none" stroke="#f3bc75"/>
 ${many(8,i=>'<g transform="rotate('+i*45+')"><path d="M-7 -106L-9 -70L0 -63L8 -70L7 -106Z" fill="#b98a54"/><circle cy="-81" r="4" fill="#472f1d"/></g>')}
 <circle r="59" fill="#563620"/><circle r="50" fill="url(#wood)"/><circle r="35" fill="url(#blue)"/><path d="M-13 -19L18 -13L15 17L-18 15Z" fill="#e2b16c"/>
 <path d="M-22 -107L0 -124L22 -107V-66H-22Z" fill="url(#scarlet)" stroke="#651f12"/><path d="M0 -108L10 -90H-10Z" fill="#ffe7a9" stroke="none"/></g>
 <path d="M-20 -232L0 -210L20 -232" fill="#ac311f" stroke="none"/>
 <path d="M-70 -211L-70 -219H70V-211" fill="none" stroke-width="2" stroke="#a32d1c"/>
 </g>`);
}
function loom(){
 return drawing(`<g transform="translate(38 64)">
 <rect x="-18" y="0" width="385" height="353" fill="#4c3826"/>
 <rect x="-10" y="0" width="365" height="346" fill="url(#hatch)"/>
 ${many(4,i=>'<rect x="'+(i*82+6)+'" y="-11" width="76" height="360" fill="url(#scarlet)" stroke="#522d1b" rx="4"/>')}
 ${many(4,i=>'<rect x="-18" y="'+(i*82+7)+'" width="385" height="76" fill="url(#cotton)" stroke="#68391f" rx="4"/>')}
 ${many(2,i=>'<g transform="translate(0 '+(i*356-25)+')"><rect x="-28" y="-9" width="402" height="37" fill="url(#wood)" rx="5"/><path d="M-17 -8V27H-5V-8M352 -8V27H365V-8" fill="url(#blue)"/><path d="M-15 -1H366" stroke="#ffd08d" stroke-width="2"/></g>')}
 <g transform="translate(433 101)"><path d="M-13 -11 H157 V171 H-13Z" fill="url(#cotton)" stroke="#ab7244" stroke-width="1.7"/>
 <g fill="url(#scarlet)" stroke="#643117" stroke-width="1">${many(16,i=>'<rect x="'+(i%4*36)+'" y="'+(Math.floor(i/4)*36+7)+'" width="36" height="36" fill="'+(0x5a5a>>i&1?'url(#scarlet)':'url(#cotton)')+'"/>')}</g>
 <text x="72" y="-38" font-size="29" text-anchor="middle" fill="#922719" font-weight="bold" stroke="none">样　布</text>
 <path d="M-8 -17H146M-8 177H146" stroke="#a32d1c" stroke-width="2"/>
 </g></g>`);
}
function well(){
 return drawing(`<ellipse cx="249" cy="436" rx="213" ry="14" fill="url(#hatch)" stroke="none" opacity=".34"/>
 <path d="M82 341L138 60H178L128 341M326 341L371 62H406L380 341" fill="url(#wood)"/>
 <path d="M75 342L141 63M389 63L357 346" fill="none" stroke-width="5"/>
 <path d="M131 62L163 348H199L170 62M367 62L401 345H438L404 62" fill="url(#wood)"/>
 <ellipse cx="252" cy="307" rx="171" ry="68" fill="#9b693e"/>
 <ellipse cx="252" cy="307" rx="150" ry="52" fill="url(#blue)"/>
 <path d="M94 70H445" stroke-width="49"/><path d="M94 69H445" stroke="url(#wood)" stroke-width="41"/>
 <path d="M100 58H438" stroke="#ffcb7b" stroke-width="4"/>
 ${many(17,i=>'<path d="M'+(196+i*7)+' 44q-14 21 -1 51" fill="none" stroke-width="9"/><path d="M'+(196+i*7)+' 45q-14 21 -1 49" fill="none" stroke="#dcb17b" stroke-width="6"/>')}
 <path id="cable" d="M250 74V196" stroke-width="7"/><path id="cord" d="M248 74V196" stroke="#d59951" stroke-width="3"/><g id="pail">
 <path d="M202 5L250 -62L298 5" fill="none" stroke-width="5"/>
 <path d="M194 0Q250 -19 306 0L294 79Q250 98 206 79Z" fill="url(#wood)"/>
 <ellipse cx="250" cy="0" rx="56" ry="13" fill="#3d606a"/><path d="M201 -3Q227 4 256 -3T299 0" stroke="#b4d5d7" fill="none" stroke-width="3"/>
 ${many(6,i=>'<path d="M'+(202+i*19)+' 10L'+(211+i*15)+' 80" stroke-width="2"/>')}
 ${many(2,i=>'<path d="M'+(196+i*7)+' '+(14+i*47)+' q54 14 '+(108-i*14)+' 0" stroke-width="8" fill="none"/>')}
 </g>
 <path d="M81 308C96 392 408 401 423 308V404Q252 499 81 404Z" fill="url(#blue)"/>
 ${many(3,row=>many(6,i=>{const x=82+i*57,y=312+row*30; const a=Math.sin(i*Math.PI/6)*(73-8*row),b=Math.sin((i+1)*Math.PI/6)*(73-8*row);return '<path d="M'+x+' '+(y+a)+'l53 '+(b-a)+'v28l-54 '+(a-b)+'Z" fill="'+((i+row)%2?'#c3ad88':'#dfc799')+'" /><path d="M'+(x+1)+' '+(y+a+6)+'l45 '+(b-a)+'" stroke="#986838" stroke-width="2"/>'}))}
 <g transform="translate(483 151)">
 <path d="M-68 -83H-5V0" stroke-width="28" fill="none"/>
 <circle r="105" fill="none" stroke-width="22"/><circle r="105" fill="none" stroke="#a3602d" stroke-width="15"/>
 ${many(6,i=>'<g transform="rotate('+i*60+')"><path d="M-6 0V-100H6V0Z" fill="url(#wood)"/></g>')}
 <circle r="26" fill="#2a424c"/><circle r="15" fill="#d39953"/>
 <g id="handle"><circle cx="104" r="23" fill="#a82c19"/><circle cx="104" r="14" fill="#f5c686" stroke="#723819"/></g>
 </g>
 <g transform="translate(456 368)"><text x="0" y="-12" stroke="none" font-size="23" fill="#8b3522">绳劲</text><rect x="0" y="0" width="156" height="16" fill="#dfc8a2" stroke-width="2"/><rect x="112" width="43" height="15" fill="#b6472e" stroke="none"/><path id="strain" d="M-4 0L0 16L4 0Z" transform="translate(4 -6)"/></g>`);
}
function content(kind){
 const [spot,title,line,how,tip]=copy[kind];
 const art=kind==='well'?well():kind==='wood'?wheel():loom();
 const tools=kind==='well'?'<button id="lift">按住摇把</button><small>或按住空格</small>':
  kind==='wood'?'<button id="outside">敲左楔　←</button><button id="inside">敲右楔　→</button>':'点布面挑线　·　对照样布';
 return `<style>${style}</style><div class="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="topic">
 <div class="left"><div class="byline">槐树庄<i></i>${spot}</div><h2 id="topic">${title}</h2><p class="story">${line}</p><p class="rules">${how}</p>
 <p role="status" class="message">${tip}</p><div class="secondary"><button id="tips">讨个提示</button><button id="reset">重　来</button></div><button hidden class="accept" id="done">收好</button></div>
 <div class="seam"></div><div class="stage">${art}</div><div class="controls">${tools}</div><button class="leave" id="leave">离开 <i>×</i></button>
 </div></div>`;
}
const extra=`.stage button{position:absolute;width:77px;height:76px;box-shadow:inset -1px 1px 2px #36160944}
.stage button.red{background:repeating-linear-gradient(85deg,#9a2817 0 2px,#b84423 2px 4px);border-top:2px solid #f09a55;border-bottom:2px solid #612519}
.stage button span{opacity:.6;font-size:31px;color:#6a341d}
.stage button.red span{color:#ffe4ac}`;

const motion=`
.stage button:focus-visible,.stage button.hint{box-shadow:inset 0 0 0 5px #173f52,inset 0 0 0 9px #ffdf96;outline:none}
.stage button:focus-visible:after,.stage button.hint:after{content:"";position:absolute;inset:26px;border-radius:50%;background:#ffdb76;border:3px solid var(--ink)}
.stage button.hint{box-shadow:inset 0 0 0 5px #fca13b,inset 0 0 0 9px #371718}
.stage button.hint:after{background:#ffdb76}
.stage button:disabled{pointer-events:none}
#lift[aria-pressed=true]{background:#284a56}
.controls button.hint{outline:4px dashed #ffd28d;outline-offset:-7px}
.controls.won{color:var(--red);font-size:28px}
#rim,#hub,#handle{transform-origin:0 0}
.turn #rim,.turn #hub{transition:transform .29s cubic-bezier(.28,.94,.57,1.17)}
.turn .stage button{transition:filter .2s}
@media(hover:hover){.stage button:not(:disabled):hover{box-shadow:inset 0 0 0 4px #ffdc93,inset 0 0 0 8px #82441e}}
@media(prefers-reduced-motion:reduce){.turn #rim,.turn #hub{transition:none}}
`;
const fx=name=>window.sound?.fx?.(name);
window.startCraft=(root,kind,done,leave)=>{
 const host=document.createElement('div');
 host.className='craft-root';root.replaceChildren(host);
 const sh=host.attachShadow({mode:'open'});
 sh.innerHTML=content(kind)+'<style>'+extra+motion+'</style>';
 const $=x=>sh.querySelector(x),all=x=>[...sh.querySelectorAll(x)];
 const stage=$('.stage'),controls=$('.controls'),summary=$('.message'),accept=$('#done');
 const say=str=>{if(summary.textContent!==str)summary.textContent=str};
 let solved=false,closed=false,dispose=()=>{},key=()=>false,reset,hint,focus;
 function close(confirm){
   if(closed)return;
   closed=true;dispose();host.remove();
   if(confirm)done();else leave();
 }
 function win(result,detail,take){
   if(solved||closed)return;
   solved=true;dispose();fx('discover');say(result);
   controls.classList.add('won');controls.textContent=detail;
   $('.secondary').hidden=true;
   accept.hidden=false;accept.textContent=take+'　→';
   accept.focus({preventScroll:true});
 }
 $('#leave').onclick=()=>close(false);
 accept.onclick=()=>close(true);
 $('#tips').onclick=()=>{if(!solved){fx('page');hint()}};
 $('#reset').onclick=()=>{if(!solved){fx('page');reset();focus()}};
 const sheet=$('.sheet');
 sh.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();if(!e.repeat)close(false);return}
   if(e.key==='Tab'){
     const buttons=all('button:not([disabled])').filter(el=>el.offsetWidth);
     const i=buttons.indexOf(sh.activeElement),n=buttons.length;
     e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+n)%n]?.focus({preventScroll:true});return;
   }
   if(!solved&&key(e))e.preventDefault();
   if(e.repeat&&['Enter',' '].includes(e.key))e.preventDefault();
 });
 sh.addEventListener('keyup',e=>{e.stopPropagation();if(!solved&&key(e))e.preventDefault()});
 if(kind==='well'){
   const lift=$('#lift'),handle=$('#handle'),pail=$('#pail'),cable=$('#cable'),cord=$('#cord'),strain=$('#strain');
   const spokes=[...handle.parentElement.querySelectorAll('g[transform]')];
   stage.style.cursor='grab';
   let frame=0,lastTime=0,progress,tension,held,locked,slips,grip,noPull,turns,grace;
   function paint(){
     const y=252-Math.round(progress*112);
     pail.setAttribute('transform','translate(0 '+y+')');
     cable.setAttribute('d','M250 74V'+(y-56));
     cord.setAttribute('d','M248 74V'+(y-56));
     strain.setAttribute('transform','translate('+(4+148*tension)+' -5)');
     strain.style.fill=tension>.7?'#af2812':'#15222e';
     handle.style.transform='rotate('+turns+'deg)';
     spokes.forEach((el,i)=>el.setAttribute('transform','rotate('+(turns+i*60)+')'));
     lift.setAttribute('aria-pressed',String(held));
     if(locked){say('绳子打滑了。先松手，等指针退回去再摇。');return}
     if(grace)return;
     const percent=Math.floor(progress*100);
     say(tension>.7?'绳子紧了，松手！　'+percent+'%':
       progress>0?'已提起 '+percent+'%　'+(held?'留意绳劲。':'可以再摇了。'):copy.well[4]);
   }
   function release(){
     held=false;locked=false;grip=null;stage.style.cursor='grab';noPull=0;
   }
   function stop(){
     cancelAnimationFrame(frame);frame=0;release();
     window.removeEventListener('blur',release);
     document.removeEventListener('visibilitychange',release);
   }
   function tick(t){
     if(!host.isConnected){stop();return}
     const dt=Math.min(.07,Math.max(0,(t-lastTime)/1000));lastTime=t;
     if(!locked){
       const amount=held?dt:Math.min(noPull,dt*1.3);
       if(amount>0){
         noPull=Math.max(0,noPull-amount);
         const before=Math.floor(progress*7);
         progress=Math.min(1,progress+amount*.32);
         turns+=amount*218;
         tension=Math.min(1,tension+amount*(.63-Math.min(.28,.07*slips)));
         if(Math.floor(progress*7)>before)fx('rope');
         if(progress>=1){
           paint();win('壶塞按紧了，一滴水也没洒。','井水装好了。','带上水壶');return;
         }
         if(tension>=1){
           slips++;locked=true;noPull=0;fx('wrong');progress=Math.max(.1,progress-.12);turns-=70;
         }
       }else tension=Math.max(0,tension-dt*1.08);
     }
     if(!held&&locked)locked=false;
     paint();
     frame=(held||noPull>0||tension>0)&&(!locked||!held)?requestAnimationFrame(tick):0;
   }
   function run(){if(!frame&&!closed&&!solved){lastTime=performance.now();frame=requestAnimationFrame(tick)}}
   function hold(){grace=false;held=true;run()}
   function rest(){release();run()}
   lift.onpointerdown=e=>{
     if(e.button!==0)return;
     lift.setPointerCapture(e.pointerId);hold();
   };
   lift.onpointerup=lift.onlostpointercapture=lift.onpointercancel=rest;
   lift.oncontextmenu=()=>false;
   key=e=>{
     if(e.code!=='Space'&&e.code!=='Enter')return false;
     if(sh.activeElement!==lift)return false;
     if(e.type==='keyup')rest();else if(!e.repeat)hold();return true;
   };
   function angle(e){
     const r=stage.getBoundingClientRect(),rotated=document.getElementById('stage')?.getBoundingClientRect();
     const flip=rotated?rotated.height>rotated.width:r.height>r.width;
     const x=flip?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;
     const y=flip?(r.right-e.clientX)/r.width:(e.clientY-r.top)/r.height;
     return Math.atan2(y*466-151,x*640-483);
   }
   stage.onpointerdown=e=>{
     if(solved||e.button!==0)return;
     grace=false;stage.setPointerCapture(e.pointerId);grip=angle(e);stage.style.cursor='grabbing';
   };
   stage.onpointermove=e=>{
     if(solved||grip===null||locked)return;
     const a=angle(e),delta=Math.atan2(Math.sin(a-grip),Math.cos(a-grip));
     grip=a;
     if(delta>.002){noPull=Math.min(.64,noPull+delta*.285);run()}
   };
   stage.onpointerup=stage.onpointercancel=()=>{grip=null;stage.style.cursor='grab';locked=false;run()};
   window.addEventListener('blur',release);document.addEventListener('visibilitychange',release);
   lift.onblur=rest;
   dispose=stop;
   reset=()=>{
     release();progress=tension=slips=turns=0;grace=false;paint();
   };
   hint=()=>{rest();grace=true;say('摇一息，松一息。约一秒便松手，绳劲回落后再按。')};
   focus=()=>lift.focus({preventScroll:true});
 }else if(kind==='wood'){
   const out=$('#rim'),hub=$('#hub'),a=$('#outside'),b=$('#inside');
   let rim,inner,steps;
   const mod=n=>((n%8)+8)%8;
   function paint(){
     out.style.transform='rotate('+rim*45+'deg)';
     hub.style.transform='rotate('+inner*45+'deg)';
     a.classList.remove('hint');b.classList.remove('hint');
     if(!mod(rim)&&!mod(inner)){
       win('外圈与轮毂咬住了。','独轮车又能稳稳地走了。','收好车轮');return;
     }
     if(steps<1)say(copy.wood[4]);
     else if(steps%10===0)hint();
     else say('距顶端还差　外榫 '+mod(-rim)+' 格　内榫 '+mod(-inner)+' 格。');
   }
   function hit(right){
     if(solved)return;
     sheet.classList.add('turn');
     rim+=right?-1:1;inner+=right?2:1;steps++;fx('rope');paint();
   }
   a.onclick=()=>hit(false);b.onclick=()=>hit(true);
   key=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.code))return false;
     if(e.type==='keydown'&&!e.repeat)hit(e.code==='ArrowRight');
     return true;
   };
   reset=()=>{sheet.classList.remove('turn');rim=2;inner=6;steps=0;paint()};
   hint=()=>{
     // 行列式为 3，与 8 互素，因此任选一个状态都可以精确回到榫口。
     for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(!mod(rim+i-j)&&!mod(inner+i+2*j)){
       (i?a:b).classList.add('hint');
       say('还要敲左楔 '+i+' 下，右楔 '+j+' 下。先后不限。');return;
     }
   };
   focus=()=>a.focus({preventScroll:true});
 }else{
   const target=0x5a5a,pattern=[3,7,14,12],mask=i=>pattern[i%4]<<((i>>2)*4);
   let cloth,steps,current;
   const cells=Array.from({length:16},(_,i)=>{
     const el=document.createElement('button');
     el.dataset.cell=i;
     el.style.left=(44+i%4*82)+'px';el.style.top=(71+(i>>2)*82)+'px';
     el.onclick=()=>{
       if(solved)return;
       current=i;cloth^=mask(i);steps++;fx('thread');paint();
     };
     el.onfocus=()=>{current=i};stage.append(el);return el;
   });
   function paint(){
     let good=0;
     cells.forEach((el,i)=>{
       const red=(cloth>>i)&1,match=((target>>i)&1)===red;
       if(match)good++;
       el.className=red?'red':'';
       el.setAttribute('aria-label','第'+((i>>2)+1)+'行第'+(i%4+1)+'列，'+(red?'红':'白')+'线在上，'+(match?'相符':'与样布不同'));
       el.disabled=cloth===target;
     });
     if(good===16){win('最后一根线压实了。','厚布垫织好了。','带上护垫');return}
     say('对上了 '+good+' 处，还差 '+(16-good)+' 处。');
     if(steps&&steps%12===0)hint();
   }
   hint=()=>{
     const diff=cloth^target;
     for(let row=0;row<4;row++){
       const missing=(diff>>(row*4))&15;
       if(!missing)continue;
       for(let bits=1;bits<16;bits++){
         if(((bits^(bits>>1)^(bits<<1))&15)!==missing)continue;
         const first=31-Math.clz32(bits&-bits);
         const name='第 '+(row+1)+' 行第 '+(first+1)+' 处';
         cells[4*row+first].classList.add('hint');say('试着挑起'+name+'。先织好这一行。');return;
       }
     }
   };
   function go(i){cells[i].focus({preventScroll:true})}
   key=e=>{
     const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.code];
     if(!delta)return false;
     if(e.type==='keydown'&&!e.repeat)go((current+delta+16)%16);
     return true;
   };
   reset=()=>{current=0;cloth=0xc663;steps=0;paint()};
   focus=()=>go(0);
 }
 reset();focus();
};
})();
