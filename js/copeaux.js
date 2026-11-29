/* Copeaux : silo, tuyau de soufflage, remorque benne et vente au village.
   - Le silo se construit (catalogue). La déchiqueteuse, posée à moins de 14 m, le remplit toute seule par un tuyau de soufflage.
   - La remorque benne se remplit sous la goulotte du silo, puis s'incline pour se vider au poste d'achat du village (payé au m³).
   Les copeaux sont comptés en m³ apparents. */
const SILO_CAP=60,SILO_H=7,SILO_R=1.6,SILO_PRICE=6000,SILO_LINK=14,BLOW_RATE=3;   // m³ ; m ; $ ; m ; m³/s
const BENNE_CAP=6,CHIP_PRICE=25;                                                  // m³ ; $ par m³ (prix de base)
const CHIP_SALE={x:7,z:190};                                                      // poste d'achat, au village (côté ouest de la cour à bois)

/* ----- Silo ----- */
function makeSiloModel(){
  const g=new T.Group(),steel=new T.MeshPhongMaterial({color:0xb9c0c4,shininess:45,flatShading:true}),roofM=new T.MeshPhongMaterial({color:0x6e7a80,shininess:40,flatShading:true}),
        dark=new T.MeshPhongMaterial({color:0x2a2d30,flatShading:true}),yel=new T.MeshPhongMaterial({color:0xe0b33a,flatShading:true});
  g.add(new T.Mesh(new T.CylinderGeometry(SILO_R,SILO_R,SILO_H,18).translate(0,SILO_H/2+0.5,0),steel));
  g.add(new T.Mesh(new T.CylinderGeometry(0.12,SILO_R+0.1,0.9,18).translate(0,SILO_H+0.95,0),roofM));
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.18,0.18,0.18).translate(0,SILO_H+1.5,0)]),dark));
  // Pieds, échelle et goulotte de sortie (devant, +z)
  const lg=[];[0,1,2,3].forEach(i=>{const a=i*Math.PI/2+Math.PI/4;lg.push(new T.BoxGeometry(0.16,0.7,0.16).translate(Math.cos(a)*SILO_R*0.82,0.35,Math.sin(a)*SILO_R*0.82));});
  g.add(new T.Mesh(mergeGeos(lg),dark));
  g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.28,0.12,0.7,10).translate(0,0.4,SILO_R*0.55),new T.BoxGeometry(0.3,0.08,0.3).translate(0,0.78,SILO_R*0.55)]),yel));
  const lad=[];lad.push(new T.BoxGeometry(0.06,SILO_H,0.06).translate(-0.18,SILO_H/2+0.5,-SILO_R-0.04),new T.BoxGeometry(0.06,SILO_H,0.06).translate(0.18,SILO_H/2+0.5,-SILO_R-0.04));
  for(let y=1;y<SILO_H+0.4;y+=0.4)lad.push(new T.BoxGeometry(0.36,0.04,0.04).translate(0,y+0.5,-SILO_R-0.04));
  g.add(new T.Mesh(mergeGeos(lad),dark));
  // Jauge de niveau sur le côté : fente sombre et barre jaune
  g.add(new T.Mesh(new T.BoxGeometry(0.3,SILO_H-1,0.06).translate(SILO_R+0.02,SILO_H/2+0.5,0),dark));
  const bar=new T.Mesh(new T.BoxGeometry(0.2,1,0.08).translate(0,0.5,0),new T.MeshBasicMaterial({color:0xe8c23a}));bar.position.set(SILO_R+0.03,1,0);bar.scale.y=0.01;g.add(bar);g.userData.bar=bar;
  return g;
}
KINDS.silo={name:'Silo à copeaux',art:'le',price:SILO_PRICE,icon:'🏗️',dist:4,foot:[[0,0,2.2]],model:makeSiloModel,
  create:(b,o)=>{const g=makeSiloModel();o.add(g);o.bar=g.userData.bar;o.col(b.x,b.z,SILO_R+0.1);o.label('Silo à copeaux',SILO_H+2.4);},
  init:()=>({chips:0}),near:b=>b,nearR:3.2,
  desc:`Entrepose ${SILO_CAP} m³ de copeaux. Pose-le à moins de ${SILO_LINK} m de la déchiqueteuse : un tuyau de soufflage le remplit tout seul. Remplis ensuite une remorque benne sous la goulotte.`};
