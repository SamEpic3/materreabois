/* Meubles des cabanes préfabriquées.
   Dans une cabane : bouton « Meubles » → catalogue (acheter) et liste des meubles installés (déplacer, vendre).
   Le meuble choisi suit le joueur, un peu devant lui; ⟲ ⟳ (ou R / F) pour le tourner, « Poser ici » pour le fixer.
   Les meubles sont rangés dans le repère de la cabane : ils suivent la cabane quand on la déplace. */
S.furn=[];     // {id,cab,k,x,z,rot}  (x,z,rot : repère de la cabane)
P.furn=null;   // meuble en main : {k,ghost,rot,x,z,ok,why,moving}

const FW=mat(0x6e4a2c),FW2=mat(0x8a6240),FDK=mat(0x2a2a2a),FMT=new T.MeshPhongMaterial({color:0x9a9fa3,shininess:50,flatShading:true});
const bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const mesh=(geos,m)=>new T.Mesh(mergeGeos(geos),m);
const legs4=(w,d,h,t,x=0,z=0)=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>bx(t,h,t,x+a*(w/2-t/2),h/2,z+b*(d/2-t/2)));

function bedModel(w,blanketHex){
  const g=new T.Group(),L=2.0;
  g.add(mesh([...legs4(w,L,0.32,0.09),bx(w,0.1,L,0,0.34,0),bx(w,0.9,0.08,0,0.55,-L/2+0.04),bx(w,0.45,0.08,0,0.37,L/2-0.04)],FW));
  g.add(mesh([bx(w-0.12,0.2,L-0.2,0,0.49,0)],mat(0xe8e3d4)));
  g.add(mesh([bx(w*0.62,0.12,0.4,0,0.65,-L/2+0.4)],mat(0xf4f0e4)));
  g.add(mesh([bx(w-0.1,0.1,L*0.62,0,0.62,0.3)],mat(blanketHex)));
  return g;
}
function tableModel(){const g=new T.Group();g.add(mesh([bx(1.4,0.07,0.8,0,0.76,0),...legs4(1.3,0.7,0.73,0.08)],FW2));return g;}
function chairModel(){const g=new T.Group();g.add(mesh([bx(0.42,0.05,0.42,0,0.46,0),...legs4(0.42,0.42,0.44,0.05),bx(0.42,0.5,0.05,0,0.72,-0.185),bx(0.36,0.05,0.04,0,0.9,-0.185)],FW));return g;}
function armchairModel(){const g=new T.Group(),c=mat(0x7a3b2e);
  g.add(mesh([bx(0.85,0.32,0.8,0,0.26,0),bx(0.85,0.6,0.2,0,0.7,-0.3),bx(0.14,0.3,0.7,-0.36,0.55,0.05),bx(0.14,0.3,0.7,0.36,0.55,0.05)],c));
  g.add(mesh([bx(0.57,0.12,0.6,0,0.48,0.08)],mat(0x9a5040)));g.add(mesh(legs4(0.8,0.75,0.1,0.07),FW));return g;}
function stoveModel(){const g=new T.Group();
  g.add(mesh([bx(0.62,0.56,0.46,0,0.62,0),bx(0.7,0.05,0.52,0,0.92,0),bx(0.66,0.04,0.5,0,0.31,0),...legs4(0.6,0.42,0.3,0.06),bx(0.06,0.08,0.06,-0.2,1.0,-0.1),bx(0.5,0.03,0.03,0,0.5,0.25),bx(0.03,0.28,0.03,0.17,0.62,0.25),bx(0.12,0.05,0.04,0.25,0.62,0.26)],FDK));
  const dm=new T.MeshBasicMaterial({color:0x241812});g.add(new T.Mesh(new T.BoxGeometry(0.3,0.26,0.02).translate(-0.05,0.64,0.235),dm));
  const sp=new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0,color:0xff8a3a}));sp.scale.setScalar(1.5);sp.position.set(-0.05,0.64,0.5);g.add(sp);g.userData.door=dm;g.userData.glow=sp;
  g.add(mesh([new T.CylinderGeometry(0.06,0.06,0.95,8).translate(0,1.4,-0.1),new T.CylinderGeometry(0.06,0.06,0.78,8).rotateX(Math.PI/2).translate(0,1.88,-0.5),new T.SphereGeometry(0.075,8,6).translate(0,1.88,-0.1)],FMT));
  return g;}
function shelfModel(){const g=new T.Group(),cols=[0xa8503a,0x3a6a8a,0x6a8a3a,0xc9a84a,0x7a4a8a];
  g.add(mesh([bx(0.04,1.9,0.34,-0.58,0.95,0),bx(0.04,1.9,0.34,0.58,0.95,0),bx(1.2,1.9,0.02,0,0.95,-0.16),...[0.04,0.5,0.95,1.4,1.88].map(y=>bx(1.2,0.04,0.34,0,y,0))],FW));
  let k=0;[0.52,0.97,1.42].forEach(y=>{let x=-0.5;while(x<0.45){const w=0.05+((k*7)%3)*0.02,h=0.2+((k*5)%4)*0.04;g.add(mesh([bx(w,h,0.2,x+w/2,y+h/2,0)],mat(cols[k%5])));x+=w+0.01;k++;if(k%9===0)x+=0.2;}});return g;}
