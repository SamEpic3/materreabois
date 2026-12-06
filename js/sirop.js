/* Sirop en baril : réservoir à sirop, aire de livraison (cercle orange) et retour des dévidoirs vides */
const TANK_CAP=1000,TANK_LINK=9,SPOOL_REFUND=15;

/* ----- Réservoir à sirop (relié tout seul à l'évaporateur le plus proche) ----- */
function makeTankModel(){
  const g=new T.Group(),steel=new T.MeshPhongMaterial({color:0xb8bec2,shininess:80,specular:0x888888}),dark=mat(0x3b3f42),band=new T.MeshPhongMaterial({color:0xd4a017,shininess:40});
  g.add(new T.Mesh(new T.CylinderGeometry(0.62,0.62,1.5,22).translate(0,0.95,0),steel));
  g.add(new T.Mesh(new T.SphereGeometry(0.62,22,8,0,Math.PI*2,0,Math.PI/2).scale(1,0.28,1).translate(0,1.7,0),steel));
  g.add(new T.Mesh(mergeGeos([0.5,1.0,1.4].map(y=>new T.CylinderGeometry(0.635,0.635,0.04,22).translate(0,y+0.2,0))),dark));
  g.add(new T.Mesh(new T.CylinderGeometry(0.635,0.635,0.1,22,1,true).translate(0,1.15,0),band));
  [[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]].forEach(([x,z])=>g.add(new T.Mesh(new T.CylinderGeometry(0.05,0.05,0.2,6).translate(x,0.1,z),dark)));
  // robinet de soutirage (devant) : un baril se glisse dessous
  g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.04,0.04,0.3,8).rotateX(Math.PI/2).translate(0,0.55,0.75),new T.BoxGeometry(0.2,0.05,0.05).translate(0,0.63,0.82)]),new T.MeshPhongMaterial({color:0xd4a017})));
  // prise du tuyau d'arrivée (derrière)
  g.add(new T.Mesh(new T.CylinderGeometry(0.045,0.045,0.3,8).rotateX(Math.PI/2).translate(0,0.55,-0.75),new T.MeshPhongMaterial({color:0xd8962a})));
  shadows(g);return g;
}
function createTank(b,o){
  const g=makeTankModel();o.add(g);o.col(b.x,b.z,0.7);
  const liq=new T.Mesh(new T.CylinderGeometry(0.585,0.585,0.02,22),new T.MeshBasicMaterial({color:SYRUP_COL}));liq.visible=false;g.add(liq);
  o.liq=liq;o.pipe=null;o.pipeSig='';
}
KINDS.resSirop={name:'Réservoir à sirop',art:'le',price:1200,icon:'🛢️',dist:2.6,foot:[[0,0,0.8]],model:makeTankModel,create:createTank,
  init:()=>({syrup:0}),near:b=>lw(b,0,1.35),nearR:1.5,
  desc:`Réservoir de ${TANK_CAP} L : pose-le à moins de ${TANK_LINK} m d'un évaporateur et il s'y relie tout seul (tuyau ambré). Le sirop s'y accumule; on remplit les barils au robinet, devant.`};
