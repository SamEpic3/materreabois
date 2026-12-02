/* Poteaux de tubulure : la sève sur de longues distances.
   - Sans poteau, un tronçon de tuyau ne dépasse pas TUBE_FREE m (il pend trop); avec un poteau à un bout, TUBE_POLE m.
   - Un tuyau ne traverse jamais une cabane : le seul accès d'une cabane à sucre est son raccord de façade.
   - Quand le tronçon est trop long ou bloqué, « Brancher le tuyau ici » prépare une ligne de poteaux qui contourne les cabanes;
     on appuie une 2e fois pour confirmer (poteaux + tuyau). */
const TP_PRICE=40,TP_H=3.2,TUBE_FREE=10,TUBE_POLE=18,TP_STEP=16,TP_CLEAR=0.4,TP_WAY=1.8;
function makeTPoleModel(){
  const g=new T.Group(),wood=new T.MeshPhongMaterial({color:0x7a5634,flatShading:true,shininess:3}),blue=new T.MeshPhongMaterial({color:0x2f6fd0,shininess:40,flatShading:true});
  g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.07,0.11,TP_H,7).translate(0,TP_H/2,0),new T.BoxGeometry(0.7,0.08,0.08).translate(0,TP_H-0.22,0),
    new T.BoxGeometry(0.5,0.05,0.05).rotateZ(Math.PI/4).translate(0.16,TP_H-0.5,0),new T.BoxGeometry(0.5,0.05,0.05).rotateZ(-Math.PI/4).translate(-0.16,TP_H-0.5,0)]),wood));
  g.add(new T.Mesh(mergeGeos([new T.TorusGeometry(0.075,0.025,5,10).rotateY(Math.PI/2).translate(0,TP_H-0.15,0)]),blue));   // collier où le tuyau s'accroche
  return g;
}
KINDS.tpole={name:'Poteau de tubulure',art:'le',price:TP_PRICE,icon:'🪵',dist:2.4,foot:[[0,0,0.3]],model:makeTPoleModel,
  create:(b,o)=>{o.add(makeTPoleModel());o.col(b.x,b.z,0.2);},init:()=>({}),near:b=>b,nearR:2.2,
  desc:`Un petit poteau de ${TP_H} m où le tuyau bleu s'accroche. Sans poteau, un tuyau ne dépasse pas ${TUBE_FREE} m; avec un poteau à un bout, ${TUBE_POLE} m. Pour une longue distance, relie ton tuyau au point lointain : le jeu propose une ligne de poteaux (${TP_PRICE} $ chacun). À placer sur une de tes terres.`};
KIND_IDS.push('tpole');
CAT_GROUPS.find(g=>g[0]==='Érablière')[2].push('tpole');
const isTPole=id=>{const b=typeof id==='string'&&id[0]!=='T'?buildById(id):null;return !!(b&&b.k==='tpole');};

{const _n=tubeNodePos;tubeNodePos=function(id){
  const b=typeof id==='string'&&id[0]!=='T'?buildById(id):null;
  if(b&&b.k==='tpole'&&b._o){const y0=b._o.baseY!==undefined?b._o.baseY:H(b.x,b.z);return new T.Vector3(b.x,y0+TP_H-0.15,b.z);}
  return _n(id);};}
{const _nn=nearTubeNode;nearTubeNode=function(){
  const r=_nn();if(r)return r;
  let best=null,bd=2.4;S.builds.forEach(b=>{if(b.k!=='tpole'||!b._o)return;const d=Math.hypot(P.x-b.x,P.z-b.z);if(d<bd){bd=d;best={id:b.id,what:'poteau de tubulure'};}});
  return best;};}
// Un tuyau long pend un peu plus
{const _tc=tubeCurve;tubeCurve=function(pa,pb,n){
  const d=pa.distanceTo(pb);if(d<=8)return _tc(pa,pb,n);
  const sag=Math.min(0.9,0.022*d),pts=[];for(let i=0;i<=n;i++){const t=i/n,p=pa.clone().lerp(pb,t);p.y-=sag*4*t*(1-t);pts.push(p);}return pts;};}