KIND_IDS.push('silo');
const siloOutlet=b=>{const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),d=SILO_R+2.2;return {x:b.x+s*d,z:b.z+c*d};};   // où garer la benne
const silos=()=>S.builds.filter(b=>b.k==='silo'&&b._o);

/* ----- Remorque benne : le plateau s'incline vers l'arrière pour se vider ----- */
function makeBenne(){
  const g=new T.Group(),dark=mat(0x262626),blk=mat(0x1b1b1b),orange=new T.MeshPhongMaterial({color:0xc9702a,shininess:35,flatShading:true}),
        inner=new T.MeshPhongMaterial({color:0x8a4a1c,flatShading:true});
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(1.2,0.12,2.8).translate(0,0.62,-0.1),new T.BoxGeometry(0.08,0.08,1.5).rotateY(-0.3).translate(0.22,0.6,1.52),new T.BoxGeometry(0.08,0.08,1.5).rotateY(0.3).translate(-0.22,0.6,1.52),
    new T.CylinderGeometry(0.05,0.05,0.06,10).translate(0,0.62,2.25),new T.BoxGeometry(0.06,0.4,0.06).translate(0,0.42,1.9)]),dark));
  // Benne : pivote autour de l'arrière du châssis (z = -1.4); son origine est le pivot
  const bed=new T.Group();bed.position.set(0,0.72,-1.4);g.add(bed);
  const W=1.7,L=2.9,Hs=0.75;
  bed.add(new T.Mesh(new T.BoxGeometry(W,0.08,L).translate(0,0.04,L/2),orange));
  bed.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.06,Hs,L).translate(W/2,Hs/2,L/2),new T.BoxGeometry(0.06,Hs,L).translate(-W/2,Hs/2,L/2),new T.BoxGeometry(W,Hs+0.15,0.06).translate(0,(Hs+0.15)/2,L-0.03)]),orange));
  const pile=new T.Mesh(new T.BoxGeometry(W-0.1,1,L-0.2).translate(0,0.5,L/2),new T.MeshPhongMaterial({color:0xe3c28e,flatShading:true}));pile.position.y=0.08;pile.scale.y=0.01;pile.visible=false;bed.add(pile);
  // Vérin
  g.add(new T.Mesh(new T.CylinderGeometry(0.05,0.05,1.0,8).rotateX(Math.PI/2.6).translate(0,0.9,0.6),dark));
  const wg=wheelGeo(0.36,0.22),wheels=[];
  [0.82,-0.82].forEach(x=>{const w=new T.Group();w.add(new T.Mesh(wg.tread,blk),new T.Mesh(wg.rim,orange));w.position.set(x,0.36,-0.55);g.add(w);wheels.push(w);});
  shadows(g);addSilhouette(g);
  const cargo=new T.Group();g.add(cargo);
  return {g,wheels,cargo,bed,pile};
}
TSPECS.benne={name:'remorque benne',label:'Remorque benne',build:makeBenne,tl:2.25,cols:[[0.45,0.7],[-0.9,0.8]],hl:1.4,hw:0.9,cap:0,r:2.4,wr:0.36,tilt:0.04,benne:true,slots:[]};
VEH_SHOP.push({id:'benne',kind:'trailer',name:'Remorque benne',price:4500,desc:`Attelle-la au pick-up ou au VTT. Elle contient ${BENNE_CAP} m³ de vrac (les copeaux) et s'incline pour se vider. Remplis-la au silo, vide-la au poste d'achat du village.`});

