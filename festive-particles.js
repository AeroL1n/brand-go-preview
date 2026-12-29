// A frame is a pure function of clip time and preset. Hover, scrubbing and export
// must all see the same sparks, including when the playhead moves backwards.
window.festivalParticles = (() => {
  'use strict';
  const specs = {
    fireworks: {
      cards: [['classic','经典绽放'], ['sides','两侧绽放'], ['relay','依次绽放']],
      range: '喷射高度', choices: '火花密度',
      poster: { hero: [2.47,3.25,3.49], link: [1.47,2.37,2.59] },
    },
    confetti: {
      cards: [['classic','经典纸片'], ['stream','飘扬彩带'], ['mix','混合彩纸']],
      colors: { classic:'#FFE099', stream:'#D4D9E2', mix:'#FF76AA' },
      choices: '彩带密度',
      poster: { hero: [.68,.84,.78], link: [.54,.62,.56] },
    },
    celebrationTextless: {
      cards: [['classic','经典烟花'], ['willow','金柳烟花'], ['star','星闪烟花']],
      range: '烟花大小', choices: '烟花数量', labels: ['较少','标准','较多'],
      poster: { hero: [1.82,2.29,2.32], link: [1.82,2.29,2.32] },
    },
  };
  const defaults = { variant:'classic', amount:1, extent:100 };
  // The captioned theme keeps its original text clips above the fireworks.
  function specFor(theme, area) {
    if (theme === 'celebration') return area === 'link' ? specs.celebrationTextless : null;
    return specs[theme];
  }
  function settings(theme, state, area, caption) {
    if (theme === 'celebration' && area === 'hero' && caption?.custom) return {caption:caption.text};
    if (!specFor(theme, area)) return null;
    const {variant,amount,extent} = state;
    return variant === 'classic' && amount === 1 && extent === 100 ? null : {variant,amount,extent};
  }
  const tau = Math.PI * 2;
  const {sin,cos,exp,pow,max,min,abs} = Math;
  const clamp = v => max(0,min(1,v));
  const ease = x => { x=clamp(x); return x*x*(3-2*x); };
  // Stable, nested particle sets let a density change keep the original trajectories.
  const seeds = new Float32Array(32768);
  let seed = 42187;
  for (let i=0;i<seeds.length;i++) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    seeds[i]=seed/4294967296;
  }
  const rand = n => seeds[n & 32767];
  function sprite(stops, flare=false) {
    const a=document.createElement('canvas');
    a.width=a.height=96;
    const g=a.getContext('2d');
    const grad=g.createRadialGradient(48,48,0,48,48,48);
    for (const [offset,color] of stops) grad.addColorStop(offset,color);
    g.fillStyle=grad;
    g.fillRect(0,0,96,96);
    if (flare) {
      g.fillStyle='#fffbe6';
      g.beginPath();
      for (let i=0;i<8;i++) {
        const r=i%2?3:47;
        g.lineTo(48+cos(i*tau/8)*r,48+sin(i*tau/8)*r);
      }
      g.fill();
    }
    return a;
  }
  let dot, star, halo;
  function light(c,img,x,y,r,a) {
    if (a<.015 || r<.1) return;
    c.globalAlpha=min(1,a);
    c.drawImage(img,x-r,y-r,r*2,r*2);
  }
  function streak(c,x,y,x2,y2,width,alpha,color) {
    if (alpha<.025) return;
    c.globalAlpha=min(1,alpha);
    c.strokeStyle=color;
    c.lineWidth=width;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x2,y2); c.stroke();
  }

  // Match the descending tip before the AE spark fades. All coordinates use
  // the native 786 px canvas. The two clips have different entry heights.
  const fuseTiming = {
    hero: { contact:1.95, duration:4.5, jetScale:1, entry:.10, startX:373, startY:228, forkY:290 },
    link: { contact:1.15, duration:3.5, jetScale:.83, entry:.12, startX:369, startY:154, forkY:203 },
  };
  const turnTime=.145;
  function fuseFor(area,variant) {
    return variant==='sides'||variant==='relay' ? fuseTiming[area] : null;
  }
  function leadOpacity(area,seconds,opt) {
    const timing=fuseTiming[area];
    const dt=seconds-timing.contact;
    return fuseFor(area,opt?.variant) ? 1-ease(1+dt/timing.entry) : 1-ease(dt/.115);
  }

  function cubic(a,b,c,d,u) {
    const v=1-u;
    return v*v*v*a+3*u*v*(v*b+u*c)+u*u*u*d;
  }

  // Time is relative to the fork. One moving head turns into one or two
  // outgoing sparks. The tangent at each join is shared and never zero.
  function fusePoint(t,timing,h,dest,span,side) {
    const down=420;
    const {entry,startX,startY,forkY}=timing;
    if (t<0) {
      const u=-t/entry;
      return [393+(startX-393)*u*u, forkY+down*t+(startY-forkY+down*entry)*u*u];
    }
    const bendX=393+Math.sign(dest-393)*35;
    const bendY=h-13-h*.078;
    const endY=h-13-(side ? h*.065 : 0);
    const arch=h*.105;
    // The outgoing arc begins at full travel speed, softening near ignition.
    const rate=1.2/span;
    if (t<turnTime) {
      const u=t/turnTime;
      const tangent=rate*turnTime/3;
      return [
        cubic(393,393,bendX-(dest-bendX)*tangent,bendX,u),
        cubic(forkY,forkY+down*turnTime/3,bendY-(endY-bendY-Math.PI*arch)*tangent,bendY,u)
      ];
    }
    const u=clamp((t-turnTime)/span);
    const p=u+.2*u*(1-u);
    return [bendX+(dest-bendX)*p,bendY+(endY-bendY)*p-arch*sin(Math.PI*p)];
  }

  function fountains(c,t,h,opt,area) {
    const side=opt.variant==='sides', relay=opt.variant==='relay';
    const timing=fuseFor(area,opt.variant);
    const sources=side ? [91,183,695,603] : relay ? [74,232,393,554,712] : [393,87,699];
    const floor=h-13;
    const impact=timing ? timing.contact+turnTime : (h===360 ? 1.95 : 1.84);
    const span=side ? .78 : relay ? .80 : .12;
    const jetScale=timing?.jetScale ?? 1;
    const remaining=((timing?.duration ?? 4)-t)/jetScale;
    if (t<(timing ? timing.contact-timing.entry : impact-.05)) return;
    const count=[55,87,131][opt.amount];
    const since=t-impact;
    if (!timing) light(c,halo,393,floor-24,100,ease(1-abs(since-.055)*4));
    if (since<span+.32) {
      for(let n=0;n<(side?2:1);n++){
        const dest=side ? sources[2*n] : sources[0];
        for(let i=0;i<108;i++){
          const k=i*13+7;
          const lag=i ? rand(k)*.32 : 0;
          const u=(since-lag)/span;
          if(u>1)continue;
          let x,y,gain=1;
          if (timing) {
            // Sample the same path at earlier times for the trail. Draw the
            // common stem only once, and blend the second head in as it splits.
            const age=t-timing.contact-lag;
            if (age < -timing.entry || (n && age<=0)) continue;
            [x,y]=fusePoint(age,timing,h,dest,span,side);
            gain=n ? ease(age/.075) : ease(1+age/timing.entry);
          } else {
            if(u<0)continue;
            x=393+(dest-393)*u;
            y=floor-h*(.078*(1-u)+.13*sin(Math.PI*u));
          }
          const a=(1-lag/.32)*ease((1-u)*5)*gain;
          if(!i){
            light(c,halo,x,y,55,a*.94);
            light(c,star,x,y,27,a);
          }
          const r=lag*(34+174*rand(k+1));
          const dx=cos(k),dy=sin(k);
          const px=x+dx*r,py=y+dy*r;
          streak(c,px,py,px+dx*(3+r*.24),py+dy*(3+r*.24),1.65,a,'#fff4ce');
          light(c,dot,px,py,2+rand(k+3)*5,a);
        }
      }
    }
    for(let j=0;j<sources.length;j++){
      const base=sources[j];
      // Ignite the inner jets as the tip passes, then the outer pair at arrival.
      const delay=relay ? span-.045+j*.16*jetScale : side ? span*(j%2 ? .56 : .95) : (j ? .14 : .044);
      const age=(since-delay)/jetScale;
      if(age<=0)continue;
      const duration=relay ? .56 : .72;
      const gain=ease(age*14)*ease((duration+.16-age)*4)*ease(remaining*3.2);
      const scale=side ? (j%2 ? .73 : .94) : relay ? [.81,.91,.98,.91,.81][j] : j ? .72 : .96;
      const height=(h-20)*scale*(opt.extent<=100 ? .0091*opt.extent : .91+.004*(opt.extent-100));
      const lift=(side && j%2===0) || (!side && !relay && j) ? h*.065 : 0;
      const origin=floor-lift;
      light(c,halo,base,origin-22,108,gain*.55);
      light(c,star,base,origin,34,gain*.92);
      for(let i=0;i<count;i++){
        const k=j*3299+i*13+19;
        const mass=rand(k+1);
        const start=duration*pow(rand(k),1.6);
        const life=.59+rand(k+2)*.46;
        const f=(age-start)/life;
        if(f<=0 || f>=1)continue;
        const reach=height*(.4+.6*mass)*(1-.23*start/duration);
        const dx=(side?124:relay?158:208)*(rand(k+3)*2-1)+(side?(base<393?1:-1)*24:0);
        const x=base+dx*f;
        const y=origin-reach*(3.58*f-3.38*f*f);
        const a=ease((1-f)*2.45)*ease(remaining*3)*(.58+.42*rand(k+4));
        const l=min(f,(.14+.27*rand(k+5))*ease((.73-f)*2.1));
        const xx=x-dx*l, yy=y+reach*l*(3.58-6.76*f+3.38*l);
        if (l>0) {
          streak(c,xx,yy,x,y,5.6,a*.19,'#ffc572');
          streak(c,xx,yy,x,y,1.1+rand(k+6)*1.78,a,'#fff6d6');
        }
        light(c,dot,x,y,4.4+rand(k+7)*5,a);
        // Each spark blooms around a moving center, then dims in flight.
        const burst=clamp((f-.22-rand(k+8)*.23)*2.5);
        if (!burst) continue;
        if(i%8===0) light(c,star,x,y,18+rand(k+9)*10,a*(1-burst));
        for(let n=0;n<6;n++){
          const phase=k+n*361;
          const r=(9+rand(phase)*46)*burst;
          const X=x+cos(phase)*r, Y=y+sin(phase)*r+burst*burst*15;
          const length=(2+rand(phase+1)*19)*(1-.6*burst);
          streak(c,X,Y,X+cos(phase)*length,Y+sin(phase)*length,1.35,a*(1-.5*burst),'#fff0c1');
          light(c,dot,X,Y,rand(phase+8)*4.3,a*.78);
        }
      }
    }
  }

  // Spherical shells projected to the artwork plane. Damping slows the
  // initial explosion, gravity bends the willow tips, and embers decay in place.
  function shells(c,t,h,opt) {
    const willow=opt.variant==='willow', glitter=opt.variant==='star';
    const blooms=opt.caption ? [[.105,.46,1.05,.58],[.895,.44,1.23,.62]] : [[.18,.4,1.05,1],[.82,.38,1.28,.94],[.49,.61,1.56,.74],
      [.335,.28,1.89,.51],[.665,.29,2.03,.59],[.05,.68,1.65,.48],[.94,.65,2.25,.44]];
    const total=opt.caption ? 2 : [2,5,7][opt.amount];
    for(let j=0;j<total;j++){
      const [fx,fy,start,size]=blooms[j];
      const X=786*fx, Y=h*(fy-(willow ? .06:0));
      const age=t-start, fade=ease((4-t)*2.4);
      const radius=(h*.27+38)*size*opt.extent/100;
      if (age<.22) {
        for(let i=0;i<38;i++){
          const p=1+(age-i*.009)/.78;
          if(p<0 || p>1)continue;
          const x=X+(j%2?-1:1)*34*(1-p)+i*(rand(i)-.5)*.32;
          const y=Y+(h-Y)*pow(1-p,1.55);
          light(c,dot,x,y,i?3:15,1-i/40);
          if(!i) light(c,halo,x,y,35,.7);
        }
      }
      if (age<0 || age>2.57) continue;
      light(c,halo,X,Y,radius*1.62,fade*(.14+.86*exp(-age*5))*ease((2-age)*1.5));
      light(c,star,X,Y,radius*.96,fade*exp(-age*6));
      const rays=Math.ceil((willow?81:glitter?142:105)*size);
      for(let i=0;i<rays;i++){
        const k=17*i+j*2927;
        const life=(willow?2.16:1.66)*(.66+rand(k)*.46);
        if(age>life)continue;
        const theta=i*2.399963+rand(k+1)*.16;
        const distance=radius*(.8+.23*rand(k+2))*Math.sqrt(1-pow(rand(k+3),3));
        const vx=cos(theta)*distance, vy=sin(theta)*distance*.91;
        const gravity=radius*(willow ? .345:.109);
        const a=fade*ease((life-age)*2.3);
        const glow=pow(.5+.5*sin(23*age+k),5);
        let prevX,prevY;
        const samples=willow?14:glitter?5:14;
        for(let s=0;s<samples;s++){
          const u=age-s*(willow ? .048:glitter ? .042:.049);
          if(u<0)break;
          const dr=1-exp(-u*(willow?2.48:3.92));
          const x=X+vx*dr, y=Y+vy*dr+gravity*u*u;
          const strength=a*(1-s/samples);
          if(!s){
            light(c,dot,x,y,(glitter?6.5:4.8)*size+glow*4,a*(.58+glow));
            if(glitter && i%3===0) light(c,star,x,y,8+glow*12,glow*a);
          } else if (!glitter || age<.37) {
            streak(c,prevX,prevY,x,y,1.55,strength*(willow ? .79:.95),willow?'#ffcf79':'#ffebba');
          }
          if (s && (s%2===0 || glitter)) {
            const r=rand(k+s+4);
            light(c,dot,x+(r-.5)*s,y+(rand(k+s+3)-.5)*s,2.2+2*r,
              strength*(.46+.54*sin(18*age+k+s)));
          }
          prevX=x; prevY=y;
        }
      }
    }
  }

  // Each preset uses one base color. Shading follows the foil's rotation.
  function shades(hex) {
    const rgb = hex.slice(1).match(/../g).map(v => parseInt(v,16));
    return Array.from({length:10},(_,i) => {
      const shade = .57 + .43*min(1,i/5);
      const gloss = pow(max(0,(i-5)/4),2)*.64;
      return 'rgb('+rgb.map(v=>Math.round(v*shade+(255-v)*gloss)).join(',')+')';
    });
  }
  const paperShades = Object.fromEntries(Object.entries(specs.confetti.colors)
    .map(([variant,hex]) => [variant,shades(hex)]));
  const neutralShades = shades('#FFFFFF');
  function paper(c,t,h,opt){
    const stream=opt.variant==='stream', mixed=opt.variant==='mix';
    const total=Math.round((stream?116:mixed?172:206)*[.53,1,1.58][opt.amount]);
    const link=h<300;
    const colors = opt.tinted ? neutralShades : paperShades[opt.variant];
    for(let i=0;i<total;i++){
      const k=19*i+134;
      const long=stream||(mixed && i%3===0);
      const a=t-.32*rand(k);
      if (a<=0) continue;
      const z=.44+rand(k+1)*.71;
      const side=i%2?1:-1;
      const drift=rand(k+2)*tau;
      const fly=1-exp(-3.1*a);
      const lateral=link ? 20+rand(k+3)*445 : rand(k+3)*510;
      const x=393+side*((link?-385:0)+lateral*fly)+sin(a*2.8+drift)*a*25;
      const y=h*((link ? .88:1.02)-(.51+.94*rand(k+4))*fly+(.16+.23*z)*a)
        +sin(a*4+drift)*12;
      const length=(long ? (stream?20:16)+rand(k+5)*(stream?18:12) : 9+rand(k+5)*10)*z;
      if (x < -length || x > 786+length || y < -length || y > h+length)continue;
      const spin=drift+a*(3+rand(k+6)*4);
      const turn=long ? side*(.94*sin(3*a+drift)+.8*exp(-a*2))+.65*drift : spin*.8;
      const width=(long?5.1:6.4)*z;
      c.globalAlpha=ease(a*6)*ease((4-t)*1.27)*min(1,z+.32);
      const segments=long?5:1;
      let ax,ay,bx,by;
      const dx=cos(turn), dy=sin(turn);
      const bend=sin(spin*.69);
      for(let s=0;s<=segments;s++){
        const f=s/segments;
        const along=(f-.5)*length;
        const cross=long?(.062*length)*sin(4.4*f+spin)*bend:0;
        const angle=spin+(long?f*1.35:0);
        const w=width*cos(angle);
        const px=x+along*dy+cross*dx, py=y+along*dx-cross*dy;
        const lx=px-dx*w, ly=py+dy*w, rx=px+dx*w, ry=py-dy*w;
        if(s){
          const shine=.5+.47*cos(angle-.6);
          c.fillStyle=colors[Math.floor(shine*10)];
          c.beginPath(); c.moveTo(ax,ay); c.lineTo(bx,by);
          c.lineTo(rx+dy*.45,ry+dx*.45); c.lineTo(lx+dy*.45,ly+dx*.45);
          c.closePath(); c.fill();
        }
        ax=lx; ay=ly; bx=rx; by=ry;
      }
    }
  }
  // Cache glyphs, not frames. Scrubbing, personal cards and exports share the same layout.
  const greetings = new Map();
  function greeting(text) {
    if (greetings.has(text)) return greetings.get(text);
    const mask = document.createElement('canvas');
    mask.width=480; mask.height=180;
    const ctx=mask.getContext('2d', {willReadFrequently:true});
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='600 112px "Songti SC","STSong",serif';
    const size=min(112, Math.floor(112*456/max(1,ctx.measureText(text).width)));
    ctx.font='600 '+max(1,size)+'px "Songti SC","STSong",serif';
    ctx.fillStyle='#ffebbd';
    ctx.fillText(text,240,94,456);
    const pixels=ctx.getImageData(0,0,480,180).data;
    const points=[];
    for(let y=1;y<180;y+=2) for(let x=1;x<480;x+=2) {
      const k=y*480+x;
      if (pixels[k*4+3]>80 && rand(k)>.28) points.push([x-240,y-90,k]);
    }
    if (greetings.size>=8) greetings.delete(greetings.keys().next().value);
    const result={mask,points};
    greetings.set(text,result);
    return result;
  }
  function drawGreeting(c,t,text) {
    const {mask,points}=greeting(text);
    const alpha=ease((t-.65)*1.6)*ease((3.8-t)*1.7);
    if (!alpha) return;
    c.globalAlpha=.8*alpha;
    c.shadowColor='#ffcb72';
    c.shadowBlur=7;
    c.drawImage(mask,153,90);
    c.shadowBlur=0;
    for(const [x,y,k] of points) {
      const gather=1-ease((t-.28-rand(k+1)*.42)*1.45);
      const drift=ease((t-2.8-rand(k+2)*.45)*1.35);
      const X=393+x*(1-gather)+(rand(k+3)-.5)*drift*148;
      const Y=180+y*(1-gather)+gather*146+drift*(rand(k+4)*200-85);
      const pulse=.54+.46*sin(k+7*t);
      const intensity=(1-gather)*(1-drift)*(.36+.64*pulse);
      light(c,dot,X,Y,2.1+rand(k+6)*2,intensity);
      if (k%37===0) light(c,star,X,Y,7+pulse*7,intensity*pulse);
    }
  }
  function draw(canvas,theme,area,seconds,opt){
    const h=area==='hero'?360:250;
    const duration = area === 'hero' || theme === 'celebrationTextless' || theme === 'celebration' ? 4 : 2.5;
    const t=4*seconds/duration;
    const c=canvas.getContext('2d');
    c.save();
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    c.scale(canvas.width/786,canvas.width/786);
    if (theme==='confetti') paper(c,t,h,opt);
    else {
      if (!dot) {
        dot=sprite([[0,'#fffffc'],[.21,'#fff9de'],[.46,'#ffcc6770'],[1,'#ffaa2600']]);
        star=sprite([[0,'#ffffff'],[.16,'#fff7d9cc'],[.44,'#ffe1934f'],[1,'#ffc22c00']],true);
        halo=sprite([[0,'#fff4c2'],[.18,'#ffdb8266'],[.52,'#ffb14425'],[1,'#ff940000']]);
      }
      c.globalCompositeOperation='lighter';
      c.lineCap='round';
      if(theme==='fireworks') fountains(c,fuseFor(area,opt.variant) ? seconds : t,h,opt,area);
      else if (opt.caption) {
        shells(c,t,h,{caption:opt.caption,extent:100});
        drawGreeting(c,t,opt.caption);
      } else shells(c,t,h,opt);
    }
    c.restore();
  }
  return {specs, specFor, defaults, settings, draw, leadOpacity, fuseFor};
})();
