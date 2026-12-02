/* ===== Tubulure de l'érablière : tuyaux bleus, cuve, pompe à vide, osmose inverse ===== */
const CUVE_CAP=2000,CUVE_PRICE=3500,VAC_PRICE=2500,VAC_KW=1.5,OSMO_PRICE=6000,OSMO_KW=3,VAC_BOOST=0.6,OSMO_RATIO=4,OSMO_FLOW=1.5,VAC_COVER=50,CUVE_FLOW=3,TAP_PRICE=12;
const TUBE_MAT=new T.MeshPhongMaterial({color:0x2f6fd0,shininess:30,flatShading:true});
S.tubes=S.tubes||[];

/* ----- Cuve ----- */
function makeCuveModel(){
  const g=new T.Group(),steel=new T.MeshPhongMaterial({color:0xc4cbd0,shininess:60,flatShading:true}),dark=new T.MeshPhongMaterial({color:0x2a2d30,flatShading:true}),
        blue=new T.MeshPhongMaterial({color:0x2f6fd0,flatShading:true});
  g.add(new T.Mesh(new T.CylinderGeometry(0.95,0.95,1.8,16).translate(0,1.2,0),steel));
  g.add(new T.Mesh(new T.CylinderGeometry(0.2,0.95,0.3,16).translate(0,2.25,0),steel));
  g.add(new T.Mesh(new T.BoxGeometry(0.1,0.1,0.1).translate(0,2.45,0),dark));
  const lg=[];[0,1,2,3].forEach(i=>{const a=i*Math.PI/2+Math.PI/4;lg.push(new T.BoxGeometry(0.12,0.6,0.12).translate(Math.cos(a)*0.75,0.3,Math.sin(a)*0.75));});
  g.add(new T.Mesh(mergeGeos(lg),dark));
  g.add(new T.Mesh(new T.CylinderGeometry(0.07,0.07,0.3,8).rotateZ(Math.PI/2).translate(-1.0,1.0,0),blue));          // raccord des tuyaux (côté -x)
  g.add(new T.Mesh(new T.BoxGeometry(0.3,0.3,0.15).translate(0.95,1.2,0),dark));                                       // boîtier électrique (côté +x)
  g.add(new T.Mesh(new T.BoxGeometry(0.06,1.4,0.1).translate(0,1.3,0.97),dark));
  const bar=new T.Mesh(new T.BoxGeometry(0.04,1,0.12).translate(0,0.5,0),new T.MeshBasicMaterial({color:0x6fb6ff}));bar.position.set(0,0.6,0.99);bar.scale.y=0.01;g.add(bar);g.userData.bar=bar;
  return g;
}
SOCK.cuve=[1.05,1.2,0];SOCK_KINDS.push('cuve');
KINDS.cuve={name:'Cuve à eau d\'érable',art:'la',price:CUVE_PRICE,icon:'🛢️',dist:2.6,foot:[[0,0,1.3]],model:makeCuveModel,
  create:(b,o)=>{const g=makeCuveModel();o.add(g);o.bar=g.userData.bar;o.col(b.x,b.z,1.0);o.label('Cuve',3);},
  init:()=>({sap:0}),near:b=>b,nearR:3,
  desc:`Reçoit l'eau d'érable des raccords de tubulure reliés par des tuyaux bleus (${CUVE_CAP} L) et alimente les bouilloires et évaporateurs reliés. La pompe à vide et l'osmose inverse se placent à part et se relient au même réseau de tuyaux.`};
KIND_IDS.push('cuve');
const cuves=()=>S.builds.filter(b=>b.k==='cuve'&&b._o);
const cuveKw=b=>b.k==='pompevide'?VAC_KW:b.k==='osmose'?OSMO_KW:(b.vac?VAC_KW:0)+(b.osmo?OSMO_KW:0);   // (cuves des anciennes parties : pompe/osmose intégrées)
const isTubeEquip=b=>b&&(b.k==='cuve'||b.k==='pompevide'||b.k==='osmose');
const EQUIP_NAME={cuve:'cuve',pompevide:'pompe à vide',osmose:'osmose inverse'};
const cuveOn=b=>{const n=ELEC.nets.get(b.id);return !!(n&&n.powered);};