function chestModel(){const g=new T.Group();g.add(mesh([bx(0.9,0.36,0.5,0,0.18,0),new T.CylinderGeometry(0.25,0.25,0.9,10,1,false,0,Math.PI).rotateZ(Math.PI/2).translate(0,0.36,0)],FW2));
  g.add(mesh([bx(0.06,0.5,0.52,-0.3,0.3,0),bx(0.06,0.5,0.52,0.3,0.3,0),bx(0.1,0.1,0.02,0,0.34,0.26)],FMT));return g;}
function dresserModel(){const g=new T.Group();g.add(mesh([bx(1.1,0.86,0.5,0,0.45,0),...legs4(1.0,0.42,0.04,0.05)],FW2));
  const dr=[],kn=[];[0.2,0.5,0.78].forEach(y=>{dr.push(bx(1.0,0.24,0.02,0,y+0.04,0.26));kn.push(bx(0.1,0.03,0.03,0,y+0.04,0.29));});
  g.add(mesh(dr,FW));g.add(mesh(kn,FMT));return g;}
function fridgeModel(){const g=new T.Group(),wh=new T.MeshPhongMaterial({color:0xe9ecee,shininess:60,flatShading:true});
  g.add(mesh([bx(0.7,1.7,0.66,0,0.87,0),bx(0.64,0.03,0.6,0,0.03,0)],wh));
  g.add(mesh([bx(0.7,0.015,0.02,0,1.18,0.335),bx(0.03,0.45,0.04,0.28,1.4,0.355),bx(0.03,0.7,0.04,0.28,0.7,0.355)],FMT));
  const led=new T.MeshBasicMaterial({color:0x3a1010});g.add(new T.Mesh(new T.BoxGeometry(0.05,0.03,0.02).translate(-0.24,1.6,0.335),led));g.userData.led=led;return g;}