/* ----- Cabanes : empreintes et test de traversée (repère local de la cabane, comme inCabRect) ----- */
const cabinsAll=()=>S.builds.filter(b=>b._o&&KINDS[b.k]&&KINDS[b.k].rect);
function segHitsCab(ax,az,bx,bz,b,m){
  const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),[hw,hd]=KINDS[b.k].rect,X=hw+m,Z=hd+m;
  const l=(x,z)=>[c*(x-b.x)-s*(z-b.z),s*(x-b.x)+c*(z-b.z)],[x0,z0]=l(ax,az),[x1,z1]=l(bx,bz),dx=x1-x0,dz=z1-z0;
  let t0=0,t1=1;
  for(const [p,d,h] of [[x0,dx,X],[z0,dz,Z]]){
    if(Math.abs(d)<1e-9){if(Math.abs(p)>h)return false;}
    else{let u=(-h-p)/d,v=(h-p)/d;if(u>v){const q=u;u=v;v=q;}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false;}
  }
  return true;
}
// Cabane (ou null) que traverserait le tronçon a→b (positions); ownIds : cabanes dont un raccord est au bout (marge nulle)
function tubeBlocker(pa,pb,ownIds,m){
  for(const b of cabinsAll()){const mm=ownIds&&ownIds.includes(b.id)?0.05:(m===undefined?TP_CLEAR:m);if(segHitsCab(pa.x,pa.z,pb.x,pb.z,b,mm))return b;}
  return null;
}
const portCab=id=>{const b=typeof id==='string'&&id[0]!=='T'?buildById(id):null;return b&&isSucrerie(b)?b.id:null;};
const tubeEndProblem=id=>{
  const b=typeof id==='string'&&id[0]!=='T'?buildById(id):null;if(!b||!b._o||isSucrerie(b)||b.k==='tpole')return '';
  const cab=sucreries().find(c=>inCabRect(c,b.x,b.z,0.1));
  return cab?'Cet appareil est dans la cabane : il se relie tout seul au raccord de la façade. Branche le tuyau dehors, au raccord.':'';
};

/* ----- Trajet autour des cabanes (graphe de visibilité sur les coins) ----- */
function planRoute(A,B,ownIds){
  const pts=[{x:A.x,z:A.z},{x:B.x,z:B.z}];
  cabinsAll().forEach(b=>{const [hw,hd]=KINDS[b.k].rect;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sz])=>{const p=lw(b,sx*(hw+TP_WAY),sz*(hd+TP_WAY));
    if(!cabinsAll().some(o=>segHitsCab(p.x,p.z,p.x,p.z,o,TP_WAY-0.2)))pts.push(p);});});
  const n=pts.length,dist=new Array(n).fill(1e9),prev=new Array(n).fill(-1),done=new Array(n).fill(false);dist[0]=0;
  const ok=(i,j)=>!tubeBlocker(pts[i],pts[j],i<2||j<2?ownIds:null,i<2||j<2?1.0:0.9);
  for(let it=0;it<n;it++){
    let u=-1;for(let i=0;i<n;i++)if(!done[i]&&(u<0||dist[i]<dist[u]))u=i;
    if(u<0||dist[u]>=1e9)break;done[u]=true;if(u===1)break;
    for(let v=0;v<n;v++){if(done[v])continue;const d=dist[u]+Math.hypot(pts[u].x-pts[v].x,pts[u].z-pts[v].z);if(d<dist[v]&&ok(u,v)){dist[v]=d;prev[v]=u;}}
  }
  if(dist[1]>=1e9)return null;
  const path=[];for(let i=1;i>=0;i=prev[i]){path.unshift(pts[i]);if(i===0)break;}
  return path;
}

