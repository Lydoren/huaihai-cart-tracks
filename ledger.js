/* 淮海车辙 · 随行手记。纸张和随笔插图均在翻开时本地绘制。 */
(() => {
  'use strict';
  const style=`
  :host {position:absolute;inset:0;display:block;isolation:isolate;user-select:none;touch-action:none;-webkit-user-select:none;
    --ink:#1a2a33;--red:#a22e1d;color:var(--ink);font:24px KaiTi,STKaiti,"Kaiti SC",FangSong,serif}
  * {box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
  button {font:inherit;color:inherit;border:0;background:none;cursor:pointer;touch-action:none}
  button:focus-visible {outline:3px solid #196381;outline-offset:0}
  .brush,.row[aria-current] {clip-path:polygon(0 8%,4% 4%,11% 7%,14% 3%,40% 6%,57% 2%,81% 6%,97% 2%,100% 10%,99% 36%,100% 59%,99% 61%,100% 91%,92% 97%,56% 94%,29% 98%,10% 94%,1% 99%,0 95%,1% 71%,0 65%,1% 25%)}
  .brush:focus-visible,.row[aria-current]:focus-visible {outline:3px solid #ffce6e;outline-offset:-7px}
  @media(hover:hover){.row:not([aria-current]):hover,.arrow:hover{color:var(--red);background:#ae582619}.brush:hover{background:var(--red)}}
  .back,.sheets,.paper,.paper::after,.gutter,.seam,.ribbon,.title,.heading,.goal,.track,.tabs,.detail,.foot {position:absolute}
  .back{left:83px;top:60px;width:1274px;height:705px;background:#1c303a;box-shadow:0 16px 55px #061627c9,0 0 0 4px #876539,inset 0 0 0 5px #10222d}
  .sheets{left:99px;top:62px;width:1242px;height:685px;background:#e7c690;box-shadow:0 4px #997748,0 6px #e2bf8c,0 8px #ae905e}
  .paper{left:102px;top:55px;width:1236px;height:686px;background:radial-gradient(100% 70% at 50% 50%,#fff3d8,#f8e6c5 66%,#edcd98);box-shadow:0 1px 4px #744321}
  .paper{outline:1px solid #af835099;outline-offset:-18px}
  .gutter{left:642px;top:55px;width:156px;height:686px;background:linear-gradient(90deg,transparent,#a8702e11 14%,#8f59242b 34%,#6e432652 46%,#3a1f1680 50%,#fff6d577 51%,#95662c35 54%,#fff7d5a6 70%,transparent)}
  .seam{left:715px;width:10px;height:39px;border:2px solid #573b2c77;border-left-color:#f7e8c7;border-top:0;border-bottom:0;border-radius:49%;transform:rotate(-4deg)}
  .ribbon{left:1226px;top:51px;width:44px;height:89px;background:linear-gradient(100deg,#a92318,#c34128,#921907);clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%)}
  .title{left:155px;top:108px;width:508px;height:82px;line-height:65px;color:var(--red);font-size:50px;letter-spacing:4px;border-bottom:4px double #ab7746}
  .heading{left:425px;top:113px;width:239px;height:65px;line-height:65px;text-align:right;letter-spacing:3px}
  .goal{display:flex;align-items:center;left:157px;top:198px;width:505px;height:83px;line-height:1.5;font-weight:bold}
  .track{display:flex;align-items:center;justify-content:space-between;left:157px;top:285px;width:506px;height:44px}
  .track b{color:var(--red);letter-spacing:3px}
  .track small{font-size:22px}
  .tabs{left:148px;top:335px;width:524px}
  .row{display:grid;width:524px;height:59px;margin-bottom:1px;grid-template-columns:103px 309px 112px;align-items:center;border-bottom:1px solid #b383504d}
  .row[aria-current]{background:var(--red);color:#fff1d1;border-bottom-color:transparent}
  .row span{padding-right:7px}
  .row strong{text-align:left;letter-spacing:2px;white-space:nowrap}
  .row small{font-size:22px;letter-spacing:2px;text-align:right;padding-right:23px}
  .detail{left:780px;top:103px;width:506px;transform-origin:-60px 0}
  .place{color:var(--red);letter-spacing:3px;font-weight:bold;height:38px;line-height:38px;max-width:440px}
  .topic{margin-top:7px;height:54px;line-height:54px;letter-spacing:3px}
  .print{display:block;width:480px;height:180px;margin:3px 6px 12px}
  .unknown{opacity:.51;filter:sepia(.48)}
  .story{height:155px;line-height:1.46;overflow-wrap:anywhere}
  .effect{display:flex;align-items:center;margin-top:6px;height:72px;border-top:1px dashed #a22e1d88;color:var(--red);padding-top:5px;font-weight:bold;line-height:1.4}
  .foot{left:778px;top:637px;width:510px;height:61px;display:flex;align-items:center;gap:0;font-size:27px;font-weight:bold}
  .arrow{height:65px;width:76px}
  .page{text-align:center;width:103px}
  .brush{color:#fff1d1;background:var(--ink);width:208px;height:61px;margin-left:auto;font-size:25px;letter-spacing:3px}
  .heading,.topic,.place{white-space:nowrap}
  @media not all and (prefers-reduced-motion: reduce) {
    .cover{animation:enter .23s ease-out}
    @keyframes enter{from{opacity:.2;transform:translateY(10px)}}
    button:active{filter:brightness(.8)}
  }
  .cover{width:1440px;height:810px}
  `;
  function paper(canvas){
    let seed=1777;
    const rng=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
    const c=canvas.getContext('2d');
    for(let i=0;i<49000;i++){
      c.fillStyle=i%2?'#71461910':'#fffef872';
      c.fillRect(rng()*1236,rng()*686,rng()*3+.35,rng()*1+.2);
    }
  }
  function inkprint(canvas,kind){
    canvas.width=960;canvas.height=360;
    const c=canvas.getContext('2d');
    c.scale(2,2); c.lineCap='round'; c.lineJoin='round';
    const ink='#2e3030',paper='#f9e4b9',brown='#bc8052',red='#ab331d';
    function path(d,fill='',stroke=ink,width=2){
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
    }
    const line=(d,w=1.4,color=ink)=>path(d,'',color,w);
    const oval=(x,y,rx,ry,col,border=ink,w=2)=>path(`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0`,col,border,w);
    for(let i=0;i<27;i++){
      const x=50+(i*71)%286,y=132+(i*17)%26;
      line(`M${x} ${y}l${29+i%6*10} -1`,.6+i%5*.4);
    }
    if(kind==='sew'){
      // 笸箩与绒线
      oval(198,145,123,6,ink);
      oval(188,76,125,31,brown,ink,3);
      oval(188,77,118,24,ink);
      path('M83 91Q102 44 131 56L167 70L179 118H81Z',paper);
      for(let i=0;i<6;i++)line(`M${91+5*i} ${91-i*2}q7 -29 33 -31`,1);
      oval(168,68,40,36,red);
      for(let i=0;i<12;i++)line(`M${131+i*4} ${67-i%6*3}q16 -25 ${50-i*2} -26`,1.2,'#f2ba83');
      for(let i=0;i<8;i++)line(`M${157+i*3} 97q6 -31 ${41-i*2} -51`,1.5);
      path('M199 100L192 72L213 50L213 38L242 47L264 84L289 92L269 122Z',paper);
      line('M203 92L238 50L235 72L249 97M211 92L230 65M223 92L235 72M251 75L260 72');
      path('M238 110L288 14L292 11L291 17L242 111',ink);
      line('M277 92L333 34',2.5);
      oval(335,32,4,4,paper);
      path('M63 76C67 116 95 142 127 144Q190 157 251 140Q302 132 313 76C295 115 91 118 63 76Z',brown,ink,3);
      for(let i=0;i<32;i++){
        const a=(i-16)/16,x=190+a*120,y=108-a*a*23;
        line(`M${x} ${y}q${a*-5} 20 ${a*-31} ${41-a*a*9}`,i%3===0?2.6:1.1);
      }
      for(let i=0;i<6;i++)line(`M${70+i*6} ${87+i*8}C${99+i*6} ${119+i*8} ${283-i*6} ${119+i*8} ${307-i*6} ${87+i*8}`,1.5,i%2?ink:paper);
      line('M63 76C80 119 296 119 313 76',6);
      line('M63 74C80 115 296 115 313 74',2,paper);
      line('M178 71C230 57 153 139 226 145S319 104 365 134S413 146 444 122',4,red);
      c.translate(355,118);c.rotate(-.37);
      path('M-17 -50L18 -50L18 12H-17Z',red);
      for(let i=0;i<14;i++)line(`M-17 ${i*4-44}l35 -3`,1,i%3?ink:paper);
      oval(0,12,23,6,brown);
      oval(0,-50,23,6,paper);
      oval(0,-50,7,2,ink);
      return;
    }
    function steam(x,y){
      for(let i=0;i<3;i++)line(`M${x+i*15} ${y}q-17 -13 -5 -23t3 -22`,i%2?1.1:2.4,brown);
    }
    function bowl(x,y,w,full){
      c.save();c.translate(x,y);c.scale(w,w);
      path('M-22 32H22V43Q0 49 -22 43Z',brown);
      path('M-64 0Q-60 27 -30 36Q20 49 47 25Q60 14 64 0Z',paper);
      oval(0,0,64,14,brown);
      oval(0,0,59,10,full?'#e8ac4e':paper,ink,1.2);
      if(full)for(let i=0;i<24;i++)line(`M${-43+i*13%86} ${-5+i*17%10}l4 1`,.95);
      line('M-59 10Q0 34 59 10',4);
      for(let i=0;i<6;i++)line(`M${-53+i*5} ${14+i}l${15-i} ${16-i*.4}`,1.7);
      c.restore();
    }
    function light(x,y){
      c.save();c.translate(x,y);
      line('M-17 31Q-34 -1 0 0Q34 -1 17 31',3);
      path('M-32 97L-18 31L16 31L34 97Q5 118 -32 97Z','#efb04d',ink,3);
      path('M-9 94C-22 77 -4 67 -3 50Q13 67 10 90L4 95Z','#fff0c7',red,2.8);
      path('M-33 101L-29 89L-13 89L-9 80H9L13 89H29L33 101L28 109H-28Z',ink);
      line('M-25 96H11',2,paper);
      path('M-30 37L-11 21V12H11V21L30 37Z',ink);
      line('M-13 32L-6 24M-6 32L1 24',2,brown);
      for(const v of [-1,1]){
        c.scale(v,1);
        line('M19 28Q37 37 38 54L39 84L32 98M17 39L-22 87',3.4);
        line('M43 56L71 50M42 37L59 26M47 72L72 79',2.3,red);
        c.scale(v,1);
      }
      c.restore();
    }
    if(kind==='bowls'){
      path('M66 133L96 99L171 91L345 96L393 115L414 143L377 151L203 145L90 153Z',brown,ink,3);
      path('M66 133L96 99L171 91L345 96L394 115L358 129L144 125Z',paper);
      for(let i=0;i<17;i++)line(`M${110+i*15} ${136+(i%6)-9}l-9 16`,2);
      for(let i=0;i<4;i++)bowl(171+i*2,87-i*21,.89,false);
      bowl(293,85,.93,true);steam(275,67);
      line('M321 80L415 42M327 83L424 55',4);
    }else if(kind==='stove'){
      path('M108 144L125 77L253 78L348 93L351 141L230 153Z',brown,ink,3);
      path('M250 90L344 94L350 141L238 153Z',ink);
      line('M129 98L233 107M117 122L244 131M180 102L177 126M143 122L140 145M207 127L207 150',2);
      path('M266 140V125Q274 94 320 116L324 139Z',red,brown);
      path('M284 140Q269 129 286 119Q300 134 306 121Q321 141 304 140Z',paper,red);
      line('M308 142L404 157M278 143L360 164M310 140L417 149',5);
      path('M86 54Q115 107 251 96Q336 94 359 54Z',ink);
      oval(221,54,138,16,ink);
      oval(221,54,126,12,brown,paper,3);
      line('M79 58Q41 39 96 44M365 58Q392 39 345 44',5);
      line('M122 74Q156 88 217 88M161 83L144 78M120 69L158 80',1,paper);
      steam(155,47);steam(211,39);
      oval(274,54,26,6,paper);line('M299 51L374 10',6);
    }else if(kind==='tea'){
      path('M169 81Q131 -22 256 22Q294 38 283 89',brown,ink,8);
      line('M169 72Q138 -13 253 24Q291 34 284 86',2,paper);
      path('M136 82L102 71L75 47L58 52L89 100L147 125Z',brown,ink,3);
      line('M76 63L96 89L134 101',3,paper);
      path('M169 57Q82 74 133 137Q187 157 260 140Q331 124 287 78L264 56Z',brown,ink,3);
      for(let i=0;i<12;i++)line(`M${147+i*6} ${79+i*.7}q-18 30 5 ${54+i*.5}`,1.9,i>5?paper:ink);
      oval(215,56,61,11,paper);
      path('M163 56Q215 20 268 55Q220 69 163 56Z',ink);
      oval(215,39,12,6,red);
      bowl(340,111,.96,true);steam(333,93);steam(57,43);
    }else if(kind==='pine'){
      path('M85 141Q148 117 231 118L310 129L398 149Q219 143 91 151Z',paper);
      for(const [x,y,s] of [[130,128,.69],[332,135,.54],[218,147,1]]){
        c.save();c.translate(x,y);c.scale(s,s);
        path('M-7 0L-1 -129L9 0Z',brown);
        for(let i=0;i<4;i++){
          const a=30+i*11,h=-136+i*23;
          path(`M0 ${h}L${-a} ${h+42}L-8 ${h+35}L0 ${h+43}L14 ${h+39}L${a} ${h+42}Z`,ink);
          line(`M${-a+5} ${h+38}l${a-5} -28l${a-9} 26`,4,paper);
        }
        c.restore();
      }
      path('M204 118L233 112Q257 120 281 102L336 97L311 110L312 119Q292 110 265 125L236 127L209 138Z',red);
      line('M245 122L291 109',2,paper);
    }else if(kind==='wick'){
      light(234,36);
      line('M101 58L178 44M310 36L408 15M117 116L173 104M318 92L401 81M76 90L160 74M341 69L438 52',1.8);
    }else{
      path('M231 145L219 27L233 19L249 140Z',brown,ink,3);
      path('M226 25Q166 47 142 29L90 41L111 64L82 82Q128 62 164 74L230 63Z',paper);
      line('M102 52L142 44M173 41L148 36M116 61Q159 52 184 62');
      path('M164 91L339 71L382 87L343 106L166 125Z',brown,ink,3);
      line('M173 99L327 79M179 115L260 106',2,paper);
      line('M262 96L345 86L327 99M345 86L328 81',4,red);
      line('M269 132L292 116M268 137L314 127M179 145L159 130',2);
    }
  }

  window.openLedger=(root,data,done)=>{
    const entries=data.entries;
    if(!entries?.length){done();return}
    const n=entries.length;
    const mount=document.createElement('div');
    root.replaceChildren(mount);
    const shadow=mount.attachShadow({mode:'open'});
    const $=sel=>shadow.querySelector('.'+sel);
    shadow.innerHTML=`<style>${style}</style><div class="cover" role="dialog" aria-modal="true" aria-label="随行手记">
      <div aria-hidden="true">
        <div class="back"></div><div class="sheets"></div><canvas class="paper" width="1236" height="686"></canvas>
        <div class="gutter"></div>${Array.from({length:7},(_,i)=>'<div class="seam" style="top:'+(110+i*89)+'px"></div>').join('')}
        <div class="ribbon"></div>
      </div>
      <h2 class="title">随行手记</h2><p class="heading"></p><p class="goal"></p>
      <div class="track"><b>沿途足迹</b><small>已访 ${entries.filter(e=>e.found).length} / ${n}</small></div>
      <div class="tabs" role="group" aria-label="沿途足迹"></div>
      <div class="detail" aria-live="polite" aria-atomic="true">
        <p class="place"></p><h3 class="topic"></h3><canvas class="print" aria-hidden="true"></canvas>
        <p class="story"></p><p class="effect"></p>
      </div>
      <div class="foot">
        <button type="button" class="arrow prev" aria-label="上一页">←</button>
        <span class="page"></span>
        <button type="button" class="arrow next" aria-label="下一页">→</button>
        <button type="button" class="brush">合上手记</button>
      </div>
    </div>`;
    const book=$('cover');
    const size=(el,str,px)=>{
      el.textContent=str;
      el.style.fontSize=px+'px';
      while(px>16&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1))el.style.fontSize=--px+'px';
    };
    paper($('paper'));
    size($('heading'),data.heading,24);
    size($('goal'),data.goal,26);
    const rows=entries.map((entry,i)=>{
      const btn=document.createElement('button');
      btn.type='button';btn.className='row';
      btn.innerHTML=`<span>${'一二三四五六'[i]}</span><strong></strong><small>${entry.found?'已访':'寻访'} ›</small>`;
      btn.onclick=()=>select(i);
      $('tabs').append(btn);
      size(btn.querySelector('strong'),entry.title,27);
      return btn;
    });
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let selected=-1,anim=null,closed=false;
    function flip(){window.sound?.fx?.('page')}
    function select(i){
      const index=(i+n)%n;
      if(selected===index)return;
      const delta=selected<0?0:(i>selected?1:-1);
      selected=index;
      const entry=entries[index];
      rows.forEach((btn,j)=>{
        if(j===index)btn.setAttribute('aria-current','page');
        else btn.removeAttribute('aria-current');
      });
      size($('place'),[entry.place,entry.found?'沿途见闻':'寻访线索'].filter(Boolean).join('　·　'),22);
      size($('topic'),entry.title,42);
      inkprint($('print'),entry.kind);
      $('print').style.transform=entry.kind==='sign'?'scaleX(-1)':'';
      $('print').classList.toggle('unknown',!entry.found);
      size($('story'),entry.text,26);
      size($('effect'),entry.note||(entry.found?'':'路过时，停下车来看一看。'),23);
      $('page').textContent=(index+1)+' / '+n;
      if(!delta)return;
      flip();
      if(!reduced){
        anim?.cancel();
        anim=$('detail').animate([{opacity:.44,transform:'translateX('+(delta*13)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:175,easing:'ease-out'});
      }
    }
    let first=Number.isInteger(data.index)?data.index:0;
    if(!Number.isInteger(data.index))entries.forEach((e,i)=>{if(e.found)first=i});
    select(Math.max(0,Math.min(first,n-1)));
    const focus=el=>el.focus({preventScroll:true});
    const close=()=>{
      if(closed)return;
      closed=true;flip();
      mount.remove();done();
    };
    $('prev').onclick=()=>select(selected-1);
    $('next').onclick=()=>select(selected+1);
    $('brush').onclick=close;
    const buttons=[...book.querySelectorAll('button')];
    book.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();close();return}
      if(e.key==='Tab'){
        e.preventDefault();
        const k=buttons.indexOf(shadow.activeElement),len=buttons.length;
        focus(buttons[(k+(e.shiftKey?-1:1)+len)%len]);
        return;
      }
      const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
      if(!d&&!['Home','End'].includes(e.key))return;
      e.preventDefault();
      select(d?selected+d:e.key==='Home'?0:n-1);
      focus(rows[selected]);
    });
    // 竖持时舞台顺时针旋转，沿纸张的方向判断翻页手势。
    let start=null;
    book.addEventListener('pointerdown',e=>{
      if(e.button||e.target.closest('button'))return;
      e.preventDefault();
      start={id:e.pointerId,x:e.clientX,y:e.clientY};
      book.setPointerCapture(e.pointerId);
    });
    book.addEventListener('pointerup',e=>{
      if(e.pointerId!==start?.id)return;
      const {width,height}=book.getBoundingClientRect();
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      const [along,across]=height>width?[dy,-dx]:[dx,dy];
      start=null;
      if(Math.abs(along)>Math.max(width,height)*.065&&Math.abs(along)>Math.abs(across)*1.3)select(selected-Math.sign(along));
      if(!shadow.activeElement)focus(rows[selected]);
    });
    book.addEventListener('pointercancel',()=>start=null);
    focus($('brush'));
  };
})();