function rugModel(){const g=new T.Group(),t=canvasTex(128,96,(c,w,h)=>{c.fillStyle='#7a2f2a';c.fillRect(0,0,w,h);c.fillStyle='#d9c79a';c.fillRect(6,6,w-12,h-12);c.fillStyle='#7a2f2a';c.fillRect(12,12,w-24,h-24);
  c.fillStyle='#2f4a3a';for(let i=0;i<5;i++)c.fillRect(18+i*20,18,10,h-36);});
  const m=new T.Mesh(new T.PlaneGeometry(2.0,1.4).rotateX(-Math.PI/2).translate(0,0.025,0),new T.MeshPhongMaterial({map:t,shininess:2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.receiveShadow=true;g.add(m);return g;}
function lampModel(){const g=new T.Group(),shade=new T.MeshPhongMaterial({color:0xe8d9a8,emissive:0x000000,flatShading:true});
  g.add(mesh([new T.CylinderGeometry(0.17,0.2,0.05,16).translate(0,0.025,0),new T.CylinderGeometry(0.11,0.17,0.04,16).translate(0,0.07,0),new T.CylinderGeometry(0.025,0.025,1.35,6).translate(0,0.7,0)],FDK));
  const sh=new T.Mesh(new T.CylinderGeometry(0.14,0.24,0.3,10,1,true).translate(0,1.5,0),shade);shade.side=T.DoubleSide;g.add(sh);
  const sp=new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));sp.scale.setScalar(1.8);sp.position.set(0,1.5,0);g.add(sp);
  g.userData.shade=shade;g.userData.glow=sp;return g;}

const FURN={
  lit:{bed:[1.0,2.0],name:'Lit simple',icon:'🛏️',price:180,model:()=>bedModel(1.0,0x8a3a32),circ:[[0,-0.75,0.5],[0,0,0.5],[0,0.75,0.5]],desc:'Un lit en bois avec une couverture rouge.'},
  litdouble:{bed:[1.6,2.0],name:'Grand lit',icon:'🛌',price:320,model:()=>bedModel(1.6,0x4a6a8a),circ:[[-0.4,-0.75,0.45],[0.4,-0.75,0.45],[-0.4,0,0.45],[0.4,0,0.45],[-0.4,0.75,0.45],[0.4,0.75,0.45]],desc:'Un lit double avec une courtepointe bleue.'},
  table:{name:'Table',icon:'🪑',price:140,model:tableModel,circ:[[-0.4,0,0.42],[0.4,0,0.42]],desc:'Une table en bois pour quatre.'},
  chaise:{seat:0.46,name:'Chaise',icon:'🪑',price:45,model:chairModel,circ:[[0,0,0.24]],desc:'Une chaise de bois à dossier.'},
  fauteuil:{seat:0.5,name:'Fauteuil',icon:'🛋️',price:210,model:armchairModel,circ:[[0,0,0.42]],desc:'Un gros fauteuil rembourré.'},
  poele:{name:'Poêle à bois',icon:'🔥',price:420,model:stoveModel,circ:[[-0.17,0,0.3],[0.17,0,0.3]],fixed:true,desc:'Un poêle en fonte, installé tout seul à côté de la cheminée. Un seul par cabane : apporte-lui une bûche pour le chauffer.'},
  etagere:{name:'Étagère',icon:'📚',price:130,model:shelfModel,circ:[[-0.4,0,0.26],[0,0,0.26],[0.4,0,0.26]],desc:'Une étagère garnie de livres.'},
  coffre:{store:12,name:'Coffre',icon:'🧰',price:95,model:chestModel,circ:[[-0.22,0,0.3],[0.22,0,0.3]],desc:'Un coffre de bois cerclé de fer : 12 cases de rangement pour tes objets.'},
  commode:{store:18,name:'Commode',icon:'🗄️',price:160,model:dresserModel,circ:[[-0.3,0,0.3],[0.3,0,0.3]],desc:'Une commode à trois tiroirs : 18 cases de rangement pour tes objets.'},
  frigo:{store:12,food:true,kw:0.08,name:'Frigo',icon:'🧊',price:380,model:fridgeModel,circ:[[0,0,0.38]],desc:'Garde 12 cases de viande et de poisson. Il consomme 0,08 kW en tout temps : la cabane doit être branchée (mât + source d\'électricité).'},
  tapis:{name:'Tapis',icon:'🟥',price:70,model:rugModel,circ:[],desc:'Un tapis tressé : on marche dessus et on peut y poser des meubles.'},
  lampe:{name:'Lampe sur pied',icon:'💡',price:85,model:lampModel,circ:[[0,0,0.2]],desc:'Une lampe qui s\'allume le soir si la cabane est branchée (0,05 kW).'}
};
const FURN_IDS=Object.keys(FURN);
const LAMP_KW=0.05;
const furnRad=k=>FURN[k].circ.reduce((m,c)=>Math.max(m,Math.hypot(c[0],c[1])+c[2]),0.3);
const cabOf=id=>S.builds.find(b=>b.id===id&&b._o);
const curCab=()=>S.inShack&&KINDS[S.inShack.k]&&KINDS[S.inShack.k].cabinKw?S.inShack:null;
function lampLoad(b){const mine=S.furn.filter(f=>f.cab===b.id);return (SKY.day<0.55?mine.filter(f=>f.k==='lampe').length*LAMP_KW:0)+mine.filter(f=>f.k==='frigo').length*FURN.frigo.kw;}
const fridgeLoad=b=>S.furn.filter(f=>f.cab===b.id&&f.k==='frigo').length*FURN.frigo.kw;
const cabPowered=b=>!!(b&&b.mast&&ELEC.nets.get(b.id)&&ELEC.nets.get(b.id).fridgeOn);   // frigo : prioritaire sur les lanternes

/* ----- Rangement : coffre, commode (tout) et frigo (viande et poisson, branché) ----- */
const FOOD_KINDS=['fish','cooked','meat'];
const boxOf=f=>f.box||(f.box=new Array(FURN[f.k].store).fill(null));
function nearStoreF(){
  const b=curCab();if(!b)return null;let best=null,bd=1.5;
  S.furn.forEach(f=>{if(f.cab!==b.id||!FURN[f.k].store||!f._m||!f._m.visible)return;const w=furnWorld(b,f),d=Math.hypot(P.x-w.x,P.z-w.z)-furnRad(f.k)*0.5;if(d<bd){bd=d;best=f;}});
  return best;
}
function openStore(f){
  const F=FURN[f.k],b=cabOf(f.cab),on=!F.food||cabPowered(b);
  openBox({f,title:`${F.icon} ${F.name}${F.food?(on?' · branché':' · éteint'):''}`,arr:boxOf(f),put:on,
    ok:F.food?it=>FOOD_KINDS.includes(itemDef(it.id).kind):null,refuse:'Le frigo garde seulement la viande et le poisson',
    note:'Le frigo est éteint : branche la cabane (mât électrique + éolienne, panneau solaire ou batterie)'});
}

/* ----- Hauteur du plancher (il suit le relief par triangles) ----- */
const _fray=new T.Raycaster(),_fdown=new T.Vector3(0,-1,0),_fo=new T.Vector3();
function floorY(b,x,z){
  if(b._fl!==undefined)return b._fl;
  const fl=b._o&&b._o.meshes.find(m=>m.userData.isFloor);
  if(fl){fl.updateMatrixWorld();_fo.set(x,H(x,z)+2,z);_fray.set(_fo,_fdown);const h=_fray.intersectObject(fl,false)[0];if(h)return h.point.y;}
  return H(x,z)+0.07;
}
function furnWorld(b,f){
  const p=lw(b,f.x,f.z),ry=(b.rot||0)+f.rot,key=p.x.toFixed(2)+','+p.z.toFixed(2);
  if(f._yk!==key){f._yk=key;f._y=floorY(b,p.x,p.z)+0.005;}
  return {x:p.x,z:p.z,y:f._y,ry};
}
/* ----- Poêle : toujours à côté de la cheminée (ou dans le coin du fond s'il n'y en a pas) ----- */
function stovePos(b){
  const kd=KINDS[b.k],W=kd.rect[0]*2,D=kd.rect[1]*2,s=typeof CAB_TYPES!=='undefined'?CAB_TYPES[b.k]:null;
  if(s&&s.chim)return [-W/2+1.2,-D/4+0.85];
  const [hw,hd]=usableHalf(b);return [-hw+0.55,-hd+0.55];
}
// Où sort la fumée : au-dessus de la cheminée (ou du toit au-dessus du poêle)
function smokeAt(b,f){
  const s=CAB_TYPES[b.k];let y,lx=f.x,lz=f.z;
  if(s.walls==='a'){const hw=s.W/2+0.15;y=hw*Math.tan(1.05)-Math.abs(lx)*Math.tan(1.05)+0.7;}
  else{const p=s.pitch,L=s.D/2/Math.cos(p)+0.6,ridge=s.H-0.2+L*Math.sin(p)+0.1;if(s.chim){y=ridge+1.0;lz=-s.D/4;}else y=s.H+0.9;}
  const w=lw(b,lx,lz);return {x:w.x,y:H(w.x,w.z)+y,z:w.z};
}
function nearStoveF(){
  const b=curCab();if(!b)return null;
  const f=S.furn.find(m=>m.cab===b.id&&m.k==='poele');if(!f||!f._m||!f._m.visible)return null;
  const w=furnWorld(b,f);return Math.hypot(P.x-w.x,P.z-w.z)<1.7?f:null;
}
{const _ce=carryExtras;carryExtras=function(){const r=_ce();if(r)return r;const f=nearStoveF();if(f)return {act:{label:`Mettre la bûche dans le poêle (+${fuelOf(P.carry)} s)`,fn:()=>feed(f,STOVE_MAX,'Poêle')}};return null;};}
/* ----- Fondu au noir et sommeil : la nuit passe quand tout le monde est couché ----- */
const fadeEl=document.createElement('div');fadeEl.id='fade';$('app').appendChild(fadeEl);
function fadeThrough(fn,ms){fadeEl.classList.add('on');setTimeout(()=>{fn();setTimeout(()=>fadeEl.classList.remove('on'),60);},ms||260);}
const SLEEP_Q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,-1),new T.Vector3(-1,0,0),new T.Vector3(0,1,0)));
function othersOnline(){return typeof NET!=='undefined'&&NET.on&&Object.keys(NET.online||{}).some(id=>id!==ME.id);}
function everyoneAsleep(){
  if(S.mode!=='sleep')return false;
  if(!othersOnline())return true;
  return Object.keys(NET.online).every(id=>id===ME.id||(NET.avatars[id]&&NET.avatars[id].p&&NET.avatars[id].p.m==='sleep'));
}
let wasNightSleeping=false;
function updateCabin(dt){
  if(S.mode!=='sleep')return;
  if(S.wx.clock>=DAY_LEN-20){wasNightSleeping=true;if(leadsWorld()&&everyoneAsleep()&&!fadeEl.classList.contains('on')){fadeThrough(()=>{S.wx.clock=20;S.wx.day=(S.wx.day||0)+1;S.energy=100;},500);}}
  else if(wasNightSleeping){wasNightSleeping=false;wakeUp('☀️ Bon matin !');}
}
function sleepContext(){return {enter:'Se lever',wake:true,info:othersOnline()&&!everyoneAsleep()?'😴 En attente que tout le monde soit couché…':'😴 Zzz…'};}

