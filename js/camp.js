/* Camp : sièges (chaises berçantes de la galerie), feux, barbecue et actions près des constructions.
   La cabane du camp est une cabane préfabriquée comme les autres (cabanes.js, type « camp »).
   Les constructions placées librement (feu, abri, bouilloire, barbecue) sont dans constructions.js. */
const STOVE_MAX=1800;
const seats=[];                  // {x,z,rot,y,grp,kind}
function addSeat(x,z,rot,y,grp,kind){seats.push({x,z,rot,y,grp,kind});}
function makeRocker(){
  const g=new T.Group(),w=mat(0x8a5a32),dk=mat(0x5a3a22);
  const rock=new T.Group();g.add(rock);
  const parts=[new T.BoxGeometry(0.52,0.05,0.48).translate(0,0.42,0.02)];
  // Dossier : deux montants, traverses, barreaux
  [-0.24,0.24].forEach(x=>parts.push(new T.BoxGeometry(0.05,1.0,0.05).rotateX(-0.15).translate(x,0.86,-0.27)));
  [0.62,1.24].forEach(y=>parts.push(new T.BoxGeometry(0.5,0.07,0.04).rotateX(-0.15).translate(0,y,-0.24-(y-0.62)*0.15)));
  [-0.12,0,0.12].forEach(x=>parts.push(new T.BoxGeometry(0.035,0.6,0.025).rotateX(-0.15).translate(x,0.93,-0.28)));
  // Pattes et accoudoirs
  [-0.25,0.25].forEach(x=>{parts.push(new T.BoxGeometry(0.045,0.4,0.045).translate(x,0.24,0.18),new T.BoxGeometry(0.045,0.4,0.045).translate(x,0.24,-0.2),
    new T.BoxGeometry(0.045,0.26,0.045).translate(x,0.57,0.18),new T.BoxGeometry(0.07,0.035,0.52).translate(x,0.71,-0.02));});
  rock.add(new T.Mesh(mergeGeos(parts),w));
  // Berceaux courbes
  const arc=[];[-0.25,0.25].forEach(x=>arc.push(new T.TorusGeometry(1.4,0.03,4,14,0.66).rotateZ(-Math.PI/2-0.33).rotateY(Math.PI/2).translate(x,1.44,0)));
  rock.add(new T.Mesh(mergeGeos(arc),dk));
  return {g,rock};
}
/* ----- Projets du camp (à la porte de la cabane) ----- */
// Catalogue : catégories [nom, icône, constructions] (l'ordre des listes = l'ordre à l'écran)
const CAT_GROUPS=[
  ['Camp','🔥',['feu','bbq','becosse','garage']],
  ['Cabanes','🛖',['cabinette','chalet','cabane_a','grande','pavillon']],
  ['Bois','🪵',['abri','corde','silo']],
  ['Érablière','🍁',['sucrerie_s','sucrerie_m','sucrerie_l','sucres','evapo','evaporateur','evapelec','cuve','pompevide','osmose','resSirop']],
  ['Électricité','⚡',['eolienne','solaire','poteau','batterie']]];
