function painter(g,x,y,s){ return (c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x+a*s),Math.round(y+b*s),Math.ceil(w*s),Math.ceil(h*s));}; }
// vue arrière (course)
function drawCar(g,x,y,s,o,lean=0){
  const r=painter(g,x,y,s), W=56+(o.w||0), top=-33-(o.h||0);
  if(o.neon){ g.globalAlpha=.6; r(o.neon,-W/2-3,-2,W+6,4); g.globalAlpha=1; }
  for(const a of [-W/2,W/2-11]){ r('#08040f',a,-10,11,10); r(o.rimR||'#888',a+3,-5,5,3); }
  r(o.body,-W/2,-21,W,15); r('#ffffff55',-W/2,-21,W,2);
  r(o.body,-18+lean*3,top,36,-20-top); r('#152050',-15+lean*3,top+2,30,-23-top);
  if(o.sticker){ r(o.sticker,-10,-21,4,8); r(o.sticker,6,-21,4,8); }
  if(o.spoiler){ const c=o.wing||'#1b1830'; r(c,-W/2+2,-28,W-4,4); r(c,-20,-25,3,5); r(c,17,-25,3,5); }
  r('#ff3048',-W/2+4,-17,13,4); r('#ff3048',W/2-17,-17,13,4); r('#fff',-7,-12,14,4);
}
// vue de profil (garage) : avant à droite
function drawSide(g,o){
  const r=painter(g,60,58,1), L=80+(o.w||0), top=-32-(o.h||0);
  if(o.neon) r(o.neon,-L/2,1,L,3);
  r(o.body,-L/2,-19,L,13); r(o.body,-22,top,36,-19-top); r('#152050',-18,top+3,28,-22-top); r(o.body,-4,top,3,-19-top);
  if(o.sticker){ r(o.sticker,-L/2+6,-14,L-20,3); r(o.sticker,-6,-11,22,2); }
  if(o.spoiler){ r(o.wing,-L/2-2,-27,15,4); r(o.wing,-L/2+4,-24,3,6); }
  r('#ffe27a',L/2-4,-17,4,4); r('#ff3048',-L/2,-17,3,4);
  for(const [a,c] of [[-L/2+8,o.rimR],[L/2-24,o.rimF]]){ r('#08040f',a,-12,16,14); r(c,a+4,-9,8,8); r('#08040f',a+7,-6,2,2); }
}
