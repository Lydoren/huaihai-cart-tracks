/* 淮海车辙 · 冬路。地标按实际路程排布，日行和夜归共用同一张路线图。 */
(() => {
  'use strict';
  const W=1440, H=810, floor=632, length=8400, ditch=4270;
  const {sin,cos,abs,min,max,floor:trunc,PI}=Math;
  const rocks=[1530,3060,5740,7390], stamps=new Map();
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
  // Cache only static pen strokes. No readback from the illustrations is required.
  function print(key,x,y,w,h,draw) {
    if (!stamps.has(key)) {
      const prev=g, layer=document.createElement('canvas');
      layer.width=Math.ceil(w*1.25);layer.height=Math.ceil(h*1.25);
      g=layer.getContext('2d');g.scale(layer.width/w,layer.height/h);
      g.translate(-x,-y);g.lineJoin='round';g.lineCap='round';
      draw();g=prev;stamps.set(key,layer);
    }
    g.drawImage(stamps.get(key),x,y,w,h);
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

  function gravel(night,id){
    const rand=random(551+id*91);
    const light=snow(night), gray=night?'#638294':'#8a9593';
    for(let i=0;i<115;i++) {
      const x=rand()*412-212,y=rand()*71-32;
      const w=(3+rand()*30)*(1-abs(x)/465);
      polygon(i%4===1?'rgba(250,222,151,.57)':'rgba(74,34,18,.45)',[x,y,x+5,y-2,x+w,y-2,x+w+4,y,x-w*.23,y+.6]);
    }
    // A rough frozen lip in the wheel rut, with exposed gravel and thin bright ice.
    for(let j=0;j<5;j++){
      const x=-196+rand()*38+j*79, y=rand()*11+2, w=45+rand()*25;
      polygon('rgba(43,31,25,.6)',[x-25,y+4,x+2,y-5,x+w*.6,y-8,x+w+13,y-2,x+w+20,y+2,x+w-1,y+3,x+30,y+7]);
      polygon(night?'#708796':'#b5b8ac',[x-13,y-1,x+7,y-9,x+w*.74,y-10,x+w,y-6,x+w-19,y-5,x+w+1,y-1,x+30,y-4]);
      stroke(light,2,x-8,y-2,x+6,y-9,x+22,y-10);
    }
    for(let i=0;i<46;i++) {
      const row=trunc(i/16);
      const x=-207+(i%16)*26+rand()*17;
      const y=-18+row*22+rand()*11;
      const w=(row===1?13:5)+rand()*(row===1?17:11);
      const h=w*(.3+.34*rand());
      const h0=y-h, x0=x-.52*w;
      polygon('rgba(26,23,22,.54)',[x0-w*.4,y+3,x0+2,y-5,x+w*.65,y,x+5,y+3]);
      polygon(i%3===2?umber:gray,[x0,y-3,x0+.18*w,h0+1,x+.18*w,h0-2,x+.48*w,h0+3,x+.56*w,y-2,x+.15*w,y+2,x-.4*w,y],ink,1.1);
      polygon(ink,[x0,y-3,x0+.21*w,h0+3,x-.2*w,h0+h*.62,x+.07*w,h0+3,x+w*.12,y-2,x+w*.51,y-3,x+w*.2,y+1,x0+1,y-1]);
      polygon(i%4===1?glow(night):light,[x0+.17*w,h0+1,x+.17*w,h0-2,x+.44*w,h0+2,x+.18*w,h0+1,x+w*.05,h0+3]);
      if(row===1)stroke(mist,1,x+w*.19,h0+4,x+w*.26,y-3);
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
  function flag(t,night,variant) {
    const wind=sin(3.8*t+variant*4.8)*3.2;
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

  // The frozen verge, ruts and foreground embankment move at different speeds.
  // Reflect alternate strips to keep the brushwork continuous across their edges.
  function strip(img,offset,top,bottom) {
    const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height;
    const h=bottom-top, tile=trunc(-offset/W);
    for(let j=tile;j<=tile+1;j++) {
      const x=Math.round(offset+j*W), reversed=(j&1)!==0;
      if(x>=W || x+W<=0)continue;
      place(x+(reversed?W:0),top,reversed?-1:1,1);
      g.drawImage(img,0,top*ih/H,iw,h*ih/H,0,0,W,h);g.restore();
    }
  }
  function landscape(img,img2,back,d) {
    const sign=back?1:-1, slide=Math.round(sign*d*W/length);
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
    if(d>0&&d<length){
      place(seam,0);
      g.globalAlpha*=min(1,d/105,(length-d)/105);
      print('tree'+back,-360,0,720,599,()=>poplar(back));g.restore();
    }
    strip(img,sign*d,roadStart,689);
    const close=sign*d*1.18;
    strip(img,close,689,H);
    // Break up reflected foreground repeats with uneven tufts of dry reeds.
    const edge=close-W*trunc(close/W);
    if(edge>0&&edge<W) {
      const variation=trunc(abs(close)/W)%3;
      place(edge,810,variation===2?-1.75:1.5,1.02);
      g.globalAlpha*=min(1,edge/85,(W-edge)/85);
      print('near'+back+variation,-65,-110,175,124,()=>reeds(193+variation*113,back));
      g.restore();
    }
  }

  function route(s,toX) {
    const {back,boards=0,detour,t}=s;
    // Mark the same bends with red cloth on both journeys.
    const markers=[1110,2640,3920,4570,5290,6980];
    for(let i=0;i<markers.length;i++){
      const x=toX(markers[i]);
      if(x<-105||x>W+105)continue;
      place(x,597,i%3===1?-.8:.93,i%2?.88:1);
      flag(t,back,i%3);
      print('mark'+back,-62,-110,175,122,()=>reeds(82,back));
      g.restore();
    }
    for(let i=0;i<rocks.length;i++){
      const x=toX(rocks[i]);
      if(x<-260||x>W+260)continue;
      place(x,floor);print('rack'+i+back,-244,-44,488,94,()=>gravel(back,i));g.restore();
    }
    const x=toX(ditch);
    if(x>-275&&x<W+275) {
      place(x,floor);
      print('mud'+back,-232,-49,464,102,()=>mud(back));
      if(detour)print('bank'+back,-270,-46,540,90,()=>bank(back));
      else for(let i=0;i<boards;i++){
        place((i-1)*130,0);
        print('plank'+i+back,-77,-27,154,64,()=>plank(back,i));
        g.restore();
      }
      g.restore();
    }
  }

  function foreground(s,toX) {
    const points=[1080,1970,2520,3360,3870,4590,4970,5900,6810,7310];
    for(let i=0;i<points.length;i++){
      const x=toX(points[i]); if(x<-125||x>W+125)continue;
      const scale=.63+(i%3)*.13;
      place(x,693,scale*(i%2===0?1:-1),scale);
      print('tuft'+s.back+(i%3),-65,-110,175,124,()=>reeds(111+i%3,s.back));g.restore();
    }
  }

  function snowDrift(back,d,t) {
    g.fillStyle=back?'#fff7dc':'#fff6d7';
    g.beginPath();
    for(let i=0;i<47;i++){
      const x=((i*491+(back?d:-d)*(.18+.14*(i%4))-t*(8+i%5*6)+16800)%1500)-27+19*cos(t*.9+i);
      const y=89+((i*211+t*(13+i%3*10))%621);
      const radius=(i%7===2?2.1:1.22);
      g.moveTo(x+radius,y);g.arc(x,y,radius,0,2*PI);
    }
    g.globalAlpha*=.68;g.fill();
  }

  window.paintRoad=(ctx,img,s,img2)=>{
    const {back=false,d=0,v=0,rough=0,hurt=0,assist=false,detour=false,boards=0,t=0}=s;
    const pos=back?length-d:d;
    const axle=back?980:460;
    const toX=p=>axle+p-pos;
    g=ctx;
    g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
    g.lineJoin='round';g.lineCap='round';
    landscape(img,img2,back,d);
    route(s,toX);
    const dx=abs(pos-ditch), edge=max(0,1-dx/235);
    const up=detour?edge*13:0;
    const down=boards<3&&!detour?edge*(assist?4:12):0;
    const impact=rough*(.36+.64*v);
    const jolt=impact*(sin(pos*.115)*4-abs(sin(pos*.31))*5);
    const tilt=impact*(.067*sin(pos*.105)+.047*sin(pos*.044))+.014*v*sin(d*.027);
    place(axle,floor+jolt+down-up,back?-1.12:1.12,1.12);
    window.paintCart(g,{back,distance:d/1.12,speed:v,time:t,hurt,assist,tilt,bags:4});
    g.restore();
    foreground(s,toX);
    snowDrift(back,d,t);
    g.restore();
  };
})();