/* ----- Pompe à vide et osmose inverse : équipements séparés, reliés au réseau de tuyaux et au courant ----- */
function makePompeModel(){
  const g=new T.Group(),steel=new T.MeshPhongMaterial({color:0xc4cbd0,shininess:60,flatShading:true}),dark=new T.MeshPhongMaterial({color:0x2a2d30,flatShading:true}),
        blue=new T.MeshPhongMaterial({color:0x2f6fd0,flatShading:true}),green=new T.MeshPhongMaterial({color:0x3f6f4a,flatShading:true});
  g.add(new T.Mesh(new T.BoxGeometry(1.1,0.12,0.7).translate(0,0.06,0),dark));
  g.add(new T.Mesh(new T.CylinderGeometry(0.26,0.26,0.6,14).rotateZ(Math.PI/2).translate(0.2,0.5,0),green));      // moteur
  g.add(new T.Mesh(new T.CylinderGeometry(0.3,0.3,0.34,14).rotateZ(Math.PI/2).translate(-0.28,0.5,0),steel));    // tête de pompe
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.1,0.3,0.1).translate(0.2,0.27,0.22),new T.BoxGeometry(0.1,0.3,0.1).translate(0.2,0.27,-0.22),new T.BoxGeometry(0.1,0.3,0.1).translate(-0.28,0.27,0)]),dark));
  g.add(new T.Mesh(new T.CylinderGeometry(0.07,0.07,0.4,10).rotateZ(Math.PI/2).translate(-0.62,0.5,0),blue));       // raccord de tuyau (côté -x) : le tuyau s'y branche (TUBE_PORT)
  g.add(new T.Mesh(new T.CylinderGeometry(0.095,0.095,0.06,12).rotateZ(Math.PI/2).translate(-0.82,0.5,0),blue));    // collerette
  g.add(new T.Mesh(new T.BoxGeometry(0.26,0.26,0.14).translate(0.52,0.62,0),dark));                               // boîtier électrique (côté +x)
  shadows(g);return g;
}
function makeOsmoseModel(){
  // Skid d'osmose inverse : 4 cuves de membranes verticales sur un châssis, rampes en haut et en bas.
  // Un seul raccord de tuyau (bleu, à gauche, en bas) : voir TUBE_PORT. Le drain gris évacue l'eau retirée.
  const g=new T.Group(),steel=new T.MeshPhongMaterial({color:0xc4cbd0,shininess:70,flatShading:true}),dark=new T.MeshPhongMaterial({color:0x2a2d30,flatShading:true}),
        blue=new T.MeshPhongMaterial({color:0x2f6fd0,flatShading:true}),white=new T.MeshPhongMaterial({color:0xe6ecee,shininess:60}),grey=new T.MeshPhongMaterial({color:0x6b7378,flatShading:true});
  const XS=[-0.6,-0.2,0.2,0.6],Y0=0.4,VH=1.3;
  // châssis : plancher, 4 poteaux, deux longerons
  const fr=[new T.BoxGeometry(2.0,0.08,0.7).translate(0,0.04,0)];
  [[-0.95,-0.3],[-0.95,0.3],[0.95,-0.3],[0.95,0.3]].forEach(([x,z])=>fr.push(new T.BoxGeometry(0.07,1.95,0.07).translate(x,1.0,z)));
  [0.3,1.9].forEach(y=>[-0.3,0.3].forEach(z=>fr.push(new T.BoxGeometry(1.95,0.05,0.05).translate(0,y,z))));
  g.add(new T.Mesh(mergeGeos(fr),dark));
  // cuves de membranes verticales : corps blanc, bouchons foncés, bagues d'acier
  XS.forEach(x=>{
    g.add(new T.Mesh(new T.CylinderGeometry(0.115,0.115,VH,16).translate(x,Y0+VH/2,0),white));
    g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.135,0.135,0.07,16).translate(x,Y0+0.035,0),new T.CylinderGeometry(0.135,0.135,0.07,16).translate(x,Y0+VH-0.035,0),
      ...[0.25,0.65,1.05].map(h=>new T.CylinderGeometry(0.122,0.122,0.025,16).translate(x,Y0+h,0))]),steel));
    g.add(new T.Mesh(new T.CylinderGeometry(0.03,0.03,0.12,8).translate(x,0.34,0),steel));      // entrée basse
    g.add(new T.Mesh(new T.CylinderGeometry(0.03,0.03,0.12,8).translate(x,Y0+VH+0.06,0),steel)); // sortie haute
  });
  // rampes : en bas (alimentation, avec le raccord bleu), en haut (eau retirée → drain)
  g.add(new T.Mesh(new T.CylinderGeometry(0.05,0.05,1.5,10).rotateZ(Math.PI/2).translate(0,0.28,0),steel));
  g.add(new T.Mesh(new T.CylinderGeometry(0.05,0.05,1.5,10).rotateZ(Math.PI/2).translate(0.05,Y0+VH+0.12,0),steel));
  g.add(new T.Mesh(new T.CylinderGeometry(0.075,0.075,0.5,10).rotateZ(Math.PI/2).translate(-0.95,0.28,0),blue));         // tuyau d'arrivée : x de -1,2 à -0,7
  g.add(new T.Mesh(new T.CylinderGeometry(0.1,0.1,0.07,12).rotateZ(Math.PI/2).translate(-1.17,0.28,0),blue));            // collerette du raccord
  g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.03,0.03,1.7,8).translate(0.85,0.95,0.0),new T.CylinderGeometry(0.03,0.03,0.35,8).rotateX(Math.PI/2).translate(0.85,0.12,0.17)]),grey)); // drain
  g.add(new T.Mesh(new T.CylinderGeometry(0.03,0.03,0.2,8).rotateZ(Math.PI/2).translate(0.78,Y0+VH+0.12,0),grey));
  // manomètres sur la rampe haute et basse
  [[-0.5,0.28],[0.5,Y0+VH+0.12]].forEach(([x,y])=>{g.add(new T.Mesh(new T.CylinderGeometry(0.06,0.06,0.04,14).rotateX(Math.PI/2).translate(x,y,0.12),steel));g.add(new T.Mesh(new T.CylinderGeometry(0.045,0.045,0.01,14).rotateX(Math.PI/2).translate(x,y,0.145),new T.MeshBasicMaterial({color:0xf2f2f2})));});
  g.add(new T.Mesh(new T.BoxGeometry(0.3,0.4,0.14).translate(1.1,1.2,0),dark));                                              // boîtier électrique (côté +x)
  shadows(g);return g;
}
SOCK.pompevide=[0.62,0.7,0];SOCK_KINDS.push('pompevide');
SOCK.osmose=[1.18,1.2,0];SOCK_KINDS.push('osmose');
KINDS.pompevide={name:'Pompe à vide',art:'la',price:VAC_PRICE,icon:'🌀',dist:2.4,foot:[[0,0,0.7]],model:makePompeModel,
  create:(b,o)=>{const g=makePompeModel();o.add(g);o.col(b.x,b.z,0.65);o.label('Pompe à vide',2.2);},
  init:()=>({}),near:b=>b,nearR:2.4,
  desc:`Crée du vide dans les tuyaux : les érables à raccord coulent ${Math.round(VAC_BOOST*100)} % plus vite (${VAC_COVER} entailles par pompe, ${VAC_KW} kW). Relie-la au même réseau de tuyaux que les érables et au fil.`};
