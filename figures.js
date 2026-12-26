/* 槐树庄 · 行人。脚底平面投影，步态和负重用关节驱动，衣帽按版色缓存。 */
(() => {
  'use strict';
  const {sin, cos, abs, sqrt, atan2, hypot, min, max, PI}=Math;
  const ink='#0f202b', indigo='#1c374c', blue='#416275', paper='#ffebc0',
    thread='#c02b17', rust='#761e17', honey='#efaa58', golden='#ffda89',
    ochre='#9e6436', clay='#aa562e', flesh='#e89854', coal='#18262b', frost='#b3b9ad';
  // 寒天棉袄的暗面、亮面、刀痕、裤脚
  const colors={
    hero:     ['#132c42','#25506b','#85a4ae','#203f51'],
    woman:    ['#402431','#82493e','#ce8f67','#29394b'],
    elder:    ['#3c312a','#776048','#baa47b','#343a3d'],
    carrier:  ['#29363a','#586362','#a5af94','#2a4149'],
    guide:    ['#25302e','#535b42','#b29968','#283638'],
    villager: ['#1a2a3b','#384b59','#82949a','#353837']
  };
  let c;
  const atlas=new Map();
  // 缓存只以角色、朝向档和衣色为键，时间、相位、坐标都不进入缓存。
  function block(id,x,y,w,h,draw){
    let img=atlas.get(id);
    if(!img){
      const parent=c;
      const d=1.5;
      img=document.createElement('canvas');img.width=Math.ceil(w*d);img.height=Math.ceil(h*d);
      c=img.getContext('2d');
      c.scale(img.width/w,img.height/h);c.translate(-x,-y);
      c.lineJoin=c.lineCap='round';
      try{draw();atlas.set(id,img)} finally {c=parent}
    }
    c.drawImage(img,x,y,w,h);
  }
  function path(d,fill=ink,edge=null,w=1.7){
    const shape=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(shape)}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(shape)}
  }
  function cuts(d,shade,w=.92){path(d,null,shade,w)}
  function ellipse(x,y,a,b,color){
    c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=color;c.fill();
  }
  function stroke(shade,width,...xy){
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.strokeStyle=shade;c.lineWidth=width;c.stroke();
  }
  function place(x,y,angle=0,sx=1,sy=1){
    c.save();c.translate(x,y);
    if(angle)c.rotate(angle);
    if(sx!==1||sy!==1)c.scale(sx,sy);
  }
  function bone(a,b,length){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    place(a[0],a[1],atan2(-dx,dy),1,max(.36,hypot(dx,dy)/length));
  }

  // 脸形分正、侧、背及两个斜向。头巾前沿压在眉骨上，背面露出布结。
  function portrait(role,view,night){
    const rear=view<0, profile=view===0, front=view===2, old=role==='elder',
      wrap=role==='hero'||role==='woman', rim=night?golden:paper;
    block('face'+role+view+night,-26,-25,52,48,()=>{
      path('M-10 1L-9 15L5 17L9 7Z',clay,ink);
      if(rear){
        path('M-14 -3Q-15 -14 -2 -16Q13 -16 14 -3L13 6L9 11L6 11L5 14L-2 12L-9 13L-10 9L-13 9Z',ink);
        path('M-13 -4L-11 5L-6 10L-7 4L-1 8L-2 1Z',blue);
        cuts('M-10 3L-8 7M-5 5L-4 9M-3 6L-2 10',frost,.8);
        if(view===-1)path('M9 -5L14 -3L14 4L16 5L13 6L12 10L8 9L9 5L6 3L6 0Z',flesh,ink,1.1);
      }else{
        const shape=profile?'M-11 -7L8 -10L14 -5L13 0L17 4L14 5L13 8L11 13L6 15L-4 10L-10 5Z':
          front?'M-11 -7L9 -9L12 -3L11 7L6 13L1 15L-5 14L-11 8L-13 -2Z':
          'M-12 -7L8 -10L13 -6L13 0L14 5L12 9L8 14L4 15L-6 11L-11 5Z';
        path(shape,flesh,ink);
        path(front?'M-11 -3L0 -3L-1 1L-4 3L1 6L-2 10L4 13L0 14L-7 11L-10 7Z':
          'M-8 -3L6 -4L3 0L7 3L4 5L2 8L10 13L6 14L-5 9Z',clay);
        path(front?'M8 0L11 -2L10 5L7 7L5 4Z':'M7 3L12 1L11 5L7 7L4 5Z',golden);
        path('M-13 -8Q-6 -15 10 -8L11 -6L5 -6L7 -3L3 -5L-3 -4L-4 0L-6 1L-5 6L-8 6L-10 10L-14 7L-13 5L-15 1Z',ink);
        if(front)path('M-10 -6L-3 -6L-6 3L-7 5L-10 4Z',clay);
        const e=profile?-4:front?-11:-8;
        ellipse(e,3,3.2,4,ink);ellipse(e+.2,3,2.4,3.1,flesh);ellipse(e-.1,3,.9,1.7,clay);
        if(profile){
          path('M7 -2L13 -1L13 0L10 0Z M9 1L13 1L11 3L10 3Z');
          cuts('M15 5L12 5L11 4M8 8L13 8',ink,1.15);
        }else if(front){
          path('M-9 -2L-2 -1L0 1L-8 0Z M1 0L3 -2L10 -2L8 0L3 1Z M-7 1L-2 2L-5 3Z M3 2L9 1L6 3Z');
          cuts('M0 1L2 5L-1 5M-3 9L4 9',ink,1);
        }else{
          path('M-3 -2L4 -1L5 1L-2 0Z M8 0L10 -2L14 -2L12 0Z M-1 1L4 2L2 3Z M9 2L13 1L11 3Z');
          cuts('M6 1L9 5L6 5M3 9L10 8',ink,1.1);
        }
        if(old){
          path(front?'M-9 8L-2 11L4 11L8 8L6 15L0 17L-6 14Z':'M-3 7L4 11L10 11L12 9L10 15L5 17L0 13Z',frost,ink,.85);
          cuts('M-4 6L1 7M-8 2L-5 4',ink,.8);
        }else cuts('M-6 6L-2 8M-5 8L0 11M4 11L6 11',ink,.7);
      }
      if(wrap){
        const tx=front?-14:rear?(view===-2?-2:-9):-13;
        place(tx,-3);
        path('M-4 1L1 -3L4 0L3 4L-2 13L-2 9L-8 10L-5 5L-7 2Z',paper,ink,1.45);
        cuts('M-5 3L1 1L-2 5L-1 7M-3 5L-4 8',blue);c.restore();
        if(role==='woman'){
          path('M-14 4L-14 -10Q-8 -20 2 -18Q12 -17 14 -6L12 -5Q0 -8 -9 2L-10 7Z',paper,ink);
          path('M-15 0L-8 3L-5 11L-8 17L-5 20L-12 20L-18 14Z',frost,ink,1.3);
          cuts('M-12 -4L-7 -12L2 -16M-14 3L-15 15M-11 4L-10 12L-6 16',blue,1.25);
        }else{
          path('M-15 -3L-14 -10L-10 -14L-8 -16L1 -19L10 -16L13 -11L15 -9L14 -5L11 -4L4 -5L-7 -3L-13 0Z',paper,ink,1.9);
          path('M-13 -9L-7 -14L-11 -9L6 -15L-10 -5L6 -8L-11 -2L-13 -2Z',frost);
          cuts('M-13 -6L-6 -10L7 -13M-10 -13L-6 -15M-12 -2L1 -7L9 -7M3 -17L11 -12',blue,1);
        }
      }else{
        const wool=old?'#8b8d80':role==='guide'?'#665745':blue;
        path('M-14 -1L-16 -6L-14 -12L-7 -17L6 -18L13 -13L15 -5L13 -3L0 -4L-10 1Z',wool,ink,1.8);
        path('M-13 -5L-9 -10L-4 -13L-5 -8L0 -9L6 -15L6 -10L14 -7L13 -5L6 -5L-3 -4L-10 0Z',ink);
        path('M-15 -6L-12 -10L-8 -8L-9 2L-12 6L-15 3Z',wool,ink,1.3);
        if(!rear)path(front?'M-12 -5L8 -7L14 -6L15 -4L-3 -3L-12 -2Z':'M-7 -5L8 -7L17 -6L19 -4L9 -4L-7 -2Z',wool,ink,1.2);
        cuts('M-13 -6L-13 1M-12 -6L-10 -8M-10 -13L-5 -15L4 -16M6 -14L10 -11',frost);
      }
      cuts('M-13 -11L-8 -15L-2 -17M-11 -11L-6 -13',rim,night?1.6:1.1);
    });
  }

  function coat(role,view,night){
    const [lo,mid,hi]=colors[role],rim=night?honey:paper;
    const front=view>0,left=view===2?0:9;
    block('coat'+role+view+night,-32,-23,64,93,()=>{
      path('M-19 -6L-10 -12L9 -11L18 -6L21 3L18 14L16 25L16 32L18 42L22 54L18 56L16 62L-9 61L-14 58L-22 57L-18 44L-18 34L-20 29L-18 23L-21 11L-22 3Z',mid,ink,2.5);
      path('M-20 0L-11 -5L-13 6L-3 21L-7 11L-4 2L4 19L8 9L11 -1L19 -2L16 28L7 34L-9 33L-19 26L-15 23L-20 15Z M-17 37L13 33L17 40L7 38L9 58L3 52L-1 56L-2 48L-8 56L-9 46L-15 56L-20 55Z',lo);
      path('M-19 6L-12 11L-8 19L-13 16L-10 21L-17 18L-11 27L-19 26L-16 23Z M18 2L17 16L7 28L15 23L16 29L4 33L9 26Z M9 40L15 37L16 49L14 43L11 49L15 58L5 59L10 56Z M-13 36L-6 40L-12 39L-14 48L-15 41Z');
      cuts('M-16 2L-10 11M-11 4L-8 11M-11 24L0 31M-14 21L-5 28M-11 28L-5 31M-9 41L-13 53M-8 45L-10 52M-17 48L-19 54M12 37L15 42M11 25L14 22',hi);
      if(front){
        place(left,0);
        cuts('M-2 -8L2 5L0 18L2 30L2 48L4 60',ink,2.35);
        cuts('M-1 3L-1 16M0 20L0 29M1 40L2 55',hi,1);
        for(let k=6;k<=46;k+=10){
          stroke(ink,2.5,-4,k,5,k-.5);
          stroke(hi,.9,-4,k-1,1,k-1.5);
        }
        c.restore();
      }else if(view<0){
        cuts('M-14 10L-4 12L14 10M-2 -2L0 13L-2 27M-4 34L1 50L0 60',ink,1.6);
        cuts('M-18 5L-8 9L-4 9M-2 14L-4 24M-3 39L0 54',hi);
      }
      path('M-19 29Q-4 34 17 29L18 35Q2 40 -18 35Z',role==='elder'?ochre:ink,ink,1.6);
      cuts('M-18 30Q-2 35 16 30',frost,1);
      cuts('M-21 9L-20 0L-15 -7L-9 -9M-18 22L-18 27L-13 29M-16 37L-20 53M-15 -3L-8 -7',rim,night?1.9:1.1);
      if(role==='hero'){
        path('M-15 -8L-10 -13L8 -13L14 -10L15 -4L7 2L-2 -1L-12 -2Z',thread,ink,1.6);
        path('M-14 -8L-7 -5L11 -3L7 1L-9 -2Z',rust);
        cuts('M-13 -9L-4 -6L4 -5M-8 -10L8 -7',honey,1.45);
      }else if(role==='elder'||role==='villager'){
        path('M-17 -4L-11 -8L16 29L13 32Z',ochre,ink,1.3);
        path('M5 29L17 27L20 43L9 45Z',ochre,ink);
        path('M5 29L17 28L17 33L8 36Z',honey,ink,.9);
        cuts('M-15 -5L10 26M9 37L16 35',paper);
        if(role==='elder'){
          path('M-18 30L-14 29L-17 53L-20 55Z',honey,ink,1.1);
          path('M-21 23L-11 24L-8 28L-21 28Z',frost,ink,1);
        }
      }
    });
  }

  // 棉裤、绑腿、袖管各自固定在一段骨骼上。先在人物坐标系里屈伸，再投到地面。
  function segment(role,part,near,a,b,night){
    const [lo,mid,hi,trouser]=colors[role],rim=night?honey:frost;
    bone(a,b,30);
    const sleeve=part===2||part===3;
    block('cloth'+role+part+near+night,-14,-12,28,52,()=>{
      const light=near?hi:mid;
      if(part===1){
        path('M-8 -4L7 -6L9 3L7 10L8 14L6 26L7 30L-7 31L-6 24L-8 14L-7 11L-10 7Z',near?trouser:ink,ink,1.85);
        path('M-8 13L7 15L6 30L-6 30Z',near?'#b7a887':blue,ink,1.2);
        path('M-8 13L-5 16L-3 30L-6 30Z');
        cuts('M-5 16L6 20M-6 20L6 24M-6 24L5 28M5 15L-4 24',ink,1.2);
        cuts('M-8 2L-8 6L-4 11M-1 12L5 6M-6 6L0 9',light);
        if(near)cuts('M-7 14L5 16M-5 21L-2 22M-4 26L2 28',rim,1.3);
      }else{
        const sleeveColor=near?mid:lo;
        path('M-10 1Q-9 -9 0 -9Q10 -9 11 3L9 11L10 16L7 25L8 32L4 35L-4 35L-9 31L-10 25L-8 21L-10 15L-9 12L-11 7Z',sleeve?sleeveColor:near?trouser:ink,ink,1.8);
        path('M-9 -1L-6 3L2 10L0 6L9 11L8 18L2 26L8 23L6 30L-2 34L-8 29L0 27L-7 23L-2 23L-10 14L-2 17L-10 8Z',sleeve&&near?lo:ink);
        path('M-10 3L-5 9L1 13L-4 13L4 19L-4 16L-7 16L-8 21L-3 25L-7 24L-7 28L-4 32L-9 30L-8 20L-10 14L-8 12Z');
        cuts('M-7 -2L-6 2L1 7M-3 0L2 3M-7 9L-2 12M-5 18L1 21M4 19L7 15M-1 26L6 23M2 29L7 26',light,.85);
        if(part===3){
          path('M-9 25L8 25L6 32L-7 32Z',lo,ink,1.3);
          cuts('M-7 26L6 26',light,1);
        }
        if(near)cuts('M-10 5L-8 -3L-4 -6M-8 8L-5 12M-9 16L-8 18M-7 25L-7 29',rim,1.15);
      }
    });
    c.restore();
  }
  function boot(q,z,near,lift){
    place(0,0,lift*(q*.26),.82+.18*q,.95);
    const reach=5+q*8;
    stroke(ink,11,-2,0,reach,z*5);
    stroke(near?blue:indigo,6,-3,-1,reach-1,z*5-1);
    stroke(ink,5,-5,1,reach,z*5+1);
    stroke(near?paper:frost,1.3,-4,4,reach+2,z*5+3);
    c.restore();
  }
  function fist(p,near){
    place(p[0],p[1]);
    block('hand'+near,-10,-8,20,20,()=>{
      path('M-6 -3L1 -5L6 1L6 6L3 9L-2 8L-6 4Z',near?flesh:clay,ink,1.4);
      cuts('M-4 3L-1 5M-1 2L2 5M1 0L4 4M-2 -1L0 1',ink,.95);
      if(near)cuts('M-5 -2L1 -3L5 1',golden,1.6);
    });
    c.restore();
  }
  function pail(x,y,sway){
    place(x,y,sway);
    block('pail',-21,-5,42,89,()=>{
      cuts('M0 0L-14 45M0 0L12 44',ink,2.6);
      cuts('M0 0L-14 45M0 0L12 44',golden,1);
      path('M-16 46L16 46L13 74Q1 81 -13 74Z',ochre,ink,2.2);
      path('M-15 46L-10 49L-8 75L-13 73Z M3 49L14 47L13 73L5 76Z','#513428');
      cuts('M-5 48L-4 74M2 48L4 77M9 47L8 73M-12 50L-10 74',ink,1.25);
      cuts('M-9 50L-7 71M-6 51L-4 71M-1 51L0 70',honey,1.1);
      cuts('M-15 55Q0 60 15 55M-13 69Q0 74 13 69',ink,2.8);
      ellipse(0,46,17,6.5,ink);ellipse(0,46,15,5,golden);
      ellipse(0,46,13,4.1,blue);ellipse(0,45,10,1.8,frost);
    });
    c.restore();
  }
  function lamp(p,t,step,walk){
    const angle=.12*walk*sin(step-.7)+.03*sin(t*2.4);
    place(p[0],p[1],angle);
    const lit=.95+.035*sin(t*7)+.015*sin(t*21);
    c.save();c.globalAlpha*=lit;
    block('glow',-87,-53,174,174,()=>{
      const grad=c.createRadialGradient(0,34,6,0,34,86);
      grad.addColorStop(0,'#ffc347c9');grad.addColorStop(.24,'#ff911155');grad.addColorStop(1,'#ff901100');
      c.fillStyle=grad;c.fillRect(-87,-53,174,174);
    });
    c.restore();
    block('lamp',-20,-3,40,62,()=>{
      cuts('M-10 24L-10 11L0 2L10 11L10 24',ink,2.6);
      path('M-12 23L-10 17L0 14L10 17L12 23L10 43L6 49L-8 49L-12 44Z',ochre,ink,2.1);
      path('M-10 23L10 23L9 42L-9 42Z','#ff9921',ink,1.4);
      ellipse(0,35,6,8,'#fff382');
      cuts('M-11 23L5 42M10 24L-6 42M-13 44L13 44','#9a481f',1.4);
      cuts('M-10 21L10 21M-8 24L-7 42M-9 46L6 46',golden,1.2);
      path('M-3 38L1 24L3 39Z','#fff9b5');
    });
    c.restore();
  }
  function bundle(){
    block('cloth bundle',-26,-18,52,42,()=>{
      path('M-21 -5L-15 -11L9 -10L20 -5L22 9L15 16L-14 14L-22 9Z',indigo,ink,1.8);
      path('M-21 -5L-12 -9L15 -8L19 -4L-17 3L-22 2Z',paper,ink,1.1);
      path('M-19 2L18 -5L18 0L-19 7Z',blue,ink,1.15);
      cuts('M-20 9L17 2M-15 12L13 6',frost,1.4);
      cuts('M-8 -9L-4 14M-6 -9L-2 14',thread,2.2);
    });
  }
  function tail(z,q,t,step,walk){
    // 风从人物前方吹过，末端有相位滞后；迎面或背面时看见围巾垂在肩侧。
    const sway=sin(t*3+step*.15),pulse=sin(step-.6)*walk;
    const x=-36-q*(3+21*walk)-z*8+sway*4,y=32-31*q*walk+6*pulse-11*z;
    for(let i=1;i>=0;i--){
      const ex=x+i*12,ey=y+i*(6+4*sway),cy=6-10*q*walk+2*pulse;
      const nx=max(0,min(1,(ey-4)/34)),ny=1-.83*nx;
      const mid=ex+18-15*nx,dy=ey-7-5*nx+3*sway;
      // 用布边的法向量保持垂落段宽度，垂直行走时布料不会缩成一条线。
      c.beginPath();c.moveTo(-3,0);c.bezierCurveTo(-24,cy,mid-5*nx,dy-4*ny,ex-6*nx,ey-5*ny);
      c.lineTo(ex+6*ny,ey-6*nx);c.lineTo(ex+6*nx,ey+6*ny);c.bezierCurveTo(mid+5*nx,dy+6*ny,-15,cy+12,-2,10);
      c.closePath();c.fillStyle=i?rust:thread;c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
      c.beginPath();c.moveTo(-10,3);c.bezierCurveTo(-23,cy+2,mid-3*nx,dy-2*ny,ex-3*nx+6*ny,ey-2*ny-6*nx);
      c.strokeStyle=i?'#cc2817':'#ff7c3f';c.lineWidth=1.45;c.stroke();
    }
  }


  function walk(ctx,{x=0,y=0,height=110,facing=0,step=0,motion=0,time=0,role='hero',night=false}={},bearing=false){
    if(height<=0)return;
    c=ctx;night=!!night;
    if(!Object.hasOwn(colors,role))role='villager';
    const w=max(0,min(1,motion)),z=sin(facing),q=abs(cos(facing)),mirror=cos(facing)<0?-1:1;
    const view=z>.91?2:z>.32?1:z<-.91?-2:z<-.32?-1:0;
    const hero=role==='hero',carry=role==='carrier',guide=role==='guide',woman=role==='woman';
    const k=height/160,breath=sin(time*2.6),wave=sin(step);
    const depth=.46,cycle=step/(PI*2);
    const lean=role==='elder'?8:carry?5:3;
    const axle=1.6*w*wave,hips=78+2.1*w*sin(2*step-PI/2);
    const sternum=hips+38+breath*.88,stoop=role==='elder'?4:0;
    function project(lat,forward,h){
      return [forward*q-lat*z,-h+(forward*z+lat*q)*depth];
    }
    const body=project(axle,lean,sternum),head=project(axle,lean+1+stoop,sternum+28-stoop);
    const angle=q*(lean*.012+.048*w)-.04*z*w*wave;
    const scaleX=.81+.19*abs(z);
    const poleX=59*(q+.47*abs(z)),poleY=26*z+2*wave*w;
    function leg(side){
      const p=(cycle+side*.25+2)%1,near=side>0;
      const phase=(p+1)%1,u=max(0,(phase-.52)/.48),lift=sin(PI*u)**2*w;
      const run=phase<.52?1-2*phase/.52:-1+2*u-2/.52*u*(2*u-1)*(u-1);
      const forward=26*w*run+side*4*(1-w),lat=side*10;
      const hip=project(lat+axle,0,hips);
      const ankle=project(lat+side*1.4,forward,5+lift*16);
      // 等长大腿与小腿在矢状面解膝，投影到屏幕后仍可保持支撑脚不滑动。
      const drop=hips-5-lift*16, reach=hypot(drop,forward);
      const flex=sqrt(max(0,38.3**2-reach**2*.25))/reach;
      const knee=project(lat+side,forward*.5+drop*flex,hips-drop*.5+forward*flex);
      segment(role,1,near,knee,ankle,night);
      segment(role,0,near,hip,knee,night);
      place(...ankle);boot(q,z,near,lift);c.restore();
    }
    function arm(side){
      const near=side>0,a=side*20+axle;
      const shoulder=project(a,lean,sternum-2);
      let elbow,wrist;
      if(bearing){
        elbow=project(a+side*5,lean-4,sternum-26);
        wrist=project(a+side*3,lean+4,sternum-50);
      }else if(near&&guide){
        elbow=project(a+5,lean+10,sternum-28);
        wrist=project(a+3+12*z*z,lean+35,sternum-18+breath);
      }else if(near&&carry){
        wrist=[body[0]+poleX*.43,body[1]-4+poleY*.43];
        elbow=project(a+3,lean+10,sternum-23);
      }else if(woman){
        elbow=project(a+2,lean+1,sternum-28);
        wrist=project(side*10+axle,lean+22,sternum-19);
      }else{
        const swing=side*w*wave*(carry?8:19);
        elbow=project(a+side*4,lean-3+swing*.62,sternum-27+abs(swing)*.15);
        wrist=project(a+side*2,lean+6+swing,sternum-50+abs(swing)*.36+swing*.18);
      }
      segment(role,2,near,shoulder,elbow,night);
      segment(role,3,near,elbow,wrist,night);
      if(near&&guide)lamp(wrist,time,step,w);
      fist(wrist,near);
    }
    function pole(side){
      const sx=body[0],sy=body[1]-7,ex=sx+poleX*side,ey=sy+side*poleY+5;
      pail(ex,ey,.11*w*sin(step+.4*side)+.012*breath);
      stroke(ink,5,sx,sy,ex,ey);
      stroke(ochre,3,sx,sy,ex,ey);
      stroke(golden,1.3,sx,sy-1,ex,ey-1);
      stroke(ink,2,ex,ey-3,ex,ey+4);
    }
    place(x,y,0,k*mirror,k);
    c.lineJoin=c.lineCap='round';
    ellipse(-3,0,30+9*w,8,night?'#020b19aa':'#45281855');
    ellipse(0,-1,20,5,'#0b142454');
    if(carry)pole(z<0?1:-1);
    if(hero&&z>-.3){place(body[0]-3,body[1]-7);tail(z,q,time,step,w);c.restore()}
    if(z<0)arm(-1);
    const leading=(z*wave*w>.43)?-1:1;
    leg(-leading);leg(leading);
    if(z>=0)arm(-1);
    if((guide||woman)&&z<-.7)arm(1);
    place(body[0],body[1],angle,scaleX,1);coat(role,view,night);c.restore();
    if(carry)pole(z<0?-1:1);
    if(woman&&z>-.7){
      place(...project(axle,lean+14,sternum-19),angle);bundle();c.restore();
    }
    if(!(guide||woman)||z>=-.7)arm(1);
    if(hero&&z<=-.3){place(body[0]+2,body[1]-6);tail(z,q,time,step,w);c.restore()}
    place(head[0],head[1],angle*.64+.013*breath);portrait(role,view,night);c.restore();
    c.restore();c=null;
  }
  window.paintWalker=walk;

  function bandage(){
    block('wounded',-20,-23,40,44,()=>{
      path('M-14 -9Q-5 -20 8 -13L15 -7L13 6L7 13L2 15L-6 13L-13 6Z',flesh,ink,2.4);
      path('M-13 -7L-3 -5L-6 3L-1 7L-3 9L5 14L-6 12L-13 5Z',clay);
      path('M-10 -1L-1 0L-3 1L-9 1Z M3 0L11 -2L10 0L3 1Z');
      cuts('M-8 2L-5 3L-2 2M4 2L7 3L10 1M1 2L2 6L-1 6M-3 9L5 9',ink,1);
      path('M-15 3L-18 -8L-14 -13L-10 -16L1 -18L12 -13L16 -7L14 1L11 -5L-7 -4L-10 -1Z');
      path('M-15 -2L-16 -8L-11 -14L-1 -18L9 -15L15 -11L16 -7L13 -3L3 -5L-6 -4Z',paper,ink,1.4);
      cuts('M-14 -6L-8 -8L3 -9L13 -7M-12 -11L-2 -14L6 -13M-11 -5L0 -7M-1 -16L8 -14',blue,1.1);
      cuts('M-11 -14L-3 -17L5 -16M-12 6L-8 10',golden,1.4);
    });
  }

  // 两位抬担架的乡亲共用步态相位。杆、被子与双手跟随同一高度，转弯时仍能对齐。
  window.paintLitter=function paintLitter(ctx,{x=0,y=0,height=78,facing=0,step=0,motion=0,time=0,night=true}={}){
    if(height<=0)return;
    const w=max(0,min(1,motion)),k=height/160;
    // 正对视线时，前后两人略微错身，露出担架上的被子和伤员。
    const angle=facing+(sin(facing)<0?.53:.44)*sin(facing)**8;
    const mirror=cos(angle)<0?-1:1,q=abs(cos(angle)),z=sin(angle),a=atan2(z,q);
    const high=66+2.1*w*sin(2*step-PI/2)+sin(time*2.6)*.88;
    const sway=1.6*w*sin(step),depth=.46,near=z<0?-1:1;
    function at(u,v,h){
      return [q*u-z*v,depth*(z*u+q*v)-h];
    }
    function bar(y,u,v){
      const p=at(u,y,high),end=at(v,y,high);
      stroke(ink,7.6,...p,...end);stroke(ochre,4.6,...p,...end);
      stroke(golden,1.5,p[0],p[1]-1.3,end[0],end[1]-1.3);
    }
    function carrier(side){
      const [cx,cy]=at(side*115,0,0);
      walk(ctx,{x:cx,y:cy,height:160,facing:a,step,motion:w,time,night,role:side===1?'villager':'elder'},true);
      c=ctx;
    }
    function bed(){
      // 帆布兜、铺板与棉枕。
      c.save();c.transform(q,z*depth,-z,q*depth,0,-high);
      block('stretcher',-90,-32,180,64,()=>{
        path('M-84 -24L84 -24L84 24L-84 24Z','#70503c',ink,3);
        path('M-79 -20L80 -20L80 20L-79 20Z','#b48452',ink);
        for(const x of [-81,-40,36,78]){
          stroke(ink,7,x,-28,x,28);stroke(frost,4,x,-28,x,28);
        }
        path('M-80 -18Q-67 -23 -45 -17L-44 18Q-63 24 -80 16Z',frost,ink,1.8);
        cuts('M-77 -10L-74 12M-53 -18L-55 -8M-62 11L-67 15',paper,2.1);
      });c.restore();
      // 棉被按肩、腹、膝、足的起伏逐截拼接，边缘留暖色翻折与绳带。
      const quilt=[[-56,19,14],[-44,24,23],[-29,24,22],[-2,23,19],[19,22,21],[45,22,17],[66,21,18],[77,19,13]];
      function seam(p){
        const [u,v,h]=p;
        return [at(u,v,high),at(u,v,high+h*.62),at(u,v*.55,high+h),at(u,-v*.64,high+h-1),at(u,-v,high+h*.55),at(u,-v,high)];
      }
      function fold(tone,...points){
        c.beginPath();for(const p of points)c.lineTo(...p);
        c.closePath();c.lineWidth=1.3;c.strokeStyle=ink;c.stroke();c.fillStyle=tone;c.fill();
      }
      const sections=quilt.map(seam);
      for(let n=1;n<sections.length;n++){
        const i=near===1?n:sections.length-n;
        const l=sections[i-1],r=sections[i];
        const tint=i===1?[blue,frost,paper,frost,indigo]:[indigo,blue,i%2?'#638089':'#50717f',blue,ink];
        for(let j=4;j>=0;j--)fold(tint[j],l[j],r[j],r[j+1],l[j+1]);
        const [u,v,h]=quilt[i-1];
        stroke(frost,1,...l[1],...at(u+6,v*.6,high+h-3),...r[2]);
        stroke(frost,.9,...l[2],...at(u+5,v*.1,high+h-1));
        stroke(indigo,1.25,...l[2],...at(u+7,0,high+h-1),...at(u+5,-v*.62,high+h-1));
        stroke(paper,1.25,...l[3],...at(u+6,-v*.56,high+h-1));
        for(let k=0;k<3;k++)stroke(indigo,1.1,...at(u+2+k*2,v*.96,high+h*.32),...at(u+5+k*2,v*.7,high+h*.6));
      }
      for(const i of [3,5]){
        const line=sections[i].flat();
        stroke(ink,5,...line);stroke(honey,2.9,...line);
      }
      if(near===1)fold(indigo,...sections[sections.length-1]);
      const head=at(-57,0,high+17);
      place(...head,-1.32+.48*z);bandage();c.restore();
      bar(23+sway,-130,142);
      for(const u of [-81,-40,17,78]){
        for(const y of [-2,2])stroke(ink,1.7,...at(u+y,23+sway,high-3),...at(u+y+1,23+sway,high+3));
      }
    }
    c=ctx;place(x,y,0,k*mirror,k);
    c.lineJoin=c.lineCap='round';
    c.save();c.transform(q,z*depth,-z,q*depth,0,1);
    ellipse(-2,0,100,25,night?'#0713225e':'#4f342745');c.restore();
    bar(-23+sway,-130,142);
    carrier(-near);bed();carrier(near);
    bar(23+sway,near*90,near*136+6);
    for(const side of [-1,1])fist(at(side*115+(side===1?7:12),23+sway,high),true);
    c.restore();c=null;
  };
})();
