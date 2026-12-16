/* 淮海车辙 · 冬路。地标按实际路程排布，日行和夜归共用同一张路线图。 */
(() => {
  'use strict';
  const W=1440, H=810, length=8400, ditch=4270;
  const laneY=lane=>616+50*lane;
  const markers=[1110,2640,3920,4570,5290,6980];
  const tufts=[1080,1970,2520,3360,3870,4590,4970,5900,6810,7310];
  const {sin,cos,abs,min,max,floor:trunc,PI}=Math;
  const motion=new WeakMap(), stamps=new Map();
  const ink='#101e27', umber='#754127', earth='#ae6536', wheat='#e0a55d',
    ivory='#ffedc7', blue='#4a6573', mist='#b0c0bb';
  const snow=night=>night?'#e7ddc9':'#fff4dc';
  const glow=night=>night?'#c3a575':'#ffdb8d';
  let g;
  function random(seed) {
    return () => ((seed=Math.imul(1664525,seed)+1013904223>>>0) / 4294967296);
  }
  function polygon(color, p, edge, line=1) {
    g.beginPath(); g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath(); g.fillStyle=color; g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=line;g.stroke();}
  }
  function stroke(color,line,...p) {
    g.beginPath(); g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.strokeStyle=color;g.lineWidth=line;g.stroke();
  }
  function place(x,y,xScale=1,yScale=xScale) {
    g.save();g.translate(x,y);g.scale(xScale,yScale);
  }
  // Only the fixed artwork is cached. The map has one entry per plate, never per frame.
  function register(key,x,y,w,h,draw,scale=1.25) {
    const block={x,y,w,h,draw,scale,image:null};
    stamps.set(key,block);
  }
  function bake(block) {
    if(block.image)return;
    const {x,y,w,h,draw,scale}=block, outer=g;
    const image=document.createElement('canvas');
    image.width=Math.ceil(w*scale);image.height=Math.ceil(h*scale);
    g=image.getContext('2d');g.scale(image.width/w,image.height/h);
    g.translate(-x,-y);g.lineJoin='round';g.lineCap='round';
    try { draw();block.image=image; }
    finally { g=outer; }
  }
  function print(key,x=0,y=0) {
    const b=stamps.get(key);
    if(!b.image)bake(b);
    g.drawImage(b.image,x+b.x,y+b.y,b.w,b.h);
  }

  // One roadside poplar between the two far views. Draw branches in raised relief.
  function poplar(night) {
    const rng=random(378), lit=glow(night), flank=night?'#2f4453':'#654936';
    function branch(x,y,a,d,r,level) {
      const k=a+(rng()-.5)*.5, x1=x+d*.45*cos(a), y1=y+d*.45*sin(a);
      const u=x1+d*.55*cos(k), v=y1+d*.55*sin(k);
      stroke(ink,r,x,y,x1,y1,u,v);
      if(r>1.3)stroke(lit,r*.17,x,y-r*.36,x1,y1-r*.36,u,v-r*.36);
      if(r>4)stroke(snow(night),r*.12,x1,y1-r*.5,u,v-r*.5);
      if(level>0){
        branch(u,v,k-.1,d*(.59+rng()*.27),r*.61,level-1);
        branch(x1,y1,k+(.3+rng()*.7)*(rng()>.5?1:-1),d*.69,r*.55,level-1);
      }
    }
    for(const sign of [-1,1]) {
      place(0,0,sign,1);
      for(let i=0;i<7;i++)branch(9,76+53*i,-.4-rng()*.75,60+rng()*59,5+rng()*7,5);
      g.restore();
    }
    polygon(ink,[-72,595,-43,569,-34,514,-38,401,-27,307,-24,216,-36,120,-30,-6,28,-8,27,113,40,231,31,311,41,462,33,525,44,568,76,595]);
    for(let i=0;i<243;i++){
      const y=rng()*574, x=(rng()-.5)*(y<210?40:55), h=12+47*rng(), dx=rng()*10-5;
      polygon(i%8===0?blue:flank,[x,y,x+1+rng()*3,y+h*.6,x+dx,y+h,x+dx*.2-1,y+h*.62]);
      if(i%3===0)stroke(lit,.5+rng(),x,y,x+dx*.4,y+h*.46);
    }
    for(let i=0;i<6;i++){
      const x=rng()*36-17,y=16+i*87+46*rng();
      stroke(ink,6,x-5,y-9,x-8,y,x-3,y+16,x+4,y+9,x+5,y,x-3,y-5,x-6,y,x-1,y+8);
      stroke(mist,1,x-6,y-3,x-7,y+3,x-2,y+12);
      stroke(lit,.8,x-1,y-2,x+3,y+2,x+2,y+6);
    }
    for(const side of [-1,1]) {
      place(0,0,side,1);
      polygon(snow(night),[25,298,25,320,29,351,35,369,52,347,42,361,37,378,32,374,30,366,28,385,27,347,23,332]);
      polygon(mist,[33,545,29,538,31,514,34,497,34,456,38,461,35,510]);
      stroke(snow(night),2.3,33,525,36,547,54,582);
      stroke(flank,4,21,514,29,555,33,566,55,587);
      stroke(mist,1.8,28,421,22,482,30,537,46,580);
      stroke(lit,1.6,18,173,31,224,24,285);
      polygon(snow(night),[37,553,57,581,82,586,111,595,65,594,40,587,22,590,14,579,42,584]);
      g.restore();
    }
    for(let i=0;i<48;i++){
      const x=(rng()-.5)*212, y=583+rng()*12;
      stroke(i%3?ink:snow(night),rng()*2+.8,x,y,x+5+rng()*21,y+rng()*3);
    }
  }

  function gravel(night) {
    const rng=random(174), light=snow(night);
    polygon('rgba(48,33,26,.58)',[-135,6,-104,-4,-73,-11,58,-12,114,-6,134,3,112,11,71,12,51,16,-24,13,-60,17,-119,12]);
    for(let i=0;i<25;i++) {
      const row=i>12;
      const x=-119+(i%13)*19+rng()*10, y=(row?10:-4)+rng()*6;
      const w=row ? 11+rng()*20 : 8+rng()*17;
      const h=w*(.37+.34*rng());
      const x0=x-w*.58, y0=y-h;
      polygon(ink,[x0-4,y+2,x0+5,y0+3,x+1,y0-3,x+w*.35,y0+1,x+w*.56,y-1,x+2,y+3]);
      polygon(i%4===0?'#9c6b4b':blue,[x0,y-2,x0+4,y0+3,x+1,y0-2,x+w*.39,y0+3,x+w*.3,y-1,x+w*.17,y0+6,x-1,y]);
      polygon(i%3===1?glow(night):light,[x0+3,y0+4,x+1,y0-2,x+w*.31,y0+2,x+3,y0+4,x-3,y0+2]);
      if(row)stroke(mist,1.1,x+w*.21,y0+4,x+w*.29,y-3);
    }
  }
  function frost(night) {
    const shade=night?'#2d6782':'#437989', top=night?'#6bb2cf':'#85c8cf';
    polygon('#1b3542',[-136,4,-117,-6,-92,-9,-103,-13,-42,-17,-4,-12,16,-16,49,-13,79,-17,129,-7,113,-2,136,8,97,13,54,12,27,17,-43,15,-67,19,-101,12,-124,14,-113,8]);
    polygon(shade,[-133,3,-110,-5,-86,-6,-97,-11,-45,-15,32,-11,78,-14,123,-7,103,-3,129,6,74,10,20,14,-30,11,-74,15,-118,9]);
    polygon(top,[-124,3,-91,-2,-62,-12,-17,-9,4,-13,37,-11,67,-6,110,-8,96,-1,114,4,77,8,34,3,-2,11,-44,7,-66,13,-109,6]);
    const white='#f1ffff';
    stroke(white,2.2,-131,4,-112,-4,-91,-7,-95,-11,-48,-15,-23,-12);
    stroke(white,2.5,6,-13,39,-12,76,-16,115,-10);
    stroke(white,1.5,-97,9,-63,14,-40,8,-29,12,5,11);
    for(let x=-105;x<114;x+=59) {
      polygon(white,[x,-3,x+31,-7,x+5,4,x-9,4]);
      stroke('#d4fbff',1,x-5,8,x+19,5,x+24,3);
      stroke(shade,1.3,x+25,12,x+14,3,x+25,2,x+16,-10);
      stroke(white,1,x+27,12,x+16,4,x+25,4);
    }
    for(let x of [-66,57]) {
      const h=x>0?-8:1;
      polygon(white,[x-12,h,x-2,h-2,x,h-11,x+2,h-2,x+12,h,x+2,h+2,x,h+11,x-2,h+2]);
    }
  }
  function timber(night) {
    polygon('rgba(35,22,20,.7)',[-131,13,-94,3,-65,-9,96,-6,130,11,73,17,-19,12,-70,17]);
    for(let i=0;i<3;i++) {
      place(i*82-80,(i===1?-7:5));
      g.rotate(i===0?-.105:i===1?.105:.045);
      polygon(umber,[-49,-6,-31,-9,39,-9,49,-4,49,5,37,10,-42,8,-50,4],ink,2);
      polygon(earth,[-42,-7,-19,-9,35,-7,43,-3,-33,-2]);
      polygon(ink,[-43,4,-26,0,-2,3,-9,0,19,2,39,-1,35,6,-26,6]);
      polygon(glow(night),[34,-8,44,-7,50,-3,49,4,42,9,34,8,30,-1],ink,1.6);
      stroke(umber,1.6,38,5,35,0,38,-5,45,-2,44,3,40,3,40,0);
      stroke(glow(night),1,-42,-1,-21,-2,-10,-1,16,-3);
      stroke(snow(night),2.7,-42,-7,-30,-10,-15,-8,-8,-10,11,-8);
      polygon(umber,[-14,-5,-23,-14,-15,-12,-10,-13,1,-5],ink,1.2);
      stroke(wheat,1.4,-21,-13,-11,-11,-8,-7);
      g.restore();
    }
  }

  function mud(night) {
    const rng=random(738), light=night?'#91b1bf':'#ffc77b';
    const pit=night?'#233342':'#522d1e', rim=night?'#533c2e':umber;
    polygon(rim,[-222,2,-186,-16,-173,-30,-126,-26,-95,-35,-70,-29,-22,-33,4,-26,36,-37,104,-26,140,-31,176,-23,180,-12,208,-7,195,12,212,19,183,22,156,40,101,34,54,45,3,38,-21,42,-75,34,-148,43,-165,32,-207,27,-188,18]);
    polygon(ink,[-207,2,-172,-16,-161,-25,-98,-19,-71,-26,2,-20,43,-29,125,-16,171,-21,183,-6,192,12,145,32,73,23,31,34,-37,26,-102,34,-167,24]);
    polygon(pit,[-177,6,-146,-11,-82,-8,-22,-14,57,-8,127,-13,155,-8,183,11,167,18,119,16,80,24,13,19,-45,24,-118,16,-166,20]);
    const water=night?'#365f74':'#a97145';
    polygon(water,[-167,12,-132,5,-85,6,-42,1,-55,8,-15,5,41,-3,89,3,152,7,165,13,129,12,98,18,41,12,-2,17,-49,14,-125,20]);
    for(let i=0;i<100;i++){
      const x=rng()*327-170,y=rng()*30-9;
      stroke([light,ink,earth,water,pit,ink][i%6],.4+1.9*rng(),x,y,x+rng()*25,y-rng()*1.5);
    }
    for(let i=0;i<82;i++) {
      const x=rng()*390-200, y=(i%2===0?-29:33)+rng()*13-7, h=3+7*rng();
      polygon(i%3===0?pit:rim,[x,y,x+7,y-h,x+13,y-h+1,x+19,y,x+7,y+4]);
      stroke(i%5===0?snow(night):wheat,1.2,x+3,y-h*.5,x+7,y-h,x+13,y-h+1);
    }
  }

  function plank(night,n) {
    const rng=random(930+n);
    polygon('rgba(14,18,22,.65)',[-68,-11,62,-16,73,18,71,29,-73,33]);
    polygon(umber,[-71,-12,65,-17,71,22,70,27,-70,29],ink,2.3);
    polygon(night?'#aa7950':'#e5a85a',[-65,-18,65,-18,71,21,-71,23],ink,2);
    polygon(glow(night),[-64,-16,62,-17,55,-12,39,-14,10,-11,-11,-13,-64,-11]);
    for(let i=0;i<26;i++) {
      const x=-63+rng()*109,y=rng()*34-14;
      stroke([ink,umber,glow(night),earth][i%4],.46+.85*rng(),x,y,min(x+9+rng()*39,65),y-.5-rng()*1.3);
    }
    for(let h of [-9,13]) {
      for(let x of [-55,55]){
        polygon(ink,[x-3,h,x-1,h-3,x+3,h-1,x+2,h+3,x-3,h+2]);
        stroke(ivory,1,x-2,h-1,x+1,h-2);
      }
    }
    stroke(glow(night),2,-65,21,-37,20,12,21,67,19);
    stroke(ink,1.5,-61,-17,-65,19,-62,27);
  }

  function bank(night) {
    const rng=random(12);
    polygon(ink,[-252,1,-126,-29,-53,-32,95,-31,171,-20,245,0,153,26,97,22,11,35,-107,25,-134,32,-220,11]);
    polygon(night?'#9f7855':'#e8af67',[-259,-8,-125,-33,-10,-39,88,-34,167,-25,258,-6,213,10,121,13,24,17,-101,14,-213,11]);
    stroke(snow(night),3,-240,-11,-124,-33,5,-38,120,-30,208,-15);
    for(let i=0;i<114;i++){
      const x=rng()*412-218,y=rng()*33-14+x*x*.00021;
      const h=y-10;
      stroke(i%3===0?glow(night):umber,.4+rng()*1.5,x,h,x+16*rng()+5,h+x*.012);
    }
    for(let i=0;i<22;i++) {
      const x=i*19-214;
      stroke(umber,3,x,13,x+8,22);
      stroke(wheat,2,x+4,12,x+11,17);
    }
  }

  function reeds(seed,night) {
    const rng=random(seed), clay=night?'#a3896b':'#c98742', light=glow(night);
    for(let i=0;i<19;i++) {
      const x=(rng()-.5)*42, w=rng()*66-20, h=18+rng()*70;
      const tip=x+w, r=i%5;
      g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+w*.27,-h*1.23,tip,-h*.86);
      g.quadraticCurveTo(x+w*.26,-h*1.15,x+3,0);
      g.fillStyle=i%4===0?light:i%2?clay:ink;g.fill();
      if (r<2) {
        stroke(clay,1,tip,-h*.86,tip+12,-h*.77);
        for(let k=0;k<5;k++) {
          const dx=k*3, y=-h*.86+dx*.44;
          stroke(k%2?light:clay,2,tip+dx,y,tip+dx+3,y+(k%2?6:-2));
        }
      }
    }
    polygon(ink,[-54,2,-43,-9,-33,-4,-21,-15,-10,-11,5,-4,18,-10,34,-10,55,1,12,9]);
    polygon(snow(night),[-56,-1,-31,-10,-24,-15,-15,-11,-8,-13,0,-8,18,-12,25,-8,35,-10,48,-2,22,-5,14,-2,8,-5,-4,-2,-22,-9,-36,-3]);
    for(let i=0;i<15;i++) {
      const x=rng()*74-41;
      stroke(i%3===1?mist:blue,1.1,x,1-rng()*8,x+3,4-rng()*6);
    }
  }
  function flag(t,night,variant,storm) {
    const wind=sin(3.8*t+variant*4.8)*3.2+storm*4.8*sin(9*t+variant);
    const height=variant===2?-203:-159;
    stroke(ink,6,-2,-1,5,height);
    stroke(wheat,2,0,-4,6,height+4);
    for(let i=0;i<5;i++)stroke(umber,2,1+i,-18-i*29,3+i,-18-i*29);
    place(4,height+8);
    const vermilion=night?'#c24227':'#da3219';
    polygon(vermilion,[0,0,-22,-1-wind,-47,5-wind,-68,5,-95,-1+wind,-87,12+wind,-98,25+wind,-74,30,-55,31,-34,26-wind,-15,27-wind,-2,32],night?'#511e14':'#912413',1.3);
    polygon('#922219',[-4,19,-22,12-wind,-39,21-wind,-68,24,-90,19+wind,-78,29,-56,30,-28,23-wind,-2,29]);
    stroke('#ff8a41',1.6,-2,2,-20,1-wind,-44,7-wind,-70,7,-93,2+wind);
    stroke('#ff7536',1.1,-52,11-wind,-40,10-wind,-29,6-wind);
    stroke(ink,1.6,-2,-1,3,-3);
    stroke(ink,1.6,-3,30,2,32);
    g.restore();
  }


  function tracks(night) {
    const rng=random(665);
    for (const y of [616,666]) {
      const dark=night?'rgba(20,24,31,.48)':'rgba(81,45,26,.43)';
      const bright=night?'rgba(255,211,156,.62)':'rgba(255,236,183,.69)';
      stroke(dark,7,-1,y,W+1,y);
      stroke(dark,1.4,-1,y-5,W+1,y-5);
      stroke(bright,1.7,-1,y+4,W+1,y+4);
      for(let i=0;i<130;i++){
        const x=rng()*W, h=y+1+rng()*5;
        stroke(i%3?bright:dark,.5+rng()*1.8,x,h,x+14*rng(),h-.4);
      }
    }
  }
  function light(radius,rgb,strength) {
    const halo=g.createRadialGradient(0,0,0,0,0,radius);
    halo.addColorStop(0,'rgba('+rgb+','+strength+')');
    halo.addColorStop(.44,'rgba('+rgb+','+strength*.38+')');
    halo.addColorStop(1,'rgba('+rgb+',0)');
    g.fillStyle=halo;g.fillRect(-radius,-radius,radius*2,radius*2);
  }
  function trail() {
    const beam=g.createLinearGradient(-118,0,406,0);
    beam.addColorStop(0,'rgba(255,192,78,0)');
    beam.addColorStop(.21,'rgba(255,220,111,.88)');
    beam.addColorStop(.48,'rgba(255,199,84,.57)');
    beam.addColorStop(1,'rgba(255,206,101,0)');
    stroke(beam,10,-118,0,406,0);
    stroke(beam,2.8,-118,0,406,0);
    stroke('#fff9ce',2.3,-49,2,-4,2,24,1,72,1);
    stroke(ink,1.2,-61,5,19,5,64,4);
  }
  for(const night of [false,true]){
    register('tree'+night,-360,0,720,599,()=>poplar(night));
    register('track'+night,0,602,W,79,()=>tracks(night),1.2);
    register('rock'+night,-144,-31,288,56,()=>gravel(night));
    register('wood'+night,-144,-31,288,56,()=>timber(night));
    register('ice'+night,-144,-31,288,56,()=>frost(night));
    register('mud'+night,-232,-49,464,102,()=>mud(night));
    register('bank'+night,-270,-46,540,90,()=>bank(night));
    register('mark'+night,-62,-110,175,122,()=>reeds(82,night));
    for(let i=0;i<3;i++) {
      register('plank'+i+night,-77,-27,154,64,()=>plank(night,i));
      register('near'+night+i,-65,-110,175,124,()=>reeds(193+i*113,night));
      register('tuft'+night+i,-65,-110,175,124,()=>reeds(111+i,night));
    }
  }
  register('trail',-120,-8,530,16,trail);
  register('lantern',-76,-76,152,152,()=>light(76,'255,135,34',.59));
  register('tracklight',-100,-100,200,200,()=>light(100,'255,213,96',.78));

  // Prepare small plates on idle frames while the introduction is on screen.
  // Both the queue and the temporary warm-up context are released on completion.
  function warm() {
    const queue=Array.from(stamps.values(),block=>()=>bake(block));
    const scratch=document.createElement('canvas').getContext('2d');
    for(const opts of [{bags:6},{back:true},{back:true,hurt:.6,assist:true}]){
      queue.unshift(()=>window.paintCart?.(scratch,opts));
    }
    let i=0;
    const schedule=window.requestIdleCallback
      ? fn=>window.requestIdleCallback(fn,{timeout:300})
      : fn=>window.setTimeout(fn,22);
    function work() {
      const until=performance.now()+3;
      do {queue[i++]();} while (i<queue.length && performance.now()<until);
      if(i<queue.length)schedule(work);
    }
    schedule(work);
  }
  if(typeof window.addEventListener==='function') {
    if(document.readyState==='complete')warm();
    else window.addEventListener('load',warm,{once:true});
  }

  // Preserve fractional translation in all three planes. The mirrored strips
  // meet under a one-pixel bleed so a fractional camera can't expose a crack.
  function strip(img,offset,top,bottom,trackKey) {
    const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height;
    const h=bottom-top, tile=trunc(-offset/W);
    for(let j=tile;j<=tile+1;j++) {
      const x=offset+j*W, reversed=(j&1)!==0;
      if(x>=W || x+W<=0)continue;
      place(x+(reversed?W:0),0,reversed?-1:1,1);
      g.drawImage(img,0,top*ih/H,iw,h*ih/H,-.5,top,W+1,h);
      if(trackKey)print(trackKey);
      g.restore();
    }
  }

  const windows1=[[24,399,.52],[373,403,.77],[437,398,.65],[713,406,.52],[1262,371,.51]];
  const windows2=[[145,396,1],[216,366,.9],[589,402,.89],[655,400,.65],[799,383,.6],[1135,361,.53]];
  function lights(windows,x,t) {
    for(const [u,v,size] of windows) {
      if(x+u<-93||x+u>W+93)continue;
      place(x+u,v,size);
      g.globalAlpha*=.8+.077*sin(t*4+u)+.07*cos(t*2.7+v);
      print('lantern');
      g.restore();
    }
  }

  function landscape(img,img2,back,d,t) {
    const sign=back?1:-1, slide=sign*d*W/length;
    const seam=back?slide:W+slide;
    const roadStart=back?604:598;
    const alt=img2 && (img2.naturalWidth||img2.width)>0 && img2.complete!==false;
    g.drawImage(img,slide,0,W,H);
    if(alt)g.drawImage(img2,slide-sign*W,0,W,H);
    else {
      place(seam,0,-1,1);
      g.drawImage(img,back?0:-W,0,W,H);
      g.restore();
    }
    if(back) {
      lights(windows1,slide,t);
      if(alt)lights(windows2,slide-W,t);
    }
    if(d>0&&d<length){
      place(seam,0);
      g.globalAlpha*=min(1,d/105,(length-d)/105);
      print('tree'+back);g.restore();
    }
    strip(img,sign*d,roadStart,689,'track'+back);
    const close=sign*d*1.18;
    strip(img,close,689,H);
    const edge=close-W*trunc(close/W);
    if(edge>0&&edge<W) {
      const variation=trunc(abs(close)/W)%3;
      place(edge,810,variation===2?-1.75:1.5,1.02);
      g.globalAlpha*=min(1,edge/85,(W-edge)/85);
      print('near'+back+variation);
      g.restore();
    }
  }

  function route(s,offset,back,t,storm) {
    const {boards=0,detour,hazards=[]}=s;
    for(let i=0;i<markers.length;i++){
      const x=offset+markers[i];
      if(x<-105||x>W+105)continue;
      place(x,597,i%3===1?-.8:.93,i%2?.88:1);
      flag(t,back,i%3,storm);
      print('mark'+back);
      g.restore();
    }
    for(const ob of hazards){
      const x=offset+ob.x;
      if(x<-151||x>W+151)continue;
      print(ob.kind+back,x,laneY(ob.lane));
    }
    const x=offset+ditch;
    if(x>-275&&x<W+275) {
      place(x,638);
      print('mud'+back);
      if(detour) {
        place(0,1,1,1.4);
        print('bank'+back);
        g.restore();
      } else for(let i=0;i<min(3,boards);i++){
        place((i-1)*130,-2,1,1.76);
        print('plank'+i+back);
        g.restore();
      }
      g.restore();
    }
  }

  function foreground(back,offset) {
    for(let i=0;i<tufts.length;i++){
      const x=offset+tufts[i]; if(x<-125||x>W+125)continue;
      const scale=.44+(i%3)*.078;
      place(x,704,scale*(i%2===0?1:-1),scale);
      print('tuft'+back+(i%3));g.restore();
    }
  }

  // Stable particle seeds. Increasing wind adds thin streaks without jumping
  // the original flakes or leaving a timer running after the player stops.
  function snowDrift(back,d,t,storm) {
    const offset=back?d:-d;
    g.fillStyle=back?'#fff7dc':'#fff6d7';
    g.strokeStyle=back?'#f4f5dc':'#fffdf4';
    g.beginPath();
    for(let i=0;i<52;i++){
      const x=(i*491+offset*(.18+.14*(i%4))-t*(8+i%5*6))%1500;
      const y=(i*211+t*(13+i%3*10))%862-24;
      const cx=(x+1500)%1500-26+16*cos(t*.9+i);
      const radius=(i%7===2?1.94:1.13);
      g.moveTo(cx+radius,y);g.arc(cx,y,radius,0,2*PI);
    }
    g.globalAlpha=.67;g.fill();
    if(storm<.002)return;
    g.fillStyle=back?'#acc4d3':'#e6ecdf';
    g.globalAlpha=.1*storm;g.fillRect(0,0,W,H);
    for(let layer=0;layer<3;layer++){
      const speed=77+layer*101;
      g.beginPath();
      for(let i=0;i<72;i++){
        const drift=speed*(1+(i%11)*.04);
        const x=(i*211+layer*641+offset*(.38+layer*.34)-t*drift)%1540;
        const cx=(x+1540)%1540-36+14*sin(i+t*1.43);
        const y=(i*353+layer*248+t*(37+layer*49+i%8*2))%880-23;
        g.moveTo(cx,y);
        g.lineTo(cx+drift*.053,y-2-layer*2.7);
      }
      g.globalAlpha=storm*(.43-.065*layer);
      g.lineWidth=1.1+layer*.7;g.stroke();
    }
  }
  function chips(x,y,sign,d,v,impact,night,muddy) {
    if(v<.04)return;
    place(x,y,sign,1);
    g.globalAlpha=min(1,v)*.87;
    for(let i=0;i<7+11*impact;i++) {
      const a=(d*.012+i*.419)%1; // lifetime
      const u=-9-a*(71+i%5*10);
      const h=-4*a*(1-a)*(5+(i%4)*3+impact*(13+i%3*6));
      const size=1.4+(i%3)*.56+impact;
      g.fillStyle=muddy?umber:i%4===2?ink:i%2?glow(night):snow(night);
      g.fillRect(u,h,size*1.54,size);
    }
    g.restore();
  }

  // Integrate step and wheel phase independently. A lane change alters apparent
  // height, but never multiplies the accumulated distance by a different scale.
  function advance(s,d,t,v,scale,rough) {
    let f=motion.get(s);
    const goal=.53+.47*Math.sqrt(v), walking=min(1,v*5.5);
    if(!f||d<f.d||t<f.t||d-f.d>130) {
      f={d,t,scale,stride:goal,wheel:d/scale,gait:d/(scale*176*goal),rough,walking};
      motion.set(s,f);
    }
    const blend=1-Math.exp(-16*(t-f.t));
    const stride=f.stride+(goal-f.stride)*blend;
    const travel=(d-f.d)*2/(scale+f.scale);
    f.wheel+=travel;
    f.gait+=travel/((f.stride+stride)*88);
    f.walking+=(walking-f.walking)*blend;
    f.rough+=(rough-f.rough)*blend;
    f.d=d;f.t=t;f.scale=scale;f.stride=stride;
    return f;
  }

  window.paintRoad=(ctx,img,s,img2)=>{
    const {back=false,d=0,v=0,rough=0,hurt=0,assist=false,detour=false,
      boards=0,t=0,lane=.32,storm=0}=s;
    const pos=back?length-d:d, axle=back?980:460;
    const offset=axle-pos, sign=back?-1:1, scale=1.085+.105*lane;
    const f=advance(s,d,t,v,scale,rough);
    const dx=abs(pos-ditch), edge=max(0,1-dx/235);
    const muddy=boards<3&&!detour&&dx<209;
    const grade=detour?-edge*13:boards<3?edge*(assist?4:11):0;
    const impact=f.rough*(.36+.64*v);
    const jolt=impact*(sin(pos*.113)*3.8-2.7+2.1*sin(pos*.219));
    const tilt=impact*(.041*sin(pos*.097)+.032*sin(pos*.044))+.008*v*sin(d*.027);
    const ground=laneY(lane)+grade;
    g=ctx;g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
    g.lineJoin='round';g.lineCap='round';g.imageSmoothingEnabled=true;
    landscape(img,img2,back,d,t);
    route(s,offset,back,t,storm);
    place(axle,ground,sign,1);
    print('trail');
    place(0,0,1,.145);print('tracklight');g.restore();
    if(back) {
      place(121,0,1.42,.27);print('lantern');g.restore();
    }
    g.restore();
    place(axle,ground+jolt,sign*scale,scale);
    window.paintCart(g,{back,distance:f.wheel,gait:f.gait,strideRatio:f.stride,walking:f.walking,
      speed:v,time:t,hurt,assist,tilt,bags:6,wind:storm,ground:-jolt/scale});
    g.restore();
    chips(axle,ground,sign,d,v,impact,back,muddy);
    foreground(back,offset);
    snowDrift(back,d,t,storm);
    g.restore();g=null;
  };
})();