/* ----- Ligne de poteaux ----- */
function planLine(fromId,toId){
  const pa=tubeNodePos(fromId),pb=tubeNodePos(toId);if(!pa||!pb)return {err:'Point introuvable'};
  const own=[portCab(fromId),portCab(toId)].filter(Boolean),path=planRoute(pa,pb,own);
  if(!path)return {err:'Aucun trajet possible autour des cabanes'};
  // positions voulues : points intermédiaires de chaque tronçon + coins
  const want=[];
  for(let i=0;i<path.length-1;i++){
    const a=path[i],b=path[i+1],l=Math.hypot(b.x-a.x,b.z-a.z),k=Math.max(1,Math.ceil(l/TP_STEP));
    for(let j=1;j<k;j++)want.push({x:a.x+(b.x-a.x)*j/k,z:a.z+(b.z-a.z)*j/k,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l});
    if(i<path.length-2)want.push({x:b.x,z:b.z,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l});
  }
  const poles=[];let prev=pa,prevId=fromId;
  const sink=(p)=>{const yy=H(p.x,p.z)+TP_H-0.15;return new T.Vector3(p.x,yy,p.z);};
  for(let wi=0;wi<want.length;wi++){
    const w=want[wi];let pick=null,why='';
    for(const al of [0,-1,1,-2,2,-3,3,-4,4]){for(const la of [0,1.5,-1.5]){
      const x=w.x+w.dx*al-w.dz*la,z=w.z+w.dz*al+w.dx*la,c=sink({x,z});
      let pr=placeProblem('tpole',{x,z,rot:0},false);if(pr&&/bonhomme/.test(pr))pr='';
      if(pr){why=pr;continue;}
      if(prev.distanceTo(c)>TUBE_POLE-0.5)continue;
      if(tubeBlocker(prev,c,wi===0?own:null)){why='Une cabane est dans le chemin';continue;}
      pick={x,z,pos:c};break;}if(pick)break;}
    if(!pick)return {err:`Impossible de placer un poteau ici : ${why||'trop loin'}`};
    poles.push(pick);prev=pick.pos;
  }
  if(prev.distanceTo(pb)>TUBE_POLE)return {err:'Le dernier tronçon est trop long'};
  if(tubeBlocker(prev,pb,own))return {err:'Le tuyau traverserait une cabane'};
  const nodes=[pa].concat(poles.map(p=>p.pos),[pb]);let len=0;for(let i=0;i<nodes.length-1;i++)len+=nodes[i].distanceTo(nodes[i+1]);
  return {poles,len,cost:poles.length*TP_PRICE};
}
let LINE_PEND=null;
function lineAction(w,n){
  const sp=spoolById(w.spool);if(!sp)return;
  const from=w.from.build,key=from+'>'+n.id,plan=planLine(from,n.id);
  if(plan.err){LINE_PEND=null;toast(plan.err);return;}
  const msg=`${plan.poles.length} poteau${plan.poles.length>1?'x':''} (${plan.cost} $) · ${Math.ceil(plan.len)} m de tuyau`;
  if(plan.len>sp.len){LINE_PEND=null;toast(`Ligne trop longue : ${msg}, mais il ne reste que ${Math.floor(sp.len)} m de tuyau`);return;}
  if(S.money<plan.cost){LINE_PEND=null;toast(`Il te manque ${plan.cost-S.money} $ pour les poteaux (${msg})`);return;}
  if(!LINE_PEND||LINE_PEND.key!==key||Date.now()-LINE_PEND.t>60000){LINE_PEND={key,t:Date.now()};toast(`Trop loin ou bloqué : il faut ${msg}. Rappuie sur « Brancher le tuyau ici » pour confirmer.`);return;}
  LINE_PEND=null;
  const ids=[from];plan.poles.forEach(p=>{const b=addBuild('tpole',{x:p.x,z:p.z,rot:0});ids.push(b.id);});ids.push(n.id);
  S.money-=plan.cost;if(plan.cost)sfxCash();
  for(let i=0;i<ids.length-1;i++)S.tubes.push({id:uid(),a:ids[i],b:ids[i+1]});
  sp.len-=plan.len;setSpoolLook(sp);
  toast(`Ligne posée : ${msg} · il reste ${Math.floor(sp.len)} m`);
  P.wire={from:{build:n.id},spool:w.spool,kind:'tuyau'};
}

/* ----- Branchement : limites, traversée, appareils dans une cabane ----- */
{const _pt=plugTube;plugTube=function(n){
  const w=P.wire;if(!w)return _pt(n);
  const bad=tubeEndProblem(n.id);if(bad){toast(bad);return;}
  const f=w.from&&w.from.build;
  if(f&&f!==n.id&&!S.tubes.some(x=>(x.a===f&&x.b===n.id)||(x.b===f&&x.a===n.id))){
    const pa=tubeNodePos(f),pb=tubeNodePos(n.id);
    if(pa&&pb){
      const lim=isTPole(f)||isTPole(n.id)?TUBE_POLE:TUBE_FREE,own=[portCab(f),portCab(n.id)].filter(Boolean);
      if(pa.distanceTo(pb)>lim||tubeBlocker(pa,pb,own)){lineAction(w,n);return;}
    }
  }
  return _pt(n);};}
