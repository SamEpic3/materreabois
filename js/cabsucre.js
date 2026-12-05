/* Cabanes à sucre préfabriquées : on y pose l'équipement (évaporateurs, pompe, osmose, cuve, réservoir) où l'on veut.
   Tout ce qui est à l'intérieur se relie tout seul : tuyaux au raccord de la façade, courant au mât de la cabane. */
const SUCRERIES=['sucrerie_s','sucrerie_m','sucrerie_l'];
const isSucrerie=b=>b&&SUCRERIES.includes(b.k);
const sucreries=()=>S.builds.filter(b=>isSucrerie(b)&&b._o);
const inCabRect=(b,x,z,m)=>{const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=x-b.x,dz=z-b.z,lx=c*dx-s*dz,lz=s*dx+c*dz,[hw,hd]=KINDS[b.k].rect;return Math.abs(lx)<hw-(m||0.3)&&Math.abs(lz)<hd-(m||0.3);};
const SUCRE_EQ=e=>e.k==='cuve'||e.k==='pompevide'||e.k==='osmose'||isEvapSolo(e)||e.k==='resSirop';
const insideEq=b=>S.builds.filter(e=>e!==b&&e._o&&SUCRE_EQ(e)&&inCabRect(b,e.x,e.z,0.2));
const sucrePort=b=>{const [hw,hd]=KINDS[b.k].rect,p=lw(b,hw-0.9,hd+0.14);return new T.Vector3(p.x,H(b.x,b.z)+1.5,p.z);};   // raccord de tuyau : façade, devant à droite
/* Liens automatiques */
function autoTubes(){const out=[];sucreries().forEach(b=>insideEq(b).forEach(e=>{if(isTubeEquip(e)||isBoiler(e))out.push({a:b.id,b:e.id,auto:true});}));return out;}
function autoWires(){const out=[];sucreries().forEach(b=>{if(!b.mast)return;insideEq(b).forEach(e=>{if(isTubeEquip(e)||e.k==='evapelec')out.push({a:b.id,b:e.id,auto:true});});});return out;}
{const _n=tubeNodePos;tubeNodePos=function(id){const b=typeof id==='string'&&id[0]!=='T'?buildById(id):null;if(b&&isSucrerie(b)&&b._o)return sucrePort(b);return _n(id);};}
{const _n=nearTubeNode;nearTubeNode=function(){
  let best=null,bd=2.6;sucreries().forEach(b=>{const p=sucrePort(b),d=Math.hypot(P.x-p.x,P.z-p.z);if(d<bd){bd=d;best={id:b.id,what:'raccord de la cabane à sucre'};}});
  return best||_n();};}
// Un seul évaporateur par emplacement : la cabane limite le nombre d'évaporateurs
{const _pp=placeProblem;placeProblem=function(k,pos,moving){
  const w=_pp(k,pos,moving);if(w||(k!=='evaporateur'&&k!=='evapelec'))return w;
  const cab=sucreries().find(b=>inCabRect(b,pos.x,pos.z,0.1));if(!cab)return '';
  const cap=CAB_TYPES[cab.k].sugar,n=insideEq(cab).filter(isEvapSolo).length;
  return n>=cap+(moving?1:0)?`Cette cabane ne peut contenir que ${cap} évaporateur${cap>1?'s':''}`:'';};}
/* Tuyauterie visible : raccord sur la façade, puis tuyaux au plafond jusqu'à chaque appareil */
const CAB_PIPE_MAT=new T.MeshPhongMaterial({color:0x2f6fd0,shininess:40});
function cabPipeGeo(pts,r){const gs=[];for(let i=0;i<pts.length-1;i++){if(pts[i].distanceTo(pts[i+1])<0.01)continue;gs.push(new T.TubeGeometry(new T.LineCurve3(pts[i],pts[i+1]),1,r,6,false));}
  pts.forEach(p=>gs.push(new T.SphereGeometry(r*1.15,6,5).translate(p.x,p.y,p.z)));return mergeGeos(gs);}
