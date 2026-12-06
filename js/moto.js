/* Motocross : penche dans les virages comme une vraie, le pilote pose le pied à terre à l'arrêt
   et garde les pieds sur les marchepieds en roulant. Garée sans pilote, elle repose sur sa béquille. */
const MOTO_GEO=(()=>{
  const R=0.34,S=shaper(),{add,prism,box,rod,bar,arc,done}=S;
  // Cadre
  [1,-1].forEach(s=>{
    bar('steel',[s*0.04,0.84,0.40],[s*0.07,0.36,0.22],0.024);bar('steel',[s*0.07,0.36,0.22],[s*0.09,0.30,-0.12],0.024);
    bar('steel',[s*0.04,0.84,0.40],[s*0.08,0.80,-0.10],0.026);bar('steel',[s*0.09,0.30,-0.12],[s*0.08,0.80,-0.10],0.024);
    bar('steel',[s*0.08,0.80,-0.10],[s*0.07,0.87,-0.72],0.017);bar('steel',[s*0.09,0.46,-0.16],[s*0.07,0.84,-0.56],0.016);
    prism('chrome',[[-0.72,0.32],[-0.70,0.38],[-0.14,0.45],[-0.10,0.36]],s*0.085,s*0.12,0.01);       // bras oscillant
    box('steel',s*0.19,0.31,-0.02,0.15,0.025,0.065,0.007);                                            // marchepieds
    [0,1,2].forEach(k=>box('chrome',s*(0.14+k*0.05),0.327,-0.02,0.016,0.012,0.07,0.003));
  });
  // Moteur : carters, cylindre à ailettes, plaque de protection
  box('engine',0,0.42,0.04,0.20,0.20,0.32,0.06);rod('engine',0,0.40,0.00,0.105,0.27,'x',20);rod('chrome',0,0.40,0.00,0.05,0.29,'x',14);
  bar('engine',[0,0.48,0.10],[0,0.66,0.17],0.065,12);
  for(let k=0;k<5;k++){const y=0.52+k*0.032;add('chrome',new T.BoxGeometry(0.17,0.008,0.16).rotateX(0.36).translate(0,y,0.115+k*0.012));}
  prism('trim',[[-0.10,0.28],[0.22,0.30],[0.30,0.42],[0.26,0.43],[0.19,0.33],[-0.10,0.31]],-0.10,0.10,0.008);
  // Amortisseur arrière, chaîne et pignons
  bar('chrome',[0,0.76,-0.16],[0,0.43,-0.30],0.017);
  for(let k=0;k<6;k++){const t=0.15+k*0.13;add('spring',new T.TorusGeometry(0.038,0.009,5,12).rotateX(Math.PI/2-0.4).translate(0,0.76-0.33*t,-0.16-0.14*t));}
  rod('steel',-0.125,0.37,-0.08,0.05,0.016,'x',14);rod('steel',-0.095,0.34,-0.70,0.095,0.012,'x',20);
  bar('seam',[-0.115,0.42,-0.08],[-0.10,0.435,-0.70],0.009,5);bar('seam',[-0.115,0.32,-0.08],[-0.10,0.248,-0.70],0.009,5);
  // Échappement et silencieux
  const pipe=new T.CatmullRomCurve3([[0.07,0.60,0.20],[0.13,0.52,0.30],[0.16,0.40,0.20],[0.17,0.52,-0.08],[0.16,0.70,-0.28],[0.16,0.76,-0.46]].map(p=>new T.Vector3(...p)));
  add('chrome',new T.TubeGeometry(pipe,28,0.03,8,false));
  bar('engine',[0.165,0.76,-0.46],[0.17,0.83,-0.86],0.058,14);bar('trim',[0.17,0.828,-0.85],[0.171,0.836,-0.89],0.062,14);
  // Réservoir, ouïes pointues, selle longue
  prism('paint',[[0.02,0.78],[0.36,0.76],[0.42,0.88],[0.30,0.98],[0.14,0.975],[0.02,0.92]],-0.12,0.12,0.055);
  rod('trim',0,0.99,0.24,0.032,0.03,'y',12);
  [1,-1].forEach(s=>{
    prism('paint',[[0.00,0.72],[0.30,0.58],[0.50,0.76],[0.46,0.93],[0.24,0.94],[0.02,0.87]],s*0.115,s*0.175,0.02);
    prism('white',[[0.13,0.73],[0.29,0.65],[0.42,0.78],[0.39,0.86],[0.22,0.85]],s*0.17,s*0.184,0.004);
    prism('white',[[-0.64,0.74],[-0.30,0.66],[-0.16,0.74],[-0.20,0.87],[-0.62,0.89]],s*0.095,s*0.128,0.01);   // plaques latérales
  });
  prism('seat',[[-0.68,0.89],[0.06,0.89],[0.16,0.975],[0.10,0.99],[-0.10,0.955],[-0.50,0.955],[-0.70,0.945]],-0.095,0.095,0.04);
  // Garde-boue arrière relevé, feu
  prism('paint',[[-0.52,0.86],[-0.70,0.885],[-0.98,0.945],[-1.16,0.945],[-1.15,0.92],[-0.96,0.90],[-0.68,0.82],[-0.52,0.80]],-0.115,0.115,0.012);
  box('trim',0,0.885,-1.10,0.12,0.05,0.07,0.012);box('tail',0,0.885,-1.14,0.09,0.035,0.016,0.005);
  const body=done();
  // Direction (bâtie dans le repère de la moto, puis ramenée dans celui du guidon)
  const B=shaper();
  [1,-1].forEach(s=>{
    const top=[s*0.09,0.98,0.34],mid=[s*0.09,0.66,0.55],low=[s*0.09,R,0.74];
    B.bar('gold',top,mid,0.036,12);B.bar('chrome',mid,low,0.025,10);B.box('trim',s*0.096,0.50,0.668,0.05,0.30,0.035,0.012);
    B.rod('steel',s*0.085,R,0.74,0.032,0.05,'x',10);
    B.bar('steel',[s*0.03,1.00,0.31],[s*0.05,1.045,0.25],0.017);B.bar('steel',[s*0.05,1.045,0.25],[s*0.38,1.04,0.215],0.015);
    B.rod('seam',s*0.32,1.04,0.221,0.025,0.12,'x',10);B.bar('chrome',[s*0.22,1.035,0.26],[s*0.34,1.022,0.265],0.007);
    // Protège-mains : arceau fixé au guidon aux deux bouts, avec sa coquille
    B.bar('trim',[s*0.215,1.042,0.232],[s*0.24,1.045,0.31],0.011);B.bar('trim',[s*0.24,1.045,0.31],[s*0.39,1.042,0.30],0.011);B.bar('trim',[s*0.39,1.042,0.30],[s*0.382,1.04,0.215],0.011);
    B.box('paint',s*0.31,1.04,0.312,0.17,0.07,0.022,0.009);
  });
  B.box('trim',0,0.955,0.355,0.24,0.04,0.09,0.012);B.box('trim',0,0.82,0.45,0.24,0.04,0.09,0.012);
  B.bar('steel',[-0.12,1.075,0.235],[0.12,1.075,0.235],0.012);B.rod('paint',0,1.075,0.235,0.028,0.13,'x',10);
  B.prism('white',[[0.44,0.83],[0.49,0.82],[0.43,1.02],[0.38,1.01]],-0.12,0.12,0.018);
  B.rod('lamp',0,0.925,0.465,0.05,0.025,'z',16);
  B.prism('paint',[...B.arc(0.74,R,0.45,0.98,2.05,10),...B.arc(0.74,R,0.425,2.05,0.98,10)],-0.085,0.085,0.008);   // garde-boue avant
  const bars=B.done();for(const k in bars)bars[k].translate(0,-0.6,-0.5).rotateX(0.42);
  // Roues : étroites, à rayons fins, disque de frein
  const W=shaper(),h=0.06;
  W.lathe('tire',[[-h*0.6,0.255],[-h,0.28],[-h*0.85,0.305],[-h*0.5,0.318],[h*0.5,0.318],[h*0.85,0.305],[h,0.28],[h*0.6,0.255]],28);
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;W.spoke('tire',a,0.017,0.310,R,-0.034,0.034);W.spoke('tire',a+Math.PI/24,0.012,0.295,0.330,-0.062,-0.036);W.spoke('tire',a+Math.PI/24,0.012,0.295,0.330,0.036,0.062);}
  W.lathe('rim',[[-0.03,0.262],[-0.036,0.246],[-0.022,0.232],[0.022,0.232],[0.036,0.246],[0.03,0.262]],28);
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2,s=i%2?1:-1,b=a+s*0.55;W.bar('chrome',[s*0.045,0.045*Math.cos(b),0.045*Math.sin(b)],[s*0.008,0.236*Math.cos(a),0.236*Math.sin(a)],0.0045,4);}
  W.rod('engine',0,0,0,0.052,0.11,'x',14);W.rod('chrome',0,0,0,0.018,0.17,'x',8);
  W.lathe('steel',[[0.05,0.06],[0.05,0.125],[0.058,0.125],[0.058,0.06]],20);
  return {body,bars,wheel:W.done()};
})();
function makeMoto(){
  const g=new T.Group(),G=MOTO_GEO,M=vehMats(0xc8322b),R=0.34,ZF=0.74,ZR=-0.7;
  addParts(g,G.body,M);
  // Direction : fourche, garde-boue avant, plaque, guidon
  const bars=new T.Group();bars.position.set(0,0.6,0.5);bars.rotation.x=-0.42;g.add(bars);addParts(bars,G.bars,M);
  // Roues à crampons, l'avant tourne avec la direction
  const wheels=[],pivots=[],mk=()=>{const w=new T.Group();addParts(w,G.wheel,M);return w;};
  const pf=new T.Group();pf.position.set(0,R,ZF);const wf=mk();pf.add(wf);g.add(pf);pivots.push(pf);wheels.push(wf);
  const wr=mk();wr.position.set(0,R,ZR);g.add(wr);wheels.push(wr);
  // Béquille latérale (à gauche) : sortie quand la moto est garée
  const stand=new T.Group();stand.position.set(0.12,0.34,-0.08);stand.add(new T.Mesh(new T.BoxGeometry(0.03,0.36,0.03).translate(0,-0.18,0),M.steel));g.add(stand);
  shadows(g);addSilhouette(g);
  return {g,wheels,pivots,bars,stand};
}
SPECS.moto={name:'Motocross',build:makeMoto,hitch:null,wb:1.44,wr:0.34,maxF:20,maxR:2.2,acc:8,mudLoss:0.35,steer:0.4,steerRate:4,alat:18,expo:2.4,hl:0.75,hw:0.12,
  cols:[[0.6,0.42],[-0.55,0.42]],enterR:2.3,ride:true,seat:[0,0.04,-0.15],arm:0.59,hide:false,eye:[0,1.9,-0.02],side:1.0,cam:[6.5,2.6],arrowY:2.3};
