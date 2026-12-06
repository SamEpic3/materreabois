/* L'héliport et l'hélicoptère : deux plateformes en béton à l'est de l'aire de stationnement, une guérite pour acheter.
   Pilotage simple : « Gaz + » monte, « Gaz − » descend, le joystick avance / recule et tourne. Sans commande, il flotte sur place.
   Il ne se pose que doucement, s'arrête avant les arbres et ne peut pas s'écraser. */
const HELI_PRICE=45000;

const CAB=[[1.95,0.18,0.5,1.15],[1.7,0.52,0.32,1.6],[1.0,0.82,0.22,2.05],[0.0,0.88,0.2,2.15],[-1.0,0.8,0.26,2.1],[-1.9,0.55,0.45,1.82],[-2.5,0.26,0.95,1.5]];
// Zones vitrées (le corps est découpé là, pour voir l'intérieur)
function HELI_WIN(x,y,z,yc,hh){
  if(z>1.85||z<-1.3||y<yc+0.12*hh)return false;
  if(z>0.95&&y>yc+hh*0.78&&Math.abs(x)<0.25)return z>1.2;
  if(z<0.95&&y>yc+hh*0.8&&Math.abs(x)<0.45)return false;
  if(Math.abs(x)>0.3&&(Math.abs(z-0.62)<0.09||Math.abs(z+0.32)<0.09))return false;
  if(z<-0.32&&Math.abs(x)<0.3)return false;
  return true;
}
const HELI_K=1.3;
const HELI_GEO=(()=>{
  const S=shaper(),{add,prism,box,rod,bar}=S;
  // Cabine : bulle arrondie devant, cabine fermée derrière, poutre de queue
  add('paint',planeGlass(CAB,12,6,(x,y,z,yc,hh)=>!HELI_WIN(x,y,z,yc,hh),1));
  add('paint',planeLoft([[1.95,0.18,0.5,1.15],[1.945,0.18,0.5,1.15]],12));add('paint',planeLoft([[-2.495,0.26,0.95,1.5],[-2.5,0.26,0.95,1.5]],12));
  add('paint',planeLoft([[-2.4,0.2,1.0,1.46],[-3.5,0.14,1.1,1.42],[-4.8,0.1,1.2,1.4],[-5.5,0.07,1.22,1.38]],8));
  // Queue : dérive verticale + stabilisateur
  prism('paint',[[-4.6,1.4],[-5.0,2.4],[-5.55,2.5],[-5.6,1.38]],-0.05,0.05,0.015);
  prism('paint',[[-4.7,1.3],[-5.3,1.3],[-5.3,1.36],[-4.7,1.36]],-0.9,0.9,0.02);
  // Mât, boîte de transmission, moteur
  rod('steel',0,2.2,-0.15,0.1,0.9,'y',10);box('paint',0,2.22,-0.55,0.8,0.5,1.2,0.12);
  rod('exhaust',0.25,2.15,-1.25,0.09,0.4,'z',8);
  // Patins : deux skis reliés par des arcs
  [1,-1].forEach(s=>{
    bar('steel',[s*0.95,0.12,1.7],[s*0.95,0.12,-1.4],0.055);
    bar('steel',[s*0.95,0.12,1.7],[s*0.95,0.22,1.95],0.05);
    bar('steel',[s*0.76,0.3,0.9],[s*0.95,0.14,0.9],0.05);bar('steel',[s*0.74,0.32,-0.7],[s*0.95,0.14,-0.7],0.05);
  });
  box('trim',0,0.27,0.9,1.5,0.05,0.1,0.01);box('trim',0,0.29,-0.7,1.45,0.05,0.1,0.01);
  // Intérieur : sièges, manche, tableau de bord
  box('seat',-0.34,0.6,0.35,0.5,0.1,0.5,0.03);box('seat',0.34,0.6,0.35,0.5,0.1,0.5,0.03);
  box('seat',-0.34,0.97,0.1,0.48,0.7,0.1,0.03);box('seat',0.34,0.97,0.1,0.48,0.7,0.1,0.03);
  box('seat',0,0.6,-0.7,1.4,0.1,0.5,0.03);box('seat',0,0.97,-0.98,1.4,0.7,0.1,0.03);
  bar('steel',[0.34,0.3,0.95],[0.34,0.95,0.85],0.025);rod('trim',0.34,0.97,0.85,0.045,0.12,'x',8);
  // Vitres : même forme que la cabine, montants de la couleur de la caisse
  const gl=[planeGlass(CAB,12,6,HELI_WIN,1.016)];
  // Rotor principal : moyeu et deux pales
  const R=shaper();R.rod('steel',0,0,0,0.16,0.18,'y',10);
  R.prism('prop',[[-0.14,-0.02],[0.14,-0.02],[0.1,0.02],[-0.1,0.02]],0.1,4.7,0.004);
  R.prism('prop',[[-0.14,-0.02],[0.14,-0.02],[0.1,0.02],[-0.1,0.02]],-4.7,-0.1,0.004);
  const rotor=R.done();
  // Rotor de queue
  const Q=shaper();Q.rod('steel',0,0,0,0.07,0.1,'x',8);Q.prism('prop',[[-0.05,0.0],[0.05,0.0],[0.05,0.75],[-0.05,0.75]],-0.015,0.015,0.003);Q.prism('prop',[[-0.05,-0.75],[0.05,-0.75],[0.05,0.0],[-0.05,0.0]],-0.015,0.015,0.003);
  return {body:S.done(),glass:gl[0],rotor,tail:Q.done()};
})();
function makeHelico(){
  const g=new T.Group(),G=HELI_GEO,M=vehMats(0xc4301f);
  M.glass=new T.MeshPhongMaterial({color:0x2f566e,transparent:true,opacity:0.62,shininess:120,specular:0xffffff,side:T.DoubleSide,depthWrite:false});
  M.prop=new T.MeshPhongMaterial({color:0x26221e,shininess:25,side:T.DoubleSide});
  M.white=new T.MeshPhongMaterial({color:0xf0eee6,shininess:45,specular:0x444444,side:T.DoubleSide});
  const b=new T.Group();b.scale.setScalar(HELI_K);g.add(b);   // modèle dessiné petit, agrandi pour que le pilote y entre
  addParts(b,G.body,M);
  const glass=new T.Mesh(G.glass,M.glass);glass.renderOrder=3;b.add(glass);g.userData.glass=[glass];
  const prop=new T.Group();prop.position.set(0,2.72,-0.15);b.add(prop);addParts(prop,G.rotor,M);
  const disc=new T.Mesh(new T.CircleGeometry(4.7,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x222222,transparent:true,opacity:0.14,side:T.DoubleSide,depthWrite:false}));disc.visible=false;prop.add(disc);
  const tail=new T.Group();tail.position.set(0.14,1.5,-5.45);b.add(tail);addParts(tail,G.tail,M);
  shadows(g);disc.castShadow=false;prop.traverse(o=>o.castShadow=false);addSilhouette(g);
  return {g,wheels:[],pivots:[],prop,tail,disc,bars:null};
}
SPECS.helico={name:'Hélicoptère',build:makeHelico,plane:true,heli:true,hitch:null,wb:3,wr:0.4,maxF:28,maxR:3,acc:5,mudLoss:0,steer:0.5,steerRate:4,hl:2.3,hw:1.2,
  cols:[[1.95,1.0],[0.26,1.2],[-1.56,0.9],[-3.9,0.45],[-6.2,0.3]],enterR:4.2,seat:[0.44,0.3,0.5],arm:0.62,hide:false,eye:[0.44,2.3,0.65],side:3.0,cam:[16,6],arrowY:5};
