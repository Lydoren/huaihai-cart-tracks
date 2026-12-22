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


  // 路边物件与路障共用里程坐标。标签锚在物件上沿，物件本身在车轮后方。
  const verge=584;
  const sites={
    sew:[134,sewing], bowls:[118,crockery], stove:[124,kitchen],
    tea:[175,teaStand], pine:[205,sapling], wick:[176,windbreak], sign:[190,signpost]
  };
  function siteX(s,at){
    const d=Number.isFinite(s.survey)?s.survey:s.d;
    return s.back ? 680+d-at : 760+at-d;
  }
  window.trailXY=(s,mark)=>[siteX(s,mark.at),verge-sites[mark.kind][0]];

  function oval(c,x,y,w,h,edge,line=1.7){
    g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);
    g.fillStyle=c;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=line;g.stroke()}
  }
  function shelf(night){
    for(const x of [-49,42]){
      place(x,0,x<0?1:-1,1);
      polygon(umber,[-9,0,-3,-51,12,-52,3,-1],ink,2);
      stroke(wheat,2,-6,-4,0,-46);
      stroke(ink,1,1,-9,5,-33);
      g.restore();
    }
    polygon(umber,[-69,-58,-54,-64,56,-64,70,-58,68,-43,-66,-44],ink,2);
    polygon(night?earth:wheat,[-67,-57,-53,-63,52,-63,67,-57]);
    stroke(ink,2,-66,-56,65,-56);
    stroke(snow(night),3,-65,-58,-59,-61,-53,-59,-34,-58);
    for(let x=-64;x<60;x+=23)stroke(earth,1.5,x,-49,x+20,-52,x+13,-51);
    stroke(wheat,1.5,27,-48,61,-50);
  }
  function sewing(){
    shelf(false);
    oval(ink,1,-59,45,4);
    polygon(earth,[-56,-86,-42,-61,-22,-58,33,-59,44,-62,55,-86],ink,2);
    for(let i=-5;i<=5;i++){
      const y=-59-abs(i)*.68;
      stroke(wheat,2,i*9.4,-80,i*7.6,y);
      stroke(ink,1,i*9.4-3,-80,i*7.6-3,y);
    }
    for(let y=-76;y<=-66;y+=5){
      stroke(umber,1.6,-44,y-4,-27,y-1,0,y,29,y-1,46,y-5);
      stroke(ivory,.8,-32,y,-8,y+2,29,y+1);
    }
    oval(wheat,0,-86,57,12,ink,2);
    oval(umber,0,-86,52,8,ink);
    polygon(mist,[-40,-85,-28,-93,-16,-110,-1,-108,8,-88,6,-80,-26,-81],ink,2);
    stroke(blue,3,-31,-84,-13,-104,-19,-89,-7,-97);
    stroke(ivory,2,-18,-102,-13,-108,-6,-106);
    stroke(ink,3,-19,-97,-33,-124);
    stroke(ivory,1,-20,-98,-34,-124);
    place(21,-101);g.rotate(.26);
    for(const y of [-17,17])oval(wheat,0,y,20,5,ink);
    g.fillStyle='#8e1810';g.fillRect(-16,-17,32,33);
    for(let y=-14;y<17;y+=3)stroke(y%2?'#f86032':'#e53012',1.6,-14,y,8,y-2,15,y-1);
    oval(wheat,0,-17,20,5,ink);oval(ink,0,-17,7,2.4);
    g.restore();
    stroke(ivory,1.5,-49,-81,-30,-78,0,-76,32,-78,48,-81);
    for(let x=-44;x<48;x+=9)stroke(umber,1.4,x,-77-x*x*.002,x+3,-74-x*x*.002);
  }
  function bowl(x,y){
    place(x,y);
    polygon('#ece2bd',[-32,-2,-26,10,-13,18,-12,22,12,22,14,18,23,13,32,-2],ink,1.8);
    polygon('#778c91',[-28,2,-25,9,-11,17,4,18,-10,13,-17,4]);
    stroke('#244565',2,-26,9,-12,13,6,14,21,11,27,8);
    for(let k=-16;k<20;k+=9){
      const h=9-k*k*.009;
      stroke('#244565',1.4,k-2,h,k,h+1,k+2,h-1);
    }
    oval('#95a9a6',0,-1,32,6,ink);
    oval('#573425',0,0,25,3.5);
    stroke(ivory,1.4,1,2,10,1,13,-1);
    g.restore();
  }
  function crockery(){
    polygon(blue,[-80,0,-76,-27,-59,-52,-6,-55,48,-51,65,-43,78,-11,67,1],ink,2.6);
    polygon('#d29d70',[-73,-31,-58,-51,20,-54,48,-50,67,-42,46,-31,-18,-28]);
    polygon(ink,[-79,-1,-70,-29,-32,-27,-26,-16,-11,-10,29,-10,53,-30,46,-12,71,-13,77,0]);
    stroke(mist,2,-60,-17,-54,-24,-34,-21,-43,-20);
    stroke(wheat,2,22,-24,47,-29,64,-39,71,-23);
    for(let i=0;i<8;i++)stroke(ink,1,i*6-16,-24,i*6-24,-13);
    polygon(ivory,[-76,-29,-58,-54,-41,-57,2,-53,-48,-47,-62,-32,-64,-38]);
    for(let i=0;i<4;i++)bowl(-25+i%2*3,-67-i*12);
    bowl(33,-63);
    for(let k=0;k<2;k++)stroke(umber,2.8,35+k*5,-66,55+k*10,-108);
    stroke(wheat,1,36,-67,56,-108);
  }
  function kitchen(){
    polygon(umber,[-64,-3,-54,-57,-31,-66,36,-66,54,-57,63,-2],ink,2.5);
    for(let i=0;i<4;i++){
      const y=-55+14*i;
      for(let x=-54;x<48;x+=26){
        const l=x+(i%2)*6;
        polygon(i%2?earth:'#975236',[l,y,l+23,y,l+22,y+11,l-1,y+11],ink,1.1);
        stroke(wheat,1,l+2,y+2,l+17,y+2);
      }
    }
    polygon(ink,[-30,-1,-27,-30,-18,-38,15,-38,25,-30,28,-1]);
    for(let x=-58;x<45;x+=99)stroke(ink,5,x,-76,x+13,-84,x+16,-75);
    polygon(ink,[-59,-82,-47,-61,-24,-48,23,-48,45,-61,59,-82]);
    polygon(blue,[0,-53,27,-59,35,-74,54,-80,42,-62,21,-52]);
    stroke(wheat,1.8,-52,-74,-40,-61,-14,-52);
    oval(blue,0,-82,60,9,ink,2.4);
    oval('#efbe6b',0,-82,53,6,ink,1.6);
    for(let i=0;i<19;i++)stroke(i%3?ivory:earth,1.4,sin(i*11)*45,-83+i%5,sin(i*11)*45+2,-84+i%5);
    stroke(ink,7,18,-80,56,-119);stroke(wheat,3,17,-82,56,-121);
    for(let i=0;i<2;i++){
      place(38+i*8,-9+i*8,.82);g.rotate(-.19+i*.26);
      polygon(earth,[-24,-4,52,-5,56,4,-23,4],ink,2);
      stroke(wheat,1,-21,0,34,-2);
      oval(wheat,53,0,4,5,ink);
      g.restore();
    }
  }

  function hook(){
    polygon(umber,[-9,0,-5,-168,7,-173,7,-2],ink,2);
    stroke(wheat,2,5,-8,2,-104,6,-168);
    stroke(ink,8,1,-110,41,-152);
    stroke(earth,3,1,-110,41,-152);
    polygon(umber,[-19,-162,64,-167,63,-155,-23,-149],ink,2);
    stroke(mist,3,-19,-163,1,-167,19,-164,49,-169,65,-167);
    for(let i=0;i<4;i++)stroke(wheat,1.6,-9,-153+i*3,10,-161+i*3);
  }
  function teaStand(){
    place(-69,0);hook();g.restore();
    place(26,-1,.86,1);shelf(true);g.restore();
    place(35,-90);
    stroke(ink,6,-24,-12,-21,-39,-12,-49,8,-51,21,-40,25,-10);
    stroke(earth,2,-26,-12,-22,-39,-12,-50,8,-52);
    polygon(blue,[21,4,38,-4,50,-22,63,-20,53,-16,45,5,24,14],ink,2.5);
    stroke(wheat,2,26,4,41,-5,51,-20);
    oval(ink,0,27,27,5);
    polygon('#385164',[-25,25,-34,14,-31,-5,-18,-18,16,-18,31,-6,34,14,23,26,3,28],ink,2.5);
    polygon(ink,[-14,-11,10,-14,27,-5,31,16,16,24,-5,25,10,15,8,-2]);
    stroke(wheat,3,-24,15,-24,0,-15,-11);
    stroke(ivory,1,-31,15,-30,-5,-20,-15);
    stroke(earth,2,-29,19,-5,22,13,22);
    oval(blue,0,-18,22,5,ink);
    oval(ink,0,-23,6,5);stroke(ivory,1,-13,-19,-9,-20);
    g.restore();
    place(-12,-59,.6);bowl(0,-23);g.restore();
  }
  function windbreak(){
    place(-27,0);hook();g.restore();
    place(-39,2,-.81,.85);reeds(869,true);g.restore();
    place(30,4,.59);reeds(146,true);g.restore();
    polygon(mist,[-85,-10,-52,-19,-43,-17,-33,-23,-14,-15,18,-23,71,-4,43,1,-51,0],ink,1.5);
    stroke(ivory,2,-72,-13,-54,-19,-38,-17,-33,-22,-10,-14);
  }
  function lantern(){
    stroke(ink,3,0,0,-20,28,-15,70,15,70,20,28,0,0);
    polygon('#844023',[-20,27,-14,14,-6,13,-5,9,5,9,6,13,14,14,20,27],ink,2);
    stroke(wheat,2,-18,25,-12,15,-7,14,7,14);
    polygon('#e57a2f',[-16,26,-12,65,12,65,16,26],ink,2);
    polygon('#ffcf6d',[-10,29,10,29,12,59,6,63,-7,62,-12,55]);
    polygon(ivory,[0,60,-7,54,-2,44,1,35,5,46,7,55]);
    stroke(umber,1,-12,27,12,63);stroke(umber,1,12,27,-12,63);
    polygon(umber,[-19,73,-15,64,15,64,19,73],ink,2.5);
    stroke(wheat,2,-13,66,13,66);
  }
  function sapling(){
    const rng=random(85);
    polygon(umber,[-27,0,-35,-53,-22,-169,-19,-201,-11,-141,-19,-77,-7,-5],ink,3);
    stroke(mist,2,-22,-8,-28,-48,-22,-109,-22,-149);
    for(let i=0;i<6;i++){
      const y=-186+i*20,x=-19-i*1.5;
      for(let dir of [-1,1]){
        place(x,y,dir*(.5+i*.13),.7);
        const l=i===5?54:43+rng()*14;
        stroke(ink,6,-2,0,l,23,l+14,30);
        for(let n=0;n<24;n++){
          const a=rng()*l,b=a*.42;
          polygon(n%3===0?blue:ink,[a,b,a+7,b-18*rng(),a+26*rng(),b+26*rng(),a+2,b+6]);
        }
        stroke(mist,4,1,-5,12,-10,27,0,l*.88,4,l+6,16);
        stroke(snow(true),1.6,-2,-7,12,-11,38,1,l+3,10);
        g.restore();
      }
    }
    stroke(ink,7,-30,-46,26,-85,42,-116);
    stroke(mist,2,-31,-49,24,-87,43,-118);
    stroke(wheat,1.5,-12,-19,-23,-65,-20,-98);
    polygon(mist,[-69,0,-29,-9,-16,-6,1,-12,41,-4,53,2,-9,0]);
  }
  function signpost(){
    polygon(umber,[-6,0,3,-188,15,-185,10,-2],ink,2);
    stroke(wheat,2,5,-2,11,-176);
    for(let i=0;i<3;i++)stroke(mist,2,0,-181+i*17,15,-182+i*17);
    polygon('#cc8849',[-95,-94,-51,-118,76,-111,72,-58,-50,-66],ink,3.2);
    stroke(mist,4,-91,-96,-53,-119,-20,-121,-4,-117,49,-116,75,-113);
    stroke(wheat,2,-49,-113,61,-108);
    stroke(umber,2.5,-46,-70,43,-67,67,-71);
    for(let x of [-52,62])oval(ink,x,-90,3,3);
    stroke(ink,3,-64,-102,-82,-93,-64,-83);
    place(8,-87);g.rotate(.04);
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
    g.font='bold 29px KaiTi,STKaiti,serif';g.fillText('救护站',0,0,95);
    g.restore();
    place(-18,0,-.55,.48);reeds(85,true);g.restore();
  }
  // 每张版仅烘焙固定部分，风灯摆动、布角翻卷和蒸汽按场景时间绘制。
  for(const [kind,[height,draw]] of Object.entries(sites)){
    const night=['tea','pine','wick','sign'].includes(kind);
    register('site-'+kind,-112,-height-6,224,height+22,()=>{
      oval('#182938b8',-6,3,98,8);draw();
      const rng=random(height);
      for(let i=0;i<46;i++){
        const x=rng()*180-96,y=rng()*7-2;
        stroke(i%3===0?ink:snow(night),.6+2.4*rng(),x,y,x+rng()*16,y-1);
      }
    });
  }
  register('oil-lamp',-24,-3,48,82,lantern);
  register('steam',-24,-24,48,48,()=>light(24,'255,244,226',.63));

  function vapor(x,y,t,size) {
    for(let n=0;n<2;n++){
      const a=t*2+n*3;
      place(x-10+n*19,y,size);
      g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(8*sin(a),-15,-22,-22,10*sin(a),-37);
      g.bezierCurveTo(8,-53,-30,-58,-23+8*cos(a),-74);
      g.globalAlpha*=.32+.12*sin(a);
      g.strokeStyle='#755640';g.lineWidth=4;g.stroke();
      g.strokeStyle=ivory;g.lineWidth=3;g.stroke();
      g.restore();
    }
    for(let i=0;i<15;i++) {
      const a=(i/15+t*.43)%1;
      const dx=a*(32+15*sin(t*1.8+a*8));
      place(x-size*dx,y-size*83*a,size*(.39+.75*a));
      g.globalAlpha*=.81*(1-a);
      print('steam');g.restore();
    }
  }
  function cloth(t,white){
    const a=5*sin(t*3.2),b=7*sin(t*3.2-2),h=white?34:21;
    polygon(white?ivory:'#dd3316',[0,0,19,-3+a,49,2+b,76,5-a,70,11-a,78,h-a,51,h-2+b,22,h-3+a,0,h],white?blue:'#5d1b1c',2);
    polygon(white?mist:'#972114',[0,h*.5,20,h-8+a,43,h-13+b,62,h-6,34,h-4+b,19,h-4+a,0,h-2]);
    stroke(white?snow(true):'#fe8546',2,4,3,22,a,48,5+b,73,7-a);
    if(!white)for(let i=0;i<5;i++)stroke('#f05528',2,73,3+i*4-a,87-i%2*5,7+i*4-a);
  }
  function passingSites(s,t){
    if(!s.landmarks)return;
    for(const {kind,at,seen} of s.landmarks){
      const x=siteX(s,at);
      if(x< -145||x>W+145)continue;
      place(x,verge);print('site-'+kind);
      if(kind==='sew'){
        const u=sin(t*4)*5;
        g.beginPath();g.moveTo(23,-94);g.bezierCurveTo(48,-89,37,-49,61,-57);
        g.bezierCurveTo(92,-63,62+u,-31,76+u,-15);
        g.strokeStyle='#821b12';g.lineWidth=4;g.stroke();
        g.strokeStyle='#ff4518';g.lineWidth=2;g.stroke();
      }else if(kind==='tea'||kind==='wick'){
        const tea=kind==='tea';
        if(tea)vapor(86,-108,t,.64);
        place(tea?-19:23,-157);
        g.rotate(.081*sin(t*2.5)+.018*sin(t*4.3));
        print('oil-lamp');
        g.globalAlpha*=.93+.06*sin(t*8);
        print('lantern',0,44);g.restore();
      }else if(kind==='stove'){
        for(let i=-1;i<=1;i++){
          const h=21+8*sin(t*6+i*7);
          place(i*10,-7);
          polygon('#f45c1a',[-6,0,-9,-9,0,-h,7,-8,4,1]);
          polygon('#ffdf77',[-4,0,-3,-9,3,-h*.77,4,1]);
          g.restore();
        }
        place(-3,-14,.82,.62);print('lantern');g.restore();
        vapor(-5,-84,t,1.18);
      }else if(kind==='bowls')vapor(-24,-106,t,.58);
      else if(kind==='pine'){
        place(25,-91);g.rotate(.48);cloth(t+1,false);g.restore();
        place(22,-92);cloth(t,false);g.restore();
      }else if(kind==='sign'){
        if(!seen){
          polygon('#c4d3d5',[-59,-114,71,-111,69,-64,41,-69,25,-65,4,-71,-29,-69,-60,-76]);
          polygon(ivory,[-66,-111,-50,-120,-3,-116,26,-119,72,-112,67,-85,40,-92,8,-84,-21,-89,-41,-86,-61,-94]);
        }
        place(8,-181,-1,1);cloth(t,true);g.restore();
      }
      g.restore();
    }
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

  function landscape(img,img2,back,d,t,surveying) {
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
    strip(img,sign*d,roadStart,689,surveying?null:'track'+back);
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
      if(s.landmarks?.some(mark=>abs(siteX(s,mark.at)-x)<195))continue;
      place(x,597,i%3===1?-.8:.93,i%2?.88:1);
      flag(t,back,i%3,storm);
      print('mark'+back);
      g.restore();
    }
    passingSites(s,t);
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
    const {back=false,v=0,rough=0,hurt=0,assist=false,detour=false,
      boards=0,t=0,lane=.32,storm=0}=s;
    const surveying=Number.isFinite(s.survey), d=surveying?s.survey:(s.d??0);
    const pos=back?length-d:d, axle=back?980:460;
    const offset=axle-pos, sign=back?-1:1, scale=1.085+.105*lane;
    g=ctx;g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
    g.lineJoin='round';g.lineCap='round';g.imageSmoothingEnabled=true;
    landscape(img,img2,back,d,t,surveying);
    route(s,offset,back,t,storm);
    if(surveying){
      foreground(back,offset);
      snowDrift(back,d,t,storm);
      g.restore();g=null;
      return;
    }
    const f=advance(s,d,t,v,scale,rough);
    const dx=abs(pos-ditch), edge=max(0,1-dx/235);
    const muddy=boards<3&&!detour&&dx<209;
    const grade=detour?-edge*13:boards<3?edge*(assist?4:11):0;
    const impact=f.rough*(.36+.64*v);
    const jolt=impact*(sin(pos*.113)*3.8-2.7+2.1*sin(pos*.219));
    const tilt=impact*(.041*sin(pos*.097)+.032*sin(pos*.044))+.008*v*sin(d*.027);
    const ground=laneY(lane)+grade;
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
