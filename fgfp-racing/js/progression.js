// nom, prix, niveau requis (0 = achat), largeur, toit, vitesse, accélération, maniabilité, rareté
const CARS=[['Comète',0,0,0,0,1,1,1,'Départ'],['Luciole',0,2,-6,2,.98,1.15,1.1,'Niveau'],['Mistral',1500,0,4,-1,1.05,1,1,'Courant'],['Galet',2500,0,-2,3,1.02,1.1,1.15,'Courant'],
['Renard',0,5,0,-2,1.08,1.08,1.05,'Niveau'],['Bison',4000,0,8,2,1.1,1.05,.95,'Rare'],['Éclair',0,10,2,-3,1.12,1.15,1.1,'Spécial'],['Saphir',7500,0,4,-3,1.15,1.12,1.1,'Rare'],
['Faucon',0,15,6,-3,1.17,1.18,1.12,'Niveau'],['Aurore',0,20,6,-4,1.2,1.2,1.18,'Rare'],['Dragon',15000,0,10,-4,1.25,1.2,1.15,'Prestige']]
.map(([n,price,lvl,w,h,v,a,grip,rare])=>({n,price,lvl,w,h,v,a,grip,rare}));
const COLORS=[['Violet','#a63cff'],['Rose','#ff2fb0'],['Jaune','#ffc61a'],['Bleu','#2476ff'],['Vert','#2fd66a'],['Blanc','#f4f4ff'],['Rouge','#ff3048'],['Noir','#1b1830']];
// pièce : [nom, prix d'une couleur]
const PARTS={body:['Carrosserie',250],rimF:['Jantes avant',120],rimR:['Jantes arrière',120],wing:['Aileron',150],neon:['Néons',400],smoke:['Fumée',350],sticker:['Autocollant',300]};
const BASE={body:'#a63cff',rimF:'#b9b7c9',rimR:'#b9b7c9',wing:'#1b1830',neon:'',smoke:'#eeeeee',sticker:'',spoiler:false};
const Save={
  data:{track:0,bests:{},car:0,cars:[0],looks:{},owned:[],goals:[],credits:600,xp:0,level:1,diff:1,laps:3,sound:true,best:null},
  load(){ try{
    const s=localStorage.getItem('fgfp2');
    if(s) Object.assign(this.data,JSON.parse(s));
    else { const o=JSON.parse(localStorage.getItem('fgfp'))||{}; this.data.credits+=o.credits||0; this.data.best=o.best||null; }
  }catch(e){} },
  store(){ try{ localStorage.setItem('fgfp2',JSON.stringify(this.data)); }catch(e){} },
  look(id=this.data.car){ return {id,...BASE,...this.data.looks[id],w:CARS[id].w,h:CARS[id].h}; },
  set(part,val){ const d=this.data; d.looks[d.car]={...d.looks[d.car],[part]:val}; this.store(); },
  tune(k){ return [1,2,3].filter(n=>this.data.owned.includes(`${k}${this.data.car}-${n}`)).length; },
  pay(n){ if(this.data.credits<n) return false; this.data.credits-=n; return true; },
  need(){ return 300+100*this.data.level; },
  reward(place,laps,diff){
    const d=this.data, m=laps/3*[.7,1,1.4][diff], xp=Math.round((10-place)*40*m), msg=[];
    let cr=Math.round(([500,300,150][place-1]||0)*m);
    d.xp+=xp;
    while(d.xp>=this.need()){
      d.xp-=this.need(); d.level++; cr+=200; msg.push(`Niveau ${d.level} atteint`);
      TRACKS.forEach(t=>{ if(t.lvl===d.level) msg.push(`Circuit ${t.n} débloqué`); });
      CARS.forEach((c,i)=>{ if(c.lvl===d.level&&!d.cars.includes(i)){ d.cars.push(i); msg.push(`${c.n} débloquée`); } });
    }
    [['first','Première arrivée',true,200],['podium','Premier podium',place<=3,300],['win','Première victoire',place===1,500]]
    .forEach(([k,n,ok,g])=>{ if(ok&&!d.goals.includes(k)){ d.goals.push(k); cr+=g; msg.push(`${n} : +${g}`); } });
    d.credits+=cr; this.store();
    return [`+${xp} XP   +${cr} crédits`,...msg].join('\n');
  }
};
Save.load();