/* ----- Sièges et lits ----- */
function seatSync(f,w){
  const F=FURN[f.k];if(!F.seat)return;
  if(!f._seat){f._seat={x:0,z:0,rot:0,y:0,grp:null,kind:'meuble'};seats.push(f._seat);}
  const s=f._seat;s.x=w.x;s.z=w.z;s.rot=w.ry;s.y=w.y-H(w.x,w.z)+F.seat;
}
function seatDrop(f){
  if(!f._seat)return;
  if(S.mode==='sit'&&P.seat===f._seat)standUp();
  const i=seats.indexOf(f._seat);if(i>=0)seats.splice(i,1);f._seat=null;
}
{const _sc=sitContext;sitContext=function(){const r=_sc();if(P.seat&&P.seat.kind==='meuble')r.info='Tu es bien assis 😌';return r;};}
const _Y=new T.Vector3(0,1,0);
function bedQuat(ry){return new T.Quaternion().setFromAxisAngle(_Y,ry-Math.PI/2).multiply(SLEEP_Q);}
function bedFrame(b,f){const w=furnWorld(b,f),F=FURN[f.k];return {w,hw:F.bed[0]/2,hl:F.bed[1]/2};}
function nearBed(){
  const b=curCab();if(!b)return null;let best=null,bd=9;
  S.furn.forEach(f=>{if(f.cab!==b.id||!FURN[f.k]||!FURN[f.k].bed||!f._m||!f._m.visible)return;
    const F=FURN[f.k],cs=Math.cos(b.rot||0),sn=Math.sin(b.rot||0),dx=P.x-b.x,dz=P.z-b.z,lx=cs*dx-sn*dz-f.x,lz=sn*dx+cs*dz-f.z,c=Math.cos(f.rot),s=Math.sin(f.rot),ox=c*lx-s*lz,oz=s*lx+c*lz;
    if(Math.abs(ox)<F.bed[0]/2+1.0&&Math.abs(oz)<F.bed[1]/2+1.0){const d=Math.hypot(ox,oz);if(d<bd){bd=d;best=f;}}});
  return best;
}
function sleepOn(f){
  const b=cabOf(f.cab);if(!b)return;
  const w=furnWorld(b,f);
  fadeThrough(()=>{
    S.mode='sleep';P.swing=0;P.target=null;P.bed={f,x:w.x,y:w.y+0.95,z:w.z,ry:w.ry};P.x=w.x;P.z=w.z;
    player.g.quaternion.copy(bedQuat(w.ry));player.g.position.set(w.x,P.bed.y,w.z);
    legPose(player,'stand');player.armL.rotation.set(0,0,0);player.armR.rotation.set(0,0,0);updateToolVisual();
    toast(othersOnline()?'😴 Bonne nuit… la nuit passera quand tout le monde sera couché':'😴 Bonne nuit…');
  });
}
function wakeSpot(f){
  const b=cabOf(f.cab),F=FURN[f.k],[hw,hd]=usableHalf(b),c=Math.cos(f.rot),s=Math.sin(f.rot);
  const cand=[[0,F.bed[1]/2+0.7],[-(F.bed[0]/2+0.7),0],[F.bed[0]/2+0.7,0],[0,-(F.bed[1]/2+0.7)]];
  let first=null;
  for(const [ox,oz] of cand){
    const lx=f.x+c*ox+s*oz,lz=f.z-s*ox+c*oz;if(!first)first=[lx,lz];
    if(Math.abs(lx)>hw||Math.abs(lz)>hd)continue;
    if(S.furn.some(m=>m.cab===f.cab&&FURN[m.k].circ.some(([cx,cz,r])=>{const mc=Math.cos(m.rot),ms=Math.sin(m.rot);return Math.hypot(lx-(m.x+mc*cx+ms*cz),lz-(m.z-ms*cx+mc*cz))<r+0.4;})))continue;
    return lw(b,lx,lz);
  }
  return lw(b,first[0],first[1]);
}
function wakeUp(msg){
  const bd=P.bed;
  fadeThrough(()=>{
    S.mode='foot';player.g.rotation.set(0,P.rot,0);
    if(bd){const q=wakeSpot(bd.f);const p={x:q.x,z:q.z};pushOut(p,0.35);P.x=p.x;P.z=p.z;}
    P.bed=null;updateToolVisual();
    if(msg)toast(msg);
  });
}