KINDS.osmose={name:'Osmose inverse',art:'l\'',price:OSMO_PRICE,icon:'💧',dist:2.8,foot:[[-0.5,0,0.7],[0.5,0,0.7]],model:makeOsmoseModel,
  create:(b,o)=>{const g=makeOsmoseModel();o.add(g);[-0.5,0.5].forEach(x=>{const p=lw(b,x,0);o.col(p.x,p.z,0.7);});o.label('Osmose inverse',2.7);},
  init:()=>({}),near:b=>b,nearR:2.8,
  desc:`Retire de l'eau de la sève : elle arrive ${OSMO_RATIO} fois plus concentrée à la bouilloire ou à l'évaporateur, qui bouillent beaucoup moins longtemps (${OSMO_FLOW} L/s par osmose, ${OSMO_KW} kW). L'eau retirée disparaît. Relie-la au même réseau de tuyaux et au fil.`};
KIND_IDS.push('pompevide','osmose');

/* ----- Nœuds du réseau de tuyaux : entailles ('T'+arbre), cuves, chaudières ----- */
const TUBE_PORT={pompevide:[-0.84,0.5,0],osmose:[-1.2,0.28,0],evaporateur:[-2.32*1.15,1.4*1.15,(-1.6+0.65)*1.15]};   // raccord de tuyau : [x, hauteur, z] dans le repère de l'objet (évaporateur : ES et ESHIFT d'evaporateur.js)   // raccord de tuyau : [x dans le repère de l'objet, hauteur]
function tubeNodePos(id){
  if(id[0]==='T'){const t=treeFromRef(id.slice(1));return t&&t.alive?new T.Vector3(t.x,t.y+1.15,t.z):null;}
  const b=buildById(id);if(!b||!b._o)return null;
  const y0=b._o.baseY!==undefined?b._o.baseY:H(b.x,b.z);   // posé dans une cabane : sur son plancher
  if(b.k==='cuve'){const p=lw(b,-1.0,0);return new T.Vector3(p.x,y0+1.0,p.z);}
  if(TUBE_PORT[b.k]){const q=TUBE_PORT[b.k],p=lw(b,q[0],q[2]);return new T.Vector3(p.x,y0+q[1],p.z);}
  return new T.Vector3(b.x,H(b.x,b.z)+1.3,b.z);
}
function nearTubeNode(){
  let best=null,bd=3.2;
  taps.forEach(tp=>{if(!tp.tube)return;const d=Math.hypot(P.x-tp.t.x,P.z-tp.t.z);if(d<Math.min(bd,2.0)){bd=d;best={id:'T'+treeRef(tp.t),what:'entaille'};}});
  S.builds.forEach(b=>{if(!b._o||!(isTubeEquip(b)||isBoiler(b)))return;const d=Math.hypot(P.x-b.x,P.z-b.z)-(isBoiler(b)?1.6:1);if(d<bd){bd=d;best={id:b.id,what:isBoiler(b)?boilName(b):EQUIP_NAME[b.k]};}});
  return best;
}
function tubeCurve(pa,pb,n){const pts=[],d=pa.distanceTo(pb),sag=Math.min(0.5,0.006*d);   // tendu
  for(let i=0;i<=n;i++){const t=i/n,p=pa.clone().lerp(pb,t);p.y-=sag*4*t*(1-t);pts.push(p);}return pts;}