/* ----- Poste d'achat des copeaux, au village ----- */
{
  const g=new T.Group(),steel=new T.MeshPhongMaterial({color:0x7d878c,shininess:40,flatShading:true}),wood=mat(0x7a5a3a),pileM=new T.MeshPhongMaterial({color:0xe3c28e,flatShading:true});
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(3,0.12,3).translate(0,0.06,0),new T.BoxGeometry(0.12,1.0,3).translate(-1.44,0.6,0),new T.BoxGeometry(0.12,1.0,3).translate(1.44,0.6,0),new T.BoxGeometry(3,1.0,0.12).translate(0,0.6,-1.44)]),steel));
  g.add(new T.Mesh(new T.ConeGeometry(1.2,0.7,8).translate(0,0.45,0),pileM));
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.1,1.8,0.1).translate(-1.7,0.9,1.6),new T.BoxGeometry(1.2,0.5,0.06).translate(-1.7,1.9,1.6)]),wood));
  g.position.set(CHIP_SALE.x,H(CHIP_SALE.x,CHIP_SALE.z),CHIP_SALE.z);g.rotation.y=-Math.PI/2;shadows(g);scene.add(g);
  addCol(CHIP_SALE.x,CHIP_SALE.z,1.6);
  label('Achat de copeaux',CHIP_SALE.x,H(CHIP_SALE.x,CHIP_SALE.z)+3.4,CHIP_SALE.z,20);
}
const chipPrice=()=>Math.round(CHIP_PRICE*mkt('copeaux')*100)/100;

/* ----- Tuyau de soufflage : de la déchiqueteuse au silo ----- */
const blowMat=new T.MeshPhongMaterial({color:0x8a9196,shininess:50,flatShading:true});
function chipperOut(t){const fx=Math.sin(t.th),fz=Math.cos(t.th);return new T.Vector3(t.x+fx*0.6,H(t.x,t.z)+2.75,t.z+fz*0.6);}
function linkedSilo(t){let best=null,bd=SILO_LINK;silos().forEach(b=>{const d=Math.hypot(t.x-b.x,t.z-b.z);if(d<bd){bd=d;best=b;}});return best;}
function updateBlow(t,s){
  const sig=s?[t.x,t.z,t.th,s.x,s.z].map(v=>v.toFixed(2)).join():'';
  if(sig===t._blowSig)return;t._blowSig=sig;
  if(t._blow){scene.remove(t._blow);t._blow.geometry.dispose();t._blow=null;}
  if(!s)return;
  const a=chipperOut(t),b=new T.Vector3(s.x,H(s.x,s.z)+SILO_H+1.45,s.z),m1=a.clone().lerp(b,0.4);m1.y+=1.6;const m2=a.clone().lerp(b,0.8);m2.y=b.y+1.2;
  t._blow=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a,m1,m2,b]),20,0.12,8,false),blowMat);t._blow.castShadow=true;scene.add(t._blow);
}
{const _uc=updateChippers;updateChippers=function(dt){
  _uc(dt);
  const host=typeof leadsWorld==='function'?leadsWorld():true;cleanBlow();
  trailers.forEach(t=>{
    if(!t.spec.chipper)return;
    const s=linkedSilo(t);updateBlow(t,s);blowOwners.add(t);
    if(s&&host&&dt>0&&(t.chips||0)>0.001&&(s.chips||0)<SILO_CAP){
      const m=Math.min(t.chips,SILO_CAP-(s.chips||0),BLOW_RATE*dt);t.chips-=m;s.chips=(s.chips||0)+m;
      if(Math.random()<dt*6&&chipParts.length<60){const p=new T.Mesh(chipPGeo,chipPMat),a=chipperOut(t);p.position.copy(a);scene.add(p);chipParts.push({m:p,vx:(Math.random()-0.5)*0.5,vy:0.3+Math.random(),vz:(Math.random()-0.5)*0.5,life:0.8});}
    }
  });
};}
// Une déchiqueteuse vendue ou retirée : on enlève son tuyau
const blowOwners=new Set();
function cleanBlow(){blowOwners.forEach(t=>{if(!trailers.includes(t)){if(t._blow){scene.remove(t._blow);t._blow.geometry.dispose();t._blow=null;}blowOwners.delete(t);}});}

