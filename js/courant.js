/* Le courant : réseaux de fils, accumulateurs, mât de la cabane et éclairage extérieur (première charge électrique).
   Un réseau = des prises reliées par des fils. Il produit (éolienne, panneaux), stocke (accumulateurs) et alimente la cabane.
   Énergie : 1 kW pendant 60 s de jeu = 1 kWh (c'est l'unité du jeu, pas celle du vrai monde). */
const HOUR_S=60,BATT_KWH=10,BATT_PRICE=700,MAST_PRICE=450,LIGHT_PRICE=600,LIGHT_KW=0.5;
const fmtK=n=>(Math.round(n*10)/10).toFixed(1).replace('.',',');

/* ----- Accumulateur : un gros bloc de batteries avec un voyant ----- */
SOCK.batterie=[0.5,1.77,0.22];SOCK_KINDS.push('batterie');
function makeBatterieModel(){
  const g=new T.Group(),body=new T.MeshPhongMaterial({color:0x2f4a3a,shininess:25,flatShading:true}),dark=new T.MeshPhongMaterial({color:0x23272b,shininess:20,flatShading:true}),
        metal=new T.MeshPhongMaterial({color:0x9a9fa3,shininess:50,flatShading:true}),wood=new T.MeshPhongMaterial({color:0x7a5a3a,flatShading:true,shininess:4});
  // Structure de bois : quatre pattes, traverses et plateau (le bloc est en hauteur, à l'abri de la neige et de l'eau)
  const SY=0.8,st=[];[-0.6,0.6].forEach(x=>[-0.33,0.33].forEach(z=>st.push(new T.BoxGeometry(0.1,SY,0.1).translate(x,SY/2,z))));
  [-0.33,0.33].forEach(z=>st.push(new T.BoxGeometry(1.3,0.06,0.05).translate(0,0.3,z)));
  [-0.6,0.6].forEach(x=>st.push(new T.BoxGeometry(0.05,0.06,0.66).translate(x,0.3,0)));
  st.push(new T.BoxGeometry(1.6,0.07,0.9).translate(0,SY+0.035,0));
  g.add(new T.Mesh(mergeGeos(st),wood));
  const top=new T.Group();top.position.y=SY+0.07;g.add(top);
  top.add(new T.Mesh(new T.BoxGeometry(1.3,0.8,0.7).translate(0,0.4,0),body));
  top.add(new T.Mesh(mergeGeos([new T.BoxGeometry(1.34,0.08,0.74).translate(0,0.84,0),new T.BoxGeometry(0.12,0.06,0.12).translate(-0.4,0.9,0.22),new T.BoxGeometry(0.12,0.06,0.12).translate(-0.4,0.9,-0.2)]),dark));
  top.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.5,0.06,0.04).translate(-0.3,0.5,0.355),new T.BoxGeometry(0.04,0.06,0.5).translate(0.655,0.5,0)]),metal));
  const led=new T.Mesh(new T.BoxGeometry(0.5,0.07,0.02),new T.MeshBasicMaterial({color:0x2a2a2a}));led.position.set(0.1,0.68,0.36);top.add(led);g.userData.led=led;
  const con=new T.Mesh(new T.BoxGeometry(0.14,0.14,0.14),dark);con.position.set(0.5,0.9,0.22);top.add(con);
  return g;
}
KINDS.batterie={name:'Accumulateur',art:'l\'',price:BATT_PRICE,icon:'🔋',dist:2.4,foot:[[-0.3,0,0.45],[0.3,0,0.45]],model:makeBatterieModel,
  create:(b,o)=>{const g=makeBatterieModel();o.add(g);o.led=g.userData.led;[-0.3,0.3].forEach(x=>{const p=lw(b,x,0);o.col(p.x,p.z,0.4);});},
  init:()=>({kwh:0}),near:b=>b,nearR:2.2,
  desc:`Stocke ${BATT_KWH} kWh : il se charge quand le réseau produit plus qu'il ne consomme, et fournit le courant la nuit ou sans vent. À relier au fil.`};
KIND_IDS.push('batterie');