/* ----- Affichage des meubles posés ----- */
function spawnFurn(f){f._m=FURN[f.k].model();f._m.visible=false;shadows(f._m);scene.add(f._m);f._cols=[];f._sig='';}
function dropFurn(f){seatDrop(f);if(f._m){scene.remove(f._m);f._m=null;}(f._cols||[]).forEach(removeCol);f._cols=[];}
function updateFurn(dt){
  const stoves={};
  for(let i=S.furn.length-1;i>=0;i--){
    const f=S.furn[i];if(!FURN[f.k]){S.furn.splice(i,1);continue;}
    if(f.k==='poele'){if(stoves[f.cab]){dropFurn(f);S.furn.splice(i,1);continue;}stoves[f.cab]=1;}
    const b=cabOf(f.cab),exists=S.builds.some(x=>x.id===f.cab);
    if(!f._m)spawnFurn(f);
    if(!exists){f._gone=(f._gone||0)+1;if(f._gone>300){dropFurn(f);S.furn.splice(i,1);continue;}f._m.visible=false;seatDrop(f);continue;}
    f._gone=0;
    if(!b){f._m.visible=false;(f._cols||[]).forEach(removeCol);f._cols=[];f._sig='';seatDrop(f);continue;}   // la cabane est en train d'être déplacée
    if(f.k==='poele'){const sp=stovePos(b);if(f.x!==sp[0]||f.z!==sp[1]||f.rot!==0){f.x=sp[0];f.z=sp[1];f.rot=0;}}
    const w=furnWorld(b,f),sig=w.x.toFixed(2)+w.z.toFixed(2)+w.ry.toFixed(2)+w.y.toFixed(3),held=!!(P.furn&&P.furn.moving===f);
    f._m.visible=!held;
    if(f._sig!==sig||f._held!==held){
      f._m.position.set(w.x,w.y,w.z);f._m.rotation.y=w.ry;f._sig=sig;f._held=held;
      (f._cols||[]).forEach(removeCol);f._cols=[];
      if(held)seatDrop(f);
      else{FURN[f.k].circ.forEach(([cx,cz,r])=>{const c=Math.cos(w.ry),s=Math.sin(w.ry);f._cols.push(addCol(w.x+c*cx+s*cz,w.z-s*cx+c*cz,r));});seatSync(f,w);}
    }
    if(f.k==='poele'){
      f.fuel=Math.max(0,(f.fuel||0)-dt);const on=f.fuel>0,fl=0.8+0.2*Math.sin(S.time*11+1)*Math.sin(S.time*7);
      f._m.userData.door.color.setRGB(on?1*fl:0.14,on?0.45*fl:0.09,on?0.12*fl:0.07);f._m.userData.glow.material.opacity=on?0.65*fl:0;
      f._pt=(f._pt||0)-dt;if(on&&f._pt<=0&&f._m.visible){f._pt=0.45;const q=smokeAt(b,f);spawnPuffAt(q.x,q.y,q.z,false);}
    }
    if(f.k==='frigo'&&f._m.userData.led)f._m.userData.led.color.setHex(cabPowered(b)?0x39e06a:0x5a1818);
    if(f.k==='lampe'){const lit=SKY.day<0.55&&b&&ELEC.nets.get(b.id)&&ELEC.nets.get(b.id).powered;f._lk=(f._lk||0)+((lit?1:0)-(f._lk||0))*0.1;
      f._m.userData.glow.material.opacity=0.85*f._lk;f._m.userData.shade.emissive.setRGB(0.5*f._lk,0.4*f._lk,0.15*f._lk);}
  }
}

