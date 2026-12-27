const Keys={}, ACTIONS={gas:'Accélérer',brake:'Freiner / marche arrière',left:'Tourner à gauche',right:'Tourner à droite',drift:'Frein à main / drift',pause:'Pause'};
const DEFAULTS={gas:[['ArrowUp','↑'],['KeyW','Z']],brake:[['ArrowDown','↓'],['KeyS','S']],left:[['ArrowLeft','←'],['KeyA','Q']],right:[['ArrowRight','→'],['KeyD','D']],drift:[['Space','Espace']],pause:[['KeyP','P']]};
const copy=()=>JSON.parse(JSON.stringify(DEFAULTS));
Save.data.keys={...copy(),...Save.data.keys};
Save.data.input??=matchMedia('(pointer:coarse)').matches?'touch':'keyboard';
const Controls={
  waiting:null, message:'', refresh:null,
  action(code){ return Object.keys(ACTIONS).find(a=>Save.data.keys[a].some(k=>k[0]===code)); },
  label(a){ return Save.data.keys[a].map(k=>k[1]).join(' ou '); },
  reset(){ Save.data.keys=copy(); this.waiting=null; this.message='Touches par défaut rétablies.'; Save.store(); },
  // une touche déjà prise : les deux actions échangent leurs touches
  assign(a,code,name){
    const keys=Save.data.keys, other=this.action(code); this.message='';
    if(other&&other!==a){
      const rest=keys[other].filter(k=>k[0]!==code);
      keys[other]=rest.length?rest:keys[a];
      this.message=`${name} servait à « ${ACTIONS[other]} » : cette action utilise maintenant ${this.label(other)}.`;
    }
    keys[a]=[[code,name]]; Save.store();
  }
};
addEventListener('keydown',e=>{
  if(Controls.waiting){
    e.preventDefault(); e.stopImmediatePropagation();
    if(e.repeat) return;
    if(e.code!=='Escape') Controls.assign(Controls.waiting,e.code,e.code==='Space'?'Espace':e.key.length===1?e.key.toUpperCase():e.key);
    Controls.waiting=null; Controls.refresh(); return;
  }
  const a=Controls.action(e.code);
  if(a&&a!=='pause'&&!document.getElementById('hud').hidden){ Keys[a]=true; e.preventDefault(); }
});
addEventListener('keyup',e=>{ const a=Controls.action(e.code); if(a) Keys[a]=false; });
addEventListener('blur',()=>{ for(const k in Keys) Keys[k]=false; });
document.querySelectorAll('[data-k]').forEach(b=>{
  b.onpointerdown=e=>{ e.preventDefault(); b.setPointerCapture(e.pointerId); Keys[b.dataset.k]=true; };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>Keys[b.dataset.k]=false;
  b.oncontextmenu=e=>e.preventDefault();
});
