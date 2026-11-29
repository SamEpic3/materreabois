/* Poteaux, dévidoir et fil électrique.
   - Le poteau est une construction du catalogue (sur ses terres), comme l'éolienne et le panneau solaire.
   - Le dévidoir (magasin général, Quincaillerie) est livré devant le magasin; on le charge sur le pick-up ou une remorque.
   - On prend le bout du fil près du dévidoir, on marche en le déroulant, et on le branche sur un poteau, l'éolienne ou un panneau.
   Un fil relie deux prises; la longueur déroulée est retirée du dévidoir. */
const SPOOL_LEN=150,SPOOL_PRICE=260,WIRE_MAX=25,POLE_PRICE=85,POLE_H=7;
const TUBE_LEN=100,TUBE_PRICE=220,TUBE_MAX=30;   // dévidoir de tuyau (tubulure de l'érablière : tubulure.js)
const spoolMax=s=>s&&s.kind==='tuyau'?TUBE_LEN:SPOOL_LEN;
const SOCK_KINDS=['poteau','eolienne','solaire'];     // les prises (les cabanes seulement une fois leur mât acheté)
S.spools=[];   // {id,x,z,rot,len,on:null|{t:'v'|'t',id}}
S.wires=[];    // {id,a,b}  (a et b : identifiants de constructions)
P.wire=null;   // fil en main : {from:{spool:id}|{build:id}, spool:id}

/* ----- Poteau de bois ----- */
function makePoleModel(){
  const g=new T.Group(),wood=new T.MeshPhongMaterial({color:0x6b4a2e,flatShading:true,shininess:3}),ins=new T.MeshPhongMaterial({color:0x8fa3a8,shininess:60,flatShading:true});
  g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.11,0.17,POLE_H,8).translate(0,POLE_H/2,0),new T.BoxGeometry(1.7,0.11,0.11).translate(0,POLE_H-0.45,0),
    new T.BoxGeometry(0.99,0.06,0.06).rotateZ(Math.PI/4).translate(0.35,POLE_H-0.8,0),new T.BoxGeometry(0.99,0.06,0.06).rotateZ(-Math.PI/4).translate(-0.35,POLE_H-0.8,0)]),wood));
  const is=[];[-0.75,0,0.75].forEach(x=>is.push(new T.CylinderGeometry(0.03,0.05,0.16,6).translate(x,POLE_H-0.32,0)));is.push(new T.CylinderGeometry(0.03,0.05,0.16,6).translate(0,POLE_H+0.1,0));
  g.add(new T.Mesh(mergeGeos(is),ins));
  return g;
}
KINDS.poteau={name:'Poteau électrique',art:'le',price:POLE_PRICE,icon:'🪵',dist:2.6,foot:[[0,0,0.5]],model:makePoleModel,
  create:(b,o)=>{o.add(makePoleModel());o.col(b.x,b.z,0.3);},init:()=>({}),near:b=>b,nearR:2.4,
  desc:`Un poteau de ${POLE_H} m pour tirer le fil électrique, jusqu'à ${WIRE_MAX} m entre deux prises. À placer sur une de tes terres.`};
KIND_IDS.push('poteau');

// Prises : position locale [x,hauteur,z] du connecteur de chaque type de construction
const MAST_TOP=8.9;   // le mât de la cabane est sur le faîte du toit (6 m)
const SOCK={poteau:[0,POLE_H-0.3,0],eolienne:[0.24,4.6,0],solaire:[1.0,1.2,-0.58]};
function socketPos(b){const q=SOCK[b.k]||[0,1,0],p=lw(b,q[0],q[2]);return new T.Vector3(p.x,H(b.x,b.z)+q[1],p.z);}
const buildById=id=>S.builds.find(b=>b.id===id);
const spoolById=id=>S.spools.find(s=>s.id===id);
const wireLen=(a,b)=>socketPos(a).distanceTo(socketPos(b));
function nearSocket(){
  let best=null,bd=1e9;
  const list=S.builds.filter(b=>b._o&&SOCK_KINDS.includes(b.k)&&(!KINDS[b.k].cabinKw||b.mast));
  list.forEach(b=>{const rc=KINDS[b.k]&&KINDS[b.k].rect;let d,r;
    if(rc){const c=Math.cos(b.rot||0),sn=Math.sin(b.rot||0),dx=P.x-b.x,dz=P.z-b.z,lx=c*dx-sn*dz,lz=sn*dx+c*dz;d=Math.hypot(Math.max(0,Math.abs(lx)-rc[0]),Math.max(0,Math.abs(lz)-rc[1]));r=3.5;}
    else{d=Math.hypot(P.x-b.x,P.z-b.z);r=KINDS[b.k].nearR+0.4;}
    if(d<r&&d<bd){bd=d;best=b;}});
  return best;
}