let CAT_TAB='Camp';
let PROJ_MODE='cat';   // 'cat' : catalogue des constructions à placer (de partout); 'furn' : meubles d'une cabane (meubles.js)
function renderProjects(){
  $('projTitle').textContent='🏗️ Catalogue de constructions';
  document.querySelector('#proj .projTools').classList.remove('hidden');
  $('projMoney').textContent=`Ton argent : ${S.money} $`;
  const L=$('projList');L.innerHTML='';
  const sec=t=>{const h=document.createElement('div');h.className='shopSec';h.textContent=t;L.appendChild(h);};
  const row=(icon,name,price,desc,extra,btnTxt,dis,fn)=>{
    const d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="thumb emoji">${icon}</div><div class="txt"><b>${name}</b> — ${price} $<p>${desc}</p>${extra?`<p class="stats">${extra}</p>`:''}</div>`;
    const b=document.createElement('button');b.textContent=btnTxt;b.disabled=dis;if(fn)b.onclick=fn;d.appendChild(b);L.appendChild(d);
  };
  // Catégories (onglets) : une construction qui n'est dans aucune liste va dans « Autres »
  const groups=CAT_GROUPS.map(([name,icon,ids])=>({name,icon,ids:ids.filter(k=>KIND_IDS.includes(k))}));
  const known=CAT_GROUPS.flatMap(g=>g[2]),other=KIND_IDS.filter(k=>!known.includes(k));
  if(other.length)groups.push({name:'Autres',icon:'📦',ids:other});
  const shown=groups.filter(g=>g.ids.length);
  if(!shown.some(g=>g.name===CAT_TAB))CAT_TAB=shown.length?shown[0].name:'';
  const bar=document.createElement('div');bar.className='shopTabs';
  shown.forEach(g=>{const b=document.createElement('button');b.className='shopTab'+(g.name===CAT_TAB?' on':'');b.textContent=`${g.icon} ${g.name}`;
    b.onclick=()=>{CAT_TAB=g.name;renderProjects();$('projList').parentElement.scrollTop=0;};bar.appendChild(b);});
  L.appendChild(bar);
  const cur=shown.find(g=>g.name===CAT_TAB);
  if(cur)cur.ids.forEach(k=>{const kd=KINDS[k],n=S.builds.filter(b=>b.k===k).length;
    row(kd.icon,kd.name,kd.price,kd.desc,n?`Tu en as ${n}`:'','Choisir l\'endroit',S.money<kd.price,()=>{if(S.money>=kd.price)startPlace(k);});});
  $('projMove').disabled=$('projDemo').disabled=!S.builds.some(b=>!KINDS[b.k].fixed);
}
function openProjects(mode){PROJ_MODE='cat';renderProjects();$('proj').classList.remove('hidden');for(const k in keys)keys[k]=false;}
function closeProjects(){$('proj').classList.add('hidden');}
// Catalogue : acheter et placer une construction de n'importe où (à pied seulement)
function openCatalogue(){
  if(!$('proj').classList.contains('hidden')&&PROJ_MODE==='cat'){closeProjects();return;}
  if(S.mode!=='foot'||S.inShack){toast('Descends du véhicule et sors dehors pour ouvrir le catalogue');return;}
  openProjects('cat');
}
$('btnCat').addEventListener('click',openCatalogue);
$('projClose').addEventListener('click',closeProjects);
$('projMove').addEventListener('click',()=>startPick('move'));
$('projDemo').addEventListener('click',()=>startPick('demolish'));

/* ----- Interactions ----- */
function fmtFire(f){return f>0?`${Math.floor(f/60)} min ${String(Math.floor(f%60)).padStart(2,'0')} s`:'éteint';}
function fuelOf(c){return Math.round(c.len/FT*25*(c.split===1?0.5:1));}
function feed(obj,max,what){const f=fuelOf(P.carry);obj.fuel=Math.min(max,obj.fuel+f);setCarry(null);toast(`🔥 ${what} : ${fmtFire(obj.fuel)}`);}
// Actions quand on porte une bûche (avant les autres)
function carryExtras(){
  const c=P.carry;
  const sp=splitContext();if(sp)return sp;
  const ch=chipCarryContext();if(ch)return ch;
  const f=buildNear('feu');if(f)return {act:{label:`Mettre la bûche au feu de camp (+${fuelOf(c)} s)`,fn:()=>feed(f,CAMPFIRE_MAX,'Feu de camp')}};
  const s=nearestSugar();if(s&&s.k==='evapelec')return {info:'Cet évaporateur est électrique : pas besoin de bois'};
  if(s)return {act:{label:`Mettre la bûche ${isEvap(s)?'dans le foyer de l\'évaporateur':'sous la bouilloire'} (+${fuelOf(c)} s)`,fn:()=>feed(s,boilFuelMax(s),isEvap(s)?'Évaporateur':'Bouilloire')}};
  const a=nearStack();
  if(a){
    if(c.len>SHED_MAXLEN)return {info:`Bûche de ${ftin(c.len)} : ${stackName(a)} prend des bûches de 3 pi maximum, recoupe-la`};
    if(a.logs.length>=stackCap(a))return {info:a.k==='corde'?'La corde est pleine':'L\'abri à bois est plein'};
    return {act:{label:`Corder dans ${stackName(a)} (${a.logs.length}/${stackCap(a)})`,fn:()=>{const left=[];halvesOf(c).forEach(h=>{if(a.logs.length<stackCap(a))a.logs.push(h);else left.push(h);});setCarry(left[0]||null);refreshShed(a);}}};
  }
  return null;
}
// Actions les mains libres, près des constructions
function campExtras(){
  const cf=chipFreeContext();if(cf)return cf;
  const fd=nearestSplitter();if(fd)return {info:fd.splitting?'La fendeuse travaille…':`Fendeuse : apporte une bûche de ${Math.round(SPLIT_MAX/INCH)} po maximum pour la fendre`};
  const a=nearStack();if(a&&a.logs.length)return {act:{label:`Prendre une bûche dans ${stackName(a)} (${a.logs.length})`,fn:()=>{const c=a.logs.pop();refreshShed(a);setCarry(c);}},info:`${a.k==='corde'?'Corde':'Abri'} : ${stackSummary(a)}`};
  const q=buildNear('bbq');if(q)return bbqContext(q);
  const f=buildNear('feu');if(f)return {info:`Feu de camp : ${fmtFire(f.fuel)} · apporte du bois de chauffage`};
  return null;
}
function nearestSeat(){let b=null,bd=1.2;seats.forEach(s=>{const d=Math.hypot(P.x-s.x,P.z-s.z);if(d<bd){bd=d;b=s;}});return b?{seat:b,d:bd}:null;}
function sitDown(s){
  S.mode='sit';P.seat=s;P.target=null;marker.visible=false;P.swing=0;
  P.x=s.x;P.z=s.z;P.rot=s.rot;
  if(s.grp){s.grp.add(player.g);player.g.position.set(0,s.y-0.9+0.1,-0.02);player.g.rotation.set(0,0,0);}
  else{player.g.position.set(s.x,H(s.x,s.z)+s.y-0.9+0.05,s.z);player.g.rotation.set(0,s.rot,0);}
  legPose(player,'sit');player.armL.rotation.set(-0.35,0,0);player.armR.rotation.set(-0.35,0,0);
  updateToolVisual();
}
function standUp(){
  const s=P.seat;S.mode='foot';P.seat=null;
  scene.add(player.g);
  P.x=s.x+Math.sin(s.rot)*0.9;P.z=s.z+Math.cos(s.rot)*0.9;
  const p={x:P.x,z:P.z};pushOut(p,0.35);P.x=p.x;P.z=p.z;
  legPose(player,'stand');player.armL.rotation.set(0,0,0);player.armR.rotation.set(0,0,0);
  updateToolVisual();
}
function sitContext(){return {enter:'Se lever',act:null,act2:null,full:false,info:P.seat.kind==='chaise'?'Tu te berces sur la galerie 😌':'Il fait bon près du feu'};}

/* ----- Animation ----- */
let campPuffT=0;
function updateCamp(dt){
  campPuffT-=dt;const puff=campPuffT<=0;if(puff)campPuffT=0.4;
  S.builds.forEach(b=>{
    if(b.k==='feu'){
      b.fuel=Math.max(0,b.fuel-dt);const o=b._o;if(!o)return;const on=b.fuel>0;o.fl.visible=on;
      if(on){o.fl.children.forEach((c,i)=>{c.scale.y=0.8+0.4*Math.abs(Math.sin(S.time*(6+i)+i));});if(puff)spawnPuffAt(b.x,H(b.x,b.z)+0.8,b.z,false);}
    }else if(b.k==='bbq'){
      updateBbq(b,dt,puff);
    }
  });
  seats.forEach(s=>{if(!s.grp)return;const on=(S.mode==='sit'&&P.seat===s)||s.netSit;s.grp.rotation.x=on?Math.sin(S.time*1.8)*0.09:s.grp.rotation.x*0.95;});
}

/* ----- Barbecue : couvercle, allumer/éteindre, jusqu'à 4 poissons qui cuisent en 2 minutes ----- */
const BBQ_COOK=120;
const BBQ_SLOTS=[-0.3,-0.1,0.1,0.3];
const _raw=new T.Color(1,1,1),_done=new T.Color(0.62,0.4,0.22),_fc=new T.Color(),_mRaw=new T.Color(0xa8383a),_mDone=new T.Color(0x5a3420);
function updateBbq(b,dt,puff){
  if(!b.fish)b.fish=[null,null,null,null];
  if(b.on)b.fish.forEach(f=>{if(f)f.c=Math.min(BBQ_COOK,(f.c||0)+dt);});
  const o=b._o;if(!o||!o.lid)return;
  // Couvercle qui s'ouvre doucement
  const tgt=b.open?-1.55:0;o.lidA+= (tgt-o.lidA)*(1-Math.exp(-6*dt));o.lid.rotation.x=o.lidA;
  o.flames.visible=b.on;if(b.on)o.flames.children.forEach((c,i)=>{c.scale.y=0.7+0.5*Math.abs(Math.sin(S.time*(9+i)+i));});
  o.glow.material.color.set(b.on?(Math.sin(S.time*9)>0?0xff7a1a:0xffa13d):0x3a2a20);
  o.burn.material.color.set(b.on?0xc2401a:0x2a2420);
  // Poissons sur la grille : refaits seulement quand la liste change
  const key=b.fish.map(f=>f?f.k+f.w:'-').join(',');
  if(key!==o.fishKey){o.fishKey=key;while(o.fishG.children.length)o.fishG.remove(o.fishG.children[0]);
    b.fish.forEach((f,i)=>{if(!f)return;
      if(f.k.startsWith('m:')){const m=new T.Mesh(new T.BoxGeometry(0.14,0.05,0.28),new T.MeshPhongMaterial({color:0xa8383a,flatShading:true,shininess:20}));m.userData.meat=true;m.position.set(BBQ_SLOTS[i],1.19,0);m.rotation.y=(i%2?0.2:-0.2);o.fishG.add(m);return;}
      const m=makeFishModel(f.k,f.w);const bb=new T.Box3().setFromObject(m),len=bb.getSize(new T.Vector3()).z;m.scale.multiplyScalar(Math.min(1,0.4/len));
      m.rotation.z=Math.PI/2;m.position.set(BBQ_SLOTS[i],1.175,0);o.fishG.add(m);});}
  o.fishG.children.forEach((m,i)=>{const f=b.fish.filter(Boolean)[i];if(!f)return;const k=f.c/BBQ_COOK;
    if(m.userData.meat){m.material.color.copy(_mRaw).lerp(_mDone,k);return;}
    _fc.copy(_raw).lerp(_done,k);m.traverse(x=>{if(x.isMesh&&x.material.color)x.material.color.copy(_fc);});});
  if(b.on&&puff&&Math.random()<(b.open?0.35:0.7)){const p=lw(b,0,0);spawnPuffAt(p.x,H(p.x,p.z)+(b.open?1.3:1.45),p.z,b.fish.some(Boolean));}
}
function fishTxt(k,cooked){const F=FISH[k];return cooked?`${F.n}${F.fem?' cuite':' cuit'}`:F.n;}
function bbqContext(q){
  if(!q.fish)q.fish=[null,null,null,null];
  const onOff={label:q.on?'Éteindre le barbecue':'Allumer le barbecue',fn:()=>{q.on=!q.on;toast(q.on?'🔥 Le barbecue chauffe':'Barbecue éteint');sfxKnock(q.x,q.z,0.4);}};
  const lid={label:q.open?'Fermer le couvercle':'Ouvrir le couvercle',fn:()=>{q.open=!q.open;sfxKnock(q.x,q.z,0.5);}};
  const n=q.fish.filter(Boolean).length,done=q.fish.filter(f=>f&&f.c>=BBQ_COOK).length;
  let info=q.on?'🔥 Allumé':'Éteint';
  if(n)info+=` · ${n}/4 sur la grille : `+q.fish.filter(Boolean).map(f=>f.c>=BBQ_COOK?'✅ cuit':`${Math.round(f.c/BBQ_COOK*100)} %`).join(', ');
  else info+=' · la grille est vide';
  if(!q.open)return {act:lid,act2:onOff,info};
  const it=heldItem(),raw=it&&it.id.startsWith('poisson:'),meat=it&&it.id.startsWith('viande:');
  let fishAct=null;
  if(meat&&n<4){const mk=it.id.slice(7);fishAct={label:`Mettre la viande de ${mk==='lievre'?'lièvre':'chevreuil'} sur la grille (${n}/4)`,fn:()=>{const o=invTake(S.hot,1);const i=q.fish.indexOf(null);q.fish[i]={k:'m:'+mk,w:o.w?o.w[0]:1,c:0};if(!q.on)toast('Pense à allumer le barbecue !');}};}
  else if(raw&&n<4){const k=it.id.slice(8);fishAct={label:`Mettre ${FISH[k].fem?'la':'le'} ${FISH[k].n.toLowerCase()} sur la grille (${n}/4)`,fn:()=>{const o=invTake(S.hot,1);const i=q.fish.indexOf(null);q.fish[i]={k,w:o.w?o.w[0]:1,c:0};if(!q.on)toast('Pense à allumer le barbecue !');}};}
  else{
    const i=q.fish.findIndex(f=>f&&f.c>=BBQ_COOK),j=i>=0?i:q.fish.findIndex(Boolean);
    if(j>=0&&q.fish[j].k.startsWith('m:')){const f=q.fish[j],cooked=f.c>=BBQ_COOK,mk=f.k.slice(2),nm=mk==='lievre'?'lièvre':'chevreuil';
      fishAct={label:cooked?`Prendre la viande de ${nm} grillée`:`Retirer la viande de ${nm} (pas encore cuite)`,
        fn:()=>{q.fish[j]=null;giveItem({id:(cooked?'grille:':'viande:')+mk,n:1,w:[f.w]});if(cooked)toast(`🍖 Viande de ${nm} grillée (${kg(f.w)})`);}};}
    else if(j>=0){const f=q.fish[j],cooked=f.c>=BBQ_COOK;
      fishAct={label:cooked?`Prendre ${FISH[f.k].fem?'la':'le'} ${fishTxt(f.k,true).toLowerCase()}`:`Retirer ${FISH[f.k].fem?'la':'le'} ${FISH[f.k].n.toLowerCase()} (pas encore ${FISH[f.k].fem?'cuite':'cuit'})`,
        fn:()=>{q.fish[j]=null;giveItem({id:(cooked?'cuit:':'poisson:')+f.k,n:1,w:[f.w]});if(cooked)toast(`🍽️ ${fishTxt(f.k,true)} (${kg(f.w)})`);}};}
  }
  return fishAct?{act:fishAct,act2:lid,info}:{act:lid,act2:onOff,info};
}

