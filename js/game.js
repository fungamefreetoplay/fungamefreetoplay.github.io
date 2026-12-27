const cv=document.getElementById('screen'), g=cv.getContext('2d'), W=384, H=216, LEN=Lyon.length*SEG, MAX=6000;
const Game={ racing:false, a:0, h:0, pos:0, x:0, v:0, lap:1, t:0, boost:0, charge:0, smoke:[], rivals:[], done:false,
  start(){
    Object.assign(this,{racing:true,done:false,a:0,h:0,pos:0,x:0,v:0,lap:1,t:-3,boost:0,charge:0,smoke:[],total:0});
    this.rivals=Array.from({length:7},(_,i)=>({d:400+i*350, x:(i%3-1)*.55, v:3900+i*130+Save.data.diff*350, paint:['#ff2f5f','#2f8cff','#ffd83d','#3ddc5a','#fff','#ff8a1f','#28d8d0'][i]}));
  },
  update(dt){
    if(!this.racing){ this.a=this.h=0; this.pos=(this.pos+2200*dt)%LEN; this.x=0; return; }
    this.t+=dt; if(this.t<0||this.done) return;
    const C=CARS[Save.data.car], s=Lyon[Math.floor(this.pos/SEG)], p=this.v/MAX, dir=(Keys.right?1:0)-(Keys.left?1:0);
    const drift=Keys.drift&&dir&&p>.35;
    if(drift){ this.charge=Math.min(2,this.charge+dt); this.smoke.push({x:W/2+(Math.random()-.5)*60,y:H-14,a:1}); }
    else if(this.charge){ if(this.charge>.6) this.boost=this.charge; this.charge=0; }
    this.boost=Math.max(0,this.boost-dt);
    if(Keys.brake) this.v-=(this.v>0?6000:1500)*dt;
    else if(Keys.gas) this.v+=(this.v<0?6000:this.boost?5000:1800*C.a*(1+.25*Save.tune('acc'))*(.5+.5*Math.min(1,this.v/2500)))*dt;
    else this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),1200*dt);
    if(Keys.drift&&!dir) this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),3000*dt);
    const turn=dir*(drift?2.8:2)*C.grip*Math.min(1,Math.abs(this.v)/1500)*dt;
    this.h+=turn;
    // a = angle entre la voiture et la route : la route tourne, pas la voiture
    this.a=Math.max(-.9,Math.min(.9,this.a+turn-s.curve*.045*this.v*dt/SEG));
    this.x+=this.a*this.v/1000*dt;
    // poteaux à l'extérieur des virages : ils bloquent la voiture
    if(Math.abs(s.curve)>.25 && this.x*-Math.sign(s.curve)>1.1){
      this.x=-Math.sign(s.curve)*1.1; this.boost=0;
      this.v=this.v>1200?0:Math.min(this.v,1200);
    }
    if(Math.abs(this.x)>1.05 && this.v>2200) this.v-=5000*dt;
    this.x=Math.max(-1.8,Math.min(1.8,this.x));
    this.v=Math.max(-1500,Math.min(this.boost?MAX*C.v*(1+.05*Save.tune('top'))*1.2:Math.max(MAX*C.v*(1+.05*Save.tune('top')),this.v-2000*dt),this.v));
    this.pos+=this.v*dt; this.total+=this.v*dt;
    for(const r of this.rivals){
      r.d+=r.v*Math.min(1,this.t/3.5)*dt; const gap=r.d-this.total;
      if(gap>0&&gap<250&&Math.abs(r.x-this.x)<.4&&this.v>r.v) this.v=r.v*.7;
    }
    if(this.pos<0){ this.pos+=LEN; this.lap--; }
    if(this.pos>=LEN){ this.pos-=LEN; if(++this.lap>Save.data.laps) this.finish(); }
  },
  place(){ return 1+this.rivals.filter(r=>r.d>this.total).length; },
  finish(){
    this.done=true; this.lap=Save.data.laps; const d=Save.data, key=this.t/d.laps; if(!d.best||key<d.best) d.best=key;
    this.result=`Arrivée : ${this.place()}/8\n`+Save.reward(this.place(),d.laps,d.diff);
  },
  draw(){
    const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,Math.ceil(w),Math.ceil(h));};
    ['#35207a','#62309a','#a2409f','#e05b8c','#ff8c6b','#ffc06a'].forEach((c,i)=>r(c,0,i*18,W,19));
    const base=Math.floor(this.pos/SEG), frac=this.pos%SEG/SEG, off=((-this.h*170+200)%520+520)%520-200;
    // Fourvière (colline + basilique) et tour Part-Dieu
    g.fillStyle='#3b2a6e'; g.beginPath(); g.ellipse(95+off,112,100,48,0,Math.PI,0); g.fill();
    r('#f3e6d0',78+off,48,34,20); [76,86,100,110].forEach(a=>{r('#f3e6d0',a+off,38,6,14); r('#c9573f',a+off,35,6,4);});
    r('#c9573f',300+off,66,14,44); r('#ffd83d',304+off,58,6,8);
    r('#2c7a55',0,108,W,H-108);
    let x=0, dx=-Lyon[base].curve*frac; const pts=[];
    for(let n=0;n<90;n++){
      const s=Lyon[(base+n)%Lyon.length], z=(n+1-frac)*SEG, k=170/z;
      pts.push({sx:W/2+(x-this.x*1000)*k-this.a*(170-k*710), sy:108+420*k, w:1000*k, k, s, i:(base+n)%Lyon.length, z});
      x+=dx*9; dx+=s.curve;
    }
    for(let n=pts.length-2;n>=0;n--){
      const a=pts[n+1], b=pts[n], odd=(b.i>>2)&1;
      const quad=(c,l1,r1,l2,r2)=>{g.fillStyle=c;g.beginPath();g.moveTo(l1,a.sy);g.lineTo(r1,a.sy);g.lineTo(r2,b.sy+1);g.lineTo(l2,b.sy+1);g.fill();};
      const band=(c,f,t)=>quad(c,a.sx+a.w*f,a.sx+a.w*t,b.sx+b.w*f,b.sx+b.w*t);
      r(odd?'#2c7a55':'#25694b',0,a.sy,W,b.sy-a.sy+1);
      if(b.s.zone==='quai'){ band(odd?'#2476d8':'#2f86e8',1.45,30); band('#cbb9a0',1.2,1.45); }
      band(odd?'#fff':'#ff2f5f',-1.12,1.12); band(odd?'#48435f':'#514b69',-1,1);
      if(odd){ band('#ffe9a0',-.35,-.31); band('#ffe9a0',.31,.35); }
      if(b.i<3) band('#fff',-1,1);
      if(Math.abs(b.s.curve)>.25 && b.i%2===0){
        const u=b.k*10, px=b.sx-Math.sign(b.s.curve)*b.w*1.22;
        for(let j=0;j<4;j++) r(j%2?'#fff':'#ff2f5f',px-4*u,b.sy-(j+1)*9*u,8*u,9*u);
      }
      if(b.i%5===0) for(const side of [-1,1]){
        const sx=b.sx+side*b.w*(side>0&&b.s.zone==='quai'?1.3:1.9), u=b.k*1000/100, h=(b.i*7)%3;
        if(b.s.zone==='parc'||(b.s.zone==='quai'&&side>0)){ r('#5a3520',sx-2*u,b.sy-22*u,4*u,22*u); r('#1f8a4c',sx-13*u,b.sy-44*u,26*u,24*u); r('#35b865',sx-8*u,b.sy-50*u,16*u,12*u); }
        else{
          const vieux=b.s.zone==='vieux', bw=(vieux?50:70)*u, bh=(vieux?75:90+h*20)*u, left=sx-(side<0?bw:0);
          r(['#e8a04c','#e56f61','#f2d27a'][h],left,b.sy-bh,bw,bh); r('#a8432f',left-2*u,b.sy-bh-9*u,bw+4*u,10*u);
          if(u>.15) for(let fy=12;fy<bh/u-12;fy+=18) for(let fx=8;fx<bw/u-8;fx+=16) r((fx+fy+b.i)%3?'#3b2a6e':'#ffe27a',left+fx*u,b.sy-bh+fy*u,7*u,10*u);
        }
      }
      if(this.racing) for(const v of this.rivals){
        const gap=v.d-this.total; if(gap>=n*SEG&&gap<(n+1)*SEG&&gap>150) drawCar(g,b.sx+v.x*b.w,b.sy,b.w/150,{paint:v.paint,neon:'#000',spoiler:true,body:v.paint});
      }
    }
    if(!this.racing) return;
    this.smoke=this.smoke.filter(q=>(q.a-=.035)>0);
    for(const q of this.smoke){ q.y-=.4; q.x+=(q.x-W/2)*.02; g.globalAlpha=q.a*.7; r(Save.look().smoke,q.x-5,q.y-5,12-q.a*4,10); } g.globalAlpha=1;
    const lean=(Keys.right?1:0)-(Keys.left?1:0);
    if(this.boost){ r('#27e8ff',W/2-22,H-16,8,14); r('#27e8ff',W/2+14,H-16,8,14); for(let i=0;i<10;i++) r('#ffffff88',Math.random()<.5?Math.random()*90:W-Math.random()*90,Math.random()*H,22,1); }
    drawCar(g,W/2+lean*4,H-8,1.35,Save.look(),lean*(Keys.drift?2:1));
  }
};
