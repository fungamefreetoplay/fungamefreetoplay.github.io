const $=id=>document.getElementById(id), d=Save.data;
let paused=false, audio, osc, vol, current, part='body', pending;
function show(v){
  $('menu').hidden=v!=='menu'; $('panel').hidden=v!=='panel';
  $('hud').hidden=v!=='race'; $('touch').hidden=v!=='race'||d.input!=='touch';
  for(const k in Keys) Keys[k]=false;
}
function btn(label,fn,on){
  const b=document.createElement('button'); b.textContent=label; if(on) b.className='on';
  b.onclick=()=>{ fn(); if(!$('panel').hidden) open(current); }; $('pbody').append(b);
}
const text=t=>{ const p=document.createElement('p'); p.textContent=t; $('pbody').append(p); };
const opt=(label,key,val)=>btn(label,()=>{ d[key]=val; Save.store(); },d[key]===val);
// objet payant : un premier clic demande confirmation
function item(label,id,price,on,use){
  if(d.owned.includes(id)) return btn(label,use,on);
  btn(pending===id?`Confirmer : ${price} cr`:`${label} · ${price} cr`,()=>{
    if(pending!==id){ pending=id; return; }
    pending=null; if(Save.pay(price)){ d.owned.push(id); use(); Save.store(); }
  });
  if(d.credits<price) $('pbody').lastChild.style.opacity=.5;
}
function open(name){
  if(name!==current){ pending=null; Controls.waiting=null; Controls.message=''; }
  current=name; show('panel'); $('pbody').innerHTML=''; $('preview').hidden=name==='settings'||name==='tracks';
  $('ptitle').textContent={garage:'Garage',tracks:'Circuits',custom:'Personnalisation',settings:'Paramètres'}[name];
  const wallet=`${d.credits} crédits · Niveau ${d.level} · XP ${d.xp}/${Save.need()}`;
  if(name==='garage'){
    text(wallet);
    text(`Moteur de la ${CARS[d.car].n}`);
    [['acc','Accélération'],['top','Vitesse de pointe']].forEach(([k,n])=>{
      const l=Save.tune(k);
      if(l<3) item(`${n} niveau ${l+1}/3`,`${k}${d.car}-${l+1}`,[500,1000,2000][l],false,()=>{});
      else text(`${n} : niveau maximum`);
    });
    text('Voitures');
    CARS.forEach((c,i)=>{
      const stats=`${c.n} (${c.rare}) · V ${Math.round(c.v*100)} A ${Math.round(c.a*100)} M ${Math.round(c.grip*100)}`, own=d.cars.includes(i);
      if(own) opt(stats,'car',i);
      else if(c.lvl){ btn(`${stats} · niveau ${c.lvl}`,()=>{}); $('pbody').lastChild.disabled=true; }
      else { btn(pending===i?`Confirmer : ${c.price} cr`:`${stats} · ${c.price} cr`,()=>{
        if(pending!==i){ pending=i; return; }
        pending=null; if(Save.pay(c.price)){ d.cars.push(i); d.car=i; Save.store(); }
      }); if(d.credits<c.price) $('pbody').lastChild.style.opacity=.5; }
    });
  }
  if(name==='custom'){
    const look=Save.look(); text(wallet);
    for(const k in PARTS) btn(PARTS[k][0],()=>{ part=k; pending=null; },part===k);
    const [label,price]=PARTS[part]; text(`${label} : choisis une couleur.`);
    if(part==='neon'||part==='sticker') btn('Aucun',()=>Save.set(part,''),!look[part]);
    else btn('D’origine',()=>Save.set(part,BASE[part]),look[part]===BASE[part]);
    COLORS.forEach(([n,c])=>item(n,part+c,price,look[part]===c,()=>Save.set(part,c)));
    const free=part+'libre';
    if(d.owned.includes(free)){
      const i=document.createElement('input'); i.type='color'; i.value=look[part]||'#ffffff'; i.ariaLabel='Couleur libre';
      i.onchange=()=>{ Save.set(part,i.value); open(current); }; $('pbody').append(i);
    } else item('Couleur libre',free,price*4,false,()=>{});
    if(part==='wing'){
      text('L’aileron doit être monté pour être visible.');
      item('Aileron sport','spoiler',600,look.spoiler,()=>Save.set('spoiler',true));
      btn('Sans aileron',()=>Save.set('spoiler',false),!look.spoiler);
    }
  }
  if(name==='tracks'){
    text(`Niveau ${d.level}. Choisis un circuit débloqué pour courir.`);
    TRACKS.forEach((t,i)=>{
      const open=d.level>=t.lvl, best=d.bests[i];
      btn(open?`${t.n}${best?` · ${best.toFixed(1)} s/tour`:''}`:`${t.n} · niveau ${t.lvl}`,()=>{ d.track=i; Save.store(); play(); },d.track===i);
      $('pbody').lastChild.disabled=!open;
    });
  }
  if(name==='settings'){
    text('Nombre de tours'); [1,3,5].forEach(n=>opt(n+' tour'+(n>1?'s':''),'laps',n));
    text('Adversaires'); ['Tranquilles','Rapides','Experts'].forEach((n,i)=>opt(n,'diff',i));
    text('Son du moteur'); opt('Activé','sound',true); opt('Coupé','sound',false);
    text('Commandes'); opt('Tactile (mobile)','input','touch'); opt('Clavier (PC)','input','keyboard');
    if(d.input==='keyboard'){
      text('Choisis une action, puis appuie sur la nouvelle touche. Échap annule.');
      for(const a in ACTIONS) btn(`${ACTIONS[a]} : ${Controls.waiting===a?'appuie sur une touche…':Controls.label(a)}`,()=>{ Controls.waiting=a; Controls.message=''; },Controls.waiting===a);
      btn('Rétablir les touches par défaut',()=>Controls.reset());
      if(Controls.message) text(Controls.message);
    } else text('Flèches à gauche de l’écran ; gaz, frein et drift à droite.');
  }
  const p=$('preview').getContext('2d'); p.clearRect(0,0,120,70); drawSide(p,Save.look());
}
function play(){
  paused=false; show('race'); Game.start();
  if(!audio&&d.sound) try{ audio=new AudioContext(); osc=audio.createOscillator(); vol=audio.createGain(); osc.type='sawtooth'; vol.gain.value=0; osc.connect(vol).connect(audio.destination); osc.start(); }catch(e){}
  audio&&audio.resume();
}
function menu(){ Controls.waiting=null; Game.racing=false; current=null; show('menu'); }
$('nav').onclick=e=>{ const n=e.target.dataset.go; if(n) n==='play'?play():open(n); };
$('back').onclick=$('quit').onclick=menu;
Controls.refresh=()=>open(current);
addEventListener('keydown',e=>{ if(e.repeat) return; if(e.code==='Escape'||(Game.racing&&Controls.action(e.code)==='pause')) Game.racing?paused=!paused:menu(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ paused=Game.racing; audio&&audio.suspend(); } else audio&&audio.resume(); });
let last=performance.now();
(function loop(now){
  const dt=Math.min(.05,Math.max(0,(now-last)/1000)); last=now;
  if(!paused) Game.update(dt); Game.draw();
  if(vol){ vol.gain.value=Game.racing&&!paused&&!Game.done&&d.sound?.03:0; osc.frequency.value=50+Game.v/40; }
  if(Game.racing) $('info').textContent=paused?'Pause (Échap ou touche Pause pour reprendre)'+(d.input==='touch'?'\nTouche Menu pour quitter':''):Game.done?Game.result:Game.t<0?`Départ dans ${Math.ceil(-Game.t)}`:
    `Position ${Game.place()}/8   Tour ${Math.max(1,Game.lap)}/${d.laps}\n${Game.t.toFixed(1)} s   ${Math.round(Game.v/30)} km/h${Game.charge>.6?'\nBoost prêt : relâche':''}`;
  requestAnimationFrame(loop);
})(last);