const tubeLen=(a,b)=>{const pa=tubeNodePos(a),pb=tubeNodePos(b);return pa&&pb?pa.distanceTo(pb):0;};
function plugTube(n){
  const w=P.wire;if(!w)return;
  const sp=spoolById(w.spool),from=wireStart(),to=tubeNodePos(n.id);if(!sp||!from||!to){dropWire();return;}
  const d=from.distanceTo(to);
  if(w.from.build){
    if(w.from.build===n.id){toast('Choisis un autre point');return;}
    if(S.tubes.some(x=>(x.a===w.from.build&&x.b===n.id)||(x.b===w.from.build&&x.a===n.id))){toast('Déjà relié');return;}
    if(d>TUBE_MAX){toast(`Trop loin : ${Math.round(d)} m (maximum ${TUBE_MAX} m par tronçon)`);return;}
    if(d>sp.len){toast(`Il ne reste que ${Math.floor(sp.len)} m de tuyau, il en faut ${Math.ceil(d)} m`);return;}
    sp.len-=d;setSpoolLook(sp);S.tubes.push({id:uid(),a:w.from.build,b:n.id});
    toast(`Tuyau branché (${Math.round(d)} m) · il reste ${Math.floor(sp.len)} m`);
  }else{
    // Premier branchement : le trajet dévidoir → premier point ne relie rien, il ne consomme pas de tuyau
    toast(`Tuyau attaché · il reste ${Math.floor(sp.len)} m · va vers un autre point`);
  }
  P.wire={from:{build:n.id},spool:w.spool,kind:'tuyau'};
}
function unplugTubes(n){
  const mine=S.tubes.filter(t=>t.a===n.id||t.b===n.id);if(!mine.length)return;
  let back=0;mine.forEach(t=>{back+=tubeLen(t.a,t.b);if(t._m)scene.remove(t._m);S.tubes.splice(S.tubes.indexOf(t),1);});
  const sp=spoolNear(15,'tuyau');if(sp){sp.len=Math.min(TUBE_LEN,sp.len+back);setSpoolLook(sp);toast(`Tuyau retiré : ${Math.round(back)} m rembobinés`);}else toast('Tuyau retiré (aucun dévidoir de tuyau près d\'ici)');
}
function updateTubes(dt){
  for(let i=S.tubes.length-1;i>=0;i--){
    const t=S.tubes[i],pa=tubeNodePos(t.a),pb=tubeNodePos(t.b);
    if(!pa||!pb){if(t._m){scene.remove(t._m);t._m.geometry.dispose();t._m=null;t._sig='';}t._miss=(t._miss||0)+dt;if(t._miss>8)S.tubes.splice(i,1);continue;}
    t._miss=0;const sig=`${pa.x.toFixed(2)},${pa.y.toFixed(2)},${pa.z.toFixed(2)},${pb.x.toFixed(2)},${pb.y.toFixed(2)},${pb.z.toFixed(2)}`;
    if(t._sig!==sig){if(t._m){scene.remove(t._m);t._m.geometry.dispose();}
      t._m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(tubeCurve(pa,pb,8)),16,0.035,5,false),TUBE_MAT);t._m.castShadow=false;scene.add(t._m);t._sig=sig;}
  }
}

