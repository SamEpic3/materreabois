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
  g.add(mesh([new T.CylinderGeometry(0.27,0.27,0.62,12).translate(0,0.6,0),new T.CylinderGeometry(0.3,0.3,0.05,12).translate(0,0.93,0),bx(0.3,0.3,0.04,0,0.6,0.27),...legs4(0.4,0.4,0.3,0.05)],FDK));
  g.add(mesh([new T.CylinderGeometry(0.06,0.06,1.5,8).translate(0,1.68,0),new T.CylinderGeometry(0.09,0.09,0.06,8).translate(0,2.38,0)],FMT));
  const door=new T.Mesh(new T.BoxGeometry(0.24,0.2,0.02).translate(0,0.6,0.285),new T.MeshBasicMaterial({color:0x5a2a14}));g.add(door);return g;}
function shelfModel(){const g=new T.Group(),cols=[0xa8503a,0x3a6a8a,0x6a8a3a,0xc9a84a,0x7a4a8a];
  g.add(mesh([bx(0.04,1.9,0.34,-0.58,0.95,0),bx(0.04,1.9,0.34,0.58,0.95,0),bx(1.2,1.9,0.02,0,0.95,-0.16),...[0.04,0.5,0.95,1.4,1.88].map(y=>bx(1.2,0.04,0.34,0,y,0))],FW));
  let k=0;[0.52,0.97,1.42].forEach(y=>{let x=-0.5;while(x<0.45){const w=0.05+((k*7)%3)*0.02,h=0.2+((k*5)%4)*0.04;g.add(mesh([bx(w,h,0.2,x+w/2,y+h/2,0)],mat(cols[k%5])));x+=w+0.01;k++;if(k%9===0)x+=0.2;}});return g;}
function chestModel(){const g=new T.Group();g.add(mesh([bx(0.9,0.36,0.5,0,0.18,0),new T.CylinderGeometry(0.25,0.25,0.9,10,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateY(Math.PI/2).translate(0,0.36,0)],FW2));
  g.add(mesh([bx(0.06,0.5,0.52,-0.3,0.3,0),bx(0.06,0.5,0.52,0.3,0.3,0),bx(0.1,0.1,0.02,0,0.34,0.26)],FMT));return g;}
function dresserModel(){const g=new T.Group();g.add(mesh([bx(1.1,0.86,0.5,0,0.45,0),...legs4(1.0,0.42,0.04,0.05)],FW2));
  const dr=[],kn=[];[0.2,0.5,0.78].forEach(y=>{dr.push(bx(1.0,0.24,0.02,0,y+0.04,0.26));kn.push(bx(0.1,0.03,0.03,0,y+0.04,0.29));});
  g.add(mesh(dr,FW));g.add(mesh(kn,FMT));return g;}
function rugModel(){const g=new T.Group(),t=canvasTex(128,96,(c,w,h)=>{c.fillStyle='#7a2f2a';c.fillRect(0,0,w,h);c.fillStyle='#d9c79a';c.fillRect(6,6,w-12,h-12);c.fillStyle='#7a2f2a';c.fillRect(12,12,w-24,h-24);
  c.fillStyle='#2f4a3a';for(let i=0;i<5;i++)c.fillRect(18+i*20,18,10,h-36);});
  const m=new T.Mesh(new T.PlaneGeometry(2.0,1.4).rotateX(-Math.PI/2).translate(0,0.015,0),new T.MeshPhongMaterial({map:t,shininess:2}));m.receiveShadow=true;g.add(m);return g;}
function lampModel(){const g=new T.Group(),shade=new T.MeshPhongMaterial({color:0xe8d9a8,emissive:0x000000,flatShading:true});
  g.add(mesh([new T.CylinderGeometry(0.16,0.18,0.04,10).translate(0,0.02,0),new T.CylinderGeometry(0.025,0.025,1.35,6).translate(0,0.7,0)],FDK));
  const sh=new T.Mesh(new T.CylinderGeometry(0.14,0.24,0.3,10,1,true).translate(0,1.5,0),shade);shade.side=T.DoubleSide;g.add(sh);
  const sp=new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));sp.scale.setScalar(1.8);sp.position.set(0,1.5,0);g.add(sp);
  g.userData.shade=shade;g.userData.glow=sp;return g;}

