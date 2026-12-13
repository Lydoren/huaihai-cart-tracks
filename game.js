/* 淮海车辙 · 章节、输入和行进状态。无需服务器，所有资源均为相对路径。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stage = $('stage'), play = $('play'), sound = window.sound;
  const art = {}, ready = {};
  for (const id of ['cover','load','bag','out','out2','station','back','back2','end']) {
    const img = art[id] = new Image();
    img.src = 'art/' + id + '.webp';
    ready[id] = img.decode().then(() => true, () => img.naturalWidth > 0);
  }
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
  let boards=0, route='', s=null, last=0, toastTimer;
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
    if(e.detail>0 && !modal && e.target.closest('nav button, #drive, #slow'))stage.focus({preventScroll:true});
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
    if(id==='pause') sound.pause(true);
  }
  $('note').onclick=()=>panel('note','支前手记',
    '一九四八年冬，淮海战役打响。乡亲们推着独轮车，把粮食送往前线，又把伤员接回后方。\n\n你将跟着这支队伍走一个来回。去时，记住那道泥沟。回程，留意他攥着被角的手。',[['合上手记']]);
  function pause() {
    if(modal||pending||scene==='cover'||scene==='end')return;
    panel('pause','歇一歇','来时的路还在。等你握稳车把，我们就走。',
      [['继续赶路'],['回到封面',()=>go('cover')]]);
  }
  $('pause').onclick=pause;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {pause();cancelInputs()}
    sound.pause(document.hidden||modal==='pause');
  });
  addEventListener('blur',()=>cancelInputs());

  async function go(id) {
    if(pending)return;
    pending=true;cancelInputs();sound.unlock();sound.drive(0,0);
    const files=[id];
    if(id==='load')files.push('bag');
    if(id==='out'||id==='back')files.push(id+'2');
    const delay=setTimeout(()=>$('curtain').hidden=false,160);
    const ok=(await Promise.all(files.map(k=>ready[k]))).every(Boolean);
    clearTimeout(delay);$('curtain').hidden=true;
    if(!ok){
      pending=false;
      panel('error','画卷未能打开','请检查 art 文件夹是否完整，再重新载入。',[['重新载入',()=>location.reload()]]);
      return;
    }
    cancelInputs();scene=id; sound.scene(id);
    $('toast').hidden=true;
    $('pause').hidden=id==='cover'||id==='end';
    const current=isRoad()?'road':id;
    document.querySelectorAll('section').forEach(el=>el.hidden=el.id!==current);
    if(id==='load'){boards=0;route='';resetLoad()}
    if(isRoad())initRoad(id==='back');
    if(id==='station')initStation();
    if(id==='end')initEnd();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $(current).animate([{opacity:0},{opacity:1}],{duration:430,easing:'ease-out'});
    }
    stage.focus({preventScroll:true});
    pending=false;last=performance.now();
  }
  $('start').onclick=$('again').onclick=()=>{sound.fx('tap');go('load')};
  $('home').onclick=()=>go('cover');

  // 粮袋既可以拖动，也可以通过键盘或两次点击移到另一侧。
  const weights=[20,10,15,25], sides=[...document.querySelectorAll('.bed')];
  let placed, selected, drag, ignoreClick=false;
  function resetLoad() {placed=[-1,-1,-1,-1];selected=-1;drawLoad()}
  function drawLoad() {
    const totals=[0,0];
    for(const el of sides) el.querySelectorAll('img').forEach(e=>e.remove());
    weights.forEach((w,i)=>{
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
    const done=!placed.includes(-1), balanced=done&&totals[0]===totals[1];
    $('repack').hidden=placed.every(v=>v===-1);
    $('depart').hidden=!balanced;
    $('loadHint').classList.toggle('alert',done||selected!==-1);
    $('loadHint').textContent=selected!==-1?(done?'再选另一侧的一袋，交换位置。':'已选 '+weights[selected]+' 斤 · 轻点车板放下'):
      balanced?'两边各三十五斤，稳当了。':done?'还没放匀。点两袋粮交换位置。':'点粮袋，再点车板　·　可拖动';
  }
  function placeBag(side){
    if(selected===-1) {
      const i=placed.lastIndexOf(side);
      if(i===-1){$('loadHint').textContent='先从左边挑一袋粮。';return}
      placed[i]=-1;
    }else{
      if(placed[selected]!==side&&placed.filter(v=>v===side).length>=2){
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
  // 两段行程共用同一条世界坐标轴。改变行进方向时，泥沟与石子的坐标保持不变。
  const context=$('world').getContext('2d',{alpha:false});
  const total=8400, stones=[1530,3060,5740,7390];
  const inputs=new Map();
  function readInput() {
    const keys=[...inputs.values()];
    const mode=keys.includes('slow')?'slow':keys.includes('drive')?'drive':'';
    for(const key of ['drive','slow'])$(key).classList.toggle('pressed',key===mode);
    return mode;
  }
  function cancelInputs(){
    inputs.clear();readInput();stopDrag();quiltHeld=false;traceStart=null;
    if(s) s.v=0;
    sound.drive(0,0);
  }
  function press(key,mode){
    if(!isRoad()||busy()||s.laying)return;
    inputs.set(key,mode);readInput();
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
  function initRoad(back) {
    s={back,d:0,t:0,v:0,rough:0,hurt:0,assist:false,boards,detour:false,
      asked:false,laying:false,said:new Set(),until:0,stress:0,stops:0,rock:false};
    $('leg').textContent=back?'第四章　护送':'第二章　送粮';
    $('from').textContent=back?'粮站':'村口';
    $('to').textContent=back?'救护站':'粮站';
    $('lay').hidden=$('subtitle').hidden=true;$('foot').hidden=false;
    $('drive').classList.toggle('return',back);
    $('guide').textContent='按住推车，松开减速';
    drawRoad();
  }
  function say(key,str,seconds=4) {
    if(s.said.has(key))return;
    s.said.add(key);
    $('subtitle').hidden=false;$('subtitle').textContent=str;s.until=s.t+seconds;
  }
  function message(text){
    if($('feeling').textContent!==text)$('feeling').textContent=text;
  }
  function drawRoad(){
    window.paintRoad(context,art[scene],s,art[scene+'2']);
    const progress=Math.round(s.d/total*100);
    $('route').setAttribute('aria-valuenow',progress);
    $('fill').style.width=progress+'%';
    document.querySelector('.track b').style.left=(2.4*progress-6)+'px';
    if(s.laying)return;
    const pos=s.back?total-s.d:s.d;
    const near=stones.some(x=>Math.abs(pos-x)<570);
    if(s.d<490)message(s.back?'先稳住，再往前走。':'粮已装好，往粮站去。');
    else if(s.d>7820)message(s.back?'灯亮着，救护站就快到了。':'前面就是粮站。');
    else if(s.back&&s.hurt>.36)message('他攥紧了被角。放慢些。');
    else if(s.assist)message('“我来拉，你扶稳！”');
    else if(s.detour)message('沿着田埂，慢慢绕过去。');
    else if(Math.abs(pos-4270)<440&&boards===3) message('木板稳稳地托住了车轮。');
    else if(near&&s.v>.57) message(s.back?'碎石路，按住慢行。':'粮袋在晃，按住慢行。');
    else if(near) message('前面有碎石，慢些走。');
    else if(s.back) message('被角松了，呼吸也匀了。');
    else message('车轮压过雪，留下一道辙。');
  }
  function beginPlanks(){
    s.laying=true;$('foot').hidden=true;$('lay').hidden=false;
    nextPlank();
  }
  function nextPlank(){
    $('layHint').textContent=['点亮起的缺口，放下第一块板。','再铺一块，让车轮接得上。','最后一块，搭上对岸。'][boards];
    $('place').style.left=(684+boards*130)+'px';
    $('place').focus({preventScroll:true});
  }
  $('place').onclick=()=>{
    if(!s?.laying||busy())return;
    s.boards=++boards;sound.fx('plank');
    if(boards<3)nextPlank();
    else{
      s.laying=false;route='bridge';
      $('foot').hidden=false;$('lay').hidden=true;stage.focus();
      say('built','身后的车夫扬起手：“谢谢啦，老乡！”');
    }
    drawRoad();
  };
  function crossing(){
    s.asked=true;$('subtitle').hidden=true;
    if(!s.back) {
      panel('ditch','前面有道泥沟','“咱手里有木板。要不要铺条路，让后头的车也好走？”',
        [['一起铺板',beginPlanks],['借坡冲过',()=>{route='rush';say('rush','“抓紧车把！过了这道沟，就是平路。”')}]],true);
    } else if(boards===3) {
      say('again','月光下，白天铺的三块木板还在。',5);
    } else {
      panel('return','又到了这道沟','田埂远些，路却平。身后传来一声招呼，“老乡，一起抬吧！”',
        [['一起抬车',()=>{s.assist=true;route='lift';say('lift','“一、二，起！”')}],
         ['绕走田埂',()=>{s.detour=true;route='bank';say('bank','绕点路，能让他少颠一会儿。')}]],true);
    }
  }
  function storyBeats() {
    if(s.d<180)return;
    if(s.back) {
      if(s.d<560)say('quiet','车上的人轻轻说：“大哥，给你添麻烦了。”',3.5);
      else if(s.d>2000&&s.d<2450)say('reply','“你闭眼歇会儿。到了，我叫你。”');
      else if(s.d>5400&&s.d<5900)say('hometown','“听见车轮响，我就想起家里那辆车了。”',4);
      else if(s.d>7590)say('lights','“醒醒。你瞧，那盏灯就是来接咱的。”');
    } else {
      if(s.d<500)say('first','“到粮站得赶在天黑前。咱们走！”',3.6);
      else if(s.d>2070&&s.d<2450)say('grain','车上的粮，有乡亲们一碗一碗凑来的小米。');
      else if(s.d>5020&&s.d<5500)say('follow',boards===3?'回头望去，后面的车一辆接一辆过了沟。':'回头望去，后面一辆车还在沟边打转。');
      else if(s.d>6670&&s.d<7000)say('lantern','暮色里，粮站的屋檐下挑起一盏灯笼。');
    }
  }
  function stepRoad(dt){
    s.t+=dt;
    if(s.t>=s.until)$('subtitle').hidden=true;
    if(s.laying)return;
    const input=readInput();
    const speedCap=s.detour ? .31 : s.assist ? .46 : 1;
    const target=Math.min(speedCap,input==='drive' ? 1 : input==='slow' ? .39 : 0);
    const change=target>s.v?1.65:2.7;
    s.v+=Math.sign(target-s.v)*Math.min(Math.abs(target-s.v),dt*change);
    s.d=Math.min(total,s.d+dt*s.v*(s.back?185:212));
    const stop=s.back?3700:3850;
    if(!s.asked&&s.d>=stop) {
      s.d=stop;crossing();
      if(modal)return;
    }
    const pos=s.back?total-s.d:s.d;
    if(s.back&&pos<3840){s.assist=false;s.detour=false}
    const stonesHere=stones.some(x=>Math.abs(pos-x)<220);
    const rut=Math.abs(pos-4270)<192 && !boards && !s.assist&&!s.detour;
    s.rough=(stonesHere ? .75 : rut ? 1 : 0)*s.v;
    if(s.rough>.5&&!s.rock){sound.fx('bump');s.rock=true}
    if(!stonesHere&&!rut)s.rock=false;
    sound.drive(s.v,s.rough);
    // 颠簸积累时，停下来扎绳、掖被角。没有倒计时和伤员分值。
    const jolting=s.rough>.43;
    s.hurt=Math.max(0,Math.min(1,s.hurt+dt*(jolting?1.2:-.64)));
    if(jolting)s.stress+=dt*s.rough;
    if(s.stress>1.34&&s.stops===0){
      s.stops++;s.stress=0;$('subtitle').hidden=true;
      if(s.back) panel('tuck','被角滑了下来','他咬着牙，一直没吭声。停一停，替他把被角掖好。再过碎石路时，按住“慢行”。',
        [['掖好被角',()=>{sound.fx('cloth');s.hurt=0;say('tuck','他的手慢慢松开了。') }]],true);
      else panel('tie','粮袋松了','车子颠得厉害，一截麻绳从袋口滑了下来。乡亲从身后递来一根草绳。',[['一起扎紧',()=>sound.fx('bag')]],true);
      return;
    }
    storyBeats();
    if(s.d===total){
      sound.fx('arrive');
      go(s.back?'end':'station');
    }
  }
  let quiltHeld=false, cloth=0, traceStart=null, traced=0, tracing=false;
  function initStation(){
    cloth=0;quiltHeld=false;
    $('quilt').hidden=true;
    $('station').querySelector('.story').innerText='“老乡，粮食收到了。\n　回去这一路，能捎上\n　这位伤员吗？”';
    $('take').innerHTML='接过棉被'+icon('arrow');
    $('take').hidden=false;
  }
  function clothState(){
    $('quilt').style.setProperty('--amount',cloth*100+'%');
    if(cloth<1)return;
    quiltHeld=false;sound.fx('cloth');
    $('quilt').hidden=true;
    $('station').querySelector('.story').innerText='“放心吧，车上铺好了。\n　路我认得，我送他。”';
    $('take').innerHTML='护送他回去'+icon('arrow');
    $('take').hidden=false;$('take').focus({preventScroll:true});
  }
  $('take').onclick=()=>{
    if(cloth===1){go('back');return}
    sound.fx('cloth');
    $('station').querySelector('.story').innerText='粮袋卸空了。\n把这床棉被铺在车板上，\n让他躺得暖和些。';
    $('take').hidden=true;$('quilt').hidden=false;
    clothState();$('quilt').focus({preventScroll:true});
  };
  $('quilt').onpointerdown=e=>{
    if(e.button!==0)return;
    $('quilt').setPointerCapture(e.pointerId);quiltHeld=true;
  };
  $('quilt').onpointerup=$('quilt').onpointercancel=$('quilt').onlostpointercapture=()=>quiltHeld=false;
  $('quilt').onclick=()=>{if(cloth<1){cloth=Math.min(1,cloth+.22);clothState()}};
  $('quilt').oncontextmenu=e=>e.preventDefault();
  function initEnd(){
    traced=0;tracing=false;traceStart=null;
    $('end').querySelector('.story').hidden=false;$('trace').hidden=false;$('after').hidden=true;
    $('bamboo').style.setProperty('--amount','0%');$('bamboo').querySelector('strong').hidden=false;
    $('memory').innerText={
      bridge:'去时，你给乡亲们铺了路。\n回时，那三块木板托住了他。',
      lift:'去时，你独自推过了泥沟。\n回时，多了一双手帮你抬车。',
      bank:'去时，赶着把粮食送到。\n回时，为了他，你绕了远路。'
    }[route]||'车轮碾过冬雪，身后是长长的队伍。';
  }
  function carve(p){
    if(p<=traced||traced>=1)return;
    traced=Math.min(1,p);
    $('bamboo').querySelector('strong').hidden=true;
    $('bamboo').style.setProperty('--amount',100*traced+'%');
    if(traced===1){
      tracing=false;traceStart=null;sound.fx('stamp');
      $('trace').hidden=true;$('end').querySelector('.story').hidden=true;
      $('after').hidden=false;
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

  const driveKeys={Space:'drive',ArrowRight:'drive',ArrowLeft:'drive',KeyD:'drive',KeyA:'drive',ShiftLeft:'slow',ShiftRight:'slow',ArrowDown:'slow',KeyS:'slow'};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(!e.repeat)sound.unlock();
    if(e.code==='Escape'){
      if(modal==='pause'||modal==='note')closePanel();else if(!modal)pause();
      return;
    }
    if(busy()) {
      if(modal&&e.code==='Tab'){
        const options=[...$('choices').children],i=options.indexOf(document.activeElement);
        options[(i+(e.shiftKey?-1:1)+options.length)%options.length].focus();e.preventDefault();
      }
      if(e.repeat&&(e.code==='Space'||e.code==='Enter'))e.preventDefault();
      return;
    }
    if(isRoad()&&!s.laying) {
      let mode=driveKeys[e.code];
      if(['Space','Enter'].includes(e.code)&&['slow','drive'].includes(e.target.id))mode=e.target.id;
      if(e.code==='Space'&&e.target.closest('nav'))return;
      if(mode){e.preventDefault();if(!e.repeat)press(e.code,mode)}
    } else if(scene==='station'&&!$('quilt').hidden&&['Space','Enter'].includes(e.code)&&!e.target.closest('nav')){
      e.preventDefault();if(!e.repeat)quiltHeld=true;
    } else if(e.repeat&&['Space','Enter'].includes(e.code))e.preventDefault();
  });
  document.addEventListener('keyup',e=>{
    release(e.code);
    if(['Space','Enter'].includes(e.code))quiltHeld=false;
  });
  function frame(now){
    const dt=Math.max(0,Math.min(.09,(now-last)/1000));last=now;
    if(!busy()){
      if(isRoad()){
        stepRoad(dt);
        if(!pending&&!modal)drawRoad();
      }else if(scene==='station'&&quiltHeld){
        cloth=Math.min(1,cloth+dt*.74);clothState();
      }else if(scene==='end'&&tracing)carve(traced+dt*.78);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
