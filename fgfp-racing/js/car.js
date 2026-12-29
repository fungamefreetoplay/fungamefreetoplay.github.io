function painter(g,x,y,s){ return (c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x+a*s),Math.round(y+b*s),Math.ceil(w*s),Math.ceil(h*s));}; }
// par voiture : [largeur toit, hauteur toit, profil du toit (4 points), feux, échappements, détail]
const STYLES=[[36,12,[-24,-14,8,22],0,1,0],[38,17,[-40,-36,6,22],1,1,2],[34,11,[-30,-10,4,26],2,2,0],[40,19,[-34,-24,14,28],1,1,2],
[30,10,[-18,-8,10,28],0,2,1],[46,15,[-28,-22,0,8],2,4,1],[28,8,[-28,-6,6,30],2,2,3],[32,9,[-20,-8,8,34],1,4,0],
[26,8,[-34,-2,10,32],0,2,3],[24,7,[-36,-8,12,36],2,3,4],[34,9,[-38,-12,6,34],2,4,4]];
// vue arrière (course)
function drawCar(g,x,y,s,o,lean=0){
  const r=painter(g,x,y,s), [rw,rh,,lights,pipes,extra]=STYLES[o.id||0], W=56+(o.w||0), top=-21-rh;
  if(o.neon){ g.globalAlpha=.6; r(o.neon,-W/2-3,-2,W+6,4); g.globalAlpha=1; }
  for(const a of [-W/2,W/2-11]){ r('#08040f',a,-10,11,10); r(o.rimR||'#888',a+3,-5,5,3); }
  r(o.body,-W/2,-21,W,15); r('#ffffff55',-W/2,-21,W,2);
  r(o.body,-rw/2+lean*3,top,rw,rh+1); r('#152050',-rw/2+3+lean*3,top+2,rw-6,rh-3);
  if(o.sticker){ r(o.sticker,-10,-21,4,8); r(o.sticker,6,-21,4,8); }
  if(o.spoiler){ const c=o.wing||'#1b1830'; r(c,-W/2+2,-28,W-4,4); r(c,-20,-25,3,5); r(c,17,-25,3,5); }
  for(const a of [-W/2+4,W/2-15]){
    if(lights===0) r('#ff3048',a,-17,12,4);
    if(lights===1){ r('#ff3048',a,-18,5,6); r('#ff3048',a+7,-18,5,6); }
  }
  if(lights===2) r('#ff3048',-W/2+3,-17,W-6,3);
  r('#fff',-7,-12,14,4);
  for(let i=0;i<pipes;i++) r('#c8c8d8',(i%2?1:-1)*(10+6*(i>>1))-2,-7,4,3);
  if(extra===1) r('#08040f',-8,top-3,16,3);
  if(extra===2){ r('#ccc',-rw/2,top-2,rw,2); }
  if(extra===3) r('#08040f',-W/2+12,-5,W-24,4);
  if(extra===4) for(const a of [-W/2,W/2-4]) r(o.body,a,-32,4,12);
}
// vue de profil (garage) : avant à droite
function drawSide(g,o){
  const r=painter(g,60,58,1), [,rh,p,,,extra]=STYLES[o.id||0], L=80+(o.w||0), top=-19-rh;
  const poly=(c,pts)=>{g.fillStyle=c;g.beginPath();pts.forEach(([a,b])=>g.lineTo(60+a,58+b));g.fill();};
  if(o.neon) r(o.neon,-L/2,1,L,3);
  poly(o.body,[[-L/2,-6],[-L/2,-20],[L/2-18,-20],[L/2,extra>2?-9:-15],[L/2,-6]]);
  poly(o.body,[[p[0],-19],[p[1],top],[p[2],top],[p[3],-19]]);
  poly('#152050',[[p[0]+5,-20],[p[1]+2,top+3],[p[2]-1,top+3],[p[3]-5,-20]]);
  if(o.sticker){ r(o.sticker,-L/2+6,-14,L-20,3); r(o.sticker,-6,-11,22,2); }
  if(extra===1) r('#08040f',p[2]-8,top-3,10,3);
  if(extra===2) r('#ccc',p[1],top-2,p[2]-p[1],2);
  if(extra===4) poly(o.body,[[-L/2,-19],[-L/2-3,-31],[-L/2+16,-19]]);
  if(o.spoiler){ r(o.wing,-L/2-2,-27,15,4); r(o.wing,-L/2+4,-24,3,6); }
  r('#ffe27a',L/2-4,-14,4,3); r('#ff3048',-L/2,-18,3,4);
  for(const [a,c] of [[-L/2+8,o.rimR],[L/2-24,o.rimF]]){ r('#08040f',a,-12,16,14); r(c,a+4,-9,8,8); r('#08040f',a+7,-6,2,2); }
}
