/* Détails de l'équipement d'érablière pointé (première personne : au centre de l'écran; autres vues : le plus proche).
   Il n'y a plus d'étiquette au-dessus des appareils. */
const LOOK_KINDS=['cuve','pompevide','osmose','evaporateur','evapo','sucres','resSirop'];
const lookEq=b=>b&&b._o&&LOOK_KINDS.includes(b.k);
const lookRay=new T.Raycaster();let lookT=0,lookB=null,lookTxt='';
function lookPick(){
  if(S.mode!=='foot'||S.inShack)return null;
  const eq=S.builds.filter(b=>lookEq(b)&&Math.hypot(b.x-P.x,b.z-P.z)<12);if(!eq.length)return null;
  if(camMode==='fp'){
    pcam.updateMatrixWorld();lookRay.setFromCamera({x:0,y:0},pcam);lookRay.far=7;
    const occ=S.builds.filter(b=>b._o&&KINDS[b.k]&&KINDS[b.k].rect&&Math.hypot(b.x-P.x,b.z-P.z)<30);
    const objs=[];eq.forEach(b=>b._o.meshes.forEach(m=>objs.push([m,b])));occ.forEach(b=>b._o.meshes.forEach(m=>objs.push([m,null])));
    let best=null,bd=1e9;
    objs.forEach(([m,b])=>{const h=lookRay.intersectObject(m,true);if(h.length&&h[0].distance<bd){bd=h[0].distance;best=b;}});
    return best;
  }
  let best=null,bd=3.2;eq.forEach(b=>{const d=Math.hypot(b.x-P.x,b.z-P.z)-(isBoiler(b)?1.6:b.k==='cuve'?1:0.6);if(d<bd){bd=d;best=b;}});
  return best;
}
function lookText(b){
  const linked=S.tubes.concat(typeof autoTubes==='function'?autoTubes():[]).some(t=>t.a===b.id||t.b===b.id),on=cuveOn(b);
  if(b.k==='cuve'){
    const L=b.sap||0;
    return [`🛢️ Cuve à eau d'érable`,`${fmtL(L)} / ${CUVE_CAP} L (${Math.round(L/CUVE_CAP*100)} %)`+(linked?'':' · pas reliée aux tuyaux')+(b.vac?` · pompe ${on?'en marche':'sans courant'}`:'')+(b.osmo?` · osmose ${on?'en marche':'sans courant'}`:'')];
  }
  if(b.k==='pompevide'||b.k==='osmose')return [b.k==='pompevide'?'🌀 Pompe à vide':'💧 Osmose inverse',(on?'En marche':'Sans courant (relie-la au fil)')+(linked?'':' · pas reliée aux tuyaux')];
  if(b.k==='resSirop')return ['🛢️ Réservoir à sirop',`${fmtL(b.syrup||0)} / ${TANK_CAP} L`+(typeof tankLinked==='function'&&tankLinked(b)?' · relié à l\'évaporateur':' · pas relié à un évaporateur')];
  if(isBoiler(b)){const s=boilInfo(b),i=s.indexOf(' : ');return [(isEvap(b)?'♨️ ':'🔥 ')+s.slice(0,i),s.slice(i+3)];}
  return [KINDS[b.k].name,''];
}
{const el=document.createElement('div');el.id='lookCard';el.className='hidden';document.body.appendChild(el);
 let last='';
 const _uc=updateCamp;updateCamp=function(dt){
  _uc(dt);
  lookT-=dt;if(lookT>0)return;lookT=0.12;
  const b=S.mode==='foot'&&!P.placing?lookPick():null;
  if(!b){if(last!==''){last='';el.classList.add('hidden');}return;}
  const [t,d]=lookText(b),h=`<b>${t}</b>`+(d?`<br>${d}`:'');
  if(h!==last){last=h;el.innerHTML=h;}el.classList.remove('hidden');
 };}