function updateCabPipes(){
  sucreries().forEach(b=>{
    const o=b._o,eq=insideEq(b).filter(e=>isTubeEquip(e)||isBoiler(e));
    const sig=[b.x,b.z,b.rot||0].map(v=>Math.round(v*20)).join(',')+'|'+eq.map(e=>`${e.id}:${Math.round(e.x*20)},${Math.round(e.z*20)},${Math.round((e.rot||0)*20)}`).join(';');
    eq.forEach(e=>{if(e._o&&e._o.baseY!==undefined&&b._fl!==undefined&&Math.abs(e._o.baseY-b._fl)>0.02){despawnBuild(e);spawnBuild(e);}});   // l'équipement repose sur le plancher plat
    if(o.cpSig===sig)return;o.cpSig=sig;
    if(o.cpipes){scene.remove(o.cpipes);o.cpipes.geometry.dispose();o.cpipes=null;}
    const [hw,hd]=KINDS[b.k].rect,h0=H(b.x,b.z),ceil=h0+CAB_TYPES[b.k].H-0.45,out=sucrePort(b),pin=lw(b,hw-0.9,hd-0.3);
    const geos=[],vin=new T.Vector3(pin.x,out.y,pin.z),top=new T.Vector3(pin.x,ceil,pin.z),px=hw-0.9,pz=hd-0.3,loc=(x,z)=>{const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=x-b.x,dz=z-b.z;return [c*dx-s*dz,s*dx+c*dz];};
    geos.push(cabPipeGeo([out,vin,top],0.05));
    {const o2=lw(b,hw-0.9,hd+0.42);geos.push(cabPipeGeo([new T.Vector3(o2.x,out.y,o2.z),out],0.085));geos.push(new T.CylinderGeometry(0.13,0.13,0.05,12).rotateX(Math.PI/2).rotateY(-(b.rot||0)).translate(o2.x,out.y,o2.z));}   // raccord de façade bien visible
    eq.forEach((e,i)=>{const pe=tubeNodePos(e.id);if(!pe)return;const y=ceil-0.1*(i%3),[lx0,lz0]=loc(pe.x,pe.z),
        lx=clamp(lx0,-hw+0.12,hw-0.12),lz=clamp(lz0,-hd+0.12,hd-0.12),A=lw(b,px,pz),B=lw(b,lx,pz),C=lw(b,lx,lz);   // tout le trajet en repère de la cabane : il ne sort jamais des murs
      geos.push(cabPipeGeo([new T.Vector3(A.x,y,A.z),new T.Vector3(B.x,y,B.z),new T.Vector3(C.x,y,C.z),new T.Vector3(pe.x,pe.y,pe.z)],0.035));});
    const m=new T.Mesh(mergeGeos(geos),CAB_PIPE_MAT);scene.add(m);o.cpipes=m;
  });
}
{const _u=updateSugar;updateSugar=function(dt){_u(dt);updateCabPipes();};}
{const _d=despawnBuild;despawnBuild=function(b){if(b._o&&b._o.cpipes){scene.remove(b._o.cpipes);b._o.cpipes=null;}return _d(b);};}

/* ----- Équipement posé à l'intérieur, comme les meubles (bouton « Meubles et équipement ») ----- */
const SUCRE_PLACEABLE=['evaporateur','evapelec','pompevide','osmose','cuve','resSirop'];
SUCRE_PLACEABLE.forEach(k=>{const kd=KINDS[k];FURN['eq_'+k]={eq:k,name:kd.name,icon:kd.icon,price:kd.price,model:()=>kd.model(),circ:kd.foot.map(f=>[f[0],f[1],f[2]]),desc:kd.desc};});
const eqWorldCircles=(cab,e)=>KINDS[e.k].foot.map(([x,z,r])=>{const c=lw(e,x,z);return [c.x,c.z,r];});
const eqSell=e=>Math.floor(KINDS[e.k].price/2);
// collisions : l'équipement avec l'équipement et les meubles
{const _fp=furnProblem;furnProblem=function(p,fixed){
  const w=_fp(p,fixed);if(w)return w;
  const F=FURN[p.k],cab=p.cab;if(!isSucrerie(cab))return '';
  const c=Math.cos(p.rot),s=Math.sin(p.rot),mine=F.circ.map(([x,z,r])=>{const lx=p.x+c*x+s*z,lz=p.z-s*x+c*z,q=lw(cab,lx,lz);return [q.x,q.z,r];});
  const others=insideEq(cab).filter(e=>!(p.moving&&p.moving._build===e));
  for(const e of others)for(const [ox,oz,or] of eqWorldCircles(cab,e))for(const [x,z,r] of mine)if(Math.hypot(x-ox,z-oz)<r+or-0.05)return F.eq?'Il y a déjà un appareil ici':'Un appareil est dans le chemin';
  // le raccord de tuyau de l'appareil doit rester dans la cabane
  if(F.eq){const q=F.eq==='cuve'?[-1.0,0]:TUBE_PORT[F.eq]&&[TUBE_PORT[F.eq][0],TUBE_PORT[F.eq][2]];
    if(q){const px=p.x+c*q[0]+s*q[1],pz=p.z-s*q[0]+c*q[1],[hw,hd]=KINDS[cab.k].rect;if(Math.abs(px)>hw-0.15||Math.abs(pz)>hd-0.15)return 'Le raccord de tuyau sortirait de la cabane : tourne-le ou avance-le';}}
  if(F.eq==='evaporateur'||F.eq==='evapelec'){const cap=CAB_TYPES[cab.k].sugar,n=others.filter(isEvapSolo).length;if(n>=cap)return `Cette cabane ne peut contenir que ${cap} évaporateur${cap>1?'s':''}`;}
  return '';};}
