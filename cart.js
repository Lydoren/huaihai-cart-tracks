/* 淮海车辙 · 套色木刻角色与独轮车。所有坐标相对车轮接地点。 */
(() => {
  'use strict';
  const ink = '#101f28', navy = '#204051', blue = '#386077', sky = '#80a1a6',
    paper = '#ffedc3', gold = '#d9a459', umber = '#7e4929', straw = '#edc479',
    skin = '#efb472', tan = '#b76137', red = '#d8321a', ruby = '#841e17',
    tau = 2 * Math.PI;
  const {cos, sin, sqrt, hypot, atan2, max} = Math;
  const blocks = new Map();
  let c;
  // A bounded set of small engraved plates. Only the bones and cloth move per frame.
  const plates=new Map();
  function plate(id,x,y,w,h,paint) {
    if(typeof document==='undefined'){ paint(); return; }
    let image=plates.get(id);
    if(!image) {
      const outer=c;
      image=document.createElement('canvas');
      image.width=w*2; image.height=h*2;
      c=image.getContext('2d');
      c.lineCap='round'; c.lineJoin='round';
      c.scale(2,2); c.translate(-x,-y);
      try { paint(); plates.set(id,image); }
      finally { c=outer; }
    }
    c.drawImage(image,x,y,w,h);
  }

  // Static woodcut plates. Cache the paths rather than parsing cloth folds per frame.
  function path(d, fill = ink, stroke = null, width = 1.5) {
    if (!blocks.has(d)) blocks.set(d, new Path2D(d));
    const shape = blocks.get(d);
    if (fill) { c.fillStyle = fill; c.fill(shape); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(shape); }
  }
  function carve(d, color = paper, width = 1) { path(d, null, color, width); }
  function line(x, y, u, v, color, width = 1) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(u, v);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function oval(x,y,w,h,fill,stroke,width=1) {
    c.beginPath(); c.ellipse(x,y,w,h,0,0,tau);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function local(x,y,angle=0,sx=1,sy=sx) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy);
  }
  function bone(x,y,u,v,base) {
    local(x, y, atan2(x-u, v-y), 1, hypot(x-u,y-v)/base);
  }
  // Analytic two-link IK. Knees bend forward, elbows back.
  function joint(x,y,u,v,length,side) {
    const dx=u-x, dy=v-y;
    const slack=length*length/max(1,dx*dx+dy*dy)-.25;
    const k=side*sqrt(.5*(slack+sqrt(slack*slack+.00016)));
    return [(x+u)/2 + dy*k, (y+v)/2 - dx*k];
  }

  function shoe(lit) {
    plate('shoe'+lit,-14,-12,48,29,()=>{
      path('M-9 -9 L8 -9 L13 -3 L22 3 Q30 3 30 10 L28 12 L-9 13 Q-13 11 -10 4Z',ink,ink);
      path('M-11 9 Q9 11 30 8 L28 12 L-10 13Z',lit?paper:sky,ink,1);
      path('M-7 -4 L5 -6 L11 -3 L20 4 L12 2 L3 -2 L2 2Z', lit?blue:navy);
      carve('M16 3 L23 5 M9 0 L13 2 M-8 2 L-8 5',lit?sky:blue);
    });
  }
  function leg(x,y,phase,strideRatio,walking,front,helper) {
    // 52% planted, then a cubic swing with matching foot velocity at both ends.
    const p=(phase+(front?0:.5))%1;
    const u=max(0,(p-.52)/.48);
    const rise=sin(Math.PI*u)**2;
    const stride=p<.52 ? 1-2*p/.52 : -1+2*u-2/.52*u*(2*u-1)*(u-1);
    const ax=x+(front?17:-17)*(1-walking)+45.76*stride*strideRatio*walking;
    const ay=-14-(13+11*strideRatio)*rise*walking;
    const style=front?(helper?2:1):0;
    const [kx,ky]=joint(x,y,ax,ay,62,1);
    const lit=front ? (helper?'#594236':navy) : ink;
    const crease=front ? (helper?'#997654':blue) : navy;
    bone(kx,ky,ax,ay,60);
    plate('shin'+style,-19,-16,40,80,()=>{
      path('M-15 -3 L-10 -10 L10 -12 L16 -3 L13 8 L15 12 L11 19 L10 32 L12 37 L9 42 L10 51 L9 60 L-10 60 L-12 43 L-12 40 L-16 33 L-14 30 L-16 17 L-13 13Z',lit,ink,2.4);
      path('M-13 2 L2 10 L-9 9 L-2 16 L-12 13 L-3 29 L-1 37 L-15 33 L-10 29 L-16 19 L-11 12Z M5 18 L14 8 L13 13Z');
      path('M4 1 L14 -4 L10 12 L6 15 L10 8 L-2 6 L8 5 Z M-4 18 L7 14 L10 25 L5 19 L-1 22 L4 18Z M9 22 L8 34 L3 37Z',crease);
      path('M-14 35 L-3 39 L11 35 L9 58 L-10 59Z',front?'#b3b3a1':blue,ink,1.8);
      path('M-13 36 L-4 40 L1 57 L-10 59Z');
      carve('M-12 40 L8 45 M-10 44 L8 49 M-9 49 L8 54 M-9 53 L6 56 M-10 54 L10 42',ink,1.2);
      if(front) carve('M13 3 L11 10 M9 18 L8 23 M9 37 L-1 40 M8 47 L5 46 M7 52 L4 51',paper,1.05);
    });
    c.restore();
    bone(x,y,kx,ky,60);
    plate('leg'+style,-26,-15,51,86,()=>{
      path('M-20 -6 L16 -12 L22 -4 L19 9 L20 25 L16 32 L18 38 L15 43 L16 54 L17 59 L11 66 L2 67 L-12 64 L-15 59 L-18 56 L-14 47 L-19 51 L-16 40 L-21 29 L-20 22 L-23 10Z',lit,ink,2);
      path('M-19 3 L-4 9 L-11 11 L-1 24 L-7 22 L3 38 L-12 29 L-5 40 L-16 36 L-20 18Z M-15 45 L-4 39 L7 45 L-9 44 L1 51 L-13 50 L-6 56 L7 61 L-5 61 L-8 65 L-17 57Z');
      path('M4 10 L16 17 L15 34 L10 26 L13 31 L-2 20 L11 25Z M8 34 L14 38 L12 48 L14 54 L5 49 L12 49 L7 42 L-3 37 L10 40Z M13 53 L15 59 L8 63 L3 60 L11 59Z',crease);
      if(front) carve('M16 15 L17 23 M13 30 L5 25 M15 36 L12 34 M13 47 L14 51 M15 56 L15 59 L11 62 M-8 50 L1 55',sky,1);
      if(front) carve('M4 15 L10 19 M4 18 L11 23 M5 23 L10 26 M-10 27 L-8 32 M-7 30 L-5 34 M-4 33 L-1 37 M3 40 L12 44 M7 45 L11 47 M-9 57 L-4 60 M-8 60 L-5 62',sky,.72);
    });
    c.restore();
    local(ax,ay,rise*walking*(.3+.71*cos(Math.PI*u))); shoe(front); c.restore();
  }

  function head(helper) {
    plate('head'+helper,-31,-45,54,55,()=>{
      // Face profile, forehead lit from the road.
      path('M-17 -27 L-9 -37 L12 -34 L16 -22 L15 -16 L20 -10 L16 -9 L15 -6 L14 -5 L14 -1 L12 2 L6 2 L-3 0 L-6 6 L-18 -1 L-13 -12Z',skin,ink,1.9);
      path('M-16 -22 L8 -27 L14 -18 L9 -16 L6 -18 L1 -15 L4 -11 L0 -10 L5 -5 L9 -2 L14 -1 L11 2 L1 1 L-5 6 L-14 -2 L-10 -12Z',tan);
      path('M-16 -17 L-14 -9 L-18 -1 L-9 3 L-5 -2 L4 1 L-1 -6 L-6 -10 L-5 -20 L0 -15 L2 -24 L11 -23 L16 -20 L12 -31 L-12 -34Z');
      path('M3 -17 L8 -20 L16 -19 L15 -17 L9 -18Z M7 -15 L11 -16 L14 -15 L12 -15 L11 -13 L9 -14Z M13 -10 L16 -9 L12 -9Z M9 -6 L12 -7 L16 -6 L12 -5Z');
      path('M15 -16 L19 -11 L17 -11Z M7 -12 L12 -13 L10 -11 L13 -11 L4 -8Z M14 -4 L13 -1 L10 -2Z',paper);
      path('M-6 -16 Q-13 -20 -11 -14 Q-10 -8 -6 -9 L-4 -11',skin,ink,1.2);
      carve('M-9 -14 L-8 -15 L-6 -13 L-7 -12 M-4 -8 L1 -4 M-2 -8 L1 -6 M-2 -4 L2 -1 M9 -3 L12 -3',ink,.87);
      if (helper) {
        path('M-18 -12 L-22 -14 L-21 -19 L-24 -18 L-20 -27 L-21 -29 L-15 -36 L-6 -39 L6 -38 L11 -36 L17 -37 L16 -33 L20 -30 L15 -23 L10 -20 L12 -25 L2 -22 L4 -25 L-4 -23 L-6 -14 L-11 -18 L-15 -13Z',ink,ink);
        path('M-19 -24 L-16 -32 L-5 -37 L-10 -32 L0 -36 L-5 -31 L9 -34 L3 -30 L-9 -28 L-1 -31Z M13 -31 L16 -30 L9 -25Z',blue);
        carve('M-18 -30 L-14 -34 M-12 -35 L-8 -36 M4 -35 L9 -35 M15 -32 L11 -29',straw,.95);
      } else {
        path('M-17 -24 L-24 -19 L-23 -13 L-28 -9 L-25 -8 L-28 -3 L-19 -7 L-18 -14 L-14 -18Z',paper,ink,1.6);
        path('M-23 -12 L-20 -19 L-20 -13 L-24 -8 L-21 -13Z',navy);
        path('M-21 -23 L-20 -31 L-17 -34 L-17 -37 L-6 -41 L5 -41 L14 -37 L17 -32 L17 -28 L19 -26 L17 -22 L5 -23 L-5 -21 L-12 -17 L-18 -14 L-21 -16 L-24 -16 L-25 -21Z',paper,ink,2);
        path('M-22 -19 L-12 -24 L-5 -23 L-13 -20 L-18 -15 L-17 -19 L-23 -17Z M-20 -25 L-18 -31 L-10 -35 L-15 -29 L-2 -36 L-8 -31 L4 -35 L-6 -29 L10 -29 L15 -25 L3 -27 L-10 -25 L-16 -26Z',sky);
        path('M-20 -22 Q-5 -29 16 -28 L7 -27 L1 -27 L-11 -24 L-18 -21Z M-23 -18 L-22 -23 L-16 -25 L-18 -22Z');
        carve('M-16 -29 L-7 -34 M-11 -36 L-4 -38 M-11 -22 L-5 -24 M4 -37 L10 -35 M11 -33 L15 -31',navy,.8);
      }
    });
  }

  function coat(helper) {
    plate('coat'+helper,-35,-94,77,118,()=>{
      const light=helper?'#ae875c':blue, base=helper?'#775336':navy;
      path('M-30 11 L-30 1 L-26 -10 L-29 -14 L-27 -29 L-31 -35 L-29 -60 L-24 -75 L-14 -86 L-1 -90 L12 -89 L25 -82 L32 -65 L33 -44 L28 -31 L29 -25 L25 -22 L27 -14 L31 -10 L34 2 L38 11 L18 17 L13 13 L9 16 L-13 20 L-30 17Z',base,ink,2.7);
      path('M-22 -68 L-10 -74 L-15 -60 L-8 -37 L15 -18 L6 -19 L14 -7 L30 8 L21 10 L24 13 L13 12 L11 16 L-9 17 L-4 10 L-19 16 L-15 10 L-29 12 L-26 -4 L-16 -9 L-27 -17 L-20 -19 L-27 -30 L-11 -23 L-26 -42Z M-27 -35 L-30 -58 L-26 -50 L-16 -40Z');
      path('M-28 -58 L-25 -73 L-14 -83 L-4 -86 L-15 -78 L-22 -66 L-18 -48 L-22 -54 L-21 -42Z M-26 -35 L-11 -29 L-16 -30 L-4 -25 L-13 -26Z M-23 -25 L-14 -20 L-24 -23 L-10 -15 L-24 -19Z M-25 -6 L-14 -7 L-20 -3 L-29 7Z M19 -80 L29 -66 L31 -48 L25 -60 L23 -50Z M24 -16 L29 -9 L33 3 L22 -1Z',light);
      carve('M-29 13 L-14 15 L7 12 M17 14 L33 9 M-26 -28 L-13 -20 M-24 -70 L-18 -78 M-22 -58 L-17 -45 M-25 -45 L-19 -39 M-18 -38 L-13 -37 M-23 -13 L-10 -14',light,1.2);
      path('M-28 -21 Q-4 -16 27 -24 L29 -17 Q1 -9 -28 -14Z',ink,ink,1.3);
      carve('M-26 -19 Q-6 -15 27 -22 M-22 -15 L-12 -15 M-16 -10 L-18 -7 M-24 0 L-25 8 M-20 1 L-21 5 M24 -80 L30 -64',helper?gold:sky,1.12);
      carve('M-29 -53 L-28 -64 L-26 -69 M-25 -73 L-20 -78 M-15 -81 L-9 -84 M-28 -26 L-24 -24 M-28 -18 L-22 -17 M-27 -6 L-29 1 M34 3 L36 8',paper,1.2);
      carve('M-19 -68 L-14 -57 M-21 -65 L-17 -53 M-23 -64 L-21 -54 M-25 -62 L-23 -54 M-26 -59 L-25 -55 M-27 -42 L-21 -40 M-24 -35 L-16 -31 M-27 -33 L-14 -27 M-19 -24 L-10 -21 M-26 -1 L-28 8 M-24 1 L-25 6 M-21 4 L-22 7 M-15 7 L-13 13 M-12 6 L-10 12',helper?gold:sky,.76);
    });
  }

  function sleeve(x,y,u,v,front,helper) {
    const [el,ey]=joint(x,y,u,v,45,-1);
    const style=front?(helper?2:1):0;
    const main=front ? (helper?'#7b5035':navy):ink;
    const light=front ? (helper?'#aa8355':blue):navy;
    bone(x,y,el,ey,44);
    plate('upper'+style,-21,-18,42,75,()=>{
      path('M-15 2 L-12 -9 L-5 -15 L4 -15 L12 -9 L16 3 L15 11 L17 18 L15 28 L17 31 L13 41 L9 49 L-3 53 L-13 49 L-16 45 L-14 42 L-18 39 L-14 33 L-17 18 L-16 10Z',main,ink,2.2);
      path('M-12 4 L-6 -5 L-3 -3 L-6 7 L-2 17 L-8 11 L-4 19 L-13 12 L-10 18 L-4 23 L10 31 L-8 29 L9 37 L-1 42 L-11 47 L-14 39 L-9 36 L-15 22Z');
      path('M-10 -6 L-2 -13 L7 -11 L13 -3 L8 -7 L9 1 L14 11 L7 6 L13 18 L5 15 L-2 6 L3 8 L0 -4Z M-2 18 L8 22 L14 21 L13 27 L4 25 L10 29Z M-8 30 L9 32 L12 37Z',light);
      carve('M-9 16 L-2 20 M-8 22 L0 27 M-14 31 L-7 35 M-11 37 L3 38 M-9 -7 L-6 -10 M-2 -11 L6 -9 M6 0 L12 8 M5 12 L13 19',front?sky:navy,1);
      if(front)carve('M-12 -7 L-8 -12 L-3 -14 M1 -14 L6 -13 M11 -6 L15 4 M14 9 L16 18',paper,1.3);
    });
    c.restore();
    bone(el,ey,u,v,44);
    plate('lower'+style,-20,-16,39,59,()=>{
      path('M-13 -3 L-4 -7 L1 -12 L6 -10 L10 -13 L15 -6 L13 3 L16 5 L13 12 L15 15 L11 25 L12 34 L10 39 L-10 40 L-12 34 L-15 32 L-14 24 L-17 17 L-14 9 L-16 7 L-14 2Z',main,ink,2.2);
      path('M-13 -3 L-4 3 L-1 14 L-6 10 L-3 18 L-10 14 L-6 22 L-1 26 L8 23 L1 29 L-13 31 L-11 24 L-15 18 L-11 15 L-14 9Z');
      path('M2 -5 L10 -11 L12 -1 L7 2 L13 5 L11 11 L6 9 L11 15 L5 18 L2 13 L5 7 L0 9 L4 0Z M-4 19 L7 22 L11 18 L9 23 L-2 24Z',light);
      path('M-12 28 L-1 30 L12 27 L11 38 L-11 39Z',ink,ink);
      carve('M-11 30 L-5 32 L10 30 M-9 37 L9 35 M-10 22 L-5 25 M-10 17 L-7 20 M3 5 L1 10',front?sky:navy);
      if(front) carve('M10 -11 L14 -6 L12 1 M14 6 L12 11 M13 16 L10 23 M8 31 L11 30',paper,1.1);
    });
    c.restore();
  }
  function hand(x,y,a) {
    local(x,y,a);
    plate('hand',-14,-16,28,27,()=>{
      path('M-10 -4 L-9 -12 L4 -13 L6 -8 L11 -6 L11 -1 L8 0 L7 5 L3 7 L0 6 L-4 6 L-8 4Z',skin,ink,1.65);
      path('M-9 -9 L-2 -9 L9 -5 L8 -1 L4 -3 L-4 -3 L-3 5 L-8 4Z',tan);
      carve('M-5 -2 L-4 5 M-1 -2 L0 6 M3 -2 L4 5 M4 -5 L7 0',ink,1.15);
      carve('M-7 -11 L2 -11 L6 -7 M-4 -3 L2 -3 M6 -5 L9 -3',paper,1.23);
    });
    c.restore();
  }
  function scarf(x,y,a,t,v,wind) {
    local(x,y,a);
    const flutter=.13*sin(t*5.4)+.055*sin(t*9.2+2)+wind*.085*sin(t*13.3);
    local(-10,-2,-.2+flutter+.19*v+.06*wind,1+.12*v+.045*wind,1+.14*cos(t*6));
    path('M0 -2 C-18 0 -32 -14 -49 -8 Q-57 -6 -71 -10 L-63 -2 L-69 1 L-59 2 L-62 5 Q-51 4 -47 1 C-35 -4 -19 10 -1 5Z',red,ruby,1.1);
    path('M-66 -7 Q-58 0 -47 -4 C-33 -8 -25 1 -13 3 L-32 -1 L-45 -1 L-58 2Z',ruby);
    carve('M-52 -6 L-42 -8 L-37 -7 M-33 -6 L-23 -3 M-17 -2 L-7 0','#ff8d45',1.3);
    c.restore();
    local(-8,-4,.1+.142*sin(t*5.4-1.25)+.05*v+.07*wind);
    path('M3 -2 Q-12 4 -24 0 Q-42 -6 -55 6 L-48 6 L-50 10 L-37 8 L-40 11 L-26 8 L-2 10Z',red,ruby);
    carve('M-47 5 L-35 2 L-26 3 M-34 7 L-11 6',ruby,1.5);
    c.restore();
    c.restore();
  }
  function villager(o, helper, gripX, gripY) {
    const {time:t, gait, strideRatio, tilt, speed:v, wind, walking}=o;
    const phase=(gait+(helper ? .34 : 0))%1;
    const lift=cos(phase*tau*2-.26)*walking;
    const step=sin(phase*tau)*v;
    const lean=.36+.125*v+.018*step+.045*wind+(helper ? .14 : -.38*tilt);
    const x=helper?204:-220;
    const y=-128+(2.3+strideRatio)*lift+1.14*sin(t*2.6)+v*2+(helper ? 3 : -(tilt<0 ? 67 : 12)*tilt);
    const sx=x+78*sin(lean), sy=y-78*cos(lean);
    const nx=x+95*sin(lean), ny=y-95*cos(lean);
    const fx=helper ? sx+11-27*step : gripX+13;
    const fy=helper ? sy+78+8*lift : gripY-6;
    const hx=helper ? sx+46+5*step : gripX;
    const hy=helper ? sy+39-5*step : gripY;
    leg(x,y,phase,strideRatio,walking,false,helper);
    if(helper) hand(fx,fy,0);
    sleeve(sx+8,sy+1,fx,fy,false,helper);
    if(!helper)hand(fx,fy,tilt);
    leg(x,y,phase,strideRatio,walking,true,helper);
    local(x,y,lean); coat(helper); c.restore();
    if(!helper) scarf(nx-6,ny+2,-.1,t,v,wind);
    local(nx+12,ny+3+.55*lift,.08+v*.09+.029*sin(t*2.3)+.022*lift+.07*wind);
    head(helper);
    if(sin(t*1.83)>.995)carve('M7 -14 L10 -13 L13 -14',tan,1.15);
    c.restore();
    local(nx,ny,lean-.28);
    plate('collar'+helper,-20,-8,44,25,()=>{
      path('M-14 -3 L-8 -5 L12 3 L21 4 L21 12 L13 14 L-9 6 L-17 2Z',helper?paper:red,helper?ink:ruby,1.4);
      path('M-14 -1 L-6 1 L14 10 L19 7 L18 11 L13 14 L-13 4Z',helper?sky:ruby);
      carve('M-10 -2 L-6 -1 M4 4 L12 7 M14 6 L19 5',helper?ink:'#ff9967',1.3);
    });
    c.restore();
    if(helper) {
      line(sx-10,sy-9,sx+19,sy+12,ink,10);
      line(sx-10,sy-9,sx+19,sy+12,straw,6);
      line(sx+19,sy+12,hx,hy,gold,5);
    }
    sleeve(sx-3,sy+1,hx,hy,true,helper);
    hand(hx,hy,helper ? -.64 : tilt);
    return [sx-10,sy-9];
  }

  function wheel(travel) {
    local(0,-53,travel/53);
    plate('wheel',-56,-56,112,112,()=>{
      oval(0,0,50,50,null,ink,6);
      oval(0,0,47,47,null,gold,4);
      oval(0,0,44,44,null,ink,2.8);
      for(let n=0;n<12;n++){
        c.rotate(tau/12);
        path('M-3 3 L-2 -44 L2 -44 L4 -1Z',umber,ink,1.4);
        path('M-1 -42 L.5 -42 L1 -17 L-1 -9Z M-8 -47 L1 -48 L9 -47 L-4 -46Z',straw);
        carve('M-3 -49 L1 -44 M9 -48 L13 -47 M-6 -48 L-10 -47',ink,1.2);
      }
      oval(0,0,14,14,umber,ink,2.5);
      oval(0,0,10,10,gold,ink,1.8);
      oval(0,0,5,5,ink);
      carve('M-10 -4 L-6 -9 L-2 -10 M-2 -3 L2 -3',paper,1.3);
    });
    c.restore();
  }

  function sack(px,py,a,width,height,lit) {
    local(px,py,a,width,height);
    path('M-43 -6 Q-52 -15 -45 -32 L-38 -42 L-31 -46 L-25 -45 Q-12 -53 12 -47 L30 -42 L34 -46 L34 -55 L38 -54 L43 -59 L43 -53 L48 -54 L47 -45 L40 -40 L38 -36 L44 -28 Q52 -14 43 -4 L45 -1 L35 -2 L22 1 L-7 0 L-27 2 L-37 -1 L-46 -1Z',lit?straw:gold,ink,2.2);
    path('M-45 -28 L-40 -21 L-39 -32 L-37 -19 L-26 -10 L-30 -21 L-19 -15 L-14 -9 L-4 -6 L-14 -17 L1 -10 L21 -8 L30 -13 L40 -28 L39 -23 L43 -27 L43 -19 L46 -16 L42 -5 L35 -3 L33 -6 L29 -2 L4 0 L-4 -2 L-28 1 L-37 -3 L-44 -2 L-41 -6 L-46 -15Z M26 -39 L34 -42 L39 -39 L31 -32 L16 -29 L28 -37 L18 -34Z M-34 -36 L-29 -44 L-27 -39 L-13 -44 L-9 -44 L-17 -40 L-9 -42 L-14 -37Z',umber);
    path('M-44 -30 L-34 -43 L-30 -44 L-38 -35 L-24 -40 L-35 -32 L-41 -27 L-42 -20Z M-15 -43 L-6 -47 L12 -45 L23 -40 L9 -41 L17 -38 L-1 -40 L9 -37 L-12 -38 L-24 -32 L-17 -38 L-9 -41Z M-34 -24 L-23 -31 L-16 -30 L-29 -27 L-32 -20Z M14 -36 L9 -33 L0 -35Z M28 -25 L36 -34 L42 -26 L36 -28 L31 -24 L35 -29Z',lit?paper:straw);
    path('M-39 -9 L-30 -7 L-21 -4 L-31 -11 L-24 -10 L-29 -16 L-13 -6 L-4 -2 L-9 -2 L-22 -5 L-28 -1Z M-48 -20 L-44 -22 L-44 -13 L-41 -8 L-36 -6 L-45 -6Z M44 -11 L30 -5 L14 -4 L22 -7 L9 -4 L4 -7 L8 -3 L-3 -2 L20 1 L33 -2 L41 -2 L40 -4Z M20 -20 L31 -36 L41 -40 L34 -34Z M33 -44 L39 -40 L42 -42 L38 -46 L36 -53 L36 -46Z');
    carve('M30 -42 L40 -37 M31 -45 L41 -39 M37 -46 L42 -54 M-43 -25 L-44 -33 M-37 -36 L-34 -39 M-28 -24 L-18 -20 M-8 -17 L2 -15 M11 -12 L19 -15 M35 -20 L40 -26 M-31 -29 L-27 -30',umber,1.1);
    carve('M-39 -26 L-34 -31 M-38 -24 L-31 -30 M-35 -24 L-32 -26 M-36 -20 L-29 -24 M-26 -16 L-18 -9 M-20 -13 L-14 -9 M-18 -15 L-12 -11 M-10 -16 L-8 -14 M-5 -15 L0 -11 M1 -13 L6 -10 M8 -11 L14 -9 M17 -9 L25 -12 M25 -10 L30 -14 M27 -10 L34 -14 M31 -10 L36 -14 M37 -17 L43 -24 M40 -17 L43 -20',ink,.74);
    carve('M-29 -22 l5 -3 M-22 -20 l5 -3 M-15 -23 l5 -3 M-8 -22 l5 -3 M-1 -20 l5 -3 M6 -23 l5 -3 M13 -23 l5 -3 M20 -20 l5 -3',umber,.8);
    carve('M-19 -15 l3 2 M-13 -14 l3 2 M-7 -14 l3 2 M-1 -15 l3 2 M5 -16 l3 2 M11 -16 l3 2 M17 -15 l3 2 M23 -14 l3 2',gold,.8);
    c.restore();
  }

  function patient(t,hurt) {
    local(0,-92);
    plate('pillow',-106,-70,109,75,()=>{
      path('M-100 -1 L-102 -50 Q-103 -64 -88 -66 L-63 -52 L-19 -38 L-2 -1Z','#8c7756',ink,2);
      path('M-100 -48 L-95 -37 L-97 -19 L-86 -9 L-85 -23 L-82 -39 L-79 -31 L-76 -48 L-68 -36 L-64 -14 L-58 -24 L-39 -10 L-26 -7 L-36 1 L-101 -3Z',ink);
      carve('M-99 -40 L-97 -31 L-99 -25 M-97 -19 L-91 -10 M-96 -60 L-90 -57 M-94 -62 L-74 -52',straw,1.1);
    });
    local(-57,-60+1.2*sin(2*t),-.58+.19*hurt);
    plate('patient',-31,-45,54,55,()=>{
      head(true);
      path('M-19 -17 L-22 -22 L-20 -29 Q-3 -37 17 -31 L16 -23 L2 -24 L-11 -21Z',paper,ink,1.8);
      path('M-19 -19 L-20 -27 L-3 -30 L-11 -27 L-2 -28 L-14 -24 L9 -26 L-9 -23Z',sky);
      path('M4 -18 L14 -18 L11 -13 L5 -13Z',skin);
      carve('M5 -17 L9 -19 L13 -18 M7 -14 L10 -14 L13 -15',ink,1.4);
    });
    c.restore();
    local(103,-12,-.92); shoe(false); c.restore();
    local(114,-12,-.84); shoe(true); c.restore();
    local(0,0,0,1,1+.013*sin(t*2));
    plate('blanket',-98,-69,215,77,()=>{
      path('M-88 -3 L-93 -21 L-90 -38 L-80 -56 L-64 -61 L-52 -58 L-39 -65 L-31 -63 L-24 -56 L-8 -54 L8 -46 L21 -49 L32 -58 L47 -58 L57 -52 L69 -49 L78 -42 L88 -39 L94 -32 L109 -30 L113 -20 L109 -11 L110 -6 L94 -1 L84 -2 L72 0 L66 4 L23 0 L-10 3 L-49 -1 L-73 2Z',navy,ink,2.5);
      path('M-88 -36 L-80 -54 L-58 -58 L-74 -49 L-80 -33 L-78 -22 L-63 -12 L-84 -16 L-88 -8 L-89 -19Z M-55 -55 L-39 -64 L-28 -61 L-20 -54 L-9 -51 L-17 -46 L-23 -41 L-42 -36 L-29 -46 L-43 -42 L-26 -49 L-43 -49 L-61 -39Z M-65 -30 L-58 -29 L-39 -35 L-52 -28 L-69 -20Z M14 -45 L30 -52 L39 -56 L47 -56 L38 -51 L50 -52 L67 -48 L71 -43 L54 -45 L42 -49 L25 -40 L7 -28 L17 -40 L-4 -33Z M97 -31 L105 -28 L109 -21 L102 -17 L94 -16 L100 -22 L87 -21 L97 -26 L79 -29 L74 -34Z M40 -23 L51 -32 L65 -38 L53 -28 L71 -31 L47 -21 L54 -26Z',blue);
      path('M-85 -12 L-67 -10 L-74 -17 L-57 -9 L-45 -14 L-57 -15 L-20 -31 L-34 -17 L-14 -24 L0 -27 L-18 -11 L-1 -15 L-16 -7 L-2 -10 L5 -8 L14 -18 L25 -24 L16 -12 L21 -13 L19 -8 L39 -11 L31 -7 L47 -6 L74 -17 L53 -5 L83 -10 L72 -4 L102 -13 L109 -9 L100 -1 L79 -1 L69 2 L18 0 L-14 1 L-60 -2 L-84 1Z M-55 -55 L-69 -42 L-74 -30 L-59 -42 L-52 -43 L-36 -53 L-53 -48 L-45 -57Z M30 -28 L52 -43 L40 -32 L48 -34 L32 -25 L30 -19 L23 -17Z M72 -24 L78 -36 L86 -32 L80 -31Z');
      carve('M-85 -40 L-79 -52 L-73 -55 M-65 -52 L-69 -50 M-43 -61 L-34 -61 L-25 -54 M-49 -53 L-39 -57 L-29 -55 M-54 -33 L-36 -42 M30 -52 L38 -55 L48 -54 M56 -51 L68 -47 M74 -41 L87 -36 M90 -33 L94 -32 M99 -28 L105 -26',paper,1.5);
      carve('M-83 -30 L-84 -21 L-78 -18 M-59 -20 L-42 -27 M-57 -17 L-29 -29 M-23 -49 L-48 -37 M-31 -50 L-44 -46 M24 -37 L42 -48 L51 -49 M36 -36 L45 -42 M49 -31 L59 -37 M56 -30 L65 -36 M87 -25 L80 -21 M94 -26 L85 -20 M101 -21 L97 -17 M18 -27 L10 -16 M-20 -11 L-6 -20',sky,1.1);
      for(let i=0;i<3;i++) {
        local(1+2*i,3*i);
        carve('M-81 -49 Q-83 -33 -72 -24 M-35 -56 Q-14 -34 -17 -17 M33 -53 Q44 -38 41 -21 M67 -42 Q60 -30 66 -19 M94 -28 L94 -21',i===0?sky:ink,.78);
        c.restore();
      }
    });

    // A visible grip on the blanket, tightening and lifting on uneven ground.
    local(-5+1.5*hurt,-43-4*hurt,-.23-.18*hurt,1.24,1.24);
    plate(hurt>.37?'grip':'rest',-44,-13,65,30,()=>{
      path('M-39 5 L-22 -3 L-12 -8 L-8 -3 L-7 4 L-13 9 L-20 9 L-33 13 L-41 10Z','#846d48',ink,1.7);
      path('M-40 7 L-27 3 L-20 5 L-24 7 L-18 7 L-30 11 L-39 10Z M-17 -4 L-14 -4 L-13 4 L-9 5 L-13 8Z');
      carve('M-36 5 L-20 -1 M-17 -3 L-13 -6 L-11 -3 M-19 1 L-17 4',straw,1.3);
      if(hurt>.37) {
        path('M-10 -5 L-4 -9 L5 -9 L8 -6 L8 0 L5 3 L4 6 L-5 5 L-10 3Z',skin,ink,1.6);
        path('M-8 2 L-7 -3 L1 0 L6 -4 L5 4 L-3 4Z',tan);
        carve('M-7 -6 L-4 -8 L5 -8 M-2 -4 L6 -4',paper,1.2);
        carve('M0 -6 L1 -2 L5 -2 M-5 -4 L-2 0 L5 0 M-3 2 L4 2',ink,1.25);
        path('M-12 8 L-6 2 L2 4 L7 2 L16 9 L5 8 L1 11 L-4 7Z',blue,ink,1.2);
      } else {
        path('M-11 3 L-10 -6 L1 -7 L9 -4 L13 2 L10 3 L4 0 L10 5 L9 8 L0 4 L-8 4Z',skin,ink,1.7);
        path('M-9 2 L-9 -4 L-4 -3 L0 0 L8 4 L7 6 L-2 3 L-8 3Z',tan);
        carve('M-9 -5 L0 -6 L7 -3 M-5 -2 L4 1',paper,1);
        carve('M0 -3 L9 1 M-2 -1 L7 4 M-3 1 L8 7',ink,.85);
      }
    });
    c.restore(); c.restore(); c.restore();
  }

  function chassis(back,bags,t,hurt) {
    // Split frame, rear handle, wooden pegs, deck.
    plate('bed',-150,-150,282,68,()=>{
      path('M-144 -133 L-97 -117 L-50 -102 L-47 -90 L-147 -126Z',umber,ink,2);
      path('M-84 -87 L-109 -144 L-103 -146 L-76 -91Z M91 -94 L122 -134 L127 -132 L108 -89Z',gold,ink,2.2);
      path('M-108 -97 L113 -97 L121 -92 L119 -87 L-113 -87Z',gold,ink,2.3);
    });

    if(back) patient(t,hurt);
    else if(bags) {
      // 两摞各四十五斤。沉袋压底，小袋收在上层，给车把和推车人留足空间。
      plate('grain'+bags,-105,-215,215,130,()=>{
        if(bags>=1) sack(-47,-94,-.04,-.99,.91,true);
        if(bags>=2) sack(49,-94,.035,1.06,.96,true);
        if(bags>=3) sack(-43,-132,.025,-.94,.80,false);
        if(bags>=4) sack(44,-134,-.045,.93,.77,true);
        if(bags>=5) sack(-36,-166,-.045,-.81,.68,true);
        if(bags>=6) sack(36,-166,.055,.76,.63,true);
      });
    }
    plate('frame'+(back?0:bags),-163,-205,302,169,()=>{
      path('M-68 -86 L-3 -53 L5 -54 L84 -83 L70 -84 L0 -62 L-50 -84Z',umber,ink,2.4);
      path('M-157 -125 L-134 -122 L-86 -103 L-39 -96 L92 -97 L125 -98 L133 -92 L130 -83 L107 -82 L-77 -80 L-98 -91 L-137 -111 L-159 -116Z',gold,ink,2.9);
      path('M-155 -119 L-135 -116 L-80 -94 L-28 -91 L120 -94 L128 -91 L126 -86 L84 -89 L93 -86 L-31 -84 L-24 -87 L-60 -86 L-73 -88 L-78 -86 L-86 -89 L-94 -92 L-133 -111 L-157 -117Z',umber);
      carve('M-131 -119 L-99 -106 M-79 -101 L-41 -94 M-36 -94 L92 -95 M110 -95 L124 -95 M-54 -83 L-36 -83 M-50 -81 L-8 -60 M8 -59 L57 -77',paper,1.18);
      carve('M-151 -119 L-131 -115 M-102 -102 L-83 -94 M-69 -93 L-42 -90 L-52 -90 M27 -89 L68 -90 M37 -87 L57 -88 M93 -89 L115 -89',ink,1.15);
      for(const x of [-59,-24,28,63,118])oval(x,-90,2.3,2.2,ink);
      path('M-13 -54 L-22 -85 L-16 -99 L-10 -105 L-7 -110 L7 -109 L17 -101 L21 -84 L11 -52 L7 -46 L-7 -46Z',umber,ink,2.6);
      path('M-10 -55 L-18 -84 L-11 -100 L-10 -84 L-5 -91 L-7 -64 L-3 -78 L3 -72 L11 -86 L11 -72 L14 -83 L14 -96 L18 -85 L8 -57 L0 -53Z',gold);
      carve('M-19 -85 L-13 -98 L-6 -107 L2 -107 M-16 -85 L-11 -70 M11 -101 L15 -95 M-10 -94 L-11 -83 M4 -91 L8 -99 M10 -88 L10 -79',paper,1.3);
      path('M-15 -66 L13 -68 L11 -56 L-11 -58Z');
      oval(0,-53,12,11,ink);
      oval(-1,-54,8,8,umber,gold,1.5);
      oval(0,-54,4,4,ink,paper,1);
      for(const side of [-1,1]) {
        const target=side===1 ? 86 : -78;
        if(!back && bags>=(side===1?2:1)) {
          const right=side===1;
          const layers=Math.floor((bags+(right?0:1))/2);
          const top=(right?[0,-140,-170,-196]:[0,-138,-171,-199])[layers];
          for(let i=0;i<2;i++){
            const x=target+4*i, end=side*(layers===3?34:43)+3*i;
            line(x,-84,end,top,ink,4.8);
            line(x,-84,end,top,gold,2.4);
            c.beginPath();
            for(let j=0;j<13;j++) {
              c.moveTo(x+(end-x)*(j/13),-84+(top+84)*(j/13));
              c.lineTo(x+(end-x)*((j+.46)/13),-84+(top+84)*((j+.46)/13));
            }
            c.strokeStyle=paper; c.lineWidth=1.32; c.stroke();
          }
        }
        local(target,-88,-.22*side);
        path('M-7 -12 L5 -11 L10 -6 L8 8 L4 11 L-5 10 L-8 6Z',ink,ink);
        carve('M-6 -10 L-3 7 M-3 -10 L1 9 M1 -9 L6 8 M5 -8 L8 6',gold,1.9);
        carve('M-6 -7 L-1 -9 M-2 -3 L-1 4 M1 -5 L2 -1 M4 -7 L5 -4',paper,1.13);
        c.restore();
      }
    });
  }

  // A small oil lamp suspended from the cart on the return journey.
  function lamp(t,travel,v,a) {
    const sway=.021*sin(t*2.37)+v*.085*sin(travel*.073)-.52*a;
    local(111,-87,sway);
    plate('lamp',-15,-6,30,53,()=>{
      path('M-2 -1 L2 -1 L4 6 L9 12 L9 34 L5 38 L-6 38 L-10 33 L-9 11 L-4 6Z',ink,ink,1.7);
      path('M-10 13 L-6 8 L6 8 L10 13 L7 14 L-7 14Z',umber,ink,1.4);
      path('M-6 15 L6 15 L7 29 L4 33 L-5 33 L-7 29Z','#ff982e',umber,1.1);
      path('M-3 29 Q-6 25 -1 18 L0 23 L3 20 Q7 27 1 31 L-3 31Z','#fff3b6');
      carve('M-8 12 L-5 10 L5 10 M-8 18 L-8 29 M-7 34 L7 34',gold,1.1);
      carve('M-3 16 L-4 23 M4 16 L6 26',paper,1);
      oval(0,0,3.6,3,ink,gold,1);
    });
    c.globalAlpha*=.84+.063*sin(t*7)+.052*sin(t*13.1);
    plate('lamplight',-73,-49,146,146,()=>{
      const light=c.createRadialGradient(0,24,1,0,24,72);
      light.addColorStop(0,'rgba(255,227,147,.95)');
      light.addColorStop(.19,'rgba(255,158,49,.52)');
      light.addColorStop(.52,'rgba(248,98,29,.2)');
      light.addColorStop(1,'rgba(255,111,18,0)');
      c.fillStyle=light;c.fillRect(-73,-49,146,146);
    });
    c.restore();
  }

  window.paintCart = (ctx, opts={}) => {
    const {distance=0,time=0,speed=0,tilt=0,hurt=0,back=false,assist=false,
      gait=distance/176,strideRatio=1,wind=0,ground=0,walking=Math.min(1,speed*5.5)}=opts;
    const bags=Math.min(6,max(0,Math.floor(opts.bags??6)));
    c = ctx;
    c.save();
    c.lineJoin='round'; c.lineCap='round';
    const angle=tilt+.006*speed*sin(distance*.09);
    const cs=cos(angle),sn=sin(angle);
    const o={time,speed,gait,strideRatio,walking,wind,tilt:angle};
    oval(-29,0,167,6,'rgba(22,24,25,.24)');
    oval(-215,ground,70,3,'rgba(22,24,25,.29)');
    oval(0,0,47,4,'rgba(22,24,25,.46)');
    if(assist) {
      c.translate(0,ground);
      oval(210,0,69,5,'rgba(22,24,25,.29)');
      const [ax,ay]=villager(o,true,0,0);
      c.translate(0,-ground);
      const tx=120*cs+39*sn,ty=-53+120*sn-39*cs;
      line(tx,ty,ax,ay+ground,ink,7);
      line(tx,ty,ax,ay+ground,gold,4);
      line(tx,ty-1,ax,ay+ground-1,paper,1.1);
    }
    wheel(distance);
    local(0,-53,angle); c.translate(0,53);
    chassis(back,bags,time,hurt);
    if(back)lamp(time,distance,speed,angle);
    c.restore();
    c.translate(0,ground);
    villager(o,false,-141*cs+64*sn,-53-141*sn-64*cs-ground);
    c.restore(); c=null;
  };
})();