const FURN={
  lit:{name:'Lit simple',icon:'🛏️',price:180,model:()=>bedModel(1.0,0x8a3a32),circ:[[0,-0.75,0.5],[0,0,0.5],[0,0.75,0.5]],desc:'Un lit en bois avec une couverture rouge.'},
  litdouble:{name:'Grand lit',icon:'🛌',price:320,model:()=>bedModel(1.6,0x4a6a8a),circ:[[-0.4,-0.75,0.45],[0.4,-0.75,0.45],[-0.4,0,0.45],[0.4,0,0.45],[-0.4,0.75,0.45],[0.4,0.75,0.45]],desc:'Un lit double avec une courtepointe bleue.'},
  table:{name:'Table',icon:'🪑',price:140,model:tableModel,circ:[[-0.4,0,0.42],[0.4,0,0.42]],desc:'Une table en bois pour quatre.'},
  chaise:{name:'Chaise',icon:'🪑',price:45,model:chairModel,circ:[[0,0,0.24]],desc:'Une chaise de bois à dossier.'},
  fauteuil:{name:'Fauteuil',icon:'🛋️',price:210,model:armchairModel,circ:[[0,0,0.42]],desc:'Un gros fauteuil rembourré.'},
  poele:{name:'Poêle à bois',icon:'🔥',price:420,model:stoveModel,circ:[[0,0,0.36]],desc:'Un poêle en fonte avec son tuyau (décoratif pour l\'instant).'},
  etagere:{name:'Étagère',icon:'📚',price:130,model:shelfModel,circ:[[-0.4,0,0.26],[0,0,0.26],[0.4,0,0.26]],desc:'Une étagère garnie de livres.'},
  coffre:{name:'Coffre',icon:'🧰',price:95,model:chestModel,circ:[[-0.22,0,0.3],[0.22,0,0.3]],desc:'Un coffre de bois cerclé de fer.'},
  commode:{name:'Commode',icon:'🗄️',price:160,model:dresserModel,circ:[[-0.3,0,0.3],[0.3,0,0.3]],desc:'Une commode à trois tiroirs.'},
  tapis:{name:'Tapis',icon:'🟥',price:70,model:rugModel,circ:[],desc:'Un tapis tressé : on marche dessus et on peut y poser des meubles.'},
  lampe:{name:'Lampe sur pied',icon:'💡',price:85,model:lampModel,circ:[[0,0,0.2]],desc:'Une lampe qui s\'allume le soir si la cabane est branchée (0,05 kW).'}
};
const FURN_IDS=Object.keys(FURN);
const LAMP_KW=0.05;
const furnRad=k=>FURN[k].circ.reduce((m,c)=>Math.max(m,Math.hypot(c[0],c[1])+c[2]),0.3);
const cabOf=id=>S.builds.find(b=>b.id===id&&b._o);
const curCab=()=>S.inShack&&KINDS[S.inShack.k]&&KINDS[S.inShack.k].cabinKw?S.inShack:null;
function lampLoad(b){return SKY.day<0.55?S.furn.filter(f=>f.cab===b.id&&f.k==='lampe').length*LAMP_KW:0;}

/* ----- Affichage des meubles posés ----- */
function furnWorld(b,f){const p=lw(b,f.x,f.z);return {x:p.x,z:p.z,y:H(p.x,p.z)+0.08,ry:(b.rot||0)+f.rot};}
function spawnFurn(f){f._m=FURN[f.k].model();f._m.visible=false;shadows(f._m);scene.add(f._m);f._cols=[];f._sig='';}
function dropFurn(f){if(f._m){scene.remove(f._m);f._m=null;}(f._cols||[]).forEach(removeCol);f._cols=[];}
function updateFurn(){
  for(let i=S.furn.length-1;i>=0;i--){
    const f=S.furn[i];if(!FURN[f.k]){S.furn.splice(i,1);continue;}
    const b=cabOf(f.cab),exists=S.builds.some(x=>x.id===f.cab);
    if(!f._m)spawnFurn(f);
    if(!exists){f._gone=(f._gone||0)+1;if(f._gone>300){dropFurn(f);S.furn.splice(i,1);continue;}f._m.visible=false;continue;}
    f._gone=0;
    if(!b){f._m.visible=false;(f._cols||[]).forEach(removeCol);f._cols=[];f._sig='';continue;}   // la cabane est en train d'être déplacée
    const w=furnWorld(b,f),sig=w.x.toFixed(2)+w.z.toFixed(2)+w.ry.toFixed(2);
    f._m.visible=!(P.furn&&P.furn.moving===f);
    if(f._sig!==sig){
      f._m.position.set(w.x,w.y,w.z);f._m.rotation.y=w.ry;f._sig=sig;
      (f._cols||[]).forEach(removeCol);f._cols=[];
      if(!(P.furn&&P.furn.moving===f))FURN[f.k].circ.forEach(([cx,cz,r])=>{const c=Math.cos(w.ry),s=Math.sin(w.ry);f._cols.push(addCol(w.x+c*cx+s*cz,w.z-s*cx+c*cz,r));});
    }
    if(f.k==='lampe'){const lit=SKY.day<0.55&&b&&ELEC.nets.get(b.id)&&ELEC.nets.get(b.id).powered;f._lk=(f._lk||0)+((lit?1:0)-(f._lk||0))*0.1;
      f._m.userData.glow.material.opacity=0.85*f._lk;f._m.userData.shade.emissive.setRGB(0.5*f._lk,0.4*f._lk,0.15*f._lk);}
  }
}