/* ----- Placement : vue à la 3e personne sur le meuble, qu'on déplace (WASD, flèches ou glisser) ----- */
function usableHalf(b){const kd=KINDS[b.k];return [(kd.camW||kd.rect[0])-0.32,kd.rect[1]-0.32];}
function clampFurn(p){
  const [hw,hd]=usableHalf(p.cab),c=Math.cos(p.rot),s=Math.sin(p.rot);
  for(let it=0;it<2;it++)FURN[p.k].circ.forEach(([x,z,r])=>{const cx=p.x+c*x+s*z,cz=p.z-s*x+c*z;
    if(cx>hw-r)p.x-=cx-(hw-r);if(cx<-hw+r)p.x+=-hw+r-cx;if(cz>hd-r)p.z-=cz-(hd-r);if(cz<-hd+r)p.z+=-hd+r-cz;});
}
function startFurn(k,moving){
  const b=curCab();if(!b)return;
  closeProjects();
  const g=FURN[k].model();g.traverse(o=>{if(o.isMesh){o.material=ghostOk;o.castShadow=false;o.renderOrder=30;}if(o.isSprite)o.visible=false;});scene.add(g);
  let x,z,rot=0;
  if(moving){x=moving.x;z=moving.z;rot=moving.rot;}
  else{const d=0.8+furnRad(k),wx=P.x+Math.sin(P.rot)*d,wz=P.z+Math.cos(P.rot)*d,cs=Math.cos(b.rot||0),sn=Math.sin(b.rot||0),dx=wx-b.x,dz=wz-b.z;x=cs*dx-sn*dz;z=sn*dx+cs*dz;}
  P.furn={k,ghost:g,cab:b,rot,x,z,ok:false,why:'',moving:moving||null,prevCam:camMode};
  S.mode='furn';P.target=null;marker.visible=false;
  if(camMode!=='tp')applyCamMode('tp');
  clampFurn(P.furn);
  toast(isTouch?'Glisse le meuble pour le placer · ⟲ ⟳ pour le tourner':'Déplace le meuble (WASD) · R et F pour le tourner · Z et C pour tourner la vue');
}
function endFurn(){
  const p=P.furn;if(!p)return;
  scene.remove(p.ghost);if(p.moving)p.moving._sig='';
  if(S.mode==='furn')S.mode='foot';
  P.furn=null;if(p.prevCam!==camMode)applyCamMode(p.prevCam);
  const q={x:P.x,z:P.z};pushOut(q,0.35);P.x=q.x;P.z=q.z;
}
function cancelFurn(msg){if(!P.furn)return;endFurn();if(msg)toast(msg);}
function furnProblem(p,fixed){
  const b=p.cab,[hw,hd]=usableHalf(b),kd=KINDS[b.k],c=Math.cos(p.rot),s=Math.sin(p.rot),door=[kd.doorX||0,kd.rect[1]-1.0];
  const circ=FURN[p.k].circ.map(([x,z,r])=>[p.x+c*x+s*z,p.z-s*x+c*z,r]);
  for(const [x,z,r] of circ){
    if(!fixed){
      if(Math.abs(x)+r>hw+0.01||Math.abs(z)+r>hd+0.01)return 'Pas dans le mur';
      if(Math.hypot(x-door[0],z-door[1])<r+0.85)return 'Libère le passage devant la porte';
    }
    for(const f of S.furn){if(f===p.moving||f.cab!==b.id)continue;const fc=Math.cos(f.rot),fs=Math.sin(f.rot);
      for(const [fx,fz,fr] of FURN[f.k].circ){const ox=f.x+fc*fx+fs*fz,oz=f.z-fs*fx+fc*fz;if(Math.hypot(x-ox,z-oz)<r+fr-0.04)return fixed?'Libère la place à côté de la cheminée':'Il y a déjà un meuble ici';}}
  }
  if(!circ.length&&S.furn.some(f=>f!==p.moving&&f.cab===b.id&&f.k==='tapis'&&Math.hypot(f.x-p.x,f.z-p.z)<0.7))return 'Il y a déjà un tapis ici';
  return '';
}
function stepFurn(dt){
  const p=P.furn;if(!p)return;
  const b=p.cab;if(!b||!b._o||S.inShack!==b||S.mode!=='furn'){cancelFurn('Placement annulé');return;}
  const d=((keys.KeyR||placeK.r)?-1:0)+((keys.KeyF||placeK.l)?1:0);
  if(d)p.rot=wrapAng(p.rot+d*(keys.ShiftLeft||keys.ShiftRight?0.4:1.6)*dt);
  else{const q=Math.round(p.rot/(Math.PI/2))*(Math.PI/2);if(Math.abs(wrapAng(p.rot-q))<0.05)p.rot=wrapAng(q);}   // s'aligne sur les murs
  const inp=readInput(true);
  if(inp.x||inp.y){const sp=(keys.ShiftLeft||keys.ShiftRight?1.2:3.2)*dt,dwx=(camRight.x*inp.x+camFwd.x*inp.y)*sp,dwz=(camRight.z*inp.x+camFwd.z*inp.y)*sp,cs=Math.cos(b.rot||0),sn=Math.sin(b.rot||0);
    p.x+=cs*dwx-sn*dwz;p.z+=sn*dwx+cs*dwz;}
  clampFurn(p);
  p.why=furnProblem(p);p.ok=!p.why;
  const w=furnWorld(b,p);p.ghost.position.set(w.x,w.y,w.z);p.ghost.rotation.y=w.ry;
  const m=p.ok?ghostOk:ghostBad;p.ghost.traverse(o=>{if(o.isMesh&&o.material!==m)o.material=m;});
}
// Glisser : déplacement relatif et amorti (le meuble suit le doigt sans le suivre à la lettre : plus précis, et le doigt ne le cache pas)
function furnDrag(p,q){
  const f=P.furn;if(!f)return false;
  const w=furnWorld(f.cab,f);
  if(p.fz===undefined){
    if(Math.hypot(q.x-p.sx,q.y-p.sy)<10)return false;
    const v=new T.Vector3(w.x,w.y+0.5,w.z).project(activeCam),sx=(v.x+1)/2*viewW(),sy=(1-v.y)/2*viewH();
    p.fz=Math.hypot(sx-p.sx,sy-p.sy)<230;
  }
  if(!p.fz)return false;
  const dist=Math.hypot(activeCam.position.x-w.x,activeCam.position.z-w.z)+1,wpp=2*dist*Math.tan(activeCam.fov*Math.PI/360)/viewH(),k=wpp*0.4,
    dx=(q.x-p.x)*k,dy=(q.y-p.y)*k*1.5,b=f.cab,cs=Math.cos(b.rot||0),sn=Math.sin(b.rot||0),
    dwx=camRight.x*dx-camFwd.x*dy,dwz=camRight.z*dx-camFwd.z*dy;
  f.x+=cs*dwx-sn*dwz;f.z+=sn*dwx+cs*dwz;return true;
}
function confirmFurn(){
  const p=P.furn;if(!p)return;
  if(!p.ok){toast(p.why||'Impossible ici');return;}
  const price=FURN[p.k].price;
  if(p.moving){Object.assign(p.moving,{x:p.x,z:p.z,rot:p.rot,_sig:''});toast(`${FURN[p.k].icon} ${FURN[p.k].name} : déplacé`);}
  else{if(S.money<price){toast(`Il te manque ${price-S.money} $`);return;}S.money-=price;sfxCash();S.furn.push({id:uid(),cab:p.cab.id,k:p.k,x:p.x,z:p.z,rot:p.rot});toast(`${FURN[p.k].icon} ${FURN[p.k].name} : installé !`);}
  endFurn();
}
function sellFurn(f){const v=Math.floor(FURN[f.k].price/2);if(f.box)f.box.forEach(it=>{if(it)giveItem(it);});dropFurn(f);const i=S.furn.indexOf(f);if(i>=0)S.furn.splice(i,1);S.money+=v;toast(`${FURN[f.k].icon} ${FURN[f.k].name} vendu : +${v} $`);}
const MAST_PRICE=450;
function buyMast(b,on){
  if(on){if(S.money<MAST_PRICE){toast(`Il te manque ${MAST_PRICE-S.money} $`);return;}S.money-=MAST_PRICE;sfxCash();b.mast=true;toast('🗼 Mât électrique installé : branche-le avec des fils');}
  else{S.money+=MAST_PRICE/2;unplugWires(b);b.mast=false;toast(`🗼 Mât retiré : +${MAST_PRICE/2} $`);}
  despawnBuild(b);spawnBuild(b);
}
function installStove(b){
  const F=FURN.poele;
  if(S.furn.some(f=>f.cab===b.id&&f.k==='poele')){toast('Il y a déjà un poêle dans cette cabane');return;}
  if(S.money<F.price){toast(`Il te manque ${F.price-S.money} $`);return;}
  const sp=stovePos(b),why=furnProblem({cab:b,k:'poele',x:sp[0],z:sp[1],rot:0,moving:null},true);
  if(why){toast(why);return;}
  S.money-=F.price;sfxCash();S.furn.push({id:uid(),cab:b.id,k:'poele',x:sp[0],z:sp[1],rot:0,fuel:0});toast('🔥 Poêle à bois : installé à côté de la cheminée !');
}