/* ----- Réseaux : on regroupe les prises reliées par des fils ----- */
const ELEC={nets:new Map(),cab:null,t:0};
function computeNets(){
  const nodes=S.builds.filter(b=>b._o&&SOCK_KINDS.includes(b.k)),cn=cabNode();if(cn)nodes.push(cn);
  const par=new Map();nodes.forEach(n=>par.set(n.id,n.id));
  const find=x=>{while(par.get(x)!==x){par.set(x,par.get(par.get(x)));x=par.get(x);}return x;};
  S.wires.forEach(w=>{if(par.has(w.a)&&par.has(w.b))par.set(find(w.a),find(w.b));});
  const comps=new Map();
  nodes.forEach(n=>{const r=find(n.id);let c=comps.get(r);if(!c){c={prod:0,stored:0,cap:0,batts:[],cabins:[],load:0,cab:false,n:0};comps.set(r,c);}
    c.n++;if(n.k==='eolienne'||n.k==='solaire')c.prod+=powerOf(n);else if(n.k==='batterie'){c.batts.push(n);c.cap+=BATT_KWH;c.stored+=n.kwh||0;}else if(n.k==='cabane')c.cab=true;else if(KINDS[n.k]&&KINDS[n.k].cabinKw)c.cabins.push(n);});
  ELEC.nets=new Map();nodes.forEach(n=>ELEC.nets.set(n.id,comps.get(find(n.id))));
  ELEC.cab=cn?ELEC.nets.get('cabane'):null;
  return comps;
}
function wantLights(){
  if(!S.camp.eclairage)return false;
  const m=S.camp.eclMode||'auto';
  return m==='on'||(m==='auto'&&SKY.day<0.55);
}
const lightsOn=()=>!!(wantLights()&&ELEC.cab&&ELEC.cab.powered);
function stepNets(dt){
  const comps=computeNets(),host=leadsWorld();
  comps.forEach(c=>{
    c.load=(c.cab&&wantLights()?LIGHT_KW:0)+c.cabins.reduce((t,b)=>t+(cabWants(b)?KINDS[b.k].cabinKw:0),0);
    c.powered=c.load===0?(c.prod>0||c.stored>0.01):(c.prod>=c.load-1e-6||c.stored>0.01);
    if(!host||dt<=0)return;
    let e=(c.prod-c.load)*dt/HOUR_S;
    if(e>0)c.batts.forEach(b=>{const t=Math.min(e,BATT_KWH-(b.kwh||0));b.kwh=(b.kwh||0)+t;e-=t;});
    else if(e<0){let need=-e;c.batts.forEach(b=>{const t=Math.min(need,b.kwh||0);b.kwh=(b.kwh||0)-t;need-=t;});}
  });
}

/* ----- Mât électrique de la cabane (projet du camp) ----- */
function buildMat(){
  // Mât sur le faîte du toit : tuyau d'acier, platine, deux jambes de force, petite traverse et connecteur
  const x=CABIN.x+MAST.lx,z=CABIN.z+MAST.lz,g=new T.Group(),steel=new T.MeshPhongMaterial({color:0x9aa0a4,shininess:50,flatShading:true}),dark=new T.MeshPhongMaterial({color:0x23272b,shininess:20,flatShading:true});
  const top=MAST_TOP-6.0,base=6.0-0.1;
  g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.05,0.06,top+0.1,8).translate(0,base+(top+0.1)/2,0),new T.BoxGeometry(0.5,0.05,0.5).translate(0,base+0.03,0),
    new T.BoxGeometry(0.04,1.0,0.04).rotateX(0.55).translate(0,base+0.5,0.28),new T.BoxGeometry(0.04,1.0,0.04).rotateX(-0.55).translate(0,base+0.5,-0.28),
    new T.BoxGeometry(0.9,0.05,0.05).translate(0,MAST_TOP+0.2,0)]),steel));
  const con=new T.Mesh(new T.BoxGeometry(0.16,0.16,0.16),dark);con.position.set(0,MAST_TOP,0);g.add(con);
  g.position.set(x,CAMP_H,z);shadows(g);scene.add(g);camp3d.mat=true;
}
BUILD.mat=buildMat;
UPGRADES.push({id:'mat',name:'Mât électrique',price:MAST_PRICE,icon:'🔌',desc:'Un mât sur le toit de la cabane. Pour y brancher le fil, approche-toi de la cabane et appuie sur le bouton.'});

