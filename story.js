/* 雪路上的六次停步。地标以当程里数计，回望只移动镜头。 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const sound=window.sound;
  function clearSnow(done){
    const extra=$('extra');extra.hidden=false;
    extra.innerHTML='<button id="clearSign" aria-label="拂去路牌上的雪，可拖动或点击三次"><span>救护站　←</span><canvas width="690" height="140"></canvas></button>';
    const b=$('clearSign'),c=b.querySelector('canvas'),g=c.getContext('2d');
    const white=g.createLinearGradient(0,0,22,140);
    white.addColorStop(0,'#fffbea');white.addColorStop(.7,'#e3ebec');white.addColorStop(1,'#b1c8d3');
    g.fillStyle=white;g.fillRect(0,0,690,140);
    let value=37;
    const rand=()=>((value=value*16807%2147483647)/2147483647);
    for(let i=0;i<6800;i++){
      g.fillStyle=i%2?'#9eaab827':'#fffdf14d';
      g.fillRect(rand()*690,rand()*140,1+rand()*3,rand()*3);
    }
    g.globalCompositeOperation='destination-out';
    let last,taps=0,moved=false,finished=false;
    const uncovered=new Set();
    function point(e){
      const r=b.getBoundingClientRect();
      return r.width>r.height?[(e.clientX-r.left)*690/r.width,(e.clientY-r.top)*140/r.height]:
        [(e.clientY-r.top)*690/r.height,(r.right-e.clientX)*140/r.width];
    }
    function wipe(x,y){
      g.beginPath();g.arc(x,y,55,0,Math.PI*2);g.fill();
      if(y>=-5&&y<=145)for(let k=0;k<12;k++)if(Math.abs(x-57*k-30)<55)uncovered.add(k);
    }
    function check(){
      if(finished||uncovered.size<9&&taps<3)return;
      finished=true;c.style.opacity=0;b.disabled=true;sound.fx('discover');done();
    }
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      last=point(e);moved=false;b.setPointerCapture(e.pointerId);sound.fx('cloth');
    };
    b.onpointermove=e=>{
      if(!last||finished)return;
      const [x,y]=point(e),dx=x-last[0],dy=y-last[1],n=Math.ceil(Math.hypot(dx,dy)/12);
      if(!moved&&Math.hypot(dx,dy)<6)return;
      moved=true;
      for(let i=1;i<=n;i++)wipe(last[0]+dx*i/n,last[1]+dy*i/n);
      last=[x,y];check();
    };
    b.onlostpointercapture=()=>last=null;
    b.onclick=e=>{
      if(moved&&e.detail)return;
      if(finished)return;
      g.clearRect(taps*230,0,230,140);taps++;sound.fx('cloth');check();
    };
    b.focus({preventScroll:true});
  }
  function entries(j){
    const grove=j.path==='grove';
    const row=(kind,at,place,title,fx,found,hint,text,note)=>({
      kind,at,place,title,fx,seen:!!found,found:!!found,text:found?text:hint,note:found?note:''
    });
    return [
      row('sew',850,'槐树庄','针线笸箩','bird',j.sew,
        '去程，离村不远，路边有人在补袋子。找一找笸箩上那一团红线。',
        '婶子说，娘把围巾的穗子拆了三股，替上一车米补住了裂口。我也试着缝了三针。','学会补袋，能再兜住一次颠簸。'),
      row('bowls',3130,'歇脚石','一摞粗碗','water',j.bowls,
        '去程，听见推车的号子以后、过沟以前，路边的石头上有几只碗。',
        j.bowls==='share'?'我把包碗的稻草铺在冰上。后面那位老人说，等天黑，他来给我们守着这段路。':'我把包碗的稻草带走了。那时只想着垫车板，没想到回去能让一个人睡得踏实些。',
        j.bowls==='share'?'回程，歇脚石旁的薄冰上铺了稻草。':'回程，稻草垫能多挡一次颠簸。'),
      row('stove',5940,'沟东','路边灶火','kitchen',j.stove,
        '去程，过沟后看远处的青烟。去灶边打听，或许有人认得那只米袋。',
        '烧火的大嫂叫我找方禾。每回送粥，他总把第一碗搁在窗台上，等最晚到的那个推车人。','粮站有个叫方禾的炊事员。'),
      row('tea',1250,'茶棚','一壶热水','water',j.tea,
        '回程，出粮站不久，灯下有壶水。茶棚只剩一块厚布，想想该派什么用场。',
        j.tea==='warm'?'我拿厚布裹住水壶。冷风里，方禾一口一口喝着，把壶里最后一口水留给了我。':'我拿厚布给灯做了一只风罩。方禾替我撑着灯，亮光落在身后一辆车上。',
        j.tea==='warm'?'温热的水壶让方禾安稳下来。':grove?'灯照得远，林间可以早些看清路障。':'有了灯罩，风口护灯时少费一次力。'),
      row(grove?'pine':'wick',5040,grove?'林口':'坡下',grove?'枝头红布':'守夜的灯','bell',j.signal,
        '回程，过沟后再多走几步。白天的岔路已经埋进了雪里，有什么能指引后面的人？',
        grove?'我把一截红布系在向村子的那根枝上。雪越下越密，身后的队伍终于拐进了背风处。':'老汉点起灯，我把车上的灯也举了三回。远处亮起一点火，接着是第二点、第三点。',
        '后面的车找到了路，救护站也有了回音。'),
      row('sign',7100,'村外','白旗下的路牌','cart',j.sign,
        '回程，靠近救护站，雪路旁立着一杆白旗。路牌还看得清吗？',
        '我清掉路牌上的雪，跟接应的人说了方禾的名字。有人举着白旗跑回去，叫来了一副担架。',
        '救护站提前派出担架，接住了方禾。')
    ];
  }
  function discover(mark,j,ui){
    const {panel,close,remember}=ui;
    const effect=(title,words)=>{
      mark.seen=true;remember();sound.fx('discover');
      panel('found',title,words,[['记入手记，继续走']]);
    };
    if(mark.seen){
      const e=entries(j).find(x=>x.kind===mark.kind);
      panel('found',e.title,e.text+'\n\n'+e.note,[['合上']]);return;
    }
    const skip=['先赶路'];
    switch(mark.kind){
    case 'sew':{
      panel('mend','娘的针脚','从左往右，每一针都从上往下穿。照着笸箩里的布样，替婶子缝好这处破口。',[['先放下']]);
      const extra=$('extra');extra.hidden=false;
      extra.innerHTML='<div id="mend"><div class="tear"></div></div>';
      const board=$('mend'),order=[0,3,1,4,2,5];
      let count=0;
      const holes=Array.from({length:6},(_,i)=>{
        const b=document.createElement('button');
        b.dataset.hole=i;b.setAttribute('aria-label',(i<3?'上':'下')+'排第'+(i%3+1)+'孔');
        b.style.left=(145+i%3*195)+'px';b.style.top=(i<3?37:127)+'px';
        b.onclick=()=>{
          if(i!==order[count]){
            sound.fx('wrong');$('description').textContent='针脚偏了。再看一眼亮着的针眼，从左到右，一上一下，别留下缝。';return;
          }
          count++;sound.fx('thread');paint();
          if(count===6){
            j.sew=true;close();
            effect('三针都缝牢了','“这一把线还是你娘拆的，舍不得剪，拿围巾穗子一股一股捻出来的。”\n\n你把余线揣进兜里。粮袋再松一次，你也会补了。');
          }
        };
        board.append(b);return b;
      });
      function paint(){
        holes.forEach((b,i)=>{
          b.className=order[count]===i?'active':order.indexOf(i)<count?'sewn':'';
          b.disabled=order.indexOf(i)<count;
          b.classList.toggle('join',i<3&&order.indexOf(i)+1<count);
        });
        holes[order[count]]?.focus({preventScroll:true});
      }
      const undo=document.createElement('button');undo.textContent='拆一针';
      undo.onclick=()=>{count=Math.max(0,count-1);paint()};
      $('choices').prepend(undo);paint();break;
    }
    case 'bowls':
      panel('visit','一摞粗碗','老人把最后一只碗摞好，递给你一捆裹碗的稻草。\n\n“前头滑，车板子也硬。草就这么一把，你看往哪儿使？”',[
        ['铺到冰上',()=>{j.bowls='share';effect('先给后车铺路','你把草搓散，和老人一道铺开。后面一辆车稳稳当当地过去了。\n\n“入了夜，老头子替你守着这段路。”')}],
        ['带去垫车',()=>{j.bowls='pad';effect('一把软和的草','你把稻草扎在车底。\n老人拍拍车把。“等哪天车上坐了人，垫在腰底下，颠不着。”')}],skip]);break;
    case 'stove':
      panel('visit','谁掌的勺？','灶边的大嫂听见“三针红线”，把头从热气里探出来。\n\n“是槐树庄的吧？那天把袋子收走的，就是粮站掌勺的小方。”',[
        ['问问小方',()=>{j.stove=true;effect('记住一个名字','“叫方禾。甭管多晚，他总留一碗在窗台上。\n上回问他给谁留的，他说，最后来那个，也得吃口热的。”')}],skip]);break;
    case 'tea':
      panel('visit','茶棚只剩一块布','添好灯油，茶棚的大爷又递来一壶开水。\n\n厚布可以裹住壶，把热乎劲留给方禾。也可以做成挡风的灯罩，照清前头的路。',[
        ['裹住热水壶',()=>{j.tea='warm';effect('掌心的温度','你把壶塞进方禾的被窝。他抿了一口，又把壶口转向你。\n\n“川哥，一人一半。”')}],
        ['缝个灯罩',()=>{j.tea='lamp';effect('共用一盏灯','灯焰终于不再左右摇晃。方禾伸手，把灯稍稍朝后移了移。\n\n“给后头也照点儿。”')}],skip]);break;
    case 'wick':case 'pine':{
      const pine=mark.kind==='pine';
      panel('visit',pine?'风把红布吹松了':'有一盏灯停在坡下',pine?'树上原先绑了两条布，一条指向岔路，一条指向村口。方禾指了指村里升起来的炊烟。\n\n“得让后面的车认得这条路。”':'坡下的人看不清车辙。守夜的老汉把风灯往上举了三回，盼着有人应一应。\n\n你的灯正好够得着高处的树杈。',[
        [pine?'系紧向村的红布':'举灯应他',()=>{
          sound.landmark('bell',-.4,.4);j.signal=true;
          effect(pine?'一抹红':'远远的一声“哎”',entries(j)[4].text+'\n\n“接着往前走吧。下一个岔口，我们也替你应着。”');
        }],skip]);break;
    }
    case 'sign':
      panel('visit','白旗下的路牌','积雪盖住了路牌。拖动手掌拂开雪，也可以点三次。',[skip]);
      clearSnow(()=>{
        $('description').textContent=j.signal?'“认得你们！前头的乡亲已经把信传过来了。车上这位叫什么？”':'雪底下露出“救护站”三个字。值夜的乡亲提灯问：“车上这位叫什么？”';
        const reply=document.createElement('button');
        reply.textContent='报上方禾的名字';
        reply.onclick=()=>{
          close();j.sign=true;
          effect('他叫方禾','“方是四方的方，禾是庄稼的禾。他是炊事员。”\n\n那人冲白旗下招手：“方禾到了！抬副担架来！”');
        };
        $('choices').prepend(reply);reply.focus({preventScroll:true});
      });break;
    }
  }
  window.trailStory={entries,discover};
})();