/* ----- Écoulement de l'eau d'érable (hôte seulement) ----- */
// Réseaux de tuyaux : chaque groupe relié = {taps, cuves, boilers}
function tubeComps(){
  const par=new Map(),find=x=>{if(!par.has(x))par.set(x,x);while(par.get(x)!==x){par.set(x,par.get(par.get(x)));x=par.get(x);}return x;};
  const TUB=S.tubes.concat(typeof autoTubes==='function'?autoTubes():[]);   // + liens automatiques des cabanes à sucre
  TUB.forEach(t=>{par.set(find(t.a),find(t.b));});
  const comps=new Map(),get=r=>{let c=comps.get(r);if(!c){c={taps:[],cuves:[],boilers:[],pumps:[],osmos:[]};comps.set(r,c);}return c;};
  TUB.forEach(t=>[t.a,t.b].forEach(id=>{
    const c=get(find(id));
    if(id[0]==='T'){const tr=treeFromRef(id.slice(1)),tp=tr&&tapOf(tr);if(tp&&!c.taps.includes(tp))c.taps.push(tp);}
    else{const b=buildById(id);if(!b)return;
      if(b.k==='cuve'){if(!c.cuves.includes(b))c.cuves.push(b);}
      else if(b.k==='pompevide'){if(!c.pumps.includes(b))c.pumps.push(b);}
      else if(b.k==='osmose'){if(!c.osmos.includes(b))c.osmos.push(b);}
      else if(isBoiler(b)&&!c.boilers.includes(b))c.boilers.push(b);}
  }));
  return comps;
}
/* Arrivée dans la bouilloire : le niveau reste bas (flotteur). Avec l'osmose, une partie de la sève (OSMO_FLOW L/s) passe par la membrane :
   l'eau retirée disparaît, il reste OSMO_RATIO fois moins de liquide, avec le même sucre. Le surplus passe tel quel (non concentré). */
