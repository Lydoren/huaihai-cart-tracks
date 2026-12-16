/* 淮海车辙 · 合力搭桥 */
(() => {
  'use strict';
  function drawBridge(ctx, shape, lit, index) {
    // 150 × 150 的直板和弯板，沿木纹绘出刻线、接缝、铁钉和车辙。
    let seed=(index+1)*3211;
    function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
    const ink='#151f22';
    function line(coords,color,w){
      ctx.beginPath();ctx.moveTo(coords[0],coords[1]);
      for(let k=2;k<coords.length;k+=2)ctx.lineTo(coords[k],coords[k+1]);
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
    }
    function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
    function nail(x,y){
      dot(x,y+1,4.5,'#342118');dot(x,y,3.4,'#697170');dot(x+.5,y+.3,2.7,ink);
      line([x-2,y-1,x-.3,y-2,x+1,y-1.5],'#ffdc93',1.1);
    }
    function tie(x,y){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.08);
      for(let i=-1;i<=1;i++){
        const yy=i*4.4;
        line([-11,yy-1,10,yy,13,yy+1],ink,5.8);
        line([-11,yy-2,10,yy-.5,13,yy],'#b1874b',3.8);
        for(let j=-10;j<11;j+=4)line([j,yy-.5,j+1.9,yy-2.8],'#ffe6a6',1.1);
      }
      ctx.restore();
    }
    ctx.lineJoin='round';
    rect(1,1,148,148,ink);
    // 露在搭板下面的枕木。
    for(let i=0;i<6;i++){
      const y=3+24*i;
      rect(3,y,144,23,i%3===0?'#583820':'#5e4028');
      line([4,y+1,146,y+1],'#a56a38',1.6);
      for(let j=0;j<24;j++){
        const h=y+2+rand()*20,x=3+rand()*100;
        line([x,h,Math.min(x+rand()*53,146),h+rand()*2-1],j%3?'#151f2299':'#e4af5c60',rand()*1.5+.25);
      }
    }
    for(let i=0;i<4;i++){
      ctx.save();ctx.translate(75,75);ctx.rotate(i*Math.PI/2);ctx.translate(-75,-75);
      line([4,9,4,4,146,4,146,12],'#b98a4c',2.4);
      line([16,38,16,16,45,16],'#28201a',17);
      line([16,39,16,16,43,16],'#996735',12);
      line([12,39,12,11,45,11],'#cda16a',1.7);
      nail(16,16);tie(17,30);
      ctx.restore();
    }
    function route(color,w,offset=0){
      ctx.beginPath();
      ctx.moveTo(75+offset,-2);
      if(shape==='straight')ctx.lineTo(75+offset,152);
      else {ctx.lineTo(75+offset,75-offset);ctx.lineTo(152,75-offset)}
      ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
    }
    route('#141f22',93);route('#362113',87);route('#c48944',82);
    // 木板纵向轮廓和结疤随转动一起移动。
    for(let i=-2;i<=2;i++){
      route(['#9b622f','#d5974f','#bd7e3c','#d99a4f','#b36d35'][i+2],15.6,i*16);
      route('#422517',1.65,i*16-7.85);route('#f5bc68',1.45,i*16-6);
    }
    function striations(){
      for(let j=0;j<234;j++){
        const x=36+rand()*77,y=rand()*(shape==='straight'?150:Math.min(110,143-x));
        const h=Math.min(y+rand()*38+2,shape==='straight'?149:149-x);
        line([x,y,x+rand()*1.6-.8,(y+h)*.5,x+rand()-.5,h],j%3===0?'#ffdb8282':'#4c291281',.18+rand()*1.1);
      }
      for(let i=0;i<2;i++){
        const x=i===0?104:44,y=14+rand()*16;
        line([x,y-6,x-2,y-1,x-1,y+4,x,y+6,x+2,y+1,x+1,y-4,x,y-6],'#6b361d',1.2);
        line([x,y-3,x,y+3],'#6b361d',1.4);
      }
    }
    striations();
    if(shape!=='straight'){
      ctx.save();ctx.transform(0,-1,-1,0,150,150);striations();ctx.restore();
      line([35,115,115,35],'#4c2a16',2.1);
      line([36,116,116,36],'#ffd480',1.4);
    }
    // 抬高的木条和手凿的中央导槽。
    for(const offset of [-37,37]){
      route('#352516',4,offset);route('#fbd383',2.3,offset-1);
    }
    route('#543018',31);
    route('#16252a',26);
    route('#3b2516',20);
    route('#192a2d',17);
    if(lit) {
      route('#b94817',23);
      route('#ffe68b',13);
      route('#fff9d5',6);
    } else route('#926237',3.5);
    for(const x of [46,104]){
      nail(x,10);
      if(shape==='straight')nail(x,140);else nail(140,150-x);
    }
    if(!lit && shape==='corner')nail(111,39);
  }

  // 开口按上、右、下、左依次编码。直板的另一端相隔两格，弯板相隔一格。
  const initial = [1,0,3,1, 3,1,1,3, 2,2,2,1];
  const straight = i=>i===5||i===6;
  const modulus = i=>straight(i)?2:4;
  const opposite = d=>(d+2)%4;
  const ports = (i,angle)=>[angle%4,(angle+(straight(i)?2:1))%4];
  const neighbor = (i,d)=>{
    if((d===1&&i%4===3)||(d===3&&i%4===0))return -1;
    const n=i+[-4,1,4,-1][d];
    return n>=0&&n<12?n:-1;
  };

  // 逐块沿着车辙走。合法过桥只认左右两岸的接口，未使用的板可自由转动。
  function trace(angles) {
    const lit=new Set();
    let i=4,from=3;
    while(i!==-1&&!lit.has(i)){
      const pair=ports(i,angles[i]);
      if(!pair.includes(from))break;
      lit.add(i);
      const exit=pair[0]===from?pair[1]:pair[0];
      if(i===7&&exit===1)return {lit,joined:true};
      i=neighbor(i,exit);
      from=opposite(exit);
    }
    return {lit,joined:false};
  }

  // 提示另行搜索所有无环通路，优先保留玩家已搭对的前缀，再取转动次数最少的方案。
  const choices=[];
  function search(i,from,path) {
    if(i===-1||path.some(step=>step.i===i))return;
    for(let q=0;q<modulus(i);q++){
      const pair=ports(i,q);
      if(!pair.includes(from))continue;
      const exit=pair[0]===from?pair[1]:pair[0];
      const next=[...path,{i,q}];
      if(i===7&&exit===1)choices.push(next);
      else search(neighbor(i,exit),opposite(exit),next);
    }
  }
  search(4,3,[]);
  function nextMove(angles){
    const options=choices.map(route=>{
      const turns=route.map(({i,q})=>(q-angles[i]%modulus(i)+modulus(i))%modulus(i));
      const first=turns.findIndex(n=>n>0);
      return {first,i:route[first]?.i,turn:turns[first],cost:turns.reduce((a,b)=>a+b,0)};
    });
    return options.sort((a,b)=>b.first-a.first||a.cost-b.cost)[0];
  }

  // 在同一个元素再次进入时替换旧节点，事件处理随旧节点一并释放。
  window.startBridge=function startBridge(root,done){
    root.innerHTML=`
      <style>
        #work {font-family:KaiTi,STKaiti,"Kaiti SC",FangSong,serif;color:#182732;font-size:24px;font-weight:bold}
        #work .bw-grid {display:grid;position:absolute;left:244px;top:166px;grid-template-columns:repeat(4,150px);grid-template-rows:repeat(3,150px);background:#241c17;box-shadow:0 0 0 3px #241c17,0 0 0 5px #f1c585,0 0 0 9px #93562d,0 0 0 12px #132126,0 17px 20px 12px #091312ad}
        #work [data-plank] {position:relative;width:150px;height:150px;display:block;isolation:isolate;overflow:hidden;background:#181e21;border:0;outline:none;transition:none;scale:1;cursor:pointer}
        #work [data-plank] canvas {display:block;width:100%;height:100%;pointer-events:none;transition:transform .20s cubic-bezier(.3,.8,.28,1.05)}
        #work [data-plank]::after {content:"";position:absolute;inset:1px;pointer-events:none}
        #work [data-plank]:focus-visible::after {outline:5px solid #ffe0a0;outline-offset:-6px;box-shadow:inset 0 0 0 7px #182732}
        #work [data-plank].bw-next::after {outline:5px dashed #fff2bd;outline-offset:-7px;box-shadow:inset 0 0 0 8px #b33118;animation:bwFlash .85s ease-in-out alternate infinite}
        @keyframes bwFlash {to{box-shadow:inset 0 0 0 9px #ce3914,inset 0 0 28px 10px #ffe1ab}}
        @media(prefers-reduced-motion:reduce){#work [data-plank].bw-next::after{animation:none}#work [data-plank] canvas{transition:none}}
        #work .bw-sign,#work .bw-note,#work .bw-actions {position:absolute;display:flex;align-items:center}
        #work .bw-note {justify-content:flex-start;text-shadow:0 0 7px #fff4d7,0 0 9px #ffefd4;line-height:40px}
        #work .bw-sign {justify-content:center;background:#112832f5;color:#fff1d3;clip-path:var(--cut)}
        #work .bw-in {left:35px;top:357px;width:204px;height:68px;font-size:31px;letter-spacing:4px;background:#a02916}
        #work .bw-out {left:848px;top:361px;width:90px;height:60px;font-size:25px}
        #work .bw-post {position:absolute;top:386px;width:23px;height:10px;background:#fff0a3;box-shadow:0 0 0 4px #a94418;pointer-events:none}
        #work .bw-place {left:980px;top:106px;height:30px;color:#962a16;letter-spacing:5px}
        #work .bw-place::after {content:"";position:absolute;left:1px;top:47px;width:55px;height:2px;background:#9d2e1b}
        #work .bw-title {left:975px;top:170px;height:72px;font-size:60px;letter-spacing:5px}
        #work .bw-voice {left:979px;top:247px;height:79px;font-size:27px}
        #work .bw-guide {left:951px;top:346px;width:443px;height:97px;font-size:25px;line-height:34px;text-align:center}
        #work .bw-state {left:977px;top:459px;width:385px;height:59px;font-size:27px;letter-spacing:2px}
        #work .bw-actions {left:974px;top:540px;gap:21px}
        #work .bw-actions button {width:175px;height:64px;border:2px solid #182732;background:#ffefcee0;font-size:27px}
        #work #bridgePass {position:absolute;left:969px;top:625px;width:382px;height:76px;background:#a02916;color:#fff0cf;clip-path:var(--cut);font-size:30px}
        #work #bridgePass:disabled {background:#555951;color:#fff0cf}
        #work button:disabled {cursor:default;filter:none;scale:1}
        #work .bw-out.bw-ok {background:#a02916}
      </style>
      <div class="bw-grid" role="group" aria-label="三行四列木板，点按顺时针旋转九十度"></div>
      <span class="bw-in bw-sign">此岸　⟶</span>
      <span class="bw-out bw-sign">彼岸</span>
      <i class="bw-post" style="left:221px"></i>
      <i class="bw-post" style="left:844px" hidden></i>
      <p class="bw-place bw-note">支前路上</p>
      <h2 class="bw-title bw-note">合力搭桥</h2>
      <p class="bw-voice bw-note">“咱们多搭一块板，<br>　后头的车就少颠一下。”</p>
      <p class="bw-guide bw-sign" role="status"></p>
      <p class="bw-state bw-note" role="status"></p>
      <div class="bw-actions">
        <button type="button" id="bridgeReset" aria-label="重来">重　来</button>
        <button type="button" id="bridgeHint">提示一步</button>
      </div>
      <button type="button" id="bridgePass" aria-label="通车" disabled>通　车 ⟶</button>`;
    const find=selector=>root.querySelector(selector);
    const grid=find('.bw-grid'), pass=find('#bridgePass'), hint=find('#bridgeHint');
    const guide=find('.bw-guide'), status=find('.bw-state');
    const fx=event=>window.sound?.fx?.(event);
    const names=['上','右','下','左'];
    let angles=initial.slice(), state=trace(angles), handedOff=false;
    const tiles=angles.map((_,i)=>{
      const btn=document.createElement('button');
      btn.type='button';
      btn.dataset.plank=i;
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=300;
      canvas.setAttribute('aria-hidden','true');
      const ctx=canvas.getContext('2d');
      ctx.scale(2,2);
      btn.append(canvas);
      grid.append(btn);
      btn.onclick=()=>{
        if(handedOff)return;
        angles[i]++;
        const prev=state;
        update();
        fx(state.joined?'arrive':state.lit.size>prev.lit.size?'correct':'plank');
      };
      return {btn,canvas,ctx};
    });
    function update(){
      state=trace(angles);
      const {joined,lit}=state;
      tiles.forEach(({btn,canvas,ctx},i)=>{
        const hit=lit.has(i);
        const label='第'+(Math.floor(i/4)+1)+'行第'+(i%4+1)+'列，'+ports(i,angles[i]).map(d=>names[d]).join('接')+(hit?'，已接通':'，待接通');
        btn.setAttribute('aria-label',label);
        btn.classList.remove('bw-next');
        if(btn.dataset.lit!==String(hit)){
          btn.dataset.lit=String(hit);
          ctx.clearRect(0,0,150,150);
          drawBridge(ctx,straight(i)?'straight':'corner',hit,i);
        }
        canvas.style.transform='rotate('+angles[i]*90+'deg)';
      });
      find('.bw-out').classList.toggle('bw-ok',joined);
      root.querySelectorAll('.bw-post')[1].hidden=!joined;
      pass.disabled=!joined;
      hint.disabled=joined;
      status.textContent=joined?'两岸接通，车能过了。':'已接好 '+lit.size+' 段';
      guide.innerHTML=joined?'“都跟上，一辆接一辆，<br>慢慢过！”':'点木板转向，把金色车辙<br>从左岸接到右岸。';
    }
    find('#bridgeReset').onclick=()=>{
      if(handedOff)return;
      angles=initial.slice();update();fx('plank');
    };
    hint.onclick=()=>{
      if(state.joined||handedOff)return;
      const {i,turn}=nextMove(angles);
      tiles.forEach(({btn},n)=>btn.classList.toggle('bw-next',n===i));
      guide.innerHTML='第 '+(Math.floor(i/4)+1)+' 行第 '+(i%4+1)+' 列的木板<br>再点 '+turn+' 次。';
      tiles[i].btn.focus({preventScroll:true});
      fx('plank');
    };
    pass.onclick=()=>{
      if(handedOff||!trace(angles).joined)return;
      handedOff=true;
      pass.disabled=true;
      fx('correct');
      done();
    };
    update();
  };
})();