/* ----- Dévidoir : bobine de bois couchée sur un support en A, arbre qui la traverse ----- */
const SP_R=0.52;
function makeSpoolModel(kind){
  const g=new T.Group(),wood=new T.MeshPhongMaterial({color:0x9c7a4c,flatShading:true,shininess:4}),dark=new T.MeshPhongMaterial({color:0x6e5232,flatShading:true}),
        steel=new T.MeshPhongMaterial({color:0x8e9296,shininess:50}),cab=new T.MeshPhongMaterial({color:kind==='tuyau'?0x2f6fd0:0x1f2226,shininess:25,flatShading:true});
  // Deux triangles (supports en A) de chaque côté, reliés par des traverses au sol
  const fr=[];[-0.46,0.46].forEach(x=>{
    fr.push(new T.BoxGeometry(0.05,0.07,0.9).rotateX(0).translate(x,0.035,0));                                            // patin
    [-1,1].forEach(s=>{const L=Math.hypot(0.45,0.62);fr.push(new T.BoxGeometry(0.05,L,0.05).rotateX(-s*Math.atan2(0.45,0.62)).translate(x,0.31,s*0.225));});
    fr.push(new T.BoxGeometry(0.05,0.05,0.3).translate(x,0.28,0));
  });
  fr.push(new T.BoxGeometry(0.92,0.05,0.05).translate(0,0.05,0.4),new T.BoxGeometry(0.92,0.05,0.05).translate(0,0.05,-0.4));
  g.add(new T.Mesh(mergeGeos(fr),dark));
  g.add(new T.Mesh(new T.CylinderGeometry(0.035,0.035,1.1,8).rotateZ(Math.PI/2).translate(0,0.62,0),steel));     // arbre
  // Tambour : deux joues de bois, un noyau, le fil enroulé (le rayon suit ce qui reste)
  const drum=new T.Group();drum.position.y=0.62;
  drum.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(SP_R,SP_R,0.05,18).rotateZ(Math.PI/2).translate(0.32,0,0),new T.CylinderGeometry(SP_R,SP_R,0.05,18).rotateZ(Math.PI/2).translate(-0.32,0,0),
    new T.CylinderGeometry(0.2,0.2,0.6,12).rotateZ(Math.PI/2)]),wood));
  const wound=new T.Mesh(new T.CylinderGeometry(1,1,0.57,18).rotateZ(Math.PI/2),cab);drum.add(wound);
  g.add(drum);g.userData.drum=drum;g.userData.wound=wound;
  return g;
}
function setSpoolLook(s){const w=s._m&&s._m.userData.wound;if(!w)return;const k=clamp(s.len/spoolMax(s),0,1),r=0.205+(SP_R-0.07-0.205)*k;w.scale.set(1,Math.max(0.01,r),Math.max(0.01,r));w.visible=s.len>0.5;}
function addSpool(o){
  const s={id:o.id||uid(),kind:o.kind||'fil',x:o.x,z:o.z,rot:o.rot||0,len:0,on:o.on||null};s.len=o.len==null?spoolMax(s):o.len;
  s._m=makeSpoolModel(s.kind);shadows(s._m);scene.add(s._m);S.spools.push(s);setSpoolLook(s);s._sig='';return s;
}
function removeSpool(s){const i=S.spools.indexOf(s);if(i>=0)S.spools.splice(i,1);if(s._m&&s._m.parent)s._m.parent.remove(s._m);}
function hostOf(on){
  if(!on)return null;
  if(on.t==='v'){const v=vehicles.find(v=>v.id===on.id);return v&&v.mesh.cargo?{g:v.mesh.cargo,y:0}:null;}
  const t=trailers.find(t=>t.id===on.id);return t&&t.mesh.cargo?{g:t.mesh.cargo,y:t.kind==='plateau'?PLAT.DY:0}:null;
}
// Remorques et pick-up où l'on peut charger le dévidoir (le plus proche, à 4 m ou moins)
function loadTarget(s){
  let best=null,bd=4;
  vehicles.forEach(v=>{if(v.type!=='pickup'||!v.mesh.cargo)return;if(S.spools.some(o=>o.on&&o.on.id===v.id))return;
    const d=Math.hypot(s.x-(v.x-Math.sin(v.th)*1.5),s.z-(v.z-Math.cos(v.th)*1.5));if(d<bd){bd=d;best={t:'v',id:v.id,name:'le pick-up'};}});
  trailers.forEach(t=>{if(t.kind!=='small'&&t.kind!=='plateau')return;if(S.spools.some(o=>o.on&&o.on.id===t.id))return;
    const d=Math.hypot(s.x-t.x,s.z-t.z);if(d<bd){bd=d;best={t:'t',id:t.id,name:t.kind==='plateau'?'la remorque à véhicule':'la remorque'};}});
  return best;
}
function spoolWorld(s){const h=hostOf(s.on);if(h){const p=new T.Vector3();h.g.getWorldPosition(p);s.x=p.x;s.z=p.z;}}

