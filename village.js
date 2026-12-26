/* 槐树庄 · 原画坐标 1672×941。昼夜共用房墙和道路，人物按脚底纵坐标排序。 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id), {sin,cos,min,max,hypot,atan2,PI}=Math;
  const W=1672,H=941,FIT=1440/W,S=10,C=168,R=95;
  const clamp=(n,lo,hi)=>min(hi,max(lo,n)), dist=(p,q)=>hypot(p.x-q.x,p.y-q.y);
  const at=(x,y)=>({x,y}), cell=i=>at(i%C*S,Math.floor(i/C)*S);
  const jobs=[
    {id:'cloth',bit:1,x:388,y:333,tx:456,ty:360,name:'红布院',role:'woman',face:.55,fx:'bird',tool:'厚护垫',
      title:'红布院 · 秀婶',words:'“我儿子也是叫独轮车推回来的。车板硬，走十里地，腰就硌得发疼。”\n\n替秀婶编一块护垫，回程能少颠着人。夜里她会在院门口留灯。',
      response:'秀婶把护垫压了又压，塞进空粮袋。“晚上回村，往我门口瞧。你娘说你怕黑。”'},
    {id:'wood',bit:2,x:1320,y:345,tx:1249,ty:386,name:'木匠棚',role:'elder',face:2.76,fx:'wood',tool:'紧过的车轮',
      title:'木匠棚 · 陈师傅',words:'“听这动静，榫头松了！车把一晃，整袋粮都得跟着跳。”\n\n跟陈师傅校正车轮，去程能扛过一次颠簸。夜里棚前会给你留灯。',
      response:'“我脚不行，走不了远路。你们的轮子，我管。”老师傅用手转了两圈，把灯绳系上棚柱。'},
    {id:'well',bit:4,x:524,y:720,tx:596,ty:721,name:'井台',role:'carrier',face:.25,fx:'water',tool:'热水壶',
      title:'井台 · 何伯',words:'“小川，这桶水我摇了两回，手都冻僵了。搭把手？给你灌一壶开水。”\n\n用热水壶暖暖手，过风口时能更快护住灯。井边也会亮起一盏灯。',
      response:'何伯用旧棉布裹住烧热的水壶。“今儿个我再挑一趟，去村西看看还有谁没吃上热的。”'}
  ];
  const clues=[
    {id:'knot',x:891,y:315,tx:920,ty:458,bit:1,title:'槐树上的红布',verb:'查看红布',word:'红布底下夹着一张送粮单。前五袋都写了户主，唯独第六袋只画着一只缺口碗。\n\n纸角留了半截车轮印，像是从木匠棚那头刮过来的。'},
    {id:'track',x:1444,y:392,tx:1404,ty:404,bit:2,title:'车辙里的竹签',verb:'拾起竹签',word:'车印里压着一片竹签。正面刻着半只碗，背面是一个“何”字，裂纹里结了冰。\n\n何伯每天一早，都要去井边那几口大缸挑水。'},
    {id:'rim',x:251,y:616,tx:222,ty:665,bit:4,title:'水缸旁的碗',verb:'翻过粗碗',word:'粗碗磕掉了一角。碗底压着半片竹签，刻的全是短杠，有长有短，足足十七道。\n\n雪上有扁担搁过的印子，一路往村西去了。'}
  ];
  // 手描可走区域。木架、树根和篱笆间的缺口都保留在图上。
  function terrain(){
    const surface=document.createElement('canvas');surface.width=W;surface.height=H;
    const g=surface.getContext('2d');
    const add=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
    add(52,388,300,366,410,324,551,318,618,302,683,175,787,166,772,253,710,357,720,426,856,446,994,411,975,336,938,258,975,221,1110,316,1250,372,1411,370,1615,365,1615,426,1403,440,1260,471,1100,495,960,535,885,603,865,701,947,830,965,901,647,901,641,796,646,706,673,656,644,562,591,513,443,473,233,451,50,437);
    add(305,309,420,279,532,265,555,326,507,390,339,405);
    add(1238,369,1289,312,1407,310,1544,270,1558,301,1433,346,1413,404,1248,408);
    add(651,663,724,688,755,802,563,789,351,815,210,781,163,735,126,672,218,643,278,647,277,757,483,791,530,752,514,665,570,660);
    const data=g.getImageData(0,0,W,H).data;
    const free=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&data[4*((y|0)*W+(x|0))+3]>90;
    const cells=[];
    for(let i=0;i<C*R;i++){const {x,y}=cell(i);if(free(x,y))cells.push(i)}
    const neighbors=new Map();
    const clear=(p,q)=>{
      const n=Math.ceil(dist(p,q)/4);
      for(let i=1;i<=n;i++)if(!free(p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n))return false;
      return true;
    };
    for(const i of cells)neighbors.set(i,[1,-1,C,-C,C+1,C-1,-C+1,-C-1].map(k=>i+k).filter(k=>clear(cell(i),cell(k))));
    function closest(p){
      let d=Infinity,best;
      for(const i of cells){const q=cell(i),r=(q.x-p.x)**2+(q.y-p.y)**2;if(r<d){best=i;d=r}}
      return best;
    }
    function route(p,to){
      if(clear(p,to))return [to];
      const a=closest(p),b=closest(to),prev=new Map([[a,a]]),queue=[a];
      for(let i=0;i<queue.length&&!prev.has(b);i++){
        for(const n of neighbors.get(queue[i])||[])if(!prev.has(n)){prev.set(n,queue[i]);queue.push(n)}
      }
      if(!prev.has(b))return [];
      const path=[cell(b)];
      for(let v=b;v!==a;){v=prev.get(v);path.push(cell(v))}
      const short=[];let here=p;
      for(let i=path.length-1;i>=0;){
        let k=0;while(k<i&&!clear(here,path[k]))k++;
        here=path[k];short.push(here);i=k-1;
      }
      return short;
    }
    return {free,route,clear};
  }
  let map;
  // 复用同一张地图的静态光晕。
  function glowTexture(){
    const tex=document.createElement('canvas');tex.width=tex.height=256;
    const g=tex.getContext('2d'),light=g.createRadialGradient(128,128,0,128,128,128);
    light.addColorStop(0,'#fff2adf0');light.addColorStop(.12,'#ffbd57c2');light.addColorStop(.44,'#ff942f50');light.addColorStop(1,'#ff9d3e00');
    g.fillStyle=light;g.fillRect(0,0,256,256);return tex;
  }
  window.startVillage=(root,api)=>{
    const {j,night,xy,panel,reduced,busy,art,save,finish,craft}=api, sound=window.sound;
    const key=night?'night':'day',glow=glowTexture();
    map??=terrain();
    root.innerHTML=`
      <style>
      #village {color:#fff0ce;isolation:isolate}
      #lane {position:absolute;inset:0;cursor:crosshair}
      #village .vPlace {position:absolute;left:34px;top:29px;width:278px;height:65px;letter-spacing:4px;font-size:28px;pointer-events:none}
      #village .vPin {position:absolute;left:0;top:0;width:124px;height:47px;font-size:23px;letter-spacing:2px;background:#122531f2;color:#fff1cd;clip-path:var(--cut)}
      #village .vPin.main {background:#aa2918}
      #village .vPin.done {background:#79421f}
      #village .vPin.glint {background:none;width:72px;height:72px;clip-path:none}
      #village .glint:after {content:"";width:14px;height:14px;transform:rotate(45deg);background:#ffeec0;border:2px solid #a23517;box-shadow:0 0 0 5px #37171270,0 0 17px 8px #ffdd84;animation:vGlimmer 2.3s ease-in-out infinite alternate}
      @keyframes vGlimmer {from{opacity:.34}to{opacity:1}}
      #village .vPin:hover {scale:1;filter:brightness(1.35)}
      #vWide {position:absolute;right:242px;top:35px;height:52px;width:147px;background:#12232df2;border-radius:29px;border:1px solid #fff3d390;font-size:23px;letter-spacing:2px}
      #vAction,#vBag,#vHint {position:absolute;bottom:33px;min-height:65px;font-size:25px;letter-spacing:1px}
      #vBag {left:36px;width:188px}
      #vAction {right:34px;width:214px}
      #vHint {left:50%;transform:translateX(-50%);padding:12px 43px;white-space:nowrap;max-width:908px;background:#101f2cee;pointer-events:none;font-size:24px;transition:opacity .3s}
      #vStatus {display:flex;align-items:center;position:absolute;left:320px;top:40px;gap:10px;height:43px;padding:0 16px;background:#172b36e8;font-size:21px;font-weight:bold;color:#ffe6b3;clip-path:var(--cut);pointer-events:none}
      #vStatus b {display:inline-block;width:12px;height:17px;background:#596069;box-shadow:inset 0 0 0 2px #ffdaa7;border-radius:43%}
      #vStatus b.on {background:#ffb340;box-shadow:0 0 8px #ffa438}
      #vLight {width:112px;background:#071622;height:10px;border:1px solid #ffe7af8a;overflow:hidden}
      #vLight i {display:block;height:100%;background:#ffbc5f;transform-origin:left}
      </style>
      <canvas id="lane" width="1440" height="810" aria-label="在槐树庄走动，点地面或用方向键移动"></canvas>
      <div id="vPins"></div>
      <div class="brush dark vPlace">槐树庄　·　${night?'夜雪':'清晨'}</div>
      <div id="vStatus"></div>
      <button id="vWide">俯看全村</button>
      <button id="vBag" class="brush dark">随身行囊</button>
      <div id="vHint" role="status" class="brush"></div>
      <button id="vAction" class="brush"></button>`;
    const canvas=$('lane'),g=canvas.getContext('2d',{alpha:false});
    const count=()=>jobs.filter(o=>o.bit&j.jobs).length;
    const start=night?at(811,690):at(695,481);
    const player=Object.assign(j.vx&&map.free(j.vx,j.vy)?at(j.vx,j.vy):start,{step:0,facing:night?-1.7:-.28,motion:0});
    const east=j.path==='ridge';
    const group=east?at(1510,403):at(719,206);
    const litter={...(j.escort?player:group),step:0,motion:0,facing:east?PI:1.3};
    function restTeam(){Object.assign(litter,{x:759,y:681,motion:0,facing:.07})}
    if(j.settled)restTeam();
    const flight=[],friendPath=[],prints=[],keys=new Set();
    const elder={x:165,y:413,step:0,motion:0,facing:.3};
    if(j.foundHe){elder.x=player.x;elder.y=player.y}
    let t=0,wide=false,guard=false,destination=null,auto=null,near=null,light=j.light;
    let cx=836,cy=470,zoom=1.29,ox=0,oy=0,prompt='',until=0,movement=0,nextCue=2;
    const footprint=Array.from({length:night?118:43},(_,i)=>[i*137.2%1530,i*i*11.6%930,(i%9+3)*.15]);
    const setText=(el,msg)=>{if(el.textContent!==msg)el.textContent=msg};
    function hint(m,sec=4){prompt=m;until=t+sec}
    const speech=(title,text,actions=[['继续走']])=>panel('vTalk',title,text,actions);
    function persist(){
      j.vx=Math.round(player.x);j.vy=Math.round(player.y);j.light=Math.round(light);save();
    }
    function halt(){
      keys.clear();destination=auto=null;player.motion=0;
      if(movement>0){movement=0;persist()}
    }
    function taskText(){
      if(night){
        if(!j.escort)return '去'+(east?'东口':'北口')+'接担架队　·　点「俯看全村」找路';
        if(light<26)return '灯暗了　·　停下拢火，或靠近乡亲留下的灯';
        if(j.settled)return j.foundHe?'带何伯回粮场，给大家报个平安':'沿着雪地的脚印往村西走，找一找何伯';
        if(dist(player,litter)>198)return '担架队落在后面了，停一停，等他们跟上';
        return guard?'脚步放慢，护住灯芯　·　把担架队领到粮场':'把担架队领到粮场　·　风雪里可按住 Shift 护灯';
      }
      if(!count())return '点地面走动，或用方向键　·　找一户乡亲搭把手';
      return count()<2?'可以去粮场装车，也能再帮一户人家':'两处灯绳都系好了，去粮场装车';
    }
    const playerAt=()=>at(player.x,player.y);
    function plan(){
      if(night){
        guard=!guard;sound.fx('cloth');
        hint(guard?'护灯慢行，风吹不灭灯芯。':j.escort&&!j.settled?'脚步放开了，留意灯火和身后的担架。':'脚步放开了，留意手里的灯火。',2);
        return;
      }
      const list=jobs.map(o=>(o.bit&j.jobs?'已备好':'　　　')+'　'+o.name+'　　'+o.tool).join('\n');
      const clue=['老槐树上，红布下好像压着什么。','木棚外的车印里，有东西闪了一下。','去井边的旧水缸旁找找那只碗。'];
      const trail=j.clues===7?'第六袋是十七户人家凑的。何伯去了村西。':clue[clues.findIndex(c=>!(c.bit&j.clues))];
      speech('临行的行囊','随身带着'+(j.item==='mitt'?'棉套':'麻绳')+'。灯绳只有两截，帮过的人家会留灯。\n\n'+list+'\n\n'+trail,[['合上'],['俯看全村',()=>overview(true)]]);
    }
    function craftAt(o){
      if(j.jobs&o.bit){speech(o.name+' · 灯绳已系好',o.response);return}
      if(count()===2){
        speech(o.title,'手里的两截灯绳已经用完了。乡亲接过你手里的活：“快走吧，咱们的米得赶在天黑前到。”',[['去粮场',()=>walkTo(grain)],['再走走']]);return;
      }
      speech(o.title,o.words,[['搭把手',()=>craft(o.id,()=>{
        j.jobs|=o.bit;persist();sound.fx('discover');refresh();
        speech(o.tool+'备好了',o.response+'\n\n'+(count()<2?'还剩一截灯绳。趁早去装车，还是再去帮一户？':'两截灯绳都用完了。粮场已经有人在等你。'),
          [['再走走'],['去粮场',()=>walkTo(grain)]]);
      })],['先去别处']]);
    }
    function readClue(o){
      j.clues|=o.bit;persist();refresh();sound.fx('page');
      const next=j.clues===7?['拼起两片竹签',()=>{
        sound.fx('reply');
        speech('第六袋，没写名字','两片竹签严丝合缝，拼出的正是粮单上的缺口碗。何伯每走过一户，就在碗边刻一道。\n\n你数了两遍。十七道。有人添了一碗，有人只添了半碗，合起来刚好装满第六袋。\n\n扁担印往西去了。天黑前，何伯还要送一趟水。');
      }]:['收好线索'];
      speech(o.title,o.word,[next]);
    }
    function toGrain(){
      if(!night){
        if(!count()){
          speech('粮场 · 车还没备好','三处都在忙。去红布院、木匠棚或井台，挑一件活搭把手，就能推车出村。\n\n你手里有两截灯绳。乡亲们会用它给晚归的人指路。',[['俯看全村',()=>overview(true)],['我再走走']]);return;
        }
        const text=jobs.filter(o=>j.jobs&o.bit).map(o=>o.tool).join('、');
        speech('六袋米，九十斤','带上'+text+'。\n\n'+(j.clues===7?'你现在知道，第六袋米是十七户人家一碗碗凑出来的。':'第六袋没写谁家的名字，只画了只缺口碗。')+(count()<2?'\n还剩一截灯绳，出了村就来不及再系了。':''),
          [['装车出发',finish],['留在村里']]);
        return;
      }
      if(!j.escort){hint(taskText());return}
      if(!j.settled&&dist(litter,player)>170){hint('担架还没跟上，稍等片刻再接应。',2);return}
      const words=j.foundHe?(j.settled?'粮场的人围了上来。“何伯回来了！”担架旁的火盆烧得正旺。何伯放下水桶，挨个儿给大伙添水。':'何伯撂下扁担，帮忙接过担架。天快亮了，他还惦记那十七户人家的米。'):'担架落稳了。乡亲说，往村西送水的何伯还没回来。';
      if(!j.settled&&!j.foundHe){
        j.settled=true;restTeam();persist();refresh();
      }
      speech('一盏灯接一盏灯',words+'\n\n'+(j.stops?'风雪里停下来拢过火，终究把人平安送回来了。':'你护着的那一点火，一路没灭。'),
        j.foundHe?[['回家报平安',finish]]:[['再去村西看看',()=>hint('沿横街一直向西，留意雪地里的脚印。',6)],['先回家',finish]]);
    }
    const grain={id:'grain',x:848,y:632,tx:793,ty:618,name:night?'接应点':'粮场',verb:night?'安顿担架':'去装车',main:true,run:toGrain};
    const rescue={id:'team',...group,tx:group.x+(east?-100:2),ty:group.y+(east?7:78),name:'担架队',verb:'接过引路灯',main:true,run:()=>{
      speech('声音从雪里传来','“再往前，是不是槐树庄？”\n\n风把担架上的棉被掀了起来。你把灯举到肩头。夜路走快了，担架会落在后面。点“护灯”可慢行，灯暗时停下就能拢火。',[['跟着我的灯走',()=>{
        j.escort=true;light=100;flight.push(playerAt());sound.fx('lantern');persist();refresh();hint('领队去粮场。走慢些，等后面的人跟上。');
      }],['再探探路']]);
    }};
    const lost={id:'he',x:165,y:413,tx:233,ty:411,name:'何伯',verb:'接何伯回村',run:()=>{
      const slip=j.mark==='bowl'?'你展开收条。何伯摸了摸纸上的碗沿。“连这个磕掉的角，你都给画上了。”':
        j.mark==='village'?'何伯对着灯念出收条上的字。“槐、树、庄、人。好，谁家也没落下。”':
        '何伯从雪里站起来。“有人只凑了半碗，怕我不收。哪有嫌少的道理？”';
      speech('那只缺口碗',j.clues===7?'“何伯，十七户的米，全都送到了！”\n\n'+slip:'何伯蹲在雪里，手里攥着一只缺口碗。“去村西送了趟水，回来就认不得路了。”',
        [['一起走',()=>{j.foundHe=true;friendPath.push(playerAt());sound.fx('reply');persist();refresh();hint('何伯跟上来了。'+(j.escort?'一道回粮场。':'先去接担架队。'))}]]);
    }};
    function sites(){
      if(!night)return [...jobs,grain,...clues];
      const items=[];
      if(j.escort)items.push(grain);else items.push(rescue);
      if(!j.foundHe&&(j.clues===7||player.x<545))items.push(lost);
      return items;
    }
    let targets=[];
    function refresh(){
      targets=sites();
      $('vPins').replaceChildren();
      for(const o of targets){
        o.el=document.createElement('button');o.el.dataset.place=o.id;o.el.type='button';
        const found=o.word?j.clues&o.bit:j.jobs&o.bit;
        o.el.className='vPin'+(o.main?' main':'')+(found?' done':'')+(o.word?' glint':'');
        if(!o.word)o.el.textContent=o.name+(found?' ✓':'');
        o.el.setAttribute('aria-label',o.title||o.name);
        o.el.onclick=()=>{if(!busy())walkTo(o)};
        $('vPins').append(o.el);
      }
      $('vStatus').innerHTML=night?'灯火 <span id="vLight"><i></i></span>':'灯绳 '+[1,2].map(i=>'<b class="'+(i<=count()?'on':'')+'"></b>').join('')+' '+count()+'/2';
    }
    function interact(o){
      if(!o||busy())return;
      halt();sound.fx('tap');
      if(o.run)o.run();else if(o.word)readClue(o);else craftAt(o);
    }
    function overview(state){
      wide=state;setText($('vWide'),wide?'回到身边':'俯看全村');sound.fx('page');
    }
    function walkTo(o){
      const pos=at(o.tx,o.ty);
      if(dist(player,pos)<32){interact(o);return}
      if(o.fx)sound.landmark(o.fx,clamp((o.x-player.x)/620,-1,1),.48);
      if(!o.word)hint('正往'+o.name+'走　·　点别处可以改道',2.2);
      setPath(pos,o);
    }
    function setPath(pos,o){
      const route=map.route(player,pos);
      if(!route.length){hint('墙边没有路，换个地方试试。',2);return}
      destination=route;auto=o;
    }
    canvas.onpointerdown=e=>{
      if(e.button!==0||busy())return;
      const [x,y]=xy(e),pos=at((x-ox)/zoom,(y-oy)/zoom);
      const o=targets.find(m=>hypot(pos.x-m.x,pos.y-m.y+(m.word?0:37))<(m.word?46:56));
      if(o)walkTo(o);else setPath(pos,null);
    };
    $('vBag').onclick=plan;$('vWide').onclick=()=>overview(!wide);
    const controls={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]};
    function input(e,down){
      if(!down){keys.delete(e.code);return}
      if(e.code in controls){e.preventDefault();destination=auto=null;keys.add(e.code);return}
      if(e.repeat)return;
      if(e.code==='KeyM'){overview(!wide);e.preventDefault()}
      if(e.code==='KeyE'||e.code==='Space'&&!e.target.closest('button')){e.preventDefault();if(near)interact(near);else hint(taskText())}
      if(e.code==='KeyJ'){plan();e.preventDefault()}
      if(e.code.startsWith('Shift')){keys.add(e.code);e.preventDefault()}
    }
    // 所有跟随者依次走过领路人的折点，转弯时不能横穿树根或院墙。
    const cover=()=>guard||keys.has('ShiftLeft')||keys.has('ShiftRight');
    let lastFoot=0,anchor=-1,dying=false,windBand=false;
    function gait(who,dx,dy,dt){
      const distance=hypot(dx,dy*1.45);
      if(distance>.01){
        who.facing=atan2(dy,dx);who.step+=distance*PI/24.6;
      }
      who.motion+=(clamp(distance/max(dt*123,.1),0,1)-who.motion)*min(1,dt*10);
    }
    function follow(who,path,offset,speed,dt){
      const tail=path.at(-1)||who;
      if(dist(tail,player)>9)path.push(playerAt());
      const x=who.x,y=who.y;
      let along=dist(who,player);
      while(path.length>1&&dist(who,path[0])<5)path.shift();
      const dest=path[0];
      if(dest&&(along>offset||path.length>offset/8+4)){
        const a=dist(dest,who),k=min(1,speed*dt/max(a,.1));
        who.x+=(dest.x-who.x)*k;who.y+=(dest.y-who.y)*k;
      }
      gait(who,who.x-x,who.y-y,dt);
    }
    function physics(dt){
      let x=0,y=0;
      for(const code of keys)if(controls[code]){x+=controls[code][0];y+=controls[code][1]}
      const actor=player,old=playerAt(),safe=night&&cover();
      const lag=night&&j.escort&&!j.settled?dist(player,litter):0;
      const locked=dying||lag>240;
      const speed=(safe?89:night?154:189)*(lag>179?.6:1);
      const reach=locked?0:speed*dt;
      let arrived;
      if(x||y){
        const k=reach/hypot(x,y),dx=k*x,dy=k*y*.8;
        if(map.free(actor.x+dx,actor.y))actor.x+=dx;
        if(map.free(actor.x,actor.y+dy))actor.y+=dy;
      }else if(destination&&reach>0){
        const q=destination[0],d=dist(actor,q);
        const k=min(1,reach/max(d,.01));
        actor.x+=(q.x-actor.x)*k;actor.y+=(q.y-actor.y)*k;
        if(d<=reach){
          destination.shift();
          if(!destination.length){arrived=auto;destination=auto=null}
        }
      }
      gait(actor,actor.x-old.x,actor.y-old.y,dt);
      const distance=dist(actor,old);
      if(distance>.01){
        movement+=distance;
        const halfStep=Math.floor(player.step/PI);
        if(halfStep!==lastFoot){
          lastFoot=halfStep;
          sound.fx('footstep');
          const side=halfStep%2?6:-6;
          prints.push({x:actor.x-sin(actor.facing)*side,y:actor.y+cos(actor.facing)*side*.6,a:actor.facing,time:t});
        }
        if(movement>=155){movement=0;persist()}
      }else if(movement>0){movement=0;persist()}
      if(!night&&t>nextCue){
        const home=jobs.find(o=>dist(player,o)<355);
        if(home)sound.landmark(home.fx,(home.x-player.x)/355,dist(player,home)/480);
        else sound.landmark('bird',(891-player.x)/710,.72);
        nextCue=t+6+Math.random()*4;
      }
      if(night){
        if(j.escort&&!j.settled)follow(litter,flight,87,light>15?120:106,dt);
        if(j.foundHe)follow(elder,friendPath,j.escort&&!j.settled?163:61,147,dt);
        const post=jobs.find(o=>(j.jobs&o.bit)&&dist(player,o)<185);
        const gust=player.x>570&&player.x<1050&&player.y<620;
        if(gust!==windBand){windBand=gust;sound.weather(gust?.9:.24)}
        if(post&&post.bit!==anchor){
          anchor=post.bit;hint(post.name+'的灯还亮着　·　借火添灯',2.4);sound.fx('lantern');
        }else if(!post)anchor=-1;
        const strength=post?90:distance<.01?30:safe?0:(gust?-26:-8)*((j.jobs&4) ? .72 : 1);
        light=clamp(light+dt*strength,0,100);
        if(light<=.01&&!dying){
          dying=true;j.stops=min(99,j.stops+1);sound.fx('cloth');hint('背过风去，拢住灯芯……',2.5);
        }
        if(dying&&light>72){dying=false;hint('火又旺了。护灯慢行能走得更远。',3);sound.fx('lantern')}
      }
      if(arrived)interact(arrived);
    }
    const beam=(x,y,r,alpha=1)=>{
      g.save();g.globalCompositeOperation='screen';g.globalAlpha=alpha;
      g.drawImage(glow,x-r,y-r,r*2,r*2);g.restore();
    };
    function lantern(x,y,lit,tint=1){
      g.save();g.translate(x,y);g.rotate(reduced?0:sin(t*2.05+y)*.051);
      g.lineWidth=1.6;g.strokeStyle='#481d14';g.beginPath();g.moveTo(0,16);g.lineTo(0,35);g.stroke();
      g.fillStyle='#a52b11';g.fillRect(-2,22,5,13);g.beginPath();g.ellipse(0,0,11,15,0,0,PI*2);
      g.fillStyle=lit?'#f07024':'#ab2914';g.fill();g.stroke();
      for(let n=-6;n<=6;n+=6){g.beginPath();g.ellipse(0,0,Math.abs(n)+1,15,0,0,PI*2);g.stroke()}
      g.fillStyle='#3f251c';g.fillRect(-8,-16,16,4);g.fillRect(-8,12,16,4);g.restore();
      if(lit)beam(x,y,112+3*sin(t*6+x),tint);
    }
    function lampPin(x,y){
      g.save();g.lineCap='round';g.lineWidth=4;g.strokeStyle='#30261e';
      g.beginPath();g.moveTo(x,y);g.lineTo(x,y-98);g.lineTo(x+25,y-98);g.stroke();
      g.lineWidth=1.4;g.strokeStyle='#b78547';g.stroke();g.restore();
      lantern(x+22,y-80,night);
    }
    function tracks(){
      if(night&&!j.foundHe){
        for(let i=0;i<26;i++){
          const px=184+i*22,py=419+14*sin(i*.4)+(i%2===0?5:-5);
          g.fillStyle='#08142793';g.beginPath();g.ellipse(px,py,6.7,3,.22*cos(i*.4),0,PI*2);g.fill();
        }
      }
      while(prints.length&&(prints.length>45||t-prints[0].time>12))prints.shift();
      for(const p of prints){
        g.globalAlpha=min(1,(12-t+p.time)*.3);g.fillStyle=night?'#06132b88':'#4e332676';
        g.beginPath();g.ellipse(p.x,p.y,6.5,3,p.a,0,PI*2);g.fill();
      }
      g.globalAlpha=1;
      if(destination){
        const last=destination.at(-1);
        g.save();g.setLineDash([3,10]);g.strokeStyle=night?'#ffeabcba':'#912615ac';g.lineWidth=2.5;
        g.beginPath();g.moveTo(player.x,player.y);for(const q of destination)g.lineTo(q.x,q.y);g.stroke();
        g.setLineDash([]);g.beginPath();g.ellipse(last.x,last.y,14,7,0,0,PI*2);g.stroke();g.restore();
      }
    }
    function paint(who,role,height=78){
      window.paintWalker(g,{x:who.x,y:who.y,height,facing:who.facing??who.face,step:who.step||0,
        motion:who.motion||0,time:t+(who.bit||0)*.4,role,night});
    }
    function world(){
      const w=1440/zoom,h=810/zoom;
      ox=clamp(720-cx*zoom,1440-W*zoom,0);oy=clamp(405-cy*zoom,810-H*zoom,0);
      g.setTransform(zoom,0,0,zoom,ox,oy);
      g.drawImage(art[key],0,0,W,H);
      tracks();
      if(night){
        const soft=.54+.055*sin(t*3);
        for(const [x,y] of [[261,200],[443,183],[1403,161],[1545,821]])beam(x,y,88,soft);
      }
      for(const o of jobs)if(o.bit&j.jobs)lampPin(o.x-44,o.y+8);
      if(night&&!j.foundHe&&player.x<560)beam(165,388,58,.37);
      // 染着红线的竹签和水缸边的缺口碗
      if(!night){
        if(!(j.clues&2)){
          g.save();g.translate(1444,392);g.rotate(-.4);g.fillStyle='#73421c';g.fillRect(-17,-3,34,7);
          g.fillStyle='#e2aa5e';g.fillRect(-16,-3,32,4);g.fillStyle='#a52b11';g.fillRect(9,-4,3,11);g.restore();
        }
        g.fillStyle='#e4d4a9';g.strokeStyle='#292921';g.lineWidth=1.5;
        g.beginPath();g.arc(252,615,13,0,PI);g.fill();g.stroke();g.beginPath();g.ellipse(252,615,13,5,0,0,PI*2);g.fill();g.stroke();
      }
      const people=night?[]:jobs.map(o=>[o,o.role]);
      people.push([player,'hero']);
      if(!night||j.escort)people.push([{...grain,face:-2.6},'guide']);
      if(night){
        people.push([litter,'litter'],[elder,'carrier']);
        if(!j.escort)people.push([{x:851,y:632,face:1.7},'guide']);
      }
      people.sort((a,b)=>a[0].y-b[0].y);
      for(const [who,role] of people){
        if(who.x<-ox/zoom-125||who.x>-ox/zoom+w+125||who.y<-oy/zoom-30||who.y>-oy/zoom+h+135)continue;
        if(role==='litter')window.paintLitter(g,{...who,height:78,time:t,night:true});
        else paint(who,role,role==='hero'?86:77);
        if(role==='hero'&&night){
          const lx=who.x+(cos(who.facing)<0?-22:22),ly=who.y-33+sin(who.step)*1.9*who.motion;
          g.save();g.translate(lx,ly);g.scale(.55,.55);lantern(0,0,true,.72);g.restore();
          beam(lx,ly,95+light*1.07,.48+.14*light/100);
        }
      }
      g.setTransform(1,0,0,1,0,0);
      if(!reduced){
        for(const [x,y,v] of footprint){
          const dx=((x-t*(night?107:26)*v+20*sin(t+v))%1530+1530)%1530-45;
          const dy=(y+t*(night?63:32)*v)%930-65;
          g.strokeStyle='rgba(255,249,222,'+(.28+.21*v)+')';g.lineWidth=v*1.15;
          g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+(night?7:1.3)*v,dy-(night?4:2)*v);g.stroke();
        }
      }
    }
    function labels(){
      near=null;let metric=Infinity;
      for(const o of targets){
        const x=ox+o.x*zoom, y=oy+o.y*zoom;
        const a=dist(player,at(o.tx,o.ty)),reveal=!o.word||(!(j.clues&o.bit)&&a<275);
        if(a<95&&a<metric&&(!o.word||!(j.clues&o.bit))){near=o;metric=a}
        const hidden=!reveal||x<10||x>1430||y<25||y>869;
        if(o.el.hidden!==hidden)o.el.hidden=hidden;
        if(hidden)continue;
        const top=o.word?y-36:clamp(y-zoom*82-54,x<480||x>998?107:34,650);
        const tr='translate3d('+clamp(x-(o.word?36:62),8,o.word?1360:1308).toFixed(1)+'px,'+top.toFixed(1)+'px,0)';
        if(o.el.style.transform!==tr)o.el.style.transform=tr;
      }
      const verb=near===grain&&j.settled?'回粮场':near?.verb;
      const btn=$('vAction'),action=near?(verb||'交谈')+'　E':night?'问路':'看线索';
      setText(btn,action);setText($('vHint'),until>t?prompt:taskText());
      if(night){
        const el=$('vLight').firstElementChild;
        el.style.transform='scaleX('+light/100+')';
        setText($('vBag'),cover()?'护灯中 · 松开':'护灯慢行');
      }
    }
    $('vAction').onclick=()=>{
      if(near)interact(near);
      else if(!night)plan();
      else speech('夜雪里领路',help(),[['认清方向',()=>overview(true)],['继续走']]);
    };
    function update(dt){
      t+=dt;
      for(let left=dt;left>0&&!busy();left-=.016)physics(min(.016,left));
      const mix=reduced?1:1-Math.exp(-dt*5);
      zoom+=((wide?FIT:1.29)-zoom)*mix;
      const start=reduced?1:clamp((t-1)/3,0,1);
      cx+=(836+(player.x-836)*start-cx)*mix;
      cy+=(470+(player.y-470)*start-cy)*mix;
      world();labels();
    }
    function help(){
      return night?(j.settled?'担架队在粮场歇脚。'+taskText()+'。':'去'+(east?'东口':'北口')+'接担架队，再领着队伍到南边粮场。')+'靠近白天留灯的人家或停下就能拢火。按 Shift 或点“护灯慢行”穿过风口。'+(j.foundHe?'':'村西的雪地里还有一行脚印。'):
        '点地面或按方向键、WASD 行走。点人或地名会自动找路，靠近按 E 交谈。按 M 俯看全村，按 J 翻行囊。帮一户就能去粮场。槐树的红布下藏着一张送粮单。';
    }
    refresh();
    world();labels();
    return {update,key:input,halt,destroy:()=>root.replaceChildren(),help};
  };
})();