function feedBoiler(bo,src,dt,osm){   // osm = {L:...} : litres que les osmoses du réseau peuvent encore traiter pendant ce pas
  const room=feedRoom(bo);if(room<=0.001||(src.sap||0)<=0)return 0;
  const raw=Math.min(src.sap,CUVE_FLOW*dt),rO=osm?Math.min(raw,osm.L):0,need=rO/OSMO_RATIO+(raw-rO),f=need>room?room/need:1,used=raw*f;
  if(osm)osm.L-=rO*f;addLiquid(bo,need*f,used/SAP_PER_SYRUP);src.sap-=used;return used;
}
function flowSap(dt){
  tubeComps().forEach(c=>{
    // pompes à vide : chacune (sous tension) aide VAC_COVER entailles; osmoses : OSMO_FLOW L/s chacune
    const nVac=c.pumps.filter(cuveOn).length+c.cuves.filter(b=>b.vac&&cuveOn(b)).length,nOsm=c.osmos.filter(cuveOn).length+c.cuves.filter(b=>b.osmo&&cuveOn(b)).length;
    c.taps.slice(0,nVac*VAC_COVER).forEach(tp=>{tp.sap=Math.min(tapCap(tp)*2,tp.sap+SAP_RATE*VAC_BOOST*dt);});
    const osm=nOsm?{L:nOsm*OSMO_FLOW*dt}:null;
    if(c.cuves.length){
      c.taps.forEach(tp=>{c.cuves.forEach(cv=>{const m=Math.min(tp.sap,CUVE_CAP-(cv.sap||0));if(m>0){tp.sap-=m;cv.sap=(cv.sap||0)+m;}});});
      c.boilers.forEach(bo=>c.cuves.forEach(cv=>feedBoiler(bo,cv,dt,osm)));
    }else c.boilers.forEach(bo=>c.taps.forEach(tp=>feedBoiler(bo,tp,dt,osm)));
  });
}
// Pendant l'absence : les raccords reliés à une cuve l'ont remplie (le réseau était déjà en place, sans pompe : on reste prudent)
function tubeAway(away){
  let total=0;
  tubeComps().forEach(c=>{
    if(!c.cuves.length)return;
    let L=c.taps.filter(tp=>tp.tube).length*SAP_RATE*away;
    c.cuves.forEach(cv=>{const put=Math.min(L,CUVE_CAP-(cv.sap||0));if(put>0){cv.sap=(cv.sap||0)+put;L-=put;total+=put;}});
  });
  return total;
}
{const _uc=updateCamp;updateCamp=function(dt){
  _uc(dt);
  updateTubes(dt);if(leadsWorld())flowSap(dt);
  cuves().forEach(b=>{const o=b._o;if(o&&o.bar)o.bar.scale.y=Math.max(0.01,clamp((b.sap||0)/CUVE_CAP,0,1)*1.2);});
};}

/* ----- Courant : la cuve est une prise qui consomme ----- */
/* (courant.js lit cuveKw pour la charge du réseau) */

/* ----- Actions ----- */
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inShack||P.carry||P.wire)return r;
  const n=nearTubeNode();
  const cv=cuves().find(b=>Math.hypot(P.x-b.x,P.z-b.z)<3.4);
  if(cv){
    const on=cuveOn(cv);
    r.info=`🛢️ Cuve : ${Math.round(cv.sap||0)} / ${CUVE_CAP} L`+(cv.vac?` · pompe ${on?'en marche':'sans courant'}`:'')+(cv.osmo?` · osmose ${on?'en marche':'sans courant'}`:'')+(r.info?' · '+r.info:'');
  }
  const eq=S.builds.find(b=>b._o&&(b.k==='pompevide'||b.k==='osmose')&&Math.hypot(P.x-b.x,P.z-b.z)<3);
  if(eq){
    const linked=S.tubes.some(t=>t.a===eq.id||t.b===eq.id),on=cuveOn(eq);
    r.info=`${eq.k==='pompevide'?'🌀 Pompe à vide':'💧 Osmose inverse'} : ${on?'en marche':'sans courant (relie-la au fil)'}`+(linked?'':' · pas reliée aux tuyaux')+(r.info?' · '+r.info:'');
  }
  if(n&&S.tubes.some(t=>t.a===n.id||t.b===n.id)&&!r.act2)r.act2={label:'Enlever les tuyaux ici',fn:()=>unplugTubes(n)};
  return r;};}

