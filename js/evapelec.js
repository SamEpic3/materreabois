/* Évaporateur électrique : même raccords et même robinet que l'évaporateur au bois, mais plus gros, plus rapide, sans bois.
   Il chauffe seulement quand il contient du liquide et qu'il est relié au réseau (prise sur le boîtier de commande).
   Le courant manque ? Il ralentit proportionnellement (les pompes et l'osmose passent avant lui). */
const EVELEC={cap:600,rate:8,kw:6,price:12000};   // 600 L, bout 8× plus vite que la bouilloire (2,3× le bois), 6 kW
const isEvapSolo=b=>!!b&&(b.k==='evaporateur'||b.k==='evapelec');
function makeEvapElecModel(){
  const g=new T.Group(),core=makeEvapoCore();
  const inox=new T.MeshPhongMaterial({color:0xd3d8dc,shininess:110,specular:0xaaaaaa,flatShading:true}),dk=mat(0x2b2f33),
        blue=new T.MeshPhongMaterial({color:0x2f6fd0,flatShading:true}),brass=new T.MeshPhongMaterial({color:0xd4a017,shininess:60});
  core.children[0].material=inox;             // corps en acier inoxydable (au lieu des briques)
  core.children[2].visible=false;             // plus de porte de foyer
  core.children[4].material=dk;               // pieds du réservoir en acier
  // hotte à vapeur au-dessus des casseroles et conduit
  core.add(new T.Mesh(mergeGeos([new T.BoxGeometry(1.4,0.3,3.3).translate(0,2.1,-0.7),new T.BoxGeometry(1.46,0.05,3.36).translate(0,1.93,-0.7),
    ...[[0.66,0.9],[-0.66,0.9],[0.66,-2.3],[-0.66,-2.3]].map(([x,z])=>new T.BoxGeometry(0.04,0.9,0.04).translate(x,1.48,z)),
    new T.CylinderGeometry(0.22,0.26,1.1,14).translate(0,2.8,-0.7),new T.CylinderGeometry(0.3,0.22,0.16,14).translate(0,3.43,-0.7)]),inox));
  // boîtier de commande sur le côté (+x) : écran et voyant
  core.add(new T.Mesh(new T.BoxGeometry(0.22,0.7,0.5).translate(0.69,0.55,0.35),dk));
  core.add(new T.Mesh(mergeGeos([new T.PlaneGeometry(0.28,0.18).rotateY(Math.PI/2).translate(0.805,0.68,0.35),new T.PlaneGeometry(0.18,0.1).rotateY(Math.PI/2).translate(0.805,0.46,0.35)]),new T.MeshBasicMaterial({color:0x6fd6ff})));
  // raccord de tuyau (réservoir, côté -x) et robinet de sirop (devant à droite) : mêmes positions que l'évaporateur au bois
  core.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.07,0.07,0.4,10).rotateZ(Math.PI/2).translate(-2.17,1.4,-1.6),new T.CylinderGeometry(0.1,0.1,0.06,12).rotateZ(Math.PI/2).translate(-2.32,1.4,-1.6)]),blue));
  core.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.045,0.045,0.3,10).rotateX(Math.PI/2).translate(0.42,0.76,0.88),new T.BoxGeometry(0.22,0.05,0.05).translate(0.42,0.86,0.9),new T.SphereGeometry(0.07,8,6).translate(0.42,0.76,0.76)]),brass));
  core.position.z=ESHIFT;g.add(core);g.userData.core=core;g.scale.setScalar(ES);return g;
}
function createEvapElec(b,o){
  const g=makeEvapElecModel(),core=g.userData.core;
  const liquid=new T.Mesh(mergeGeos([new T.BoxGeometry(1.18,0.03,1.18).translate(0,0.98,0.15),new T.BoxGeometry(1.18,0.03,1.62).translate(0,0.98,-1.4)]),new T.MeshBasicMaterial({color:SAP_COL}));liquid.visible=false;core.add(liquid);
  // éléments chauffants qui rougeoient entre le corps et les casseroles + voyant du boîtier
  const fl=new T.Group();fl.visible=false;core.add(fl);
  const glow=new T.Mesh(new T.BoxGeometry(1.2,0.04,3.02),new T.MeshBasicMaterial({color:0xff5a1a}));glow.position.set(0,0.875,-0.65);fl.add(glow);   // positionné par position (updateSugar anime l'échelle en y des enfants de fl : sinon la bande monte et descend)
  const led=new T.Mesh(new T.SphereGeometry(0.035,8,6).translate(0.805,0.8,0.35),new T.MeshBasicMaterial({color:0x2a2a2a}));core.add(led);
  o.add(g);o.liquid=liquid;o.fl=fl;o.led=led;
  [-1.9,-1.2,-0.5,0.2].forEach(z=>{const p=lw(b,0,(z+ESHIFT)*ES);o.col(p.x,p.z,0.62*ES);});
  {const p=lw(b,-1.55*ES,(-1.6+ESHIFT)*ES);o.col(p.x,p.z,0.45*ES);}
}
KINDS.evapelec={name:'Évaporateur électrique',art:'l\'',price:EVELEC.price,icon:'⚡',dist:4.8,foot:KINDS.evaporateur.foot,model:makeEvapElecModel,create:createEvapElec,
  init:()=>({fuel:0,sap:0,syrup:0}),near:KINDS.evaporateur.near,nearR:1.8,
  desc:`Évaporateur en acier inoxydable : ${EVELEC.cap} L d'eau d'érable, ${EVELEC.rate} fois plus rapide que la bouilloire, sans bois. Consomme ${EVELEC.kw} kW quand il chauffe (relie sa prise au réseau); si le courant manque, il ralentit. Relie-le par un tuyau à la cuve.`};
KIND_IDS.push('evapelec');
SOCK.evapelec=[0.8*ES,0.95*ES,(0.35+ESHIFT)*ES];SOCK_KINDS.push('evapelec');
TUBE_PORT.evapelec=TUBE_PORT.evaporateur;
CAT_GROUPS.find(g=>g[0]==='Érablière')[2].push('evapelec');

// État électrique : part de la puissance reçue (0 à 1) et texte
const evElecRatio=b=>{const n=ELEC.nets.get(b.id);return n&&n.evRatio!==undefined?n.evRatio:0;};
const evElecTxt=b=>{const k=evElecRatio(b),n=ELEC.nets.get(b.id);
  if(!n)return 'pas reliée au courant';if(b.sap<=0.05)return 'en attente (vide)';
  return k>=0.995?`en chauffe · ${EVELEC.kw} kW`:k>0.005?`courant faible : ${Math.round(k*100)} % de la puissance`:'sans courant';};
{const _u=updateSugar;updateSugar=function(dt){_u(dt);
  S.builds.forEach(b=>{if(b.k!=='evapelec'||!b._o||!b._o.led)return;const k=evElecRatio(b),run=b.sap>0.05;
    b._o.led.material.color.setHex(!ELEC.nets.get(b.id)?0x3a3a3a:!run?0x2f8f2f:k>=0.995?0x39ff6a:k>0.005?0xffb02e:0xff3b3b);});
};}