/* ----- Éclairage extérieur (première charge électrique) ----- */
const campLight=new T.PointLight(0xffd9a0,0,16,2);campLight.position.set(CABIN.x+CAB_DOOR_X,CAMP_H+2.9,CABIN.z+CAB_D/2+2.6);scene.add(campLight);
const LAMP_GLASS=new T.MeshBasicMaterial({color:0x6a6450});
const GLOW_TEX=canvasTex(64,64,(c,w,h)=>{const gr=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,236,180,1)');gr.addColorStop(0.35,'rgba(255,214,130,0.45)');gr.addColorStop(1,'rgba(255,200,100,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);});
const lampGlows=[];
function buildEclairage(){
  const dark=new T.MeshPhongMaterial({color:0x23272b,shininess:20,flatShading:true}),f=CAB_D/2+0.12,sd=CAB_W/2+0.12;
  const spots=[[0.5,f,0],[4.4,f,0],[sd,1.4,Math.PI/2],[-1.0,-f,Math.PI]];   // [x,z,orientation] ou [x, z, orientation] dans le repère de la cabane
  const g=new T.Group();
  spots.forEach(([a,b,rot],i)=>{
    const lamp=new T.Group(),front=i<2||i===3,x=i===2?a:a,z=i===2?b:b;
    lamp.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.06,0.06,0.2).translate(0,0.18,0.1),new T.ConeGeometry(0.15,0.1,8).translate(0,0.33,0.2),new T.CylinderGeometry(0.1,0.1,0.04,8).translate(0,-0.03,0.2)]),dark));
    lamp.add(new T.Mesh(new T.CylinderGeometry(0.1,0.1,0.22,8).translate(0,0.15,0.2),LAMP_GLASS));
    const px=i===2?sd:a,pz=i===2?b:(i===3?-f:f);lamp.position.set(px,2.35,pz);lamp.rotation.y=rot;g.add(lamp);
    const sp=new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));
    sp.scale.setScalar(2.2);const off=new T.Vector3(Math.sin(rot)*0.45,2.5,Math.cos(rot)*0.45);sp.position.set(px+off.x,off.y,pz+off.z);g.add(sp);lampGlows.push(sp);
  });
  g.position.set(CABIN.x,CAMP_H,CABIN.z);scene.add(g);camp3d.eclairage=true;
}
BUILD.eclairage=buildEclairage;
UPGRADES.push({id:'eclairage',name:'Éclairage extérieur',price:LIGHT_PRICE,icon:'💡',desc:`Quatre lanternes autour de la cabane (${fmtK(LIGHT_KW)} kW). Réglage fermé, ouvert ou auto (selon l'heure) dans ce menu. Demande le mât et du courant.`});

/* ----- Boucle : réseaux, voyants, lumières ----- */
let litK=0;
{const _uc=updateCamp;updateCamp=function(dt){
  _uc(dt);
  stepNets(dt);
  S.builds.forEach(b=>{if(b.k==='batterie'&&b._o&&b._o.led){const k=clamp((b.kwh||0)/BATT_KWH,0,1);b._o.led.material.color.setRGB(k<0.15?0.9:0.2*(1-k),k<0.15?0.15:0.4+0.6*k,0.1);}});
  const target=lightsOn()?1:0;litK+=(target-litK)*Math.min(1,dt*3);
  if(S.camp.eclairage){LAMP_GLASS.color.setRGB(0.42+0.58*litK,0.39+0.55*litK,0.31+0.3*litK);lampGlows.forEach(s=>{s.material.opacity=0.9*litK;});campLight.intensity=1.3*litK;}
};}

/* ----- Infos en s'approchant ----- */
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inside||S.inShack)return r;
  const sk=nearSocket();if(!sk||P.wire)return r;
  const c=ELEC.nets.get(sk.id),add=t=>{r.info=(r.info?r.info+' · ':'')+t;};
  if(sk.k==='batterie')add(`🔋 Accumulateur : ${fmtK(sk.kwh||0)} / ${BATT_KWH} kWh`);
  else if(sk.k==='cabane'&&c)add(`⚡ Cabane branchée · ${fmtK(c.prod)} kW produits`+(c.cap?` · batteries ${fmtK(c.stored)}/${fmtK(c.cap)} kWh`:''));
  else if(sk.k==='cabane')add('⚡ Mât de la cabane : pas encore branché');
  return r;};}

/* ----- Réglage de l'éclairage dans « Projets du camp » ----- */
{const _rp=renderProjects;renderProjects=function(){
  _rp();
  if(PROJ_MODE==='cat'||!S.camp.eclairage)return;
  const L=$('projList'),h=document.createElement('div');h.className='shopSec';h.textContent='Éclairage extérieur';L.appendChild(h);
  const c=ELEC.cab,d=document.createElement('div');d.className='item';
  const st=!S.camp.mat?'Il manque le mât électrique.':!c?'La cabane n\'est pas encore reliée à une source de courant.':
    `Réseau : ${fmtK(c.prod)} kW produits`+(c.cap?` · batteries ${fmtK(c.stored)} / ${fmtK(c.cap)} kWh`:'')+(lightsOn()?` · lumières allumées (${fmtK(LIGHT_KW)} kW)`:wantLights()?' · lumières demandées mais plus de courant !':' · lumières éteintes');
  d.innerHTML=`<div class="thumb emoji">💡</div><div class="txt"><b>Réglage des lumières</b><p>Fermé, ouvert, ou auto : allumées le soir et la nuit.</p><p class="stats">${st}</p></div>`;
  const bar=document.createElement('div');bar.className='shopTabs';
  [['off','Fermé'],['on','Ouvert'],['auto','Auto']].forEach(([m,t])=>{const b=document.createElement('button');const act=(S.camp.eclMode||'auto')===m;b.className='shopTab'+(act?' on':'');if(!act){b.style.opacity='0.45';b.style.filter='grayscale(1)';}b.textContent=t;b.onclick=()=>{S.camp.eclMode=m;renderProjects();};bar.appendChild(b);});
  d.appendChild(bar);L.appendChild(d);};}
