// 《三针红线》　粮站灶房。调查记录与盛粥进度跟随行程存档。
(() => {
  'use strict';
  const skin=`
#pantry .story {display:block;width:370px}
#pantry .pStatus {position:absolute;left:74px;top:599px;width:369px;border-top:1px solid #f8d29766;padding:20px 0 0 4px;font-weight:bold;display:flex;gap:23px}
#pantry .pStatus span {min-width:144px}
#pantry [data-find] {position:absolute;scale:1;filter:none;outline:none;box-shadow:none}
#pantry [data-find=ledger] {left:587px;top:182px;width:465px;height:250px}
#pantry [data-find=sack] {left:521px;top:433px;width:591px;height:333px}
#pantry [data-find=pot] {left:1052px;top:88px;width:370px;height:248px;cursor:grab}
#pantry [data-find=pot]:active {cursor:grabbing}
#pantry [data-find=bowl] {left:1114px;top:472px;width:228px;height:196px}
#pantry .pDot {position:absolute;pointer-events:none;width:28px;height:28px;border-radius:50%;border:3px solid var(--ivory);background:var(--red);box-shadow:0 0 0 6px #451d177d,0 0 0 9px #fff0cf80;transition:scale .2s,background-color .25s}
#pantry .pDot:after {content:"";position:absolute;left:7px;top:7px;width:8px;height:8px;border-radius:50%;background:var(--ivory)}
#pantry .pDot:before {content:"";position:absolute;inset:-10px;border-radius:50%;border:2px solid #fff2cc;animation:pRing 2.6s ease-out infinite}
#pantry [data-find=ledger] .pDot {left:207px;top:107px}
#pantry [data-find=sack] .pDot {left:306px;top:132px}
#pantry [data-find=pot] .pDot {left:148px;top:98px}
#pantry [data-find=bowl] .pDot {left:98px;top:74px}
#pantry .pRead .pDot {background:#253945;box-shadow:0 0 0 4px #3b220b67}
#pantry .pRead .pDot:before {animation:none;display:none}
#pantry .pRead .pDot:after {left:7px;top:4px;width:6px;height:10px;transform:rotate(45deg);background:none;border-radius:0;border:solid var(--ivory);border-width:0 3px 3px 0}
#pantry [data-find]:focus-visible .pDot,#pantry .pTarget .pDot {scale:1.35;box-shadow:0 0 0 4px #442009,0 0 0 8px #ffcf6b}
@media(hover:hover){#pantry [data-find]:hover .pDot {scale:1.28}}
#pantry .pRead.pLadle .pDot,#pantry .pTarget .pDot {background:#b02f16}
#pantry .pInk {position:absolute;left:642px;top:255px;display:flex;gap:12px;font-size:25px;color:#38261cd9;font-weight:bold;line-height:1;transform-origin:0 0;transform:matrix(1,-.16,.42,1,0,0);pointer-events:none}
#pantry .pInk span {writing-mode:vertical-rl;white-space:nowrap;letter-spacing:5px;text-shadow:none}
#pantry .pInk span:first-child {color:#972d19;border:2px solid;height:65px;letter-spacing:2px;padding-top:4px}
#pantry .pFood {position:absolute;pointer-events:none;left:1126px;top:501px;width:200px;height:100px}
#pantry .pFood svg {position:absolute;left:26px;top:-106px;overflow:visible}
#pantry .pFood path {animation:pSteam 3s ease-in-out infinite;transform-origin:50% 100%}
#pantry .pFood path:nth-child(2){animation-delay:-1s}
#pantry .pFood path:nth-child(3){animation-delay:-2s}
#pantry .pFood:not([hidden])~[data-find=bowl] .pDot {left:167px;top:116px}
#pantry .pSpoon {position:absolute;left:0;top:0;width:185px;height:142px;pointer-events:none;z-index:2;filter:drop-shadow(0 8px 7px #27120488)}
#pantry .pChoose {display:flex;position:absolute;left:65px;top:519px;gap:6px}
#pantry .pChoose button {font-size:24px;width:191px;height:63px;letter-spacing:1px}
#pantry .pChoose .dark {background:#2f4d5f}
#pantry .pChoose:not([hidden])~.story {font-size:26px;line-height:37px}
#pantry .brush:focus-visible {filter:brightness(1.45);text-decoration:underline;text-underline-offset:6px}
#pantryGo {position:absolute;left:66px;top:668px;width:276px;height:70px}
@keyframes pRing {0%,20%{opacity:0;scale:1}35%{opacity:.67}80%,100%{opacity:0;scale:1.55}}
@keyframes pSteam {0%{opacity:0;transform:translate(0,26px) scaleY(.55)}35%,54%{opacity:.6}100%{opacity:0;transform:translate(-12px,-22px) scaleY(1.14)}}
`;
  // 给蓝边碗里的粥添上粒粒小米，仅在盛起时画一次。
  function millet(canvas){
    const c=canvas.getContext('2d');
    c.scale(2,2);
    const light=c.createRadialGradient(73,45,3,103,47,88);
    light.addColorStop(0,'#f9cc71');light.addColorStop(.76,'#e5a748');light.addColorStop(1,'#b76723');
    c.fillStyle=light;
    c.beginPath();c.ellipse(100,50,92,47,.01,0,2*Math.PI);c.fill();c.clip();
    let seed=1948;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<600;i++){
      const x=rand()*191+5,y=rand()*96+3;
      c.fillStyle='#aa5d1f99';
      c.beginPath();c.ellipse(x,y,2+rand()*2,2.6,rand()-.5,0,Math.PI*2);c.fill();
      c.fillStyle=rand()<.55?'#edb747':'#ffcf77';
      c.beginPath();c.ellipse(x+.4,y-1,2+rand(),2,0,0,Math.PI*2);c.fill();
      c.fillStyle='#fff1b5cc';c.fillRect(x-1,y-2,2,1.3);
    }
  }
  const objects=[
    ['ledger',1,'翻看收粮簿'],['sack',2,'摸摸米袋的针脚'],
    ['pot',4,'舀一勺热粥'],['bowl',8,'查看蓝边碗']
  ];
  window.startPantry=(root,journey,done,remember)=>{
    root.innerHTML=`
      <style>`+skin+`</style>
      <p class="chapter">第三章　粮站灶房</p><h2>三针红线</h2>
      <div class="pInk" hidden aria-hidden="true"><span>收讫</span><span>方禾</span><span>槐树庄</span></div>
      <div class="pFood" hidden aria-hidden="true">
        <canvas width="400" height="200" style="width:200px;height:100px"></canvas>
        <svg width="150" height="145" fill="none" stroke="#fff3d7" stroke-width="4" stroke-linecap="round">
          <path d="M35 143C10 116 62 103 35 74Q24 54 39 44"/>
          <path d="M77 138C108 100 55 98 79 62Q94 34 73 12"/>
          <path d="M115 146C98 123 143 98 119 77"/>
        </svg>
      </div>
      `+objects.map(([key])=>'<button type="button" data-find="'+key+'"><i class="pDot" aria-hidden="true"></i></button>').join('')+`
      <div class="pChoose" hidden>
        <button class="brush" data-soup="he">留给方禾</button>
        <button class="brush dark" data-soup="crew">留给接班车夫</button>
      </div>
      <p class="story" role="status"></p>
      <p class="pStatus"><span></span><b></b></p>
      <button id="pantryGo" class="brush" hidden>去见方禾　→</button>
      <svg class="pSpoon" hidden aria-hidden="true" viewBox="0 0 185 142">
        <path d="M65 110L169 18Q180 5 170 3L49 84Q13 72 4 106Q9 146 60 127Z" fill="#d68a38" stroke="#4d2c15" stroke-width="4"/>
        <path d="M20 96Q44 82 65 91L169 9M6 113Q31 145 63 119L81 101" fill="none" stroke="#704115" stroke-width="3"/>
        <ellipse cx="37" cy="104" rx="32" ry="16" fill="#ffcf69" stroke="#a9631b" stroke-width="4"/>
        <path d="M15 102h3m7 6h2m3-10h4m14 5h5m-14 7h6m9-13h4" stroke="#fff2bb" stroke-width="4"/>
      </svg>`;
    const $=s=>root.querySelector(s);
    const fx=name=>window.sound?.fx(name);
    const pot=$('[data-find=pot]'), bowl=$('[data-find=bowl]'), go=$('#pantryGo');
    const count=()=>Number(!!(journey.pantry&1))+Number(!!(journey.pantry&2));
    const found=()=>count()===2;
    const scooped=()=>!!(journey.pantry&4)&&!journey.soup;
    const joint='“槐树庄，足秤。”\n炊事员方禾签了字。\n\n袋底，三针红线都在。\n娘，咱们上一车的米，\n一粒也没漏。';
    const messages={
      entry:journey.stove?'九十斤粮，过秤入了库。\n“你是来找方禾的？\n　他受了伤，在隔壁。”\n\n那只补过的米袋在哪儿？':
        '九十斤粮，过秤入了库。\n掌勺的同志受了伤，\n灶上还温着一锅粥。\n\n那只补过的米袋在哪儿？',
      ledger:(journey.stove?'果然是方禾的名字。':'手指顺着竖格往下移。')+'\n槐树庄，上一车的米。\n过秤，分量正好。\n领米人，炊事员方禾。\n\n那只袋子还在吗？',
      sack:(journey.sew?'拇指一碰线头就认出了。\n那是娘教过你的收针法。':'翻过袋角，摸到个线结。\n一针、两针、三针。')+'\n\n是娘拿红线补的米袋！\n线头牢牢的，没松。\n谁收下了这袋米？',
      pot:'锅底还留着一圈炭火。\n舀起一勺，米熬开了花。\n\n点一下蓝边碗，\n也能把木勺拖过去。',
      bowl:'碗底粘着几粒小米。\n手指贴在碗沿，凉了。\n\n先从锅里舀一勺热粥吧。',
      full:'“方禾忙着给大家盛粥，\n　自己一口也没顾上。”\n\n接班的车夫刚进门。\n这碗热的，留给谁？',
      he:'你把碗搁在灶边。\n“劳驾，替我看着点。\n　这碗，给方禾留的。”',
      crew:'接班的车夫捧起了碗。\n“有多余的碗吗？\n　给里头那位也匀点。”'
    };
    const story=$('.story'), food=$('.pFood'), choices=$('.pChoose');
    let painted=false;
    function show(words){
      story.textContent=words;
      $('.pInk').hidden=!(journey.pantry&1);
      food.hidden=!journey.soup;
      if(!food.hidden&&!painted){millet($('canvas'));painted=true}
      choices.hidden=journey.soup!=='full';
      go.hidden=!found()||journey.soup==='full';
      $('.pStatus span').textContent=scooped()?'点碗盛粥':found()?'找到米袋了':'点亮处查找';
      $('.pStatus b').textContent='线索 '+count()+' / 2';
      for(const [key,bit,title] of objects){
        const el=$('[data-find='+key+']'), read=!!(journey.pantry&bit);
        el.classList.toggle('pRead',read);
        const name=key==='bowl'&&scooped()?'把粥盛进碗里':
          (key==='pot'||key==='bowl')&&journey.soup?'查看盛好的粥':title;
        el.setAttribute('aria-label',name+(read?'，已查看':''));
      }
      pot.classList.toggle('pLadle',scooped());
      bowl.classList.toggle('pTarget',scooped());
    }
    function look(key,bit){
      const first=!(journey.pantry&bit);
      journey.pantry|=bit;
      const serve=key==='bowl'&&scooped();
      if(serve)journey.soup='full';
      if(first||serve)remember();
      if(key==='ledger'||key==='sack'){
        fx(found()&&first?'discover':key==='ledger'?'page':'thread');
        show(found()?joint:messages[key]);
      }else{
        if(serve||key==='pot')window.sound?.landmark?.(serve?'water':'kitchen',.65,.1);
        else fx('tap');
        show(messages[journey.soup||key]);
      }
    }
    for(const [key,bit] of objects)$('[data-find='+key+']').onclick=e=>{
      if(key==='pot'&&dragged&&e.detail)return;
      look(key,bit);
    };
    for(const button of choices.children)button.onclick=()=>{
      if(journey.soup!=='full')return;
      journey.soup=button.dataset.soup;remember();
      fx('reply');show(messages[journey.soup]);
      (found()?go:$(journey.pantry&1?'[data-find=sack]':'[data-find=ledger]')).focus({preventScroll:true});
    };
    go.onclick=()=>{
      if(!found()||go.disabled)return;
      go.disabled=true;
      fx('tap');done();
    };
    // 锁定木勺的指针；同一组命中区域也适用于自动旋转的竖屏。
    const spoon=$('.pSpoon');
    let hand=null,dragged=false;
    pot.onpointerdown=e=>{
      if(e.button!==0||hand)return;
      dragged=false;
      if(journey.soup)return;
      hand={id:e.pointerId,x:e.clientX,y:e.clientY};
      pot.setPointerCapture(e.pointerId);
    };
    pot.onpointermove=e=>{
      if(hand?.id!==e.pointerId)return;
      if(!dragged&&Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<6)return;
      dragged=true;
      const {left,top,right,width,height}=root.getBoundingClientRect();
      const scale=Math.max(width,height)/1440;
      const x=(width>=height?e.clientX-left:e.clientY-top)/scale;
      const y=(width>=height?e.clientY-top:right-e.clientX)/scale;
      spoon.removeAttribute('hidden');
      spoon.style.transform='translate('+(x-37)+'px,'+(y-104)+'px)';
      bowl.classList.toggle('pTarget',inside(e));
    };
    function inside(e){
      const b=bowl.getBoundingClientRect();
      return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom;
    }
    function release(){
      hand=null;spoon.setAttribute('hidden','');
      bowl.classList.toggle('pTarget',scooped());
    }
    pot.onlostpointercapture=pot.onpointercancel=release;
    pot.onpointerup=e=>{
      if(hand?.id!==e.pointerId)return;
      release();
      if(!dragged)return;
      if(inside(e)){journey.pantry|=4;look('bowl',8)}
      else look('pot',4);
    };
    pot.oncontextmenu=()=>false;
    show(journey.soup==='full'?messages.full:found()?joint:scooped()?messages.pot:
      journey.pantry&1?messages.ledger:journey.pantry&2?messages.sack:
      messages[journey.soup]||messages.entry);
  };
})();