KIND_IDS.push('resSirop');
const sirTankOf=ev=>{let best=null,bd=TANK_LINK;S.builds.forEach(t=>{if(t.k!=='resSirop')return;const d=Math.hypot(t.x-ev.x,t.z-ev.z);if(d<bd){bd=d;best=t;}});return best;};
function updateTanks(){
  S.builds.forEach(b=>{
    if(!isEvapSolo(b)&&b.k!=='sucres'&&b.k!=='evapo')return;
    if(b.syrup>0.001){const t=sirTankOf(b);if(t){const put=Math.min(b.syrup,TANK_CAP-(t.syrup||0));if(put>0){t.syrup=(t.syrup||0)+put;b.syrup-=put;}}}
  });
  S.builds.forEach(t=>{
    if(t.k!=='resSirop'||!t._o)return;const o=t._o,f=Math.min(1,(t.syrup||0)/TANK_CAP);
    if(o.liq){o.liq.visible=f>0.01;o.liq.position.y=0.2+1.45*f;}
    // tuyau ambré vers l'évaporateur relié
    let ev=null,bd=TANK_LINK;S.builds.forEach(e=>{if(!isEvapSolo(e)||!e._o)return;const d=Math.hypot(t.x-e.x,t.z-e.z);if(d<bd){bd=d;ev=e;}});
    const sig=ev?`${ev.id},${Math.round(ev.x*10)},${Math.round(ev.z*10)},${Math.round((ev.rot||0)*50)},${Math.round(t.x*10)},${Math.round(t.z*10)},${Math.round((t.rot||0)*50)}`:'';
    if(sig!==o.pipeSig){
      o.pipeSig=sig;if(o.pipe){scene.remove(o.pipe);o.pipe=null;}
      if(ev){
        const a=lw(t,0,-0.75),c=lw(ev,0.42*1.15,(1.05+0.65)*1.15),ya=H(a.x,a.z)+0.55,yc=H(c.x,c.z)+0.83;
        const curve=new T.CatmullRomCurve3([new T.Vector3(a.x,ya,a.z),new T.Vector3(a.x,ya-0.35,a.z),new T.Vector3((a.x+c.x)/2,Math.min(ya,yc)-0.42,(a.z+c.z)/2),new T.Vector3(c.x,yc-0.3,c.z),new T.Vector3(c.x,yc,c.z)]);
        o.pipe=new T.Mesh(new T.TubeGeometry(curve,24,0.04,6,false),new T.MeshPhongMaterial({color:0xd8962a,shininess:50}));scene.add(o.pipe);
      }
    }
  });
}
const BARREL_FLOW=3,BARREL_REACH=3.2;   // L/s, distance au robinet
function updateBarrels(dt){
  pails.forEach(g=>{
    if(!g.big||g.L>=BARREL_CAP-0.01||g.kind!=='sirop')return;
    let src=null,bd=BARREL_REACH;
    S.builds.forEach(b=>{if((b.k!=='resSirop'&&!isEvapSolo(b)&&b.k!=='sucres'&&b.k!=='evapo')||!b._o||!(b.syrup>0.001))return;const p=KINDS[b.k].near(b),d=Math.hypot(g.x-p.x,g.z-p.z);if(d<bd){bd=d;src=b;}});
    if(!src)return;
    const take=Math.min(BARREL_FLOW*dt,src.syrup,BARREL_CAP-g.L);src.syrup-=take;g.L+=take;setPailLook(g.mesh,g);
  });
}
{const _u=updateSugar;updateSugar=function(dt){_u(dt);updateTanks();updateBarrels(dt);};}
// un baril porté pendant l'enregistrement est posé à tes pieds dans la sauvegarde
{const _fs=flatSnapshot;flatSnapshot=function(){const f=_fs();if(P.pail&&P.pail.big)f.pails=(f.pails||[]).concat([{id:uid(),x:r3(P.x),z:r3(P.z),kind:P.pail.kind,L:P.pail.L,big:1}]);return f;};}
{const _d=despawnBuild;despawnBuild=function(b){if(b._o&&b._o.pipe){scene.remove(b._o.pipe);b._o.pipe=null;}return _d(b);};}

/* ----- Aire de livraison : asphalte derrière le stationnement (au nord du concessionnaire), cercle doré ----- */
const DELIV_R=[-37,-19.5,-21,-5.5],DELIV_C=[-28,-13.5],DELIV_RAD=5;
PAVED.push([...DELIV_R,0.035]);
const DELIV=(()=>{const p=vpos(DELIV_C[0],DELIV_C[1]);return {x:p.x,z:p.z,r:DELIV_RAD};})();
{
  // asphalte : même matériau que la route, suit le relief
  const nx=12,nz=12,pos=[],idx=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const lx=DELIV_R[0]+(DELIV_R[1]-DELIV_R[0])*i/nx,lz=DELIV_R[2]+(DELIV_R[3]-DELIV_R[2])*j/nz,p=vpos(lx,lz);pos.push(p.x,H(p.x,p.z)+0.03,p.z);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;idx.push(a,c,b,b,c,d);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const asph=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#3d3f42';c.fillRect(0,0,w,h);for(let i=0;i<3500;i++){const v=40+Math.random()*50|0;c.fillStyle=`rgba(${v},${v+2},${v+5},0.55)`;c.fillRect(Math.random()*w,Math.random()*h,2,2);}});
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color:0x6a6c70,side:T.DoubleSide}));
  m.receiveShadow=true;scene.add(m);
  groundRing(DELIV.x,DELIV.z,DELIV.r-0.35,DELIV.r,64,0xff9b3a,0.75);
  label('Livraison · vente de marchandises',DELIV.x,H(DELIV.x,DELIV.z)+3,DELIV.z);
}
// Pas d'arbre sur l'asphalte (les arbres de la forêt de départ gardent leur numéro : on les cache sans les retirer de la liste)
treeList.forEach(t=>{if(!t.alive)return;const [a,b]=vilLocal(t.x,t.z),D=DELIV_PAD;
  if(a>D.x0-1&&a<D.x1+1&&b>D.z0-1&&b<D.z1+1){t.cleared=true;hideTree(t);}});
const inYardCircle=(x,z)=>Math.hypot(x-DELIV.x,z-DELIV.z)<DELIV.r;