/* ----- Fil installé : un tube qui pend entre deux prises ----- */
const WIRE_MAT=new T.MeshPhongMaterial({color:0x1b1d20,shininess:20,flatShading:true});
function wireCurve(pa,pb,n){
  const pts=[],d=pa.distanceTo(pb),sag=Math.min(1.6,0.015*d*d/Math.max(8,d)+0.12*d/10);
  for(let i=0;i<=n;i++){const t=i/n,p=pa.clone().lerp(pb,t);p.y-=sag*4*t*(1-t);pts.push(p);}
  return pts;
}
function updateWires(dt){
  for(let i=S.wires.length-1;i>=0;i--){
    const w=S.wires[i],a=buildById(w.a),b=buildById(w.b);
    if(!a||!b||!a._o||!b._o){if(w._m){scene.remove(w._m);w._m.geometry.dispose();w._m=null;w._sig='';}w._miss=(w._miss||0)+dt;if(w._miss>8)S.wires.splice(i,1);continue;}
    w._miss=0;
    const pa=socketPos(a),pb=socketPos(b),sig=`${pa.x.toFixed(2)},${pa.y.toFixed(2)},${pa.z.toFixed(2)},${pb.x.toFixed(2)},${pb.y.toFixed(2)},${pb.z.toFixed(2)}`;
    if(w._sig!==sig){
      if(w._m){scene.remove(w._m);w._m.geometry.dispose();}
      const g=new T.TubeGeometry(new T.CatmullRomCurve3(wireCurve(pa,pb,8)),16,0.02,4,false);
      w._m=new T.Mesh(g,WIRE_MAT);w._m.castShadow=false;scene.add(w._m);w._sig=sig;
    }
  }
}

/* ----- Fil en main : une ligne du point de départ jusqu'à la main ----- */
let heldMesh=null;
function wireStart(){
  const f=P.wire&&P.wire.from;if(!f)return null;
  if(f.build){if(P.wire.kind==='tuyau')return typeof tubeNodePos==='function'?tubeNodePos(f.build):null;const b=buildById(f.build);return b?socketPos(b):null;}
  const s=spoolById(f.spool);if(!s)return null;spoolWorld(s);return new T.Vector3(s.x,(s.on?H(s.x,s.z)+1.6:H(s.x,s.z)+0.65),s.z);
}
function hideHeld(){if(heldMesh){scene.remove(heldMesh);heldMesh.geometry.dispose();heldMesh=null;}}
function dropWire(msg){if(!P.wire)return;P.wire=null;hideHeld();if(msg)toast(msg);}
function updateHeld(){
  if(!P.wire){hideHeld();return;}
  if(S.mode!=='foot'||P.carry||P.cut||S.inShack){dropWire('Tu as lâché le fil');return;}
  const a=wireStart();if(!a){dropWire();return;}
  const hand=new T.Vector3(P.x,H(P.x,P.z)+1.0,P.z);
  const tub=P.wire.kind==='tuyau';hideHeld();heldMesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(tub?tubeCurve(a,hand,8):wireCurve(a,hand,8)),16,tub?0.035:0.02,5,false),tub?TUBE_MAT:WIRE_MAT);scene.add(heldMesh);
}