/* ----- Benne : remplissage, bascule, niveau ----- */
const tipPay={};   // essai en cours de vidage : id → m³ restants à vendre
function updateBennes(dt){
  trailers.forEach(t=>{
    if(!t.spec.benne)return;
    const fill=clamp((t.chips||0)/BENNE_CAP,0,1),bed=t.mesh.bed,pile=t.mesh.pile;
    t.tip=(t.tip||0)+((t.tipTo||0)-(t.tip||0))*Math.min(1,dt*1.6);
    bed.rotation.x=-t.tip*0.85;pile.visible=fill>0.01;pile.scale.y=Math.max(0.01,fill*0.9);
    if(t.tipTo&&t.tip>0.8&&t.sellAfter){   // le tas glisse : on encaisse, puis la benne redescend
      t.chips=Math.max(0,(t.chips||0)-BENNE_CAP*dt*0.5);
      if(t.chips<=0.01){t.chips=0;t.tipTo=0;t.sellAfter=false;}
    }
  });
  silos().forEach(b=>{const o=b._o;if(o.bar)o.bar.scale.y=Math.max(0.01,(b.chips||0)/SILO_CAP*(SILO_H-1.2));});
}
const nearestBenne=r=>{let b=null,bd=r;trailers.forEach(t=>{if(!t.spec.benne)return;const d=Math.hypot(P.x-t.x,P.z-t.z);if(d<bd){bd=d;b=t;}});return b;};
function nearestSilo(r){let b=null,bd=r;silos().forEach(s=>{const d=Math.hypot(P.x-s.x,P.z-s.z)-SILO_R;if(d<bd){bd=d;b=s;}});return b;}
function benneBusy(t){return t.hitch&&Math.abs(t.hitch.v)>0.3?'Arrête-toi d\'abord':(t.tip||0)>0.05?'La benne est levée…':null;}
function fillBenne(t,s){
  const m=Math.min(BENNE_CAP-(t.chips||0),s.chips||0);
  if(m<=0.001){toast((s.chips||0)<=0.001?'Le silo est vide':'La benne est pleine');return;}
  t.chips=(t.chips||0)+m;s.chips-=m;sfxKnock(t.x,t.z,0.5);toast(`🪵 +${fmtM3(m)} dans la benne (${fmtM3(t.chips)} / ${fmtM3(BENNE_CAP)})`);
}
function sellBenne(t){
  const v=Math.round((t.chips||0)*chipPrice());if(v<=0)return;
  S.money+=v;sfxCash();J.sell(`${fmtM3(t.chips)} de copeaux`,v);toast(`🪵 Copeaux vendus : +${v} $`);
  t.tipTo=1;t.sellAfter=true;
}
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inShack||P.carry||P.pail)return r;
  const t=nearestBenne(4.5);
  if(t){
    const busy=benneBusy(t),full=`${fmtM3(t.chips||0)} / ${fmtM3(BENNE_CAP)}`;
    const si=silos().find(s=>{const o=siloOutlet(s);return Math.hypot(t.x-o.x,t.z-o.z)<4.2;});
    const atSale=Math.hypot(t.x-CHIP_SALE.x,t.z-CHIP_SALE.z)<6;
    if(!r.act){
      if(t.tipTo)r.info='Benne levée : les copeaux glissent…';
      else if(busy)r.info=busy;
      else if(atSale&&(t.chips||0)>0.01)r.act={label:`Vider la benne : ${fmtM3(t.chips)} (+${Math.round(t.chips*chipPrice())} $)`,fn:()=>sellBenne(t)};
      else if(si)r.act={label:`Remplir la benne depuis le silo (${fmtM3(si.chips||0)} dispo.)`,fn:()=>fillBenne(t,si)};
    }
    if(!r.info)r.info=`Benne : ${full}`+(atSale?'':' · vide-la au poste d\'achat du village');
    return r;
  }
  const s=nearestSilo(3);if(s&&!r.info)r.info=`Silo à copeaux : ${fmtM3(s.chips||0)} / ${fmtM3(SILO_CAP)}`;
  return r;
};}
{const _uc=updateCamp;updateCamp=function(dt){_uc(dt);updateBennes(dt);};}