/* ----- Placement : le meuble suit le joueur, dans les limites de la cabane ----- */
function usableHalf(b){const kd=KINDS[b.k];return [(kd.camW||kd.rect[0])-0.32,kd.rect[1]-0.32];}
function startFurn(k,moving){
  const b=curCab();if(!b)return;
  closeProjects();
  const g=FURN[k].model();g.traverse(o=>{if(o.isMesh){o.material=ghostOk;o.castShadow=false;o.renderOrder=30;}if(o.isSprite)o.visible=false;});scene.add(g);
  if(moving){(moving._cols||[]).forEach(removeCol);moving._cols=[];}
  P.furn={k,ghost:g,cab:b,rot:moving?moving.rot:0,x:moving?moving.x:0,z:moving?moving.z:0,ok:false,why:'',moving:moving||null};
  toast('Marche pour placer le meuble · ⟲ ⟳ pour le tourner · « Poser ici » pour le fixer');
}
function cancelFurn(msg){const p=P.furn;if(!p)return;scene.remove(p.ghost);if(p.moving)p.moving._sig='';P.furn=null;if(msg)toast(msg);}
function furnProblem(p){
  const b=p.cab,[hw,hd]=usableHalf(b),kd=KINDS[b.k],c=Math.cos(p.rot),s=Math.sin(p.rot),door=[kd.doorX||0,kd.rect[1]-1.0];
  const circ=FURN[p.k].circ.map(([x,z,r])=>[p.x+c*x+s*z,p.z-s*x+c*z,r]);
  for(const [x,z,r] of circ){
    if(Math.abs(x)+r>hw+0.01||Math.abs(z)+r>hd+0.01)return 'Pas dans le mur';
    if(Math.hypot(x-door[0],z-door[1])<r+0.85)return 'Libère le passage devant la porte';
    for(const f of S.furn){if(f===p.moving||f.cab!==b.id)continue;const fc=Math.cos(f.rot),fs=Math.sin(f.rot);
      for(const [fx,fz,fr] of FURN[f.k].circ){const ox=f.x+fc*fx+fs*fz,oz=f.z-fs*fx+fc*fz;if(Math.hypot(x-ox,z-oz)<r+fr-0.04)return 'Il y a déjà un meuble ici';}}
    const w=lw(b,x,z);if(Math.hypot(P.x-w.x,P.z-w.z)<r+0.3)return 'Ton bonhomme est dans le chemin';
  }
  if(!circ.length&&S.furn.some(f=>f!==p.moving&&f.cab===b.id&&f.k==='tapis'&&Math.hypot(f.x-p.x,f.z-p.z)<0.7))return 'Il y a déjà un tapis ici';
  return '';
}
function stepFurn(dt){
  const p=P.furn;if(!p)return;
  const b=curCab();if(!b||b!==p.cab||!b._o||S.mode!=='foot'){cancelFurn('Placement annulé');return;}
  const d=((keys.KeyR||placeK.r)?-1:0)+((keys.KeyF||placeK.l)?1:0);
  if(d)p.rot=wrapAng(p.rot+d*(keys.ShiftLeft||keys.ShiftRight?0.4:1.6)*dt);
  else{const q=Math.round(p.rot/(Math.PI/2))*(Math.PI/2);if(Math.abs(wrapAng(p.rot-q))<0.05)p.rot=wrapAng(q);}   // s'aligne sur les murs quand on est tout près
  // Position : devant le joueur, puis repoussée à l'intérieur des murs
  const R=furnRad(p.k),dist=0.8+R,wx=P.x+Math.sin(P.rot)*dist,wz=P.z+Math.cos(P.rot)*dist,cs=Math.cos(b.rot||0),sn=Math.sin(b.rot||0),dx=wx-b.x,dz=wz-b.z;
  p.x=cs*dx-sn*dz;p.z=sn*dx+cs*dz;
  const [hw,hd]=usableHalf(b),c=Math.cos(p.rot),s=Math.sin(p.rot),circ=FURN[p.k].circ;
  for(let it=0;it<2;it++)circ.forEach(([x,z,r])=>{const cx=p.x+c*x+s*z,cz=p.z-s*x+c*z;
    if(cx>hw-r)p.x-=cx-(hw-r);if(cx<-hw+r)p.x+=-hw+r-cx;if(cz>hd-r)p.z-=cz-(hd-r);if(cz<-hd+r)p.z+=-hd+r-cz;});
  p.why=furnProblem(p);p.ok=!p.why;
  const w=furnWorld(b,p);p.ghost.position.set(w.x,w.y,w.z);p.ghost.rotation.y=w.ry;
  const m=p.ok?ghostOk:ghostBad;p.ghost.traverse(o=>{if(o.isMesh&&o.material!==m)o.material=m;});
}
function confirmFurn(){
  const p=P.furn;if(!p)return;
  if(!p.ok){toast(p.why||'Impossible ici');return;}
  const price=FURN[p.k].price;
  if(p.moving){Object.assign(p.moving,{x:p.x,z:p.z,rot:p.rot,_sig:''});toast(`${FURN[p.k].icon} ${FURN[p.k].name} : déplacé`);}
  else{if(S.money<price){toast(`Il te manque ${price-S.money} $`);return;}S.money-=price;sfxCash();S.furn.push({id:uid(),cab:p.cab.id,k:p.k,x:p.x,z:p.z,rot:p.rot});toast(`${FURN[p.k].icon} ${FURN[p.k].name} : installé !`);}
  scene.remove(p.ghost);P.furn=null;
}
function sellFurn(f){const v=Math.floor(FURN[f.k].price/2);dropFurn(f);const i=S.furn.indexOf(f);if(i>=0)S.furn.splice(i,1);S.money+=v;toast(`${FURN[f.k].icon} ${FURN[f.k].name} vendu : +${v} $`);}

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
      row(FURN[f.k].icon,FURN[f.k].name+n,`vaut ${Math.floor(FURN[f.k].price/2)} $`,'',[['Déplacer',false,()=>startFurn(f.k,f)],['Vendre',false,()=>{sellFurn(f);renderProjects();}]]);});}
  sec('À acheter');
  FURN_IDS.forEach(k=>{const F=FURN[k];row(F.icon,F.name,F.price+' $',F.desc,[['Placer',S.money<F.price,()=>{if(S.money>=F.price)startFurn(k);}]]);});
};}

