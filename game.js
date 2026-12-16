/* 淮海车辙 · 章节、输入和行进状态。无需服务器，所有资源均为相对路径。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stage = $('stage'), play = $('play'), sound = window.sound;
  const art = {}, ready = {};
  const group=id=> id==='load' ? ['load','bag'] : ['out','back'].includes(id) ? [id,id+'2'] : [id];
  function warm(name) {
    if(!ready[name]){
      const img=art[name]=new Image();
      img.decoding='async';
      img.src='art/'+name+'.webp';
      ready[name]=img.decode().then(()=>true,()=>img.naturalWidth>0);
    }
    return ready[name];
  }
  const preload=id=>Promise.all(group(id).map(warm));
  preload('cover');preload('prologue');
  const icons = {
    sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
    silent:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
    expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
    shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
    pause:'M8 5v14M16 5v14',
    arrow:'M3 12h17m-7-7 7 7-7 7',
    book:'M12 7C9 5 6 5 2 5v14q6-1 10 1 4-2 10-1V5q-6 0-10 2v13',
  };
  const icon = name => '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(e => e.innerHTML=icon(e.dataset.icon));
  function setting(id,name,label) {
    $(id).innerHTML=icon(name);
    $(id).setAttribute('aria-label',label);
    $(id).title=label;
  }
  let scale, portrait, muted=false, scene='cover', modal='', pending=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let s=null, last=0, toastTimer, journey, resume, task, afterDialog;
  const saveKey='huaihai.journey.v2';
  const chapters={load:'村口装车',out:'运粮上路',station:'粮站托付',map:'灯下认路',back:'夜路护送',rescue:'救护站',end:'万千车辙'};
  const currentStory=()=>({item:'rope',used:false,friend:false,boards:0,path:'',method:'',bumps:0,steady:0});
  function showResume() {
    $('resume').hidden=!resume;
    if(resume)$('resume').textContent='继续 · '+chapters[resume.id]+'　→';
  }
  try{
    const old=JSON.parse(localStorage.getItem(saveKey));
    if(old&&typeof old.id==='string'&&Object.hasOwn(chapters,old.id)&&old.journey){
      const checkpoints={out:[0,2361,3851,4620],back:[0,2651,3701,4620]};
      const j=old.journey;
      if((checkpoints[old.id]||[0]).includes(old.d)&&['rope','mitt'].includes(j.item)&&
          [0,3].includes(j.boards)&&['','ridge','grove'].includes(j.path)&&
          ['','bridge','rush','lift','bank'].includes(j.method)&&
          [j.used,j.friend].every(x=>typeof x==='boolean')&&
          [j.bumps,j.steady].every(x=>Number.isInteger(x)&&x>=0&&x<=24)){
        resume={id:old.id,d:old.d,journey:Object.fromEntries(Object.keys(currentStory()).map(k=>[k,j[k]]))};
      }
    }
  }catch {}
  showResume();
  function save(id,d=0) {
    resume={id,d,journey:{...journey}};
    try {localStorage.setItem(saveKey,JSON.stringify(resume))}catch{}
    showResume();
  }
  function finish(){
    resume=null;showResume();
    try {localStorage.removeItem(saveKey)}catch{}
  }
  const isRoad=()=> scene==='out'||scene==='back';
  const busy=()=>pending || modal || document.hidden;
  function fit() {
    const w=document.documentElement.clientWidth, h=document.documentElement.clientHeight;
    portrait=h>w;
    scale=Math.min(Math.max(w,h)/1440,Math.min(w,h)/810);
    stage.style.transform='translate(-50%,-50%) rotate('+(portrait?90:0)+'deg) scale('+scale+')';
  }
  function xy(e) {
    const {left,top,right}=stage.getBoundingClientRect();
    return portrait ? [(e.clientY-top)/scale,(right-e.clientX)/scale] :
      [(e.clientX-left)/scale,(e.clientY-top)/scale];
  }
  addEventListener('resize',fit); fit();
  function toast(str) {
    clearTimeout(toastTimer);
    $('toast').textContent=str; $('toast').hidden=false;
    toastTimer=setTimeout(()=>$('toast').hidden=true,2300);
  }
  function audioState() {
    sound.mute(muted);
    setting('soundBtn',muted?'silent':'sound',muted?'开启声音':'关闭声音');
  }
  $('soundBtn').onclick=()=>{muted=!muted;audioState();sound.unlock();sound.fx('tap')};
  function fullState() {
    const big=document.fullscreenElement;
    setting('full',big?'shrink':'expand',big?'退出全屏':'全屏');
    fit();
  }
  $('full').onclick=async()=>{
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {toast('请使用浏览器的全屏功能')}
  };
  document.addEventListener('fullscreenchange',fullState);
  // Pointer users can resume with Space immediately. Tab still selects each control.
  play.addEventListener('click',e=>{
    if(e.detail>0 && !modal && e.target.closest('nav button, #drive, #slow, #upper, #lower, #catch'))stage.focus({preventScroll:true});
  });
  audioState();fullState();
  document.addEventListener('pointerdown',()=>sound.unlock(),{once:true});

  function closePanel() {
    modal='';$('overlay').hidden=true;play.inert=false;
    sound.pause(document.hidden);stage.focus({preventScroll:true});last=performance.now();
  }
  function panel(id,title,words,actions,choice=false) {
    cancelInputs(); modal=id;
    play.inert=true;
    $('overlay').classList.toggle('encounter',id==='help');
    $('overlay').classList.toggle('choice',choice);
    $('overlay').hidden=false;
    $('question').textContent=title;
    $('description').textContent=words;
    $('choices').replaceChildren();
    for(const [label,run] of actions) {
      const btn=document.createElement('button');btn.textContent=label;
      btn.onclick=()=>{closePanel();sound.fx('tap');if(run)run()};
      $('choices').append(btn);
    }
    $('choices').firstElementChild.focus({preventScroll:true});
    if(id==='pause')sound.pause(true);
  }

  function book(page=0) {
    const notes=[
      ['一辆车，两趟路','一九四八年冬，淮海战役打响。乡亲们推着独轮车送粮、送衣，又把伤员接回后方。\n\n今天，车把交给你。路过泥沟时，别忘了看看身后还有多少辆车。'],
      ['推车人的手艺','把六袋粮分到车轮两侧，左右等重才能出发。按住推车，松开减速。看清路面，遇到碎石和薄冰可慢行，横在路上的断枝要换辙。\n\n键盘用空格推车，↑ ↓ 换辙，Shift 慢行。手机可点路面换辙。遇到费力的地方，等红针进入亮处再用力。'],
      ['竹竿上的地名','支前民工唐和恩走过一个地方，就在随身的竹竿上刻下地名。他用这样一根竹竿，记下了八十八个村镇。\n\n支前与竹竿的故事见江苏省档案馆提供的史料。主角、对白、路线与关卡为艺术创作。']
    ];
    const actions=[['合上手记']];
    if(page>0)actions.push(['上一页',()=>book(page-1)]);
    if(page+1<notes.length)actions.push(['下一页',()=>book(page+1)]);
    panel('note',...notes[page],actions);
  }
  $('note').onclick=()=>book();
  function pause() {
    if(modal||pending||scene==='cover'||scene==='end')return;
    const help=task?'等红针进入浅色区域再按空格或点红色按钮。每次没对上都会放宽一点。':
      isRoad()?'空格推车，Shift 慢行。按 ↑ ↓ 或点上辙、下辙换道。遇到两辙都有障碍的路段，提前松手，换成慢行。':'回到封面后，可从最近的路段或章节开头继续。';
    panel('pause','歇一歇',help,[['继续赶路'],['回到封面',()=>go('cover')]]);
  }
  $('pause').onclick=pause;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();cancelInputs()}
    sound.pause(document.hidden||modal==='pause');
  });
  addEventListener('blur',()=>cancelInputs());
  function lines(el,str){
    el.textContent=str;
    if(!reduced)el.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'none'}],{duration:380});
  }

  // 只解码当前和将要进入的画面，减轻打开封面时的网络竞争。
  const upcoming={cover:['prologue'],prologue:['load'],load:['out','help'],out:['work','station','help'],work:['out'],station:['map'],map:['back'],back:['rescue'],rescue:['end']};
  async function go(id,d=0){
    if(pending)return;
    pending=true;cancelInputs();sound.unlock();sound.drive(0,0);
    const delay=setTimeout(()=>$('curtain').hidden=false,260);
    let ok=(await preload(id)).every(Boolean);
    if(!ok){
      for(const name of group(id))if(!art[name].naturalWidth)delete ready[name];
      ok=(await preload(id)).every(Boolean);
    }
    clearTimeout(delay);$('curtain').hidden=true;
    if(!ok){
      pending=false;
      panel('error','画卷还未打开','图像没有载入，请检查网络或离线包的 art 文件夹。',[['重试',()=>go(id,d)],['回到封面',()=>go('cover')]]);
      return;
    }
    cancelInputs();scene=id;task=null;sound.scene(id);sound.weather(0);
    $('toast').hidden=$('balance').hidden=true;
    $('road').classList.remove('helping','blocked');
    $('pause').hidden=id==='cover'||id==='end';
    const current=isRoad()?'road':id;
    document.querySelectorAll('#play > section').forEach(el=>el.hidden=el.id!==current);
    if(id==='prologue'){
      $('send').hidden=false;$('pack').hidden=true;
      lines($('parting'),'“路上遇见走不动的，\n　记着搭把手。”\n\n娘替你拢紧了围巾。');
    }
    if(id==='load')resetLoad();
    if(isRoad())initRoad(id==='back',d);
    if(id==='work')window.startBridge($('work'),()=>{
      journey.boards=3;journey.method='bridge';go('out',3851);
    });
    if(id==='station')initStation();
    if(id==='map')window.startMap($('map'),path=>{
      journey.path=path;go('back');
    });
    if(id==='rescue'){
      afterDialog=0;
      $('stay').innerHTML='坐一会儿'+icon('arrow');
      lines($('hand'),'“大哥，你的手也冰凉。”\n\n他把你的两只手拢住，\n好半天没松开。');
    }
    if(id==='end')initEnd();
    if(chapters[id])save(id,d);
    if(!reduced)$(current).animate([{opacity:0},{opacity:1}],{duration:450,easing:'ease-out'});
    stage.focus({preventScroll:true});
    pending=false;last=performance.now();
    for(const next of upcoming[id]||[])preload(next);
  }
  function begin(){journey=currentStory();sound.fx('tap');go('prologue')}
  $('start').onclick=()=>{
    if(resume)panel('again','再走一趟？','新的一趟会替换上次留下的行程。',[['接着上次走',restore],['重新出发',begin]]);
    else begin();
  };
  function restore(){journey={...currentStory(),...resume.journey};go(resume.id,resume.d)}
  $('resume').onclick=restore;
  $('again').onclick=begin;
  $('home').onclick=()=>go('cover');
  $('send').onclick=()=>{
    sound.fx('cloth');$('send').hidden=true;
    lines($('parting'),'车把上还挂得下一件东西。\n\n麻绳能护住一次松动的粮袋，\n棉套夜里能多挡几回颠簸。');
    $('pack').hidden=false;
  };
  for(const key of ['rope','mitt'])$(key).onclick=()=>{
    journey.item=key;sound.fx(key==='rope'?'rope':'cloth');go('load');
  };
  $('stay').onclick=()=>{
    if(afterDialog++===0){
      sound.fx('cloth');
      lines($('hand'),journey.friend?'窗外有人喊你的名字。\n\n是你帮过的那位车夫。\n他把一碗热水塞给你。':'窗外的车轮又响了。\n\n“替我给乡亲们带句话，\n　就说我已经到了。”');
      $('stay').innerHTML='起身告别'+icon('arrow');
    }else go('end');
  };

  // 粮袋既可以拖动，也可以通过键盘或两次点击移到另一侧。
  const weights=[18,9,21,16,15,11], sides=[...document.querySelectorAll('.bed')];
  let placed, selected, drag, ignoreClick=false;
  function resetLoad() {placed=weights.map(()=>-1);selected=-1;drawLoad()}
  function drawLoad() {
    const totals=[0,0];
    for(const el of sides) el.querySelectorAll('img').forEach(e=>e.remove());
    const indices=weights.map((_,i)=>i).sort((a,b)=>weights[b]-weights[a]);
    indices.forEach(i=>{
      const w=weights[i];
      const side=placed[i], btn=$('cargo').children[i];
      btn.classList.toggle('on',side!==-1);
      btn.setAttribute('aria-pressed',selected===i);
      btn.setAttribute('aria-label',w+'斤，'+['待装','在左侧','在右侧'][side+1]);
      if(side===-1)return;
      const img=art.bag.cloneNode(); img.alt='';img.draggable=false;
      sides[side].append(img);totals[side]+=w;
    });
    sides.forEach((el,i)=>{
      el.firstElementChild.textContent=(i?'右':'左')+'　'+totals[i]+' 斤';
      el.classList.toggle('show',selected!==-1);
    });
    $('beam').style.transform='rotate('+Math.max(-8,Math.min(8,(totals[1]-totals[0])*.23))+'deg)';
    const done=!placed.includes(-1), balanced=done&&totals[0]===totals[1];
    $('repack').hidden=placed.every(v=>v===-1);
    $('depart').hidden=!balanced;
    $('loadHint').classList.toggle('alert',done||selected!==-1);
    $('loadHint').textContent=selected!==-1?(done?'再选另一侧的一袋，交换位置。':'已选 '+weights[selected]+' 斤 · 轻点车板放下'):
      balanced?'各四十五斤，车把齐了。':done?'还没放匀。点两袋粮交换位置。':'点粮袋，再点车板　·　可拖动';
  }
  function placeBag(side){
    if(selected===-1) {
      const i=placed.lastIndexOf(side);
      if(i===-1){$('loadHint').textContent='先从左边挑一袋粮。';return}
      placed[i]=-1;
    }else{
      if(placed[selected]!==side&&placed.filter(v=>v===side).length>=3){
        $('loadHint').textContent='这边满了，点另一袋粮交换。';return;
      }
      placed[selected]=side;selected=-1;
    }
    sound.fx('bag');drawLoad();
  }
  function stopDrag() {
    if(drag?.ghost)drag.ghost.remove();
    drag=null;
  }
  weights.forEach((w,i)=>{
    const b=document.createElement('button');
    b.className='bag';
    b.innerHTML='<img src="art/bag.webp" alt="" draggable="false"><span>'+w+' 斤</span>';
    b.onclick=()=>{
      if(ignoreClick)return;
      if(selected!==-1&&selected!==i&&placed[selected]!==placed[i]){
        [placed[selected],placed[i]]=[placed[i],placed[selected]];
        selected=-1;sound.fx('bag');drawLoad();return;
      }
      sound.fx('tap');selected=selected===i?-1:i;drawLoad();
    };
    b.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      b.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    b.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      if(!drag.ghost){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
        selected=i;drawLoad();drag.ghost=art.bag.cloneNode();drag.ghost.className='drag';stage.append(drag.ghost);
      }
      const [x,y]=xy(e);drag.ghost.style.left=x+'px';drag.ghost.style.top=y+'px';
    };
    b.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      if(drag.ghost){
        ignoreClick=true;setTimeout(()=>ignoreClick=false,0);
        const [x,y]=xy(e);
        if(y>=235&&y<=601&&x>=460&&x<=1290)placeBag(x<863?0:1);
      }
      stopDrag();
    };
    b.onpointercancel=stopDrag;$('cargo').append(b);
  });
  sides.forEach((btn,i)=>btn.onclick=()=>placeBag(i));
  $('repack').onclick=resetLoad;
  $('depart').onclick=()=>go('out');

  const context=$('world').getContext('2d',{alpha:false});
  const total=8400, inputs=new Map(), marker=document.querySelector('.track b');
  let mode='';
  function readInput(){
    mode='';
    for(const value of inputs.values())if(value==='slow'){mode='slow';break}else mode=value;
    for(const key of ['drive','slow'])$(key).classList.toggle('pressed',key===mode);
  }
  function cancelInputs(){
    inputs.clear();readInput();stopDrag();traceStart=null;
    if(s)s.v=0;
    sound.drive(0,0);
  }
  function press(key,value){
    if(!isRoad()||busy()||task)return;
    inputs.set(key,value);readInput();
  }
  const release=key=>{if(inputs.delete(key))readInput()};
  for(const name of ['slow','drive']){
    const el=$(name);
    el.onpointerdown=e=>{
      if(e.button!==0)return;
      el.setPointerCapture(e.pointerId);press(e.pointerId,name);
    };
    el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>release(e.pointerId);
    el.oncontextmenu=e=>e.preventDefault();
  }
  function pickLane(lane,initial=false){
    if(!initial&&(task||!isRoad()||busy()||s.target===lane))return;
    s.target=lane;
    $('upper').setAttribute('aria-pressed',lane===0);
    $('lower').setAttribute('aria-pressed',lane===1);
    if(!initial)sound.fx('turn');
  }
  $('upper').onclick=()=>pickLane(0);$('lower').onclick=()=>pickLane(1);
  $('world').onpointerdown=e=>{
    const y=xy(e)[1];
    if(y>530)pickLane(y>641?1:0);
    else pickLane(1-s.target);
  };
  // 坐标固定在去程路上。夜里换向，冻住的新车辙覆盖白天的一些路段。
  function obstacles(back){
    const list=[
      [1140,0,'rock'],[1820,1,'wood'],[2860,0,'ice'],[3460,1,'rock'],
      [5030,0,'rock'],[5710,1,'ice'],[6370,1,'ice'],[7010,1,'rock'],[7630,0,'wood']
    ];
    if(back)list.push([5720,0,'ice'],[2120,0,'ice']);
    else list.push([6400,0,'rock']);
    return list.map(([x,lane,kind])=>({x,lane,kind,done:false})).sort((a,b)=>back?b.x-a.x:a.x-b.x);
  }
  function initRoad(back,d){
    s={back,d,t:0,v:0,rough:0,hurt:0,lane:0,target:0,storm:0,
      assist:false,boards:journey.boards,detour:false,asked:d>=(back?3700:3850),
      helped:d>=2360,relit:d>=2650,hazards:obstacles(back),
      said:new Set(),until:0,stress:0,breaks:0,prior:-1,flash:0,rock:false,
      lastWind:-1,streak:0,started:d>0};
    if(back&&d>3700&&d<4600){s.assist=journey.method==='lift';s.detour=journey.method==='bank'}
    pickLane(0,true);
    $('road').classList.toggle('night',back);
    $('leg').textContent=back?'第四章　护送':'第二章　送粮';
    $('from').textContent=back?'粮站':'村口';
    $('to').textContent=back?'救护站':'粮站';
    $('wind').hidden=$('subtitle').hidden=true;
    $('foot').hidden=false;
    $('drive').classList.toggle('return',back);
    $('guide').textContent='空格推车　↑ ↓ 换辙　Shift 慢行';
    if(!back&&d===3851&&s.boards===3)say('built','后面的车夫扬起手：“谢谢啦，老乡！”');
    if(back&&d===0)say('route',journey.path==='grove'?'背风林里路窄，倒是挡住了大半风雪。':'风口路近。留神，别让灯灭了。',5);
    drawRoad();
  }
  function say(key,str,seconds=4){
    if(s.said.has(key))return;
    s.said.add(key);$('subtitle').hidden=false;lines($('subtitle'),str);s.until=s.t+seconds;
  }
  function feedback(str){
    s.flash=s.t+1.6;s.feedback=str;
  }
  function signpost(){
    const pos=s.back?total-s.d:s.d,dir=s.back?-1:1;
    if(!s.started)return s.back?'稳住车把，再送他回去。':'按住推车，换辙避障';
    if(s.blocked)return s.blocked.lane?'断枝挡路，换到上辙 ↑':'断枝挡路，换到下辙 ↓';
    if(s.assist)return '“我来拉，你扶稳！”';
    if(s.detour)return '沿着田埂，慢慢绕过去。';
    if(Math.abs(pos-4270)<400&&s.boards===3)return '木板稳稳地托住了车轮。';
    const next=s.hazards.find(h=>!h.done&&(h.x-pos)*dir>=-15&&(h.x-pos)*dir<610);
    if(next){
      const both=s.hazards.some(h=>h.lane!==next.lane&&Math.abs(h.x-next.x)<150);
      if(both)return '两道都有障碍　·　按住慢行';
      const kind={ice:'薄冰',wood:'断枝',rock:'碎石'}[next.kind];
      const track=next.lane?'下辙':'上辙';
      if(next.lane===s.target)return track+'有'+kind+'　·　换到'+(next.lane?'上辙 ↑':'下辙 ↓');
      return track+'有'+kind+'　·　沿当前车辙走';
    }
    if(s.t<s.flash)return s.feedback;
    if(s.d>7850)return s.back?'灯亮着，救护站就快到了。':'前面就是粮站。';
    if(s.back&&s.hurt>.36)return '他攥紧了被角。放慢些。';
    return s.back?'被角松了，呼吸也匀了。':'车轮压过雪，留下一道辙。';
  }
  function drawRoad(){
    window.paintRoad(context,art[scene],s,art[scene+'2']);
    const progress=Math.floor(s.d/total*100);
    if(s.prior!==progress){
      s.prior=progress;
      $('route').setAttribute('aria-valuenow',progress);
      $('fill').style.width=progress+'%';marker.style.left=(2.4*progress-6)+'px';
    }
    const msg=signpost();
    if($('feeling').textContent!==msg)$('feeling').textContent=msg;
    if(s.back){
      const wind=s.storm>.62?2:s.storm>.26?1:0;
      if(wind!==s.lastWind){
        s.lastWind=wind;$('wind').hidden=!wind;
        $('wind').textContent=wind===2?'风急 · 护灯':'风雪渐起';
      }
    }
  }

  // 协力要和同伴同时用力。动作与色带同步，错过时逐渐放宽窗口。
  function timing(name,verb,count,done){
    cancelInputs();$('subtitle').hidden=$('foot').hidden=true;
    $('balance').hidden=false;
    task={name,verb,count,done,hit:0,miss:0,phase:0,wait:0,at:0};
    $('catch').textContent=verb;
    $('catch').focus({preventScroll:true});
    prepareBeat();drawRoad();
  }
  function prepareBeat(){
    task.goal=[.61,.32,.73][task.hit%3];
    task.range=Math.min(.24,.136-.016*task.hit+.038*task.miss+(reduced ? .06:0));
    $('taskTitle').textContent=task.name+'　'+task.hit+' / '+task.count;
    $('taskLine').textContent='红针进入亮处时，点“'+task.verb+'”或按空格。';
    $('safe').style.left=(task.goal-task.range)*100+'%';
    $('safe').style.width=task.range*200+'%';
    task.phase=0;task.at=0;$('needle').style.transform='translateX(0)';
  }
  function catchBeat(){
    if(!task||busy()||task.wait)return;
    if(Math.abs(task.at-task.goal)<=task.range){
      task.hit++;sound.fx('correct');
      $('taskLine').textContent=task.hit===task.count?'稳住了！':'合上劲了，再来！';
      $('taskTitle').textContent=task.name+'　'+task.hit+' / '+task.count;
    } else{
      task.miss++; sound.fx('wrong');
      $('taskLine').textContent=task.at<task.goal?'还早，等一等再用力。':'过了，再找准一次。';
    }
    task.wait=.48;
  }
  $('catch').onclick=catchBeat;
  function beat(dt){
    if(task.wait){
      task.wait=Math.max(0,task.wait-dt);
      if(task.wait)return;
      if(task.hit<task.count){prepareBeat();return}
      const done=task.done;task=null;$('balance').hidden=true;$('foot').hidden=false;
      stage.focus({preventScroll:true});done();return;
    }
    task.phase+=dt*(reduced ? .56:.84+task.hit*.085)/(1+task.miss*.15);
    task.at=1-Math.abs(task.phase%2-1);
    $('needle').style.transform='translateX('+(496*task.at)+'px)';
  }
  function offerHelp(){
    s.helped=true;$('subtitle').hidden=true;
    const leave=()=>{say('away','你把路让开。身后又响起了推车的号子。');save('out',2361)};
    panel('help','身后的喊声','“搭把手吧！”\n一辆运粮车陷在雪里，\n车轮还在空转。',
      [['回身帮忙',()=>{$('road').classList.add('helping');timing('迎着号子推车','一起推',3,()=>{
        $('road').classList.remove('helping');
        journey.friend=true;say('met','“我姓周。回头见着我的灯，咱俩一块儿走！”',5);
        save('out',2361);
      })}],['让出车辙，先送粮',leave]],true);
  }
  function crossing(){
    s.asked=true;$('subtitle').hidden=true;
    if(!s.back){
      panel('ditch','前面有道泥沟','“咱们把木板接上，身后的车也能过去。要赶路，沿浅滩也能推过去。”',
        [['合力搭桥',()=>go('work')],['走浅滩',()=>{
          journey.method='rush';save('out',3851);say('rush','“踩稳了！浅滩这一截得慢慢推。”');
        }]],true);
    }else if(s.boards===3){
      say('again','沟边有人举着灯。月光下，白天铺的木板还在。',5);
    }else{
      const lift=()=>{s.assist=true;journey.method='lift';save('back',3701);say('lift','“一、二，起！”')};
      panel('return','又到了这道沟',journey.friend?'“是我，老周！”你帮过的车夫把灯挂上了车把，招呼你一起抬。':'一位乡亲提着灯赶来。要合力抬车过沟，还是绕走平缓的田埂？',
        [[journey.friend?'和老周一起抬':'一起抬车',()=>timing('抬车过沟','抬车',journey.friend?1:3,lift)],
         ['绕走田埂',()=>{s.detour=true;journey.method='bank';save('back',3701);say('bank','绕点路，能让他少颠一会儿。')}]],true);
    }
  }

  function storyBeats(){
    if(!s.back){
      if(s.d>190&&s.d<570)say('first','“到粮站得赶在天黑前。咱们走！”');
      if(s.d>1580&&s.d<1800)say('grain','车上的小米，是乡亲们一碗一碗凑来的。');
      if(s.d>4990&&s.d<5200)say('follow',s.boards?'回头望去，一辆接着一辆，车队过了沟。':'回头望去，后面一辆车还在沟边打转。',4.2);
      if(s.d>6870&&s.d<6990)say('station','暮色里，粮站的屋檐下挑起一盏灯笼。');
    }else{
      if(s.d>1100&&s.d<1480)say('tea','茶棚里有人迎出来，给灯添了油。');
      if(s.d>1930&&s.d<2120)say('quiet','“大哥，给你添麻烦了。”');
      if(s.d>3050&&s.d<3220)say('answer','“你闭眼歇会儿。到了，我叫你。”');
      if(s.d>5160&&s.d<5600)say('hometown','“听见这轮子响，我就想起我娘那辆车了。”');
      if(s.d>6760&&s.d<6900)say('mother','你摸摸脖子上的围巾，把车又放慢了些。');
      if(s.d>7660)say('light','“醒醒。你瞧，那盏灯是来接咱的。”');
    }
  }
  function passHazard(h){
    h.done=true;
    const bad=Math.abs(s.lane-h.lane)<.54&&s.v>.54;
    if(!bad){
      journey.steady++;
      if(++s.streak===3){feedback('连过三处险路，车身稳当。');s.streak=0}
      return;
    }
    journey.bumps++;s.streak=0;
    if(!s.back&&journey.item==='rope'&&!journey.used){
      journey.used=true;feedback('麻绳兜住了松动的粮袋。');sound.fx('rope');return;
    }
    s.stress+=h.kind==='wood'?1.25:1;
    if(s.stress>=(s.back&&journey.item==='mitt'?3:2)){
      s.stress=0;s.breaks++;
      if(s.back)timing('护住滑落的棉被','掖好',2,()=>{
        sound.fx('cloth');s.hurt=0;say('tuck'+s.breaks,'他攥着被角的手慢慢松开了。');
      });
      else timing('粮袋松了 · 重新收绳','拉紧',2,()=>{
        sound.fx('rope');say('rope'+s.breaks,'麻绳收紧了。下次见到两道都有石子，慢点推。');
      });
    }else feedback(s.back?(journey.item==='mitt'?'棉套垫住了车板，慢些走。':'他攥紧了被角，轻一些。'):'绳结晃松了，小心下一处。');
  }
  function stepRoad(dt){
    if(task){beat(dt);return}
    const back=s.back, grove=journey.path==='grove';
    let cap=1;
    if(s.detour)cap=.31;
    else if(s.assist)cap=.47;
    else if(back&&grove&&s.d<3500)cap=.78;
    const target=Math.min(cap,mode==='drive'?1:mode==='slow' ? .39:0);
    s.v+=Math.sign(target-s.v)*Math.min(Math.abs(target-s.v),dt*(target>s.v?1.6:2.8));
    s.t+=dt;
    if(s.t>=s.until&&!$('subtitle').hidden)$('subtitle').hidden=true;
    if(s.v)s.started=true;
    // 独轮车横向有惯性，不允许瞬间换辙。
    s.lane+=Math.sign(s.target-s.lane)*Math.min(dt*2.2,Math.abs(s.target-s.lane));
    // 枯枝横挡车轮，必须转到另一辙。速度低只能减少颠簸。
    const barrier=s.hazards.find(h=>h.kind==='wood'&&Math.abs(s.lane-h.lane)<.52&&
      (back?total-h.x:h.x)-s.d>0&&(back?total-h.x:h.x)-s.d<234);
    if(barrier){
      if(!s.blocked){
        s.blocked=barrier;$('road').classList.add('blocked');
        $('guide').textContent='换到另一道车辙，再往前走';sound.fx('bump');
      }
      s.v=0;return;
    }
    if(s.blocked){
      s.blocked=null;$('road').classList.remove('blocked');
      $('guide').textContent='空格推车　↑ ↓ 换辙　Shift 慢行';
    }
    s.d=Math.min(total,s.d+dt*s.v*(back?188:212));
    if(!back&&!s.helped&&s.d>=2360){
      s.d=2360;offerHelp();return;
    }
    if(back&&!s.relit&&s.d>=2650){
      s.relit=true;
      if(!grove){
        timing('风口 · 挡风护灯','拢住灯',journey.friend?2:3,()=>{
          sound.fx('lantern');save('back',2651);say('lit','灯芯又亮了，照出了雪底下的车辙。');
        });
        return;
      }else {save('back',2651);say('safe','大树替你们挡住了这阵北风。')}
    }
    const stop=back?3700:3850;
    if(!s.asked&&s.d>=stop){
      s.d=stop;crossing();if(modal)return;
    }
    if(s.d>=4620&&!s.passed){
      s.passed=true;save(scene,4620);
    }
    const pos=back?total-s.d:s.d;
    if(back&&pos<3840){s.assist=false;s.detour=false}
    const diff=s.d-2660;
    s.storm=back?Math.max(.06,1-Math.abs(diff)/1650)*(grove ? .38:1):.06;
    let impact=0;
    for(const h of s.hazards){
      const dx=(h.x-pos)*(back?-1:1);
      if(Math.abs(dx)<133&&Math.abs(s.lane-h.lane)<.54)impact=Math.max(impact,h.kind==='ice' ? .62:.88);
      if(!h.done&&dx<=0){
        if(dx< -20)h.done=true;
        else passHazard(h);
        if(task)return;
      }
    }
    if(Math.abs(pos-4270)<192&&!s.boards&&!s.detour&&!s.assist)impact=1;
    s.rough=impact*s.v;
    if(s.rough>.46&&!s.rock){sound.fx('bump');s.rock=true}
    if(!impact)s.rock=false;
    s.hurt=Math.max(0,Math.min(1,s.hurt+dt*(s.rough>.4?1.6:-.59)));
    storyBeats();
    if(s.d===total)go(back?'rescue':'station');
  }
  // 粮站的捆被顺序由车上的随身物件决定。先示范一遍，出错允许重看。
  let knots=[], answer=[], stitched=false, demo=-1, showNext=false;
  const loops=[...$('quilt').querySelectorAll('button')];
  const stationWords=str=>lines($('station').querySelector('.story'),str);
  function initStation(){
    demo=-1;stitched=false;showNext=false;
    knots=journey.item==='rope'?[0,2,1,3]:[1,3,0,2];
    $('quilt').hidden=$('reveal').hidden=true;
    stationWords('“老乡，粮食收到了。\n　回去这一路，能捎上\n　这位伤员吗？”');
    $('take').innerHTML='接过棉被'+icon('arrow');$('take').hidden=false;
  }
  function quiltDemo(){
    $('take').hidden=true;$('quilt').hidden=false;$('reveal').hidden=true;
    $('thread').setAttribute('points','');answer=[];demo=0;showNext=-1;
    loops.forEach(b=>{b.className='';b.disabled=true});
    stationWords('棉被得捆稳当。\n看清四个绳扣亮起的顺序，\n再照着系一遍。');
  }
  function lightKnot(index){
    loops.forEach((b,i)=>b.classList.toggle('lit',i===index));
  }
  function stepQuilt(dt){
    demo+=dt;
    const n=Math.floor((demo-.65)/.83);
    if(n<0)return;
    if(n>3){
      demo=-1;lightKnot(-1);loops.forEach(b=>b.disabled=false);
      $('reveal').hidden=false;stationWords('轮到你了。\n按方才的顺序点绳扣。');return;
    }
    if(n!==showNext){
      sound.fx('tap');showNext=n;lightKnot(knots[n]);
    }
  }
  let attempts=0;
  loops.forEach((btn,i)=>btn.onclick=()=>{
    if(demo>=0||stitched)return;
    if(i!==knots[answer.length]){
      attempts++;answer=[];sound.fx('wrong');$('thread').setAttribute('points','');
      loops.forEach(b=>b.className='');
      stationWords('绳头绕反了，从头再来。\n'+(attempts>=2?'顺序是 '+knots.map(n=>'一二三四'[n]).join('、')+'。':'不记得就再看一遍。'));
      return;
    }
    btn.classList.add('tied');answer.push(i);sound.fx('rope');
    $('thread').setAttribute('points',answer.map(a=>['86,111','316,39','387,165','195,219'][a]).join(' '));
    if(answer.length===4){
      sound.fx('cloth');stitched=true;$('reveal').hidden=true;$('take').hidden=false;
      stationWords('“车上铺好了。\n　我送他回去。”\n\n天黑了，先认一认路。');
      $('take').innerHTML='摊开路图'+icon('arrow');
    }
  });
  $('take').onclick=()=>{
    if(stitched){go('map');return}
    sound.fx('cloth');attempts=0;quiltDemo();
  };
  $('reveal').onclick=quiltDemo;

  let traceStart=null,traced=0,tracing=false;
  function initEnd(){
    traced=0;tracing=false;traceStart=null;
    $('end').querySelector('.story').hidden=false;$('trace').hidden=false;$('after').hidden=true;
    $('bamboo').style.setProperty('--amount','0%');$('bamboo').querySelector('strong').hidden=false;
    $('memory').innerText={
      bridge:'去时，你给乡亲们铺了路。\n回时，那座小桥托住了他。',
      lift:'去时，你独自推过了泥沟。\n回时，多了一双手帮你抬车。',
      bank:'去时，赶着把粮食送到。\n回时，为了他，你绕了远路。'
    }[journey.method]||'车轮碾过冬雪，身后是长长的队伍。';
  }
  function carve(p){
    if(p<=traced||traced>=1)return;
    traced=Math.min(1,p);
    $('bamboo').querySelector('strong').hidden=true;
    $('bamboo').style.setProperty('--amount',100*traced+'%');
    if(traced===1){
      tracing=false;traceStart=null;sound.fx('stamp');
      $('trace').hidden=true;$('end').querySelector('.story').hidden=true;
      $('after').hidden=false;finish();
    }
  }
  $('bamboo').onpointerdown=e=>{
    if(e.button!==0)return;
    traceStart=xy(e)[0];$('bamboo').setPointerCapture(e.pointerId);
  };
  $('bamboo').onpointermove=e=>{
    if(traceStart===null)return;
    carve((xy(e)[0]-traceStart)/406);
  };
  $('bamboo').onpointerup=()=>{traceStart=null;tracing=true};
  $('bamboo').onpointercancel=()=>traceStart=null;
  $('bamboo').onclick=()=>tracing=true;
  $('bamboo').oncontextmenu=e=>e.preventDefault();


  $('journal').onclick=()=>{
    const supply=journey.item==='rope'?(journey.used?'娘给的绳子兜住了粮袋。':'绳子带回家了，连结都没松。'):'把棉套垫在他身下，隔开了冷硬的车板。';
    const ally=journey.friend?'你帮老周推过陷车，他在救护站等你。':'你让出了车辙，身后的人接力推车。';
    const way=journey.path==='grove'?'夜里穿过背风林，树梢替你们挡住了风。':'风口几乎吹熄了油灯。你用手遮住灯芯，护着光过了坡。';
    panel('journal','这一路，你记得……',supply+'\n'+ally+'\n'+way+'\n\n去时送出的九十斤粮，还有平稳走过的'+journey.steady+'处路障，都记在这趟路上。',[['合上行记'],['支前史料',()=>book(2)]]);
  };

  const driveKeys={Space:'drive',ArrowRight:'drive',ArrowLeft:'drive',KeyD:'drive',KeyA:'drive',ShiftLeft:'slow',ShiftRight:'slow'};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(!e.repeat)sound.unlock();
    if(e.code==='Escape'){
      if(modal==='pause'||modal==='note'||modal==='journal')closePanel();else if(!modal)pause();
      return;
    }
    if(busy()){
      if(modal&&e.code==='Tab'){
        const options=[...$('choices').children],i=options.indexOf(document.activeElement);
        options[(i+(e.shiftKey?-1:1)+options.length)%options.length].focus();e.preventDefault();
      }
      if(e.repeat&&['Space','Enter'].includes(e.code))e.preventDefault();
      return;
    }
    if(e.repeat&&['Space','Enter'].includes(e.code)){e.preventDefault();return}
    if(!isRoad())return;
    if(task){
      if(e.code==='Space'){e.preventDefault();catchBeat()}
      return;
    }
    if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(e.code)){
      e.preventDefault();pickLane(['KeyW','ArrowUp'].includes(e.code)?0:1);return;
    }
    let intent=driveKeys[e.code];
    if(['Space','Enter'].includes(e.code)&&['slow','drive'].includes(e.target.id))intent=e.target.id;
    if(e.code==='Space'&&e.target.closest('nav,#upper,#lower'))return;
    if(intent){e.preventDefault();if(!e.repeat)press(e.code,intent)}
  });
  document.addEventListener('keyup',e=>release(e.code));
  function frame(now){
    const dt=Math.max(0,Math.min(.10,(now-last)/1000));last=now;
    if(!busy()){
      if(isRoad()){
        // 将长帧拆成小步，高刷新率下保留每一帧的位移，不把里程量化到固定帧率。
        const steps=Math.max(1,Math.ceil(dt*120));
        for(let i=0;i<steps&&!pending&&!modal;i++)stepRoad(dt/steps);
        if(!pending&&!modal&&!task){
          sound.drive(s.v,s.rough,s.d);sound.weather(s.storm);
          drawRoad();
        }
      }else if(scene==='station'&&demo>=0)stepQuilt(dt);
      else if(scene==='end'&&tracing)carve(traced+dt*.78);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