// pose : on crée (ou on déplace) la construction au lieu d'un meuble
{const _cf=confirmFurn;confirmFurn=function(){
  const p=P.furn;if(!p||!FURN[p.k]||!FURN[p.k].eq)return _cf();
  if(!p.ok){toast(p.why||'Impossible ici');return;}
  const F=FURN[p.k],w=furnWorld(p.cab,p);
  if(p.moving){const e=p.moving._build;e.x=w.x;e.z=w.z;e.rot=w.ry;despawnBuild(e);spawnBuild(e);toast(`${F.icon} ${F.name} : déplacé`);}
  else{if(S.money<F.price){toast(`Il te manque ${F.price-S.money} $`);return;}S.money-=F.price;sfxCash();addBuild(F.eq,{x:w.x,z:w.z,rot:w.ry},{});toast(`${F.icon} ${F.name} : installé !`);}
  endFurn();};}
// liste : équipement installé et à acheter
{const _rp=renderProjects;renderProjects=function(){
  _rp();
  if(PROJ_MODE!=='furn')return;const b=curCab();if(!b||!isSucrerie(b))return;
  $('projTitle').textContent=`🛋️ Meubles et équipement · ${KINDS[b.k].name}`;
  const L=$('projList');
  const sec=t=>{const h=document.createElement('div');h.className='shopSec';h.textContent=t;L.appendChild(h);};
  const row=(icon,name,price,desc,btns)=>{const d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="thumb emoji">${icon}</div><div class="txt"><b>${name}</b> — ${price}<p>${desc}</p></div>`;
    btns.forEach(([t,dis,fn])=>{const x=document.createElement('button');x.textContent=t;x.disabled=dis;x.onclick=fn;d.appendChild(x);});L.appendChild(d);};
  const mine=insideEq(b);
  if(mine.length){sec(`Équipement installé (${mine.length})`);
    mine.forEach(e=>{const kd=KINDS[e.k],c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=e.x-b.x,dz=e.z-b.z;
      row(kd.icon,kd.name,`vaut ${eqSell(e)} $`,'',[
        ['Déplacer',false,()=>startFurn('eq_'+e.k,{x:c*dx-s*dz,z:s*dx+c*dz,rot:wrapAng((e.rot||0)-(b.rot||0)),_build:e})],
        ['Vendre',false,()=>{despawnBuild(e);S.builds.splice(S.builds.indexOf(e),1);S.money+=eqSell(e);toast(`${kd.icon} ${kd.name} vendu : +${eqSell(e)} $`);renderProjects();}]]);});}
  sec('Équipement à acheter');
  const cap=CAB_TYPES[b.k].sugar,nEv=mine.filter(isEvapSolo).length;
  SUCRE_PLACEABLE.forEach(k=>{const kd=KINDS[k],dis=S.money<kd.price||((k==='evaporateur'||k==='evapelec')&&nEv>=cap);
    row(kd.icon,kd.name,kd.price+' $',(k==='evaporateur'||k==='evapelec')?`${kd.desc} (${nEv}/${cap} dans cette cabane)`:kd.desc,[['Placer',dis,()=>{if(S.money>=kd.price)startFurn('eq_'+k);}]]);});
};}
// le bouton dit « Meubles et équipement » dans une cabane à sucre
{const _ctx=context;context=function(){const r=_ctx();
  if(S.mode==='foot'&&S.inShack&&isSucrerie(S.inShack)){[r.act,r.act2].forEach(a=>{if(a&&a.fn===openFurn)a.label='🛠️ Meubles et équipement';});}
  return r;};}