/* Un baril (ou un seau) de sirop porté dans le cercle : bouton « Vendre » */
function sellPailSyrup(){
  const p=P.pail,v=Math.round(p.L*syrupPrice());S.money+=v;J.syrup(p.L,v);orderProgress('sirop',Math.round(p.L));
  toast(`+${v} $ — ${fmtL(p.L)} de sirop vendus 🍯`);p.L=0;setPail(p);
}
const BARREL_RESALE=Math.round(BARREL_PRICE*0.4);
function bigContext(){
  const p=P.pail,act2={label:'Déposer le baril',fn:dropPail};let act=null,info=`Baril : ${pailTxt(p)}`;
  if(p.L>0.05&&inYardCircle(P.x,P.z)){const v=Math.round(p.L*syrupPrice());
    act={label:`Vendre le sirop (${fmtL(p.L)} → +${v} $)`,fn:()=>confirmSale('sy',`Vendre ${fmtL(p.L)} de sirop pour ${v} $ ?`,sellPailSyrup)};}
  else if(p.L<0.05&&inSale(P.x,P.z))act={label:`Vendre le baril vide (+${BARREL_RESALE} $)`,fn:()=>confirmSale('bv',`Vendre le baril vide pour ${BARREL_RESALE} $ ?`,()=>{S.money+=BARREL_RESALE;setPail(null);toast(`+${BARREL_RESALE} $ — baril vendu`);})};
  else{
    const cont=nearestContainer();
    if(cont&&cont.pslots){
      if(cont.load.length)info=`La ${cont.name} contient du bois : un seul type de chargement à la fois`;
      else if(cont.pails.length>=cont.pslots.length)info=`La ${cont.name} est pleine`;
      else act={label:`Mettre le baril dans la ${cont.name} (${cont.pails.length}/${cont.pslots.length})`,fn:()=>putPailIn(cont)};
    }
    if(!act&&p.L<0.05)info+=' · dépose-le près de l\'évaporateur ou du réservoir à sirop pour le remplir';
    else if(!act&&p.L>0.05)info+=' · porte-le au cercle orange (livraison) pour le vendre';
  }
  return {act,act2,info};
}
{const _pc=pailContext;pailContext=function(){
  if(P.pail.big)return bigContext();
  const r=_pc(),p=P.pail;
  if(p.kind==='sirop'&&p.L>0.05&&inYardCircle(P.x,P.z)){
    const v=Math.round(p.L*syrupPrice());
    r.act={label:`Vendre le sirop (${fmtL(p.L)} → +${v} $)`,fn:()=>confirmSale('sy',`Vendre ${fmtL(p.L)} de sirop pour ${v} $ ?`,sellPailSyrup)};
    return r;
  }
  const t=nearestBuild('resSirop',1.9);
  if(t&&!r.act){
    if(p.kind==='eau'&&p.L>0.05)r.info='Ce contenant a de l\'eau d\'érable : prends-en un autre pour le sirop';
    else if((t.syrup||0)>0.05&&p.L<pailCap(p)-0.05)r.act={label:`Remplir au réservoir (${fmtL(t.syrup)} de sirop)`,fn:()=>{const take=Math.min(t.syrup,pailCap(p)-p.L);t.syrup-=take;p.L+=take;p.kind='sirop';setPail(p);toast(`+${fmtL(take)} de sirop 🍯`);}};
    else r.info=(t.syrup||0)>0.05?`${p.big?'Baril':'Seau'} plein`:'Le réservoir est vide';
  }
  return r;
};}

/* À pied, mains libres : réservoir (contenu) et retour des dévidoirs vides */
{const _fe=footExtras;footExtras=function(){
  const r=_fe();if(r&&r.act)return r;
  if(inYardCircle(P.x,P.z)){
    const s=spoolNear(4);
    if(s&&P.wire&&P.wire.spool===s.id)return {info:'Branche ou rentre d\'abord le bout du fil/tuyau de ce dévidoir'};
    if(s){
      const nm=(s.kind||'fil')==='tuyau'?'dévidoir de tuyau':'dévidoir de fil',left=s.len<1?0:s.len;
      const refund=SPOOL_REFUND+Math.floor(left*(s.kind==='tuyau'?TUBE_PRICE/TUBE_LEN:SPOOL_PRICE/SPOOL_LEN)*0.5);   // dépôt + moitié de ce qu'il reste
      const go=()=>{S.money+=refund;removeSpool(s);sfxCash();toast(`+${refund} $ — dévidoir rapporté`);};
      return {act:{label:left?`Rapporter le ${nm} (${Math.round(left)} m restants, +${refund} $)`:`Rapporter le ${nm} vide (+${refund} $)`,
        fn:()=>left?confirmSale('dv',`Rapporter le ${nm} (il reste ${Math.round(left)} m) pour ${refund} $ ?`,go):go()},info:r&&r.info||''};}
  }
  const t=nearestBuild('resSirop',2.2);
  if(t)return {info:`Réservoir à sirop : ${fmtL(t.syrup||0)} / ${TANK_CAP} L${tankLinked(t)?' · relié à l\'évaporateur':' · pas relié (pose-le à moins de '+TANK_LINK+' m d\'un évaporateur)'}`};
  return r;
};}
const tankLinked=t=>S.builds.some(e=>isEvapSolo(e)&&Math.hypot(t.x-e.x,t.z-e.z)<TANK_LINK);
