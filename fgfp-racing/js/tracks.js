const SEG=200;
// virages : un nombre par tronçon ; zones : q=quai, v=ville, o=vieux, p=parc
const TRACKS=[
 ['Lyon',1,'0 2 0 -4 3 -5 0 -2 5 0 -3 0','qqvvooopppqv','#35207a #a2409f #ffc06a','#2c7a55','#2476d8','#e8a04c #e56f61 #f2d27a',1,0],
 ['Nice',2,'0 3 2 -3 0 4 -2 -4 0 3 -3 0','qqqvoovqqppq','#1668d8 #4aa8f0 #c8ecff','#d9b878','#14b8d0','#f7c59f #ffe0a0 #ff9f80',1,1],
 ['Tokyo',3,'0 -4 4 0 -3 5 -5 0 3 -2 4 0','vvvvoopvvvvv','#07041f #2b1470 #a0309f','#1c1840','#20357a','#3b3a78 #5a2a80 #24507a',1.6,0],
 ['Annecy',4,'0 2 -3 4 0 -5 3 0 -4 2 5 0','qqppooppqqpp','#3b78c8 #88c0ee #e8f6ff','#3f9a4a','#2a9fc0','#f4e4c8 #e8a878 #c8d8e8',.8,0],
 ['Paris',5,'0 0 4 -4 0 3 3 -5 0 -2 4 0','vvvqqvvppvvv','#4a3a80 #c870a0 #ffd0a0','#4c7a50','#3a6890','#eadfc4 #d8ccb0 #f4ead4',1.2,0],
 ['Shanghai',7,'0 5 -3 0 -5 4 0 3 -4 -2 5 0','vvqqvvvvqqvv','#140a40 #4030a0 #ff6090','#242050','#283c80','#2a6aa0 #6a3a9a #a03a70',2,0],
 ['New York',9,'0 0 -5 0 5 0 -5 0 4 -4 0 0','vvvvvvppvvqq','#283060 #7070b0 #ffb070','#44465a','#305880','#a8705a #8890a8 #c8b090',2.2,0],
 ['La Réunion',11,'0 4 -5 3 -4 5 -3 4 -5 2 -4 0','qqppppqqppoo','#0868c0 #40b8e8 #ffe8a0','#1f8a3c','#0fa8c8','#ff8a60 #60d0b0 #ffd860',.7,1],
 ['Miami',13,'0 0 3 0 -5 5 0 -3 0 4 -5 0','qqqvvvqqvvqq','#40106a #ff4fa0 #ffc870','#e0b080','#20c8d8','#ff9ec4 #8ee8e0 #fff0a0',1.1,1],
 ['Monaco',15,'0 5 -5 4 -5 0 5 -4 5 -5 3 0','qqovvooqqovv','#102878 #3878d0 #ffd8b0','#8a8070','#1060b0','#fff0d0 #f8c890 #f0a0a0',1.3,1]
].map(([n,lvl,c,z,sky,ground,water,b,tall,palm])=>{
  const road=[], zones={q:'quai',v:'ville',o:'vieux',p:'parc'};
  c.split(' ').forEach((v,j)=>{ for(let i=0;i<45;i++) road.push({curve:v*.3*Math.sin(Math.PI*(i+.5)/45),zone:zones[z[j]]}); });
  return {n,lvl,road,sky:sky.split(' '),ground,water,b:b.split(' '),tall,palm};
});
// monument à l'horizon
function drawMark(g,n,off,r){
  const tri=(c,x,w,h)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+off-w,110);g.lineTo(x+off,110-h);g.lineTo(x+off+w,110);g.fill();};
  const box=(c,x,y,w,h)=>r(c,x+off,y,w,h);
  if(n==='Lyon'){ tri('#3b2a6e',95,110,45); box('#f3e6d0',78,58,34,18); [76,86,100,110].forEach(x=>box('#f3e6d0',x,46,6,14)); }
  if(n==='Nice'){ tri('#5a8a60',320,110,45); box('#fff0e0',80,86,60,24); box('#e0607a',98,70,24,18); }
  if(n==='Tokyo'){ tri('#5a4aa0',90,100,70); tri('#fff',90,28,20); tri('#ff3048',290,18,90); box('#fff',285,62,10,4); }
  if(n==='Annecy'){ tri('#5a6a9a',70,100,75); tri('#fff',70,24,18); tri('#46588a',220,120,60); tri('#6a7aaa',340,90,68); }
  if(n==='Paris'){ tri('#3a2a4a',200,30,55); tri('#3a2a4a',200,9,98); box('#3a2a4a',186,70,28,4); box('#3a2a4a',192,42,16,3); }
  if(n==='Shanghai'){ box('#c0c8f0',96,20,4,90); [[34,9],[66,13]].forEach(([y,s])=>box('#ff4f9a',98-s,y,s*2,s*1.5)); box('#607ac0',260,34,18,76); box('#80a0e0',290,52,22,58); }
  if(n==='New York'){ [[40,50],[70,78],[100,40],[250,64],[280,90],[315,55]].forEach(([x,h])=>box('#3a3a68',x,110-h,24,h)); box('#70c8a8',180,70,8,40); box('#ffd83d',187,58,3,12); }
  if(n==='La Réunion'){ tri('#3a5a48',190,160,78); box('#3a5a48',176,32,28,6); box('#ff6a20',184,26,12,6); box('#ddd',192,12,16,10); }
  if(n==='Miami'){ box('#ffe27a',170,42,44,44); [60,70,78].forEach(y=>box('#ff4fa0',170,y,44,3)); [30,60,300,330].forEach((x,i)=>box(i%2?'#8ee8e0':'#ff9ec4',x,62+i*5,22,48-i*5)); }
  if(n==='Monaco'){ tri('#7a6858',90,120,52); box('#fff0d0',60,56,60,16); [240,290,330].forEach(x=>{box('#fff',x,100,30,7); box('#fff',x+10,82,2,18);}); }
}