/* ----- Actions ----- */
function spoolNear(r,kind){let best=null,bd=r;S.spools.forEach(s=>{if(kind&&(s.kind||'fil')!==kind)return;spoolWorld(s);const d=Math.hypot(P.x-s.x,P.z-s.z);if(d<bd){bd=d;best=s;}});return best;}
function grabWire(s){
  if(s.len<1){toast('Le dévidoir est vide');return;}
  P.wire={from:{spool:s.id},spool:s.id,kind:s.kind||'fil'};toast(s.kind==='tuyau'?'Tuyau en main : marche pour le dérouler, puis branche-le sur la cuve ou une chaudière':'Fil en main : marche pour le dérouler, puis branche-le sur une prise');
}
function loadSpool(s,tg){s.on={t:tg.t,id:tg.id};toast(`Dévidoir chargé sur ${tg.name}`);}
function unloadSpool(s){
  const h=hostOf(s.on);let x=s.x,z=s.z,rot=0;
  if(s.on){const v=s.on.t==='v'?vehicles.find(v=>v.id===s.on.id):trailers.find(t=>t.id===s.on.id);
    if(v){const th=v.th,side=P.x-v.x,lat=Math.cos(th)*(P.x-v.x)-Math.sin(th)*(P.z-v.z);const sg=lat>=0?1:-1;   // du côté où se tient le joueur
      const off=(v.spec&&v.spec.plateau)?2.0:1.8;x=v.x-Math.sin(th)*1.2+Math.cos(th)*sg*off;z=v.z-Math.cos(th)*1.2-Math.sin(th)*sg*off;rot=th;}}
  s.on=null;s.x=x;s.z=z;s.rot=rot;toast('Dévidoir déposé au sol');
}
function plugWire(b){
  const w=P.wire;if(!w)return;
  const sp=spoolById(w.spool),from=wireStart();if(!sp||!from){dropWire();return;}
  const to=socketPos(b),d=from.distanceTo(to);
  if(w.from.build){
    if(w.from.build===b.id){toast('Choisis une autre prise');return;}
    if(S.wires.some(x=>(x.a===w.from.build&&x.b===b.id)||(x.b===w.from.build&&x.a===b.id))){toast('Ces deux prises sont déjà reliées');return;}
    if(d>WIRE_MAX){toast(`Trop loin : ${Math.round(d)} m (maximum ${WIRE_MAX} m entre deux prises)`);return;}
    if(d>sp.len){toast(`Il ne reste que ${Math.floor(sp.len)} m de fil, il en faut ${Math.ceil(d)} m`);return;}
    sp.len-=d;setSpoolLook(sp);
    S.wires.push({id:uid(),a:w.from.build,b:b.id});
    toast(`Fil branché (${Math.round(d)} m) · il reste ${Math.floor(sp.len)} m`);
  }else{
    // Premier branchement : le fil déroulé depuis le dévidoir s'arrête ici, et on repart de cette prise
    if(d>sp.len){toast(`Il ne reste que ${Math.floor(sp.len)} m de fil, il en faut ${Math.ceil(d)} m`);return;}
    sp.len-=d;setSpoolLook(sp);toast(`Fil attaché (${Math.round(d)} m déroulés) · va vers une autre prise`);
  }
  P.wire={from:{build:b.id},spool:w.spool,kind:'fil'};
}
function unplugWires(b){
  const mine=S.wires.filter(w=>w.a===b.id||w.b===b.id);if(!mine.length)return;
  let back=0;mine.forEach(w=>{const a=buildById(w.a),c=buildById(w.b);if(a&&c)back+=wireLen(a,c);if(w._m)scene.remove(w._m);S.wires.splice(S.wires.indexOf(w),1);});
  const sp=spoolNear(15,'fil');if(sp){sp.len=Math.min(SPOOL_LEN,sp.len+back);setSpoolLook(sp);toast(`Fil retiré : ${Math.round(back)} m rembobinés`);}else toast('Fil retiré (aucun dévidoir près d\'ici pour le rembobiner)');
}