/* ----- Concessionnaire (rayon Érablière) : dévidoir de tuyau et raccord de tubulure ----- */
// Le dévidoir de tuyau est livré devant le concessionnaire : place libre la plus proche de la porte, hors du cercle de vente de véhicules,
// des places de stationnement occupées, des murs et des autres dévidoirs
function spoolSpawnDealer(){
  const d=DEALER_DOOR,others=bodyCircles(null);
  const ok=(x,z)=>Math.hypot(x-SALE.x,z-SALE.z)>SALE.r+1.0&&!circlesHit([[x,z,1.1]],others)&&!outW(x,z,2)&&waterDepth(x,z)<=0
    &&!DEALER_SLOTS.some(([a,b])=>{const q=vpos(a,b);return Math.hypot(x-q.x,z-q.z)<3.0;})&&!S.spools.some(s=>!s.on&&Math.hypot(s.x-x,s.z-z)<2.4)&&Math.hypot(x-YARD.x,z-YARD.z)>YARD.r+1.5;
  for(let r=2.2;r<30;r+=0.8){const n=Math.max(10,Math.round(r*3));
    for(let k=0;k<n;k++){const a=k/n*Math.PI*2,x=d.x+Math.cos(a)*r,z=d.z+Math.sin(a)*r;if(ok(x,z))return {x,z,rot:spawnHeading(x,z)};}}
  return {x:d.x,z:d.z,rot:VROT};
}
{const _rs=renderShop;renderShop=function(){_rs();if(SHOP_MODE!=='dealer')return;
  const L=$('shopList'),e=shopSecEnd('Érablière');if(!e)return;
  const d=document.createElement('div');d.className='item';
  d.innerHTML=imgTag(thumb('devidoirT',()=>makeSpoolModel('tuyau'),true))+`<div class="txt"><b>Dévidoir de tuyau d'érablière</b> — ${TUBE_PRICE} $<p>${TUBE_LEN} m de tuyau bleu pour relier les raccords de tubulure à la cuve, et la cuve à la bouilloire ou à l'évaporateur. Livré devant le concessionnaire.</p></div>`;
  const b=document.createElement('button');b.textContent='Acheter';b.disabled=S.money<TUBE_PRICE;
  b.onclick=()=>{if(S.money<TUBE_PRICE)return;S.money-=TUBE_PRICE;addSpool(Object.assign(spoolSpawnDealer(),{kind:'tuyau'}));J.buy('dévidoir de tuyau',TUBE_PRICE);toast('Dévidoir de tuyau livré devant le concessionnaire !');sfxCash();renderShop();};
  d.appendChild(b);L.insertBefore(d,e.after);
  const r=document.createElement('div');r.className='item';
  r.innerHTML=imgTag(thumb('raccord',()=>{const g=new T.Group();g.add(makeTapSpile());return g;}))+`<div class="txt"><b>Raccord de tubulure</b> — ${TAP_PRICE} $<p>Se pose sur un érable à la place d'une chaudière : la sève part directement dans le tuyau bleu. Il faut le relier à une cuve.</p></div>`;
  const rb=document.createElement('button');rb.textContent='Acheter';rb.disabled=S.money<TAP_PRICE;
  rb.onclick=()=>{if(S.money<TAP_PRICE||!buyCheck({id:'raccord',n:1}))return;S.money-=TAP_PRICE;giveItem({id:'raccord',n:1});J.buy('un raccord de tubulure',TAP_PRICE);toast('Raccord acheté : dans ton inventaire');sfxCash();renderShop();};
  r.appendChild(rb);L.insertBefore(r,e.after);};}

/* ----- Sauvegarde et multijoueur ----- */
{const _fs=flatSnapshot;flatSnapshot=function(){const f=_fs();f.tubes=S.tubes.map(t=>({id:t.id,a:t.a,b:t.b}));return f;};}
{const _lw=loadWires;loadWires=function(d){_lw(d);S.tubes.forEach(t=>{if(t._m)scene.remove(t._m);});S.tubes.length=0;(d.tubes||[]).forEach(t=>S.tubes.push({id:t.id,a:t.a,b:t.b}));};}
COLS.push({c:'tu',items:()=>S.tubes.map(t=>[t.id,t]),key:t=>t.a+'|'+t.b,ser:t=>({a:t.a,b:t.b}),
  set:(id,d)=>{if(!S.tubes.some(t=>t.id===id))S.tubes.push({id,a:d.a,b:d.b});},
  del:id=>{const i=S.tubes.findIndex(t=>t.id===id);if(i>=0){if(S.tubes[i]._m)scene.remove(S.tubes[i]._m);S.tubes.splice(i,1);}},get:id=>S.tubes.find(t=>t.id===id)});
