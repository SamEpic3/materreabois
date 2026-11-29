/* Citoyens du village : décor seulement (pas de dialogue ni de rôle pour l'instant).
   Chacun suit un trajet aller-retour sur une grille de cases libres, avec des pauses. Le trajet est calculé
   à partir d'une graine fixe et de l'heure (Date.now) : tous les joueurs voient les mêmes citoyens aux mêmes
   endroits, sans rien envoyer par le réseau. */
const CIT_N=3,CIT_STEP=3,CIT_SPEED=1.15;
const CIT_AREA={x0:-36,x1:45,z0:166,z1:240};
function citRng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
const citFree=new Map();   // "i,j" → {x,z}
function citKey(i,j){return i+','+j;}
function citBuildGrid(){
  citFree.clear();
  // Seulement les trottoirs (monde.js : SIDEWALKS) : un côté = une colonne (i=0 gauche, i=10 droite), les cases voisines le long de la rue
  for(let j=0;j<24;j++){const lz=-32+j*CIT_STEP;
    SIDEWALKS.forEach(s=>{if(lz<s.z0+0.5||lz>s.z1-0.5)return;
      const p=vpos(s.lx,lz);
      if(!hits(p.x,p.z,0.4)&&waterDepth(p.x,p.z)<0.2){const i=s.lx<0?0:10;citFree.set(citKey(i,j),{i,j,x:p.x,z:p.z});}});
  }
}
// Trajet d'un citoyen : marche au hasard de 12 à 20 cases, puis retour par le même chemin
function citRoute(seed){
  const R=citRng(seed),cells=[...citFree.values()];if(!cells.length)return null;
  let cur=cells[Math.floor(R()*cells.length)];const path=[cur];let prev=null;
  const steps=12+Math.floor(R()*9);
  for(let s=0;s<steps;s++){
    const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>citFree.get(citKey(cur.i+a,cur.j+b))).filter(Boolean);
    if(!nb.length)break;
    const fresh=nb.filter(c=>c!==prev);const pool=fresh.length?fresh:nb;
    prev=cur;cur=pool[Math.floor(R()*pool.length)];path.push(cur);
  }
  const nodes=path.concat(path.slice(0,-1).reverse());   // aller-retour
  const pause=nodes.map((n,k)=>{const r=R();return k===0||k===path.length-1?4+R()*8:(r<0.15?3+R()*6:0);});
  // Temps cumulés : marche d'un nœud au suivant, puis pause au nœud
  const t=[0];let acc=0;const seg=[];
  for(let k=0;k<nodes.length-1;k++){
    acc+=pause[k];const d=CIT_STEP/CIT_SPEED;seg.push({t0:acc,t1:acc+d,a:nodes[k],b:nodes[k+1]});acc+=d;
  }
  acc+=pause[nodes.length-1]||0;
  return {seg,cycle:Math.max(acc,1),first:nodes[0],off:R()*acc};
}
const CIT_SHIRT=[0xa8503a,0x3a6a8a,0x6a8a3a,0xc9a84a,0x7a4a8a,0xd8d2c4,0x4a4a52,0xb86a8a];
const CIT_HAT=[0x2a6e3f,0x8a2a2a,0x2a3a6e,0xc9a84a,0x4a4a4a,0x6e4a2a,0xd8d2c4,0x2a6e6e];
const CIT_JEANS=[0x2b3a55,0x3a3a3a,0x4a3a2a,0x2a4a3a];
const citizens=[];
function makeCitizen(i){
  const f=makePlayer();[f.axe,f.saw,f.chain,f.shovel,f.carryLog].forEach(m=>{if(m)m.visible=false;});
  const seen=new Set();
  f.g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{
    if(seen.has(m))return;seen.add(m);
    if(m.map){m.map=null;m.color.setHex(CIT_SHIRT[i%CIT_SHIRT.length]);m.needsUpdate=true;}
    else if(m.color&&m.color.getHex()===0x2a6e3f)m.color.setHex(CIT_HAT[i%CIT_HAT.length]);
    else if(m.color&&m.color.getHex()===0x2b3a55)m.color.setHex(CIT_JEANS[i%CIT_JEANS.length]);
  });});
  markDynamic(f.g);f.g.visible=false;scene.add(f.g);
  return {f,route:citRoute(1000+i*7919),phase:Math.random()*6,x:0,z:0,rot:0};
}
function citAt(c,T){
  const r=c.route;let u=(T+r.off)%r.cycle,s=null;
  for(const g of r.seg){if(u<g.t0){break;}if(u<g.t1){s=g;break;}}
  if(s){const k=(u-s.t0)/(s.t1-s.t0);return {x:s.a.x+(s.b.x-s.a.x)*k,z:s.a.z+(s.b.z-s.a.z)*k,rot:Math.atan2(s.b.x-s.a.x,s.b.z-s.a.z),walk:true};}
  // en pause : on reste sur le dernier nœud atteint
  let last=r.first;for(const g of r.seg){if(g.t1<=u)last=g.b;else break;}
  return {x:last.x,z:last.z,rot:null,walk:false};
}
let citReady=false;
{const _uc=updateCamp;updateCamp=function(dt){
  _uc(dt);
  if(!citReady){if(!(typeof landAt==='function'))return;citReady=true;citBuildGrid();if(citFree.size>6)for(let i=0;i<CIT_N;i++){const c=makeCitizen(i);if(c.route)citizens.push(c);}}
  if(!citizens.length)return;
  const T=Date.now()/1000;
  citizens.forEach(c=>{
    const p=citAt(c,T);
    if(Math.hypot(p.x-P.x,p.z-P.z)>110){c.f.g.visible=false;return;}
    c.f.g.visible=true;
    if(p.rot!==null)c.rot+=wrapAng(p.rot-c.rot)*Math.min(1,dt*8);
    c.x=p.x;c.z=p.z;c.f.g.position.set(c.x,walkH(c.x,c.z),c.z);c.f.g.rotation.set(0,c.rot,0);
    if(p.walk){c.phase+=dt*CIT_SPEED*3.2*1.3;const sw=0.5*Math.sin(c.phase);c.f.legL.rotation.x=sw;c.f.legR.rotation.x=-sw;c.f.armL.rotation.x=-sw*0.8;c.f.armR.rotation.x=sw*0.8;}
    else{legPose(c.f,'stand');c.f.armL.rotation.x=c.f.armR.rotation.x=0;}
  });
};}