MASS_V.helico=600;ENG_BASE.helico=[48,1.2];

/* ----- Plateformes, guérite ----- */
const HELIPORT=(()=>{
  const Y=AIR_H,g=new T.Group(),R=AERO.heliR;
  const cm=new T.MeshLambertMaterial({color:0x8d8f90,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const lm=c=>new T.MeshBasicMaterial({color:c,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  const hTex=canvasTex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f4f4f4';c.font='bold 100px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('H',w/2,h/2+4);});
  AERO.helis.forEach(([x,z])=>{
    const d=new T.Mesh(new T.CircleGeometry(R,40).rotateX(-Math.PI/2),cm);d.position.set(x,Y+0.04,z);d.receiveShadow=true;g.add(d);
    const ring=new T.Mesh(new T.RingGeometry(R-1.0,R-0.7,40).rotateX(-Math.PI/2),lm(0xe8c23a));ring.position.set(x,Y+0.06,z);g.add(ring);
    const h=new T.Mesh(new T.PlaneGeometry(6,6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:hTex,transparent:true,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));h.position.set(x,Y+0.07,z);g.add(h);
    for(let k=0;k<8;k++){const a=k/8*Math.PI*2;const l=new T.Mesh(new T.BoxGeometry(0.3,0.25,0.3),new T.MeshBasicMaterial({color:0xffb020}));l.position.set(x+Math.cos(a)*(R+0.3),Y+0.12,z+Math.sin(a)*(R+0.3));g.add(l);}
  });
  // Guérite
  {const K=AERO.heliKiosk,kg=new T.Group();
    box(2.6,2.3,2.0,mat(0x2d5d8c),0,1.15,0,kg);box(3.0,0.14,2.4,mat(0x3a3430),0,2.37,0,kg);box(1.5,0.9,0.06,mat(0x9ec3d6),0,1.45,1.03,kg);box(2.0,0.1,0.5,mat(0xc9c2b4),0,0.95,1.2,kg);
    const sign=new T.Mesh(new T.PlaneGeometry(2.6,1.0),new T.MeshBasicMaterial({map:canvasTex(512,192,(c,w,h)=>{c.fillStyle='#16324a';c.fillRect(0,0,w,h);c.fillStyle='#f4f1e8';c.font='bold 54px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('🚁 HÉLICOS',w/2,h*0.34);c.font='bold 40px Arial';c.fillStyle='#f2c744';c.fillText('à vendre',w/2,h*0.72);})}));
    sign.position.set(0,3.1,1.0);kg.add(sign);box(0.1,0.8,0.1,mat(0x444444),-1.1,2.75,1.0,kg);box(0.1,0.8,0.1,mat(0x444444),1.1,2.75,1.0,kg);
    kg.position.set(K.x,Y,K.z);kg.rotation.y=Math.PI;kg.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.add(kg);addCol(K.x,K.z,1.5);}
  scene.add(g);label('Héliport',AERO.helis[0][0]+8,Y+7,AERO.helis[0][1]-12,40);
  return g;
})();
{const _pl=pavedLift;pavedLift=function(x,z){for(const h of AERO.helis){if(Math.hypot(x-h[0],z-h[1])<=AERO.heliR)return 0.04;}return _pl(x,z);};}

function heliSpotFree(){
  for(const [x,z] of AERO.helis){if(!vehicles.some(v=>Math.hypot(v.x-x,v.z-z)<6))return {x,z,th:0};}
  return null;
}
let _heConfirm=0;
function heliBuyContext(){
  const K=AERO.heliKiosk;if(Math.hypot(P.x-K.x,P.z-K.z)>3.8)return null;
  const own=vehicles.filter(v=>v.type==='helico').length;
  return {act:{label:`🚁 ${own?'Acheter un autre hélicoptère':'Acheter l\'hélicoptère'} — ${HELI_PRICE.toLocaleString('fr-CA')} $`,fn:()=>{
    if(S.money<HELI_PRICE){toast('Pas assez d\'argent : l\'hélicoptère coûte '+HELI_PRICE.toLocaleString('fr-CA')+' $');return;}
    const sp=heliSpotFree();if(!sp){toast('Aucune plateforme de libre à l\'héliport');return;}
    if(!(_heConfirm>S.time)){_heConfirm=S.time+6;toast('Appuie encore pour confirmer l\'achat : '+HELI_PRICE.toLocaleString('fr-CA')+' $');return;}
    _heConfirm=0;S.money-=HELI_PRICE;J.buy('un hélicoptère',HELI_PRICE);sfxCash();
    makeVehicle('helico',sp.x,sp.z,sp.th);toast('🚁 Ton hélicoptère t\'attend sur sa plateforme !');}},
    info:'Un hélicoptère : monte et descend à la verticale, flotte sur place'};
}
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inShack||P.carry||P.pail)return r;
  const a=heliBuyContext();if(!a)return r;
  if(!r.act)return Object.assign({},r,{act:a.act,info:a.info});
  return Object.assign({},r,{act2:a.act,info:r.info||a.info});};}

/* ----- Vol ----- */
function updateHeli(v,dt){
  const sp=v.spec,driving=S.mode==='vtt'&&V===v;
  if(v.alt===undefined||v.pit===undefined){v.alt=roadH(v.x,v.z);v.air=false;v.thr=0;v.pit=0;v.rol=0;v.vy=0;v.rpm=0;}
  const k=1-Math.exp(-10*dt);
  if(v.net&&!driving){
    const n=v.net;v.air=!!n.air;v.v=n.sp||0;v.alt=lerp(v.alt,n.h!==undefined?n.h:v.alt,k);v.pit=lerp(v.pit,n.pt||0,k);v.rol=lerp(v.rol,n.rl||0,k);
  }else if(!driving){
    if(v.air&&!v.driver)parkPlane(v,true);
    v.v=0;v.vy=0;
  }else{
    const inp=readInput(false),jx=inp.x,jy=inp.y,kk=planeKeys();
    const gh=roadH(v.x,v.z),wd=waterDepth(v.x,v.z),floor=gh+0.05+(wd>0.2?wd+1.6:0),agl=v.alt-floor;
    // Montée / descente : gaz + / gaz −; le sol et les arbres arrêtent la descente en douceur
    let vyT=kk.gas?5.5:kk.brake?-4.5:0;
    if(vyT<0)vyT=Math.max(vyT,-(0.9+agl*0.9));
    if(v.alt>gh+PLANE.ceil-20&&vyT>0)vyT*=clamp((gh+PLANE.ceil-v.alt)/20,0,1);
    v.vy+=(vyT-v.vy)*(1-Math.exp(-2.5*dt));
    v.alt+=v.vy*dt;
    const wasAir=v.air;
    if(v.alt<=floor){v.alt=floor;if(v.vy<0)v.vy=0;if(wasAir&&agl<0.3&&!kk.gas){v.air=false;if(Math.abs(v.v)<3)toast('Posé ✔');}}
    if(kk.gas&&!v.air&&v.alt<=floor+0.01)v.air=true;
    v.thr=clamp(v.thr+((v.air?1:0)-v.thr)*dt*2,0,1);
    // Avance / recule + virage; rien au sol
    const fwdT=v.air&&agl>0.6?(jy>0?jy*sp.maxF:jy*8):0;
    v.v+=(fwdT-v.v)*(1-Math.exp(-0.9*dt));
    const yaw=jx*(v.air?(agl>0.6?1.25:0.5):0);v.th-=yaw*dt;
    v.pit+=((-jy*0.16*(Math.abs(v.v)/sp.maxF*0.8+0.2))-v.pit)*(1-Math.exp(-3*dt));
    v.rol+=((jx*0.22*clamp(Math.abs(v.v)/8,0.3,1))-v.rol)*(1-Math.exp(-3*dt));
    if(Math.abs(v.v)>0.05){
      let nx=v.x+Math.sin(v.th)*v.v*dt,nz=v.z+Math.cos(v.th)*v.v*dt;
      nx=clamp(nx,WB.x0+3,WB.x1-3);nz=clamp(nz,WB.z0+3,WB.z1-3);
      const top=planeObstacle(nx,nz,v.alt);
      if(v.alt<top+0.6){   // on ne passe pas à travers : arrêt doux, il faut monter
        v.v*=1-Math.min(1,4*dt);planeToast('Obstacle ! Monte un peu 🌲');
        if(v.alt<top-1.5){nx=v.x;nz=v.z;}
      }
      if(!(v.alt<top-1.5)){v.x=nx;v.z=nz;}
      const m=Math.min(v.x-WB.x0,WB.x1-v.x,v.z-WB.z0,WB.z1-v.z);if(m<10)planeToast('Fin du territoire');
    }
    if(!v.air)v.v=0;
  }
  v.rpm=(v.rpm||0)+(((driving||v.driver)?1:0)-(v.rpm||0))*(1-Math.exp(-0.7*dt));
  const m=v.mesh;
  if(v.air){_pe.set(-v.pit,v.th,v.rol);v.q.setFromEuler(_pe);m.g.position.set(v.x,v.alt,v.z);}
  else{const g1=ground(v.x,v.z,v.th,sp.hl,sp.hw,_pq,surfH);v.q.slerp(_pq,1-Math.exp(-12*dt));v.alt=g1.h;m.g.position.set(v.x,g1.h,v.z);}
  m.g.quaternion.copy(v.q);
  m.prop.rotation.y+=v.rpm*38*dt;m.tail.rotation.x+=v.rpm*60*dt;m.disc.visible=v.rpm>0.6;
  if(driving){P.x=v.x;P.z=v.z;P.rot=v.th;}
}