/* ----- Panneau : catalogue et meubles installés ----- */
function openFurn(){PROJ_MODE='furn';renderProjects();$('proj').classList.remove('hidden');for(const k in keys)keys[k]=false;}
{const _rp=renderProjects;renderProjects=function(){
  if(PROJ_MODE!=='furn'){_rp();return;}
  const b=curCab();if(!b){closeProjects();return;}
  $('projTitle').textContent=`🛋️ Meubles · ${KINDS[b.k].name}`;
  document.querySelector('#proj .projTools').classList.add('hidden');
  $('projMoney').textContent=`Ton argent : ${S.money} $`;
  const L=$('projList');L.innerHTML='';
  const sec=t=>{const h=document.createElement('div');h.className='shopSec';h.textContent=t;L.appendChild(h);};
  const row=(icon,name,price,desc,btns)=>{const d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="thumb emoji">${icon}</div><div class="txt"><b>${name}</b> — ${price}<p>${desc}</p></div>`;
    btns.forEach(([t,dis,fn])=>{const x=document.createElement('button');x.textContent=t;x.disabled=dis;x.onclick=fn;d.appendChild(x);});L.appendChild(d);};
  const mine=S.furn.filter(f=>f.cab===b.id);
  if(mine.length){sec(`Dans la cabane (${mine.length})`);const cnt={};
    mine.forEach(f=>{cnt[f.k]=(cnt[f.k]||0)+1;const n=mine.filter(x=>x.k===f.k).length>1?' n° '+cnt[f.k]:'';
      const btns=FURN[f.k].fixed?[]:[['Déplacer',false,()=>startFurn(f.k,f)]];btns.push(['Vendre',false,()=>{sellFurn(f);renderProjects();}]);
      row(FURN[f.k].icon,FURN[f.k].name+n,`vaut ${Math.floor(FURN[f.k].price/2)} $`,'',btns);});}
  if(KINDS[b.k].cabinKw){sec('Électricité');
    row('🗼','Mât électrique',MAST_PRICE+' $','Une prise sur le toit : relie-la par des fils à une éolienne, un panneau solaire ou une batterie pour allumer les lanternes de la cabane.',
      b.mast?[['Vendre ('+MAST_PRICE/2+' $)',false,()=>{buyMast(b,false);renderProjects();}]]:[['Installer',S.money<MAST_PRICE,()=>{buyMast(b,true);renderProjects();}]]);}
  sec('À acheter');
  FURN_IDS.forEach(k=>{const F=FURN[k];
    if(F.fixed)row(F.icon,F.name,F.price+' $',F.desc,[['Installer',S.money<F.price||mine.some(f=>f.k===k),()=>{installStove(b);renderProjects();}]]);
    else row(F.icon,F.name,F.price+' $',F.desc,[['Placer',S.money<F.price,()=>{if(S.money>=F.price)startFurn(k);}]]);});
};}

/* ----- Boutons, interface, boucle ----- */
{const _ctx=context;context=function(){
  if(S.mode==='furn'&&P.furn){const p=P.furn;
    return {enter:'Annuler',act:p.ok?{label:p.moving?'Déplacer ici':`Poser ici (${FURN[p.k].price} $)`,fn:confirmFurn}:null,act2:null,full:false,
      info:p.ok?`${FURN[p.k].icon} ${FURN[p.k].name} : ${isTouch?'glisse-le':'WASD ou glisser'} pour le placer, ⟲ ⟳ pour le tourner`:`${FURN[p.k].icon} ${p.why}`};}
  const r=_ctx();
  if(S.mode!=='foot'||!S.inShack||!curCab())return r;
  { const sf=nearStoveF();if(sf&&!r.info&&!P.carry)r.info=`Poêle à bois : ${fmtFire(sf.fuel||0)} · apporte une bûche pour le chauffer`; }
  const bd=nearBed(),night=S.wx.clock>=DAY_LEN-20,meub={label:'🛋️ Meubles',fn:openFurn},st=nearStoreF();
  if(bd&&night){r.act={label:'Dormir jusqu\'au matin',fn:()=>sleepOn(bd)};r.act2=meub;return r;}
  if(bd&&!r.info)r.info=`Il est ${clockText()} : trop tôt pour se coucher (la nuit tombe vers 20 h)`;
  if(st&&!P.carry&&!r.act){r.act={label:`Ouvrir : ${FURN[st.k].name.toLowerCase()}`,fn:()=>openStore(st)};r.act2=meub;if(FURN[st.k].food&&!r.info)r.info=cabPowered(curCab())?'Frigo : branché':'Frigo : éteint (pas de courant)';return r;}
  if(!r.act)r.act=meub;else if(!r.act2)r.act2=meub;
  return r;};}
{const _de=doEnter;doEnter=function(){if(S.mode==='furn'){cancelFurn('Placement annulé');return;}_de();};}
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&P.furn)cancelFurn('Placement annulé');});
{const _hud=updateHUD;updateHUD=function(){_hud();
  const pb=$('placeBtns'),f=S.mode==='furn';
  pb.classList.toggle('hidden',!(f||(isTouch&&S.mode==='place')));pb.classList.toggle('furn',f);
  if(f!==pb._f){pb._f=f;$('plL').innerHTML=f?`⟲ Pivoter${isTouch?'':' (F)'}`:'⟲';$('plR').innerHTML=f?`⟳ Pivoter${isTouch?'':' (R)'}`:'⟳';}};}
{const _uc=updateCamp;updateCamp=function(dt){_uc(dt);updateFurn(dt);stepFurn(dt);};}


/* ----- Réseau : les lampes comptent dans la consommation ----- */
/* ----- Sauvegarde et multijoueur ----- */
{const _fs=flatSnapshot;flatSnapshot=function(){const f=_fs();f.furn=S.furn.map(m=>({id:m.id,cab:m.cab,k:m.k,x:r3(m.x),z:r3(m.z),rot:r3(m.rot),fuel:r3(m.fuel||0),box:m.box||undefined}));return f;};}
function loadFurn(d){S.furn.slice().forEach(dropFurn);S.furn.length=0;(d.furn||[]).forEach(m=>{if(FURN[m.k])S.furn.push({id:m.id,cab:m.cab,k:m.k,x:m.x,z:m.z,rot:m.rot,fuel:m.fuel||0,box:m.box});});}
COLS.push({c:'mb',items:()=>S.furn.map(m=>[m.id,m]),key:m=>`${m.cab}|${m.k}|${rd(m.x,50)},${rd(m.z,50)},${rd(m.rot,50)}|${rd(m.fuel||0,5)}|${m.box?JSON.stringify(m.box):''}`,ser:m=>({cab:m.cab,k:m.k,x:rd(m.x,1000),z:rd(m.z,1000),rot:rd(m.rot,1000),fuel:rd(m.fuel||0,10),box:m.box||undefined}),
  set:(id,d)=>{if(!FURN[d.k])return;const f=S.furn.find(m=>m.id===id);if(f){Object.assign(f,{cab:d.cab,x:d.x,z:d.z,rot:d.rot,fuel:d.fuel||0,box:d.box});f._sig='';if(INVC.box&&INVC.box.f===f&&f.box){INVC.box.arr=f.box;renderInv();}}else S.furn.push({id,cab:d.cab,k:d.k,x:d.x,z:d.z,rot:d.rot,fuel:d.fuel||0,box:d.box});},
  del:id=>{const i=S.furn.findIndex(m=>m.id===id);if(i>=0){dropFurn(S.furn[i]);S.furn.splice(i,1);}},get:id=>S.furn.find(m=>m.id===id)});