/* ----- Boutons, interface, boucle ----- */
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot')return r;
  if(P.furn){const p=P.furn;
    r.act={label:p.ok?'Poser ici':'Impossible ici',fn:confirmFurn};r.act2={label:'Annuler',fn:()=>cancelFurn('Placement annulé')};
    r.info=`${FURN[p.k].icon} ${FURN[p.k].name} : ${p.ok?'tout est beau':p.why}`;return r;}
  if(S.inShack&&curCab()&&!r.act)r.act={label:'🛋️ Meubles',fn:openFurn};
  return r;};}
{const _hud=updateHUD;updateHUD=function(){_hud();$('placeBtns').classList.toggle('hidden',!(isTouch&&(S.mode==='place'||P.furn)));};}
{const _uc=updateCamp;updateCamp=function(dt){_uc(dt);updateFurn();stepFurn(dt);};}

/* ----- Réseau : les lampes comptent dans la consommation ----- */
/* ----- Sauvegarde et multijoueur ----- */
{const _fs=flatSnapshot;flatSnapshot=function(){const f=_fs();f.furn=S.furn.map(m=>({id:m.id,cab:m.cab,k:m.k,x:r3(m.x),z:r3(m.z),rot:r3(m.rot)}));return f;};}
function loadFurn(d){S.furn.slice().forEach(dropFurn);S.furn.length=0;(d.furn||[]).forEach(m=>{if(FURN[m.k])S.furn.push({id:m.id,cab:m.cab,k:m.k,x:m.x,z:m.z,rot:m.rot});});}
COLS.push({c:'mb',items:()=>S.furn.map(m=>[m.id,m]),key:m=>`${m.cab}|${m.k}|${rd(m.x,50)},${rd(m.z,50)},${rd(m.rot,50)}`,ser:m=>({cab:m.cab,k:m.k,x:rd(m.x,1000),z:rd(m.z,1000),rot:rd(m.rot,1000)}),
  set:(id,d)=>{if(!FURN[d.k])return;const f=S.furn.find(m=>m.id===id);if(f){Object.assign(f,{cab:d.cab,x:d.x,z:d.z,rot:d.rot});f._sig='';}else S.furn.push({id,cab:d.cab,k:d.k,x:d.x,z:d.z,rot:d.rot});},
  del:id=>{const i=S.furn.findIndex(m=>m.id===id);if(i>=0){dropFurn(S.furn[i]);S.furn.splice(i,1);}},get:id=>S.furn.find(m=>m.id===id)});