{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inShack||P.carry)return r;
  const put=(slot,a)=>{if(!r[slot]){r[slot]=a;return true;}return false;};
  const sp=spoolNear(2.6),sk=nearSocket();
  if(P.wire){
    const w=P.wire,spl=spoolById(w.spool),tub=w.kind==='tuyau',tk=tub?nearTubeNode():null;
    if(tub&&tk&&(!w.from.build||w.from.build!==tk.id)){r.act={label:'Brancher le tuyau ici',fn:()=>plugTube(tk)};}
    else if(tub){}
    else if(sk&&(!w.from.build||w.from.build!==sk.id)){r.act={label:'Brancher le fil ici',fn:()=>plugWire(sk)};}
    else if(sp&&sp.id===w.spool&&!w.from.build){r.act={label:'Remettre le fil sur le dévidoir',fn:()=>dropWire('Fil remis sur le dévidoir')};}
    else if(sp&&sp.id===w.spool){r.act={label:'Rembobiner le fil',fn:()=>dropWire('Fil rembobiné')};}
    if(!r.act2)r.act2={label:tub?'Lâcher le tuyau':'Lâcher le fil',fn:()=>dropWire(tub?'Tu as lâché le tuyau':'Tu as lâché le fil')};
    r.info=`${tub?'💧 Tuyau':'🔌 Fil'} en main · il reste ${Math.floor(spl?spl.len:0)} m sur le dévidoir`;
    return r;
  }
  if(sp){
    const tg=sp.on?null:loadTarget(sp);
    put('act',{label:sp.kind==='tuyau'?'Prendre le bout du tuyau':'Prendre le bout du fil',fn:()=>grabWire(sp)});
    if(sp.on)r.act2=r.act2||{label:'Décharger le dévidoir',fn:()=>unloadSpool(sp)};
    else if(tg)r.act2=r.act2||{label:`Charger sur ${tg.name}`,fn:()=>loadSpool(sp,tg)};
    r.info=`Dévidoir : ${Math.floor(sp.len)} m de ${sp.kind==='tuyau'?'tuyau':'fil'}`+(r.info?' · '+r.info:'');
  }else if(sk){
    const n=S.wires.filter(w=>w.a===sk.id||w.b===sk.id).length;
    if(n)put('act2',{label:`Enlever les fils (${n})`,fn:()=>unplugWires(sk)});
    if(sk.k==='poteau')r.info=`🔌 Poteau · ${n} fil${n>1?'s':''} branché${n>1?'s':''}`;
  }
  return r;};}

/* ----- Boucle : dévidoirs, fils installés, fil en main ----- */
{const _uc=updateCamp;updateCamp=function(dt){
  _uc(dt);
  S.spools.forEach(s=>{
    const h=hostOf(s.on),m=s._m;if(!m)return;
    if(h){if(m.parent!==h.g){h.g.add(m);}m.position.set(0,h.y,0);m.rotation.set(0,0,0);s._sig='';}
    else{if(m.parent!==scene)scene.add(m);const sig=s.x.toFixed(2)+s.z.toFixed(2)+s.rot.toFixed(2);if(s._sig!==sig){m.position.set(s.x,H(s.x,s.z),s.z);m.rotation.set(0,s.rot,0);s._sig=sig;}}
  });
  updateWires(dt);updateHeld();
};}

