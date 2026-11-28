/* Électricité : l'éolienne et les panneaux solaires (constructions du catalogue, placées sur ses terres).
   powerOf(b) donne la production en kW : l'éolienne est constante (jour et nuit), le panneau suit le soleil et les nuages.
   Les poteaux et le fil, qui relieront tout ça aux bâtiments, viennent après. */
const WIND_KW=2.0,SOLAR_KW=0.6;
const fmtKw=n=>(Math.round(n*10)/10).toFixed(1).replace('.',',')+' kW';
// Ensoleillement : 0 la nuit, 1 en plein jour sans nuages (SKY.day et SKY.cloud sont déjà adoucis par le ciel)
const sunK=()=>clamp(SKY.day*(1-0.75*SKY.cloud),0,1);
function powerOf(b){return b.k==='eolienne'?WIND_KW:b.k==='solaire'?SOLAR_KW*sunK():0;}

/* ----- Éolienne : mât de 9 m, nacelle, rotor à trois pales (le modèle regarde vers +z) ----- */
const BLADE_LEN=3.1;
function makeEolienneModel(){
  const g=new T.Group(),white=new T.MeshPhongMaterial({color:0xeeeeea,shininess:30,flatShading:true}),grey=new T.MeshPhongMaterial({color:0x9ea3a6,shininess:40,flatShading:true});
  // Mât, socle, nacelle et queue : fusionnés en un seul objet (seul le rotor bouge)
  const st=new T.Group();
  st.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.15,0.27,9,10).translate(0,4.5,0),new T.CylinderGeometry(0.55,0.6,0.25,12).translate(0,0.12,0)]),white));
  st.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.5,0.52,1.35).translate(0,9.12,-0.05),new T.BoxGeometry(0.1,0.1,1.3).translate(0,9.12,-1.3)]),grey));
  st.add(new T.Mesh(new T.BoxGeometry(0.05,0.8,0.9).translate(0,9.35,-1.8),white));   // dérive
  const con=new T.Mesh(new T.BoxGeometry(0.16,0.16,0.16),new T.MeshPhongMaterial({color:0x2b2f33,shininess:30,flatShading:true}));con.position.set(0.24,4.6,0);g.add(con);   // connecteur du fil, bas sur le mât (loin des pales)
  g.add(st);
  // Rotor : moyeu et trois pales effilées, qui tournent autour de l'axe z
  const rotor=new T.Group();rotor.position.set(0,9.12,0.78);
  rotor.add(new T.Mesh(new T.ConeGeometry(0.22,0.5,12).rotateX(Math.PI/2).translate(0,0,0.2),grey));
  const sh=new T.Shape();sh.moveTo(-0.17,0.2);sh.lineTo(0.17,0.2);sh.lineTo(0.05,BLADE_LEN);sh.lineTo(-0.05,BLADE_LEN);sh.lineTo(-0.17,0.2);
  const bl=new T.ExtrudeGeometry(sh,{depth:0.05,bevelEnabled:false});bl.translate(0,0,-0.025);
  for(let k=0;k<3;k++){const b=new T.Mesh(bl,white);b.rotation.z=k*Math.PI*2/3;b.rotation.x=0.12;rotor.add(b);}
  g.add(rotor);g.userData.rotor=rotor;
  return g;
}
function createEolienne(b,o){const g=makeEolienneModel();o.add(g);o.rotor=g.userData.rotor;o.col(b.x,b.z,0.6);}