VEH_SHOP.push({id:'moto',kind:'veh',name:'Motocross',price:4200,desc:'Moto hors route légère et rapide : la plus vive dans les sentiers. Elle penche dans les virages; à l\'arrêt, le pilote pose le pied par terre. Pas d\'attelage.'});

/* Poses du pilote : pieds sur les marchepieds, ou pied gauche au sol à l'arrêt */
function motoLegs(f,stopped){
  const kL=f.legL.userData.knee,kR=f.legR.userData.knee;
  f.legR.rotation.set(-0.95,0,-0.28);kR.rotation.x=1.5;
  if(stopped){f.legL.rotation.set(-0.12,0,0.38);kL.rotation.x=0.12;}else{f.legL.rotation.set(-0.95,0,0.28);kL.rotation.x=1.5;}
}
const _mq=new T.Quaternion(),_mz=new T.Vector3(0,0,1);
{const _uv=updateVehicle;updateVehicle=function(v,dt){
  _uv(v,dt);if(v.type!=='moto'||v.onTr)return;
  const mine=S.mode==='vtt'&&V===v,ridden=mine||!!v.driver;
  // vitesse et virage mesurés (marche aussi pour la moto conduite par l'autre joueur)
  const sp=mine?v.v:(v.net?v.net.sp||0:0),w=v._pth===undefined?0:wrapAng(v.th-v._pth)/Math.max(dt,1e-3);v._pth=v.th;
  v._w=(v._w||0)+(w-(v._w||0))*Math.min(1,dt*8);
  const stopped=Math.abs(sp)<0.7;
  let target;
  if(!ridden)target=-0.2;                                    // garée : appuyée sur la béquille, à gauche (+x)
  else if(stopped)target=-0.09;                              // le pied gauche à terre
  else target=clamp(-Math.atan(sp*v._w/9.8)*0.6,-0.42,0.42);  // dans le virage (moins qu'une vraie : plus lisible à l'écran)
  v.lean=(v.lean||0)+(target-(v.lean||0))*Math.min(1,dt*(ridden?6:3));
  v.mesh.g.quaternion.copy(v.q).multiply(_mq.setFromAxisAngle(_mz,v.lean));
  v.mesh.stand.rotation.x=ridden?-1.35:0;v.mesh.stand.rotation.z=ridden?0:0.5;
  if(mine)motoLegs(player,stopped);
  else if(v.driver&&typeof NET!=='undefined'){const a=NET.avatars[v.driver];if(a&&a.inVeh===v)motoLegs(a.f,stopped);}
};}