/* ----- Magasin général : le dévidoir, rayon Quincaillerie ----- */
function spoolSpawn(){
  const d=STORE_DOOR,c=vpos(-22,2),dx=d.x-c.x,dz=d.z-c.z,L=Math.hypot(dx,dz)||1;
  const n=S.spools.filter(s=>!s.on&&Math.hypot(s.x-d.x,s.z-d.z)<9).length;
  return {x:d.x+dx/L*4.2-dz/L*(3.4+n*1.4),z:d.z+dz/L*4.2+dx/L*(3.4+n*1.4),rot:Math.atan2(dx,dz)};
}
{const _rs=renderShop;renderShop=function(){_rs();if(SHOP_MODE!=='store')return;
  const L=$('shopList'),hs=[...L.querySelectorAll('.shopSec')].find(h=>h.textContent==='Quincaillerie');if(!hs)return;
  let after=hs.nextSibling;while(after&&!(after.classList&&after.classList.contains('shopSec')))after=after.nextSibling;
  const d=document.createElement('div');d.className='item';
  d.innerHTML=imgTag(thumb('devidoir',()=>makeSpoolModel(),true))+`<div class="txt"><b>Dévidoir de fil électrique</b> — ${SPOOL_PRICE} $<p>${SPOOL_LEN} m de fil sur une grosse bobine de bois. Livré devant le magasin : charge-le sur le pick-up ou une remorque.</p><p class="stats">Jusqu'à ${WIRE_MAX} m entre deux prises (poteau, éolienne, panneau solaire)</p></div>`;
  const b=document.createElement('button');b.textContent='Acheter';b.disabled=S.money<SPOOL_PRICE;
  b.onclick=()=>{if(S.money<SPOOL_PRICE)return;S.money-=SPOOL_PRICE;addSpool(spoolSpawn());J.buy('dévidoir de fil',SPOOL_PRICE);toast('Dévidoir livré devant le magasin !');sfxCash();renderShop();};
  d.appendChild(b);L.insertBefore(d,after);};}

/* ----- Sauvegarde et multijoueur ----- */
{const _fs=flatSnapshot;flatSnapshot=function(){const f=_fs();
  f.spools=S.spools.map(s=>({id:s.id,kind:s.kind,x:r3(s.x),z:r3(s.z),rot:r3(s.rot),len:r3(s.len),on:s.on}));
  f.wires=S.wires.map(w=>({id:w.id,a:w.a,b:w.b}));return f;};}
function loadWires(d){
  S.spools.slice().forEach(removeSpool);S.wires.forEach(w=>{if(w._m)scene.remove(w._m);});S.wires.length=0;
  (d.spools||[]).forEach(o=>addSpool(o));(d.wires||[]).forEach(w=>S.wires.push({id:w.id,a:w.a,b:w.b}));
}
COLS.push(
  {c:'bo',items:()=>S.spools.map(s=>[s.id,s]),
   key:s=>`${s.on?s.on.t+s.on.id:rd(s.x,20)+','+rd(s.z,20)},${rd(s.len,2)},${rd(s.rot,50)}`,
   ser:s=>({kind:s.kind,x:rd(s.x,1000),z:rd(s.z,1000),rot:rd(s.rot,1000),len:rd(s.len,100),on:s.on}),
   set:(id,d)=>{let s=spoolById(id);if(!s){addSpool(Object.assign({id},d));return;}s.len=d.len;s.on=d.on;if(!d.on){s.x=d.x;s.z=d.z;s.rot=d.rot;}setSpoolLook(s);},
   del:id=>{const s=spoolById(id);if(s)removeSpool(s);},get:id=>spoolById(id)},
  {c:'fi',items:()=>S.wires.map(w=>[w.id,w]),key:w=>w.a+'|'+w.b,ser:w=>({a:w.a,b:w.b}),
   set:(id,d)=>{if(!S.wires.some(w=>w.id===id))S.wires.push({id,a:d.a,b:d.b});},
   del:id=>{const i=S.wires.findIndex(w=>w.id===id);if(i>=0){if(S.wires[i]._m)scene.remove(S.wires[i]._m);S.wires.splice(i,1);}},get:id=>S.wires.find(w=>w.id===id)});