/* ----- Panneau solaire : deux panneaux inclinés sur un support (le modèle regarde vers +z) ----- */
function makeSolaireModel(){
  const g=new T.Group(),frame=new T.MeshPhongMaterial({color:0xb8bcc0,shininess:50,flatShading:true});
  const cells=new T.MeshPhongMaterial({map:canvasTex(256,128,(c,w,h)=>{
    c.fillStyle='#14264a';c.fillRect(0,0,w,h);c.strokeStyle='#3d5a8c';c.lineWidth=1.5;
    for(let x=0;x<=w;x+=w/12){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
    for(let y=0;y<=h;y+=h/6){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    c.strokeStyle='#c9d2dc';c.lineWidth=5;c.strokeRect(1,1,w-2,h-2);c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();}),shininess:90,specular:0x6688aa,emissive:0x000000});
  const A=0.55,PW=2.3,PL=1.4,cy=0.95;
  const pan=new T.Group();pan.position.set(0,cy,0);pan.rotation.x=A;
  pan.add(new T.Mesh(new T.BoxGeometry(PW,0.06,PL),frame));
  pan.add(new T.Mesh(new T.PlaneGeometry(PW-0.08,PL-0.08).rotateX(-Math.PI/2).translate(0,0.032,0),cells));
  g.add(pan);
  // Pattes (plus hautes à l'arrière) et patins au sol
  const legs=[];[-1,1].forEach(s=>{legs.push(new T.BoxGeometry(0.07,0.58,0.07).translate(s*1.0,0.29,0.5),new T.BoxGeometry(0.07,1.32,0.07).translate(s*1.0,0.66,-0.5),new T.BoxGeometry(0.08,0.05,1.3).translate(s*1.0,0.025,0));});
  g.add(new T.Mesh(mergeGeos(legs),frame));
  const con=new T.Mesh(new T.BoxGeometry(0.14,0.14,0.14),new T.MeshPhongMaterial({color:0x2b2f33,shininess:30,flatShading:true}));con.position.set(1.0,1.2,-0.58);g.add(con);   // connecteur du fil, sur le coin arrière
  g.userData.cells=cells;
  return g;
}
function createSolaire(b,o){const g=makeSolaireModel();o.add(g);o.cells=g.userData.cells;[-0.8,0,0.8].forEach(x=>{const p=lw(b,x,0);o.col(p.x,p.z,0.45);});}

KINDS.eolienne={name:'Éolienne',art:'l\'',price:4500,icon:'🌬️',dist:5,foot:[[0,0,1.4]],model:makeEolienneModel,create:createEolienne,init:()=>({}),near:b=>b,nearR:2.6,
  desc:`Une éolienne de 9 m de haut : elle produit ${fmtKw(WIND_KW)} sans arrêt, jour et nuit. À placer sur une de tes terres.`};
KINDS.solaire={name:'Panneau solaire',art:'le',price:900,icon:'☀️',dist:3.2,foot:[[-0.8,0,0.5],[0.8,0,0.5]],model:makeSolaireModel,create:createSolaire,init:()=>({}),near:b=>b,nearR:2.2,
  desc:`Deux panneaux inclinés : jusqu'à ${fmtKw(SOLAR_KW)} en plein soleil, moins quand c'est nuageux, rien la nuit. Tourne-le vers le soleil de ton choix.`};
KIND_IDS.push('eolienne','solaire');

/* ----- Animation : le rotor tourne; les cellules brillent selon le soleil ----- */
{const _uc=updateCamp;updateCamp=function(dt){
  _uc(dt);
  const k=sunK();
  S.builds.forEach(b=>{const o=b._o;if(!o)return;
    if(b.k==='eolienne'&&o.rotor)o.rotor.rotation.z-=dt*1.5;
    else if(b.k==='solaire'&&o.cells)o.cells.emissive.setRGB(0.01+0.05*k,0.02+0.1*k,0.05+0.22*k);});
};}

/* ----- Quand on s'approche : la production du moment ----- */
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inside||S.inShack)return r;
  const e=buildNear('eolienne'),s=buildNear('solaire');
  if(e)r.info=(r.info?r.info+' · ':'')+`🌬️ Éolienne : ${fmtKw(powerOf(e))}`;
  else if(s){const k=sunK();r.info=(r.info?r.info+' · ':'')+`☀️ Panneau solaire : ${fmtKw(powerOf(s))}${k<0.02?' (pas de soleil)':''}`;}
  return r;};}
