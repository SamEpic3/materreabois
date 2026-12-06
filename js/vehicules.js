/* Véhicules et remorques : modèles 3D, caractéristiques, création */
/* ---------- VTT ---------- */
const TL=1.9;
/* VTT utilitaire : ailes à facettes avec larges élargisseurs noirs, longue selle, gros bloc moteur, supports
   en tubes, pare-broussailles, phare carré au guidon, roues d'acier à gros crampons. L'avant est vers +z. */
const VTT_R=0.37;
const VTT_GEO=(()=>{
  const S=shaper(),{add,prism,box,rod,bar,done}=S;
  // Bande pliée suivant une suite de points [z,y], d'épaisseur t (ailes à facettes)
  const band=(m,pts,t,x0,x1,bv)=>prism(m,[...pts,...pts.slice().reverse().map(([z,y])=>[z,y-t])],x0,x1,bv);
  const FF=[[0.13,0.62],[0.24,0.85],[0.40,0.925],[0.80,0.905],[0.98,0.85],[1.10,0.70]];       // aile avant
  const RF=[[-0.18,0.64],[-0.30,0.86],[-0.46,0.93],[-0.86,0.935],[-1.03,0.86],[-1.12,0.68]];  // aile arrière
  [1,-1].forEach(s=>{
    [FF,RF].forEach(p=>{
      band('paint',p,0.075,s*0.20,s*0.57,0.022);
      band('plastic',p.map(([z,y])=>[z,y-0.012]),0.095,s*0.555,s*0.745,0.028);   // élargisseur noir, large et épais
      band('plastic',p.map(([z,y])=>[z,y+0.004]),0.03,s*0.55,s*0.575,0.006);
    });
    // Bavettes derrière les roues, intérieur des ailes
    prism('plastic',[[0.10,0.30],[0.17,0.30],[0.20,0.62],[0.12,0.64]],s*0.42,s*0.735,0.012);
    prism('plastic',[[-1.17,0.46],[-1.12,0.44],[-1.07,0.70],[-1.12,0.72]],s*0.42,s*0.73,0.012);
    // Marchepied plein avec crampons
    prism('plastic',[[-0.24,0.34],[0.15,0.34],[0.15,0.385],[-0.24,0.385]],s*0.24,s*0.70,0.012);
    for(let k=0;k<5;k++)box('trim',s*0.50,0.392,-0.18+k*0.07,0.34,0.016,0.022,0.004);
    prism('plastic',[[-0.34,0.36],[-0.20,0.36],[-0.24,0.74],[-0.38,0.80]],s*0.20,s*0.42,0.03);
    // Flancs peints (réservoir et côtés arrière)
    prism('paint',[[0.02,0.72],[0.24,0.68],[0.44,0.80],[0.40,0.99],[0.10,1.01],[-0.04,0.90]],s*0.14,s*0.30,0.045);
    prism('paint',[[-0.80,0.62],[-0.36,0.66],[-0.05,0.84],[-0.08,0.93],[-0.80,0.93]],s*0.12,s*0.27,0.04);
  });
  // Nez, réservoir et capot central
  prism('paint',[[0.34,0.76],[1.00,0.74],[1.07,0.82],[0.94,0.915],[0.46,0.985],[0.30,0.96]],-0.25,0.25,0.05);
  prism('paint',[[0.00,0.80],[0.36,0.80],[0.42,0.98],[0.28,1.065],[0.08,1.055],[-0.02,0.96]],-0.17,0.17,0.065);
  prism('paint',[[0.25,0.93],[0.66,0.93],[0.54,1.035],[0.43,1.10],[0.28,1.08]],-0.17,0.17,0.045);
  rod('trim',0,1.075,0.13,0.05,0.05,'y',14);
  // Longue selle plate qui se relève à l'arrière et plonge vers le réservoir
  prism('seat',[[-0.66,0.90],[-0.02,0.90],[0.10,1.01],[0.07,1.055],[-0.08,1.015],[-0.46,1.025],[-0.62,1.055],[-0.70,1.00]],-0.175,0.175,0.05);
  // Face avant : grille sombre, phares, plaque de protection en alu
  prism('plastic',[[0.90,0.48],[1.08,0.50],[1.11,0.76],[0.92,0.77]],-0.27,0.27,0.03);
  [0.56,0.61,0.66].forEach(y=>box('seam',0,y,1.112,0.26,0.018,0.012,0.003));
  [1,-1].forEach(s=>{box('trim',s*0.21,0.70,1.10,0.13,0.10,0.05,0.016);box('lens',s*0.21,0.70,1.128,0.095,0.07,0.015,0.006);box('amber',s*0.29,0.69,1.105,0.03,0.07,0.03,0.006);});
  prism('alu',[[1.04,0.50],[1.09,0.50],[0.93,0.27],[0.62,0.25],[0.62,0.28],[0.90,0.30]],-0.20,0.20,0.008);
  // Châssis, gros bloc moteur, carter alu, silencieux
  box('trim',0,0.55,-0.06,0.28,0.24,1.55,0.03);box('trim',0,0.78,-0.40,0.24,0.22,0.55,0.03);
  box('engine',0,0.47,0.00,0.40,0.27,0.34,0.05);bar('engine',[0,0.56,0.08],[0,0.73,0.13],0.10,14);
  for(let i=0;i<6;i++)box('steel',0,0.585+i*0.027,0.087+i*0.008,0.25,0.009,0.23,0.003);
  [1,-1].forEach(s=>{rod('alu',s*0.215,0.45,-0.02,0.105,0.045,'x',22);box('alu',s*0.215,0.55,0.02,0.04,0.08,0.20,0.015);rod('chrome',s*0.245,0.45,-0.02,0.032,0.02,'x',12);
    for(let k=0;k<5;k++){const a=k/5*Math.PI*2;rod('steel',s*0.242,0.45+0.078*Math.cos(a),-0.02+0.078*Math.sin(a),0.008,0.008,'x',6);}});
  box('trim',0,0.30,-0.02,0.36,0.04,0.66,0.012);
  rod('exhaust',0.30,0.72,-0.90,0.085,0.40,'z',16);rod('steel',0.30,0.72,-0.69,0.092,0.03,'z',16);rod('steel',0.30,0.72,-1.11,0.092,0.03,'z',16);rod('seam',0.30,0.72,-1.14,0.035,0.05,'z',10);
  bar('steel',[0.17,0.50,0.10],[0.30,0.66,-0.70],0.032);
  // Suspension : triangles, essieux, amortisseurs
  [0.62,-0.62].forEach(zc=>[1,-1].forEach(s=>{
    bar('trim',[s*0.12,0.31,zc+0.17],[s*0.42,0.35,zc],0.028);bar('trim',[s*0.12,0.31,zc-0.17],[s*0.42,0.35,zc],0.028);
    bar('steel',[s*0.12,VTT_R,zc],[s*0.43,VTT_R,zc],0.045);
    bar('chrome',[s*0.17,0.76,zc],[s*0.32,0.42,zc],0.017);
    for(let k=0;k<5;k++){const t=0.2+k*0.14;add('trim',new T.TorusGeometry(0.036,0.01,5,12).rotateX(Math.PI/2).rotateZ(s*0.42).translate(s*(0.17+0.15*t),0.76-0.34*t,zc));}
  }));
  // Supports noirs en tubes fins : cadre, quelques barreaux et ridelle basse au bout
  function rack(z0,z1,y,w,lipZ){
    const x=w/2;
    [1,-1].forEach(s=>{
      bar('rack',[s*x,y,z0],[s*x,y,z1],0.014);
      bar('rack',[s*x*0.34,y,z0],[s*x*0.34,y,z1],0.010);
      [z0+(z1-z0)*0.15,z0+(z1-z0)*0.8].forEach(z=>bar('rack',[s*x*0.62,y,z],[s*x*0.52,y-0.13,z],0.013));
      bar('rack',[s*x,y,lipZ],[s*x,y+0.06,lipZ],0.012);
    });
    [z0,(z0+z1)/2,z1].forEach(z=>bar('rack',[-x,y,z],[x,y,z],0.014));
    bar('rack',[-x,y+0.06,lipZ],[x,y+0.06,lipZ],0.014);
  }
  rack(0.58,1.17,1.015,0.96,1.17);
  rack(-0.60,-1.22,1.045,1.00,-1.22);
  // Pare-broussailles avant, montant jusqu'au support
  [1,-1].forEach(s=>{const x=s*0.30;bar('rack',[x,0.50,1.16],[x,0.62,1.23],0.016);bar('rack',[x,0.62,1.23],[x,0.93,1.23],0.016);bar('rack',[x,0.93,1.23],[x,1.015,1.17],0.016);
    bar('rack',[x,0.50,1.16],[s*0.22,0.46,0.95],0.018);bar('rack',[s*0.10,0.62,1.235],[s*0.10,0.93,1.235],0.011);});
  [0.62,0.93].forEach(y=>bar('rack',[-0.30,y,1.235],[0.30,y,1.235],0.016));
  rod('chrome',0,0.52,1.18,0.04,0.14,'x');box('trim',0,0.52,1.14,0.22,0.08,0.07,0.012);
  // Arrière : feux, attache-remorque
  box('plastic',0,0.80,-1.08,0.40,0.15,0.07,0.025);box('tail',0,0.82,-1.12,0.17,0.06,0.018,0.006);
  [1,-1].forEach(s=>box('amber',s*0.145,0.82,-1.118,0.055,0.05,0.016,0.005));
  box('trim',0,0.46,-1.08,0.11,0.08,0.28,0.012);rod('chrome',0,0.50,-1.20,0.032,0.06,'y',10);
  const body=done();
  // Guidon avec grand carénage noir et phare carré sur le dessus
  const B=shaper();
  // Colonne entièrement cachée sous le plastique vert, qui tourne avec le guidon
  B.prism('paint',[[-0.09,-0.10],[0.15,-0.10],[0.13,0.09],[0.09,0.16],[-0.08,0.17]],-0.125,0.125,0.045);
  // Carénage noir du guidon, phare encastré sur le devant
  B.prism('plastic',[[-0.09,0.14],[0.05,0.10],[0.17,0.125],[0.17,0.245],[0.09,0.285],[-0.07,0.28]],-0.14,0.14,0.04);
  [1,-1].forEach(s=>{
    B.bar('plastic',[s*0.09,0.22,0.01],[s*0.25,0.25,-0.035],0.04,10);B.bar('rack',[s*0.22,0.25,-0.04],[s*0.40,0.24,-0.075],0.019);
    B.rod('seam',s*0.37,0.242,-0.069,0.031,0.14,'x',10);B.box('trim',s*0.275,0.25,-0.05,0.05,0.07,0.075,0.012);
    B.bar('trim',[s*0.28,0.25,0.01],[s*0.41,0.23,0.02],0.009);
  });
  B.box('chrome',0,0.186,0.172,0.215,0.095,0.012,0.008);B.box('lamp',0,0.186,0.181,0.19,0.074,0.01,0.006);
  B.box('gauge',0,0.285,-0.015,0.10,0.012,0.06,0.003);
  // Roues : gros pneus à crampons en chevrons, jantes d'acier percées, moyeu à 4 écrous
  const W=shaper(),R=VTT_R,h=0.16,ri=0.205;
  W.lathe('tire',[[-h*0.78,ri],[-h*0.97,ri+0.045],[-h,0.29],[-h*0.86,0.335],[h*0.86,0.335],[h,0.29],[h*0.97,ri+0.045],[h*0.78,ri]],28);
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,b=a+Math.PI/14;
    W.spoke('tire',a,0.027,0.325,R,-h*0.98,0.012,0.2);W.spoke('tire',b,0.027,0.325,R,-0.012,h*0.98,-0.2);
    W.spoke('tire',a,0.024,0.285,0.352,-h*1.05,-h*0.86);W.spoke('tire',b+0.0,0.024,0.285,0.352,h*0.86,h*1.05);}
  W.lathe('steelrim',[[0.075,ri*1.02],[0.135,ri*1.02],[0.142,ri*0.93],[0.105,ri*0.86],[0.088,ri*0.5],[0.12,ri*0.42],[0.12,0.001]],28);
  W.lathe('dark',[[-0.11,0.001],[-0.11,ri],[0.075,ri*1.02]],20);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;W.rod('seam',0.098,ri*0.69*Math.cos(a),ri*0.69*Math.sin(a),0.017,0.014,'x',8);}
  W.rod('steelrim',0.128,0,0,0.075,0.025,'x',18);W.rod('seam',0.15,0,0,0.032,0.04,'x',12);
  for(let i=0;i<4;i++){const a=(i+0.5)/4*Math.PI*2;W.rod('chrome',0.148,0.054*Math.cos(a),0.054*Math.sin(a),0.012,0.024,'x',6);}
  return {body,bars:B.done(),wheel:W.done()};
})();
// Matériaux des véhicules détaillés, par nom de pièce
function vehMats(paint){
  const ph=(c,s,sp)=>new T.MeshPhongMaterial({color:c,shininess:s,specular:sp,side:T.DoubleSide}),lit=c=>new T.MeshBasicMaterial({color:c});
  return {paint:ph(paint,55,0x555555),trim:ph(0x25272a,18,0x222222),seam:ph(0x121212,4,0x000000),seat:ph(0x1d1d1f,14,0x1a1a1a),steel:ph(0x3a3e42,45,0x555555),
    engine:ph(0x55595e,35,0x444444),chrome:ph(0xc4c8cc,90,0x999999),spring:ph(0xe0a91c,45,0x555533),gold:ph(0xc9a23a,70,0x776633),white:ph(0xeeeeea,45,0x444444),
    tire:ph(0x1b1b1b,4,0x111111),rim:ph(0xaeb3b8,70,0x777777),dark:ph(0x303236,20,0x222222),
    plastic:ph(0x222325,10,0x1a1a1a),rack:ph(0x17181a,50,0x555555),alu:ph(0xaeb1b3,45,0x666666),exhaust:ph(0x8d8a82,35,0x555555),steelrim:ph(0x9ea1a3,40,0x555555),lens:ph(0xdfe6ea,100,0xffffff),
    lamp:lit(0xfff6c8),amber:lit(0xe8951c),tail:lit(0xc0261e),gauge:lit(0x7fb7c9)};
}
function addParts(g,geos,M){for(const k in geos)g.add(new T.Mesh(geos[k],M[k]));}
// Pneu à crampons (arrondi) et jante; une géométrie par taille, partagée
const WHEEL_GEO={};
function wheelGeo(wr,ww){
  const k=wr+'|'+ww;if(WHEEL_GEO[k])return WHEEL_GEO[k];
  const ri=wr*0.58,h=ww/2,pts=[[ri,-h],[wr*0.9,-h],[wr*0.98,-h*0.75],[wr,-h*0.3],[wr,h*0.3],[wr*0.98,h*0.75],[wr*0.9,h],[ri,h]].map(([r,y])=>new T.Vector2(r,y));
  const tire=new T.LatheGeometry(pts,18);
  const lugs=[],n=Math.round(wr*55);   // crampons en chevrons, peu saillants
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const l=new T.BoxGeometry(0.022,ww*0.4,wr*0.13);l.translate(0,(i%2?1:-1)*ww*0.2,0);
    l.applyMatrix4(new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(wr+0.004,0,0)));lugs.push(l);}
  const tread=mergeGeos([tire,...lugs]);tread.rotateZ(Math.PI/2);
  const rim=mergeGeos([new T.CylinderGeometry(ri,ri,ww*0.8,12),new T.CylinderGeometry(ri*0.35,ri*0.35,ww*0.9,8)]);rim.rotateZ(Math.PI/2);
  return WHEEL_GEO[k]={tread,rim};
}
function makeVTT(){
  const g=new T.Group(),G=VTT_GEO,M=vehMats(0x2f5c33),R=VTT_R;
  addParts(g,G.body,M);
  const bars=new T.Group();bars.position.set(0,0.98,0.38);bars.rotation.x=-0.25;g.add(bars);addParts(bars,G.bars,M);
  const wheels=[],pivots=[];
  [[0.58,0.62],[-0.58,0.62],[0.58,-0.62],[-0.58,-0.62]].forEach(([x,z])=>{
    const w=new T.Group(),face=new T.Group();if(x<0)face.rotation.y=Math.PI;w.add(face);addParts(face,G.wheel,M);
    if(z>0){const pv=new T.Group();pv.position.set(x,R,z);pv.add(w);g.add(pv);pivots.push(pv);}else{w.position.set(x,R,z);g.add(w);}
    wheels.push(w);
  });
  shadows(g);addSilhouette(g);
  return {g,wheels,pivots,bars};
}
/* Pick-up : bas de caisse avec passages de roue, capot bombé, cabine ouverte aux montants inclinés, vitres,
   boîte nervurée, calandre, phares, rétroviseurs, marchepieds, pare-chocs et attache-remorque. L'avant est vers +z. */
// Normales adoucies : les faces qui se rejoignent à moins de 40° partagent leur éclairage (arêtes arrondies)
function softNormals(g){
  const p=g.attributes.position,n=p.count,face=[],at=new Map(),keys=[],nor=new Float32Array(n*3);
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),sum=new T.Vector3();
  for(let i=0;i<n;i+=3){
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
    const f=c.sub(b).cross(a.sub(b)).clone(),u=f.clone().normalize();face.push({f,u});
    for(let k=i;k<i+3;k++){const key=Math.round(p.getX(k)*1000)+','+Math.round(p.getY(k)*1000)+','+Math.round(p.getZ(k)*1000);keys[k]=key;if(!at.has(key))at.set(key,[]);at.get(key).push(face[face.length-1]);}
  }
  for(let k=0;k<n;k++){const me=face[k/3|0].u;sum.set(0,0,0);at.get(keys[k]).forEach(o=>{if(o.u.dot(me)>0.766)sum.add(o.f);});sum.normalize().toArray(nor,k*3);}
  g.setAttribute('normal',new T.BufferAttribute(nor,3));return g;
}
// Outils de modelage : on ajoute des pièces par matériau, done() les fusionne
function shaper(){
  const parts={},V=(z,y)=>new T.Vector2(z,y);
  const add=(m,g)=>{(parts[m]=parts[m]||[]).push(g.index?g.toNonIndexed():g);return g;};
  // Profil [[z,y]…] étiré de x0 à x1, arêtes biseautées vers l'intérieur; taper : le haut de la cabine rentre
  function prism(m,prof,x0,x1,bv,taper){
    const w=Math.abs(x1-x0),b=Math.min(bv||0,w*0.45);
    let g=new T.ExtrudeGeometry(new T.Shape(prof.map(q=>V(q[0],q[1]))),{depth:w-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2});
    g.translate(0,0,-(w-2*b)/2);g.rotateY(-Math.PI/2);g.translate((x0+x1)/2,0,0);
    if(taper){const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>1.38)p.setX(i,p.getX(i)*(1-(y-1.38)*0.15));}}
    add(m,g);
  }
  function box(m,x,y,z,w,h,d,bv){
    if(bv===undefined)bv=0.012;
    if(!bv)return add(m,new T.BoxGeometry(w,h,d).translate(x,y,z));
    prism(m,[[z-d/2,y-h/2],[z+d/2,y-h/2],[z+d/2,y+h/2],[z-d/2,y+h/2]],x-w/2,x+w/2,Math.min(bv,h*0.4,d*0.4));
  }
  function rod(m,x,y,z,r,len,axis,seg){
    const g=new T.CylinderGeometry(r,r,len,seg||12);
    if(axis==='x')g.rotateZ(Math.PI/2);else if(axis==='z')g.rotateX(Math.PI/2);
    add(m,g.translate(x,y,z));
  }
  const arc=(zc,yc,r,a0,a1,n)=>Array.from({length:(n||16)+1},(_,i)=>{const a=a0+(a1-a0)*i/(n||16);return [zc+r*Math.cos(a),yc+r*Math.sin(a)];});
  const lathe=(m,pts,seg)=>add(m,new T.LatheGeometry(pts.map(([x,r])=>new T.Vector2(r,x)),seg||28).rotateZ(-Math.PI/2));
  // Bloc en éventail autour de l'essieu : crampons et rayons (skew : décalage d'un bout à l'autre)
  function spoke(m,ang,half,r0,r1,x0,x1,skew){
    const g=new T.BoxGeometry(1,1,1),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const far=p.getX(i)>0,r=p.getY(i)>0?r1:r0,t=ang+(p.getZ(i)>0?half:-half)/r+(far?skew||0:0);p.setXYZ(i,far?x1:x0,r*Math.cos(t),r*Math.sin(t));}
    add(m,g);
  }
  // Tube droit entre deux points [x,y,z]
  function bar(m,p,q,r,seg){
    const a=new T.Vector3(...p),d=new T.Vector3(...q).sub(a),g=new T.CylinderGeometry(r,r,d.length(),seg||8);
    g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())));
    add(m,g.translate(a.x+d.x/2,a.y+d.y/2,a.z+d.z/2));
  }
  const done=()=>{const out={};for(const k in parts)out[k]=softNormals(mergeGeos(parts[k]));return out;};
  return {add,prism,box,rod,bar,arc,lathe,spoke,done};
}
const PICKUP_GEO=(()=>{
  const {add,prism,box,rod,arc,lathe,spoke,done}=shaper();
  const A=Math.asin((0.60-0.42)/0.54);
  /* ---- Avant : ailes, portes, capot ---- */
  prism('paint',[[-0.68,0.60],...arc(1.6,0.42,0.54,Math.PI-A,A),[2.50,0.60],[2.66,0.72],[2.68,1.20],[2.60,1.31],[2.30,1.36],[1.16,1.40],[-0.68,1.40]],-0.95,0.95,0.065);
  prism('paint',[[1.18,1.37],[2.56,1.31],[2.58,1.37],[2.20,1.43],[1.22,1.47]],-0.62,0.62,0.025);
  [1,-1].forEach(s=>prism('paint',[[1.18,1.37],[2.55,1.30],[2.52,1.37],[1.22,1.45]],s*0.72,s*0.93,0.022));
  box('trim',0,1.405,1.17,1.76,0.03,0.09);
  [-0.35,0.35].forEach(x=>rod('trim',x,1.45,1.19,0.012,0.5,'x',8));
  /* ---- Cabine : toit, montants, vitres ---- */
  prism('paint',[[-0.68,1.93],[0.72,1.93],[0.80,1.955],[0.66,2.045],[0.40,2.075],[-0.52,2.075],[-0.66,2.04]],-0.95,0.95,0.045,true);
  [1,-1].forEach(s=>{
    const x0=s*0.865,x1=s*0.945;
    prism('paint',[[1.08,1.39],[1.22,1.39],[0.81,1.95],[0.68,1.95]],x0,x1,0.02,true);
    prism('paint',[[0.10,1.39],[0.21,1.39],[0.19,1.95],[0.10,1.95]],x0,x1,0.015,true);
    prism('paint',[[-0.68,1.39],[-0.49,1.39],[-0.53,1.95],[-0.68,1.95]],x0,x1,0.022,true);
    prism('glass',[[0.20,1.40],[1.09,1.40],[0.71,1.93],[0.19,1.93]],s*0.885,s*0.915,0,true);
    prism('glass',[[-0.50,1.40],[0.11,1.40],[0.11,1.93],[-0.54,1.93]],s*0.885,s*0.915,0,true);
    prism('trim',[[-0.60,1.385],[1.17,1.385],[1.15,1.425],[-0.60,1.425]],s*0.91,s*0.958,0.008,true);
    prism('paint',[[-0.68,1.54],[-0.61,1.54],[-0.61,1.93],[-0.68,1.93]],s*0.75,s*0.88,0,true);
  });
  prism('glass',[[1.145,1.40],[1.17,1.40],[0.76,1.945],[0.735,1.945]],-0.875,0.875,0,true);   // pare-brise
  prism('glass',[[-0.645,1.55],[-0.62,1.55],[-0.62,1.90],[-0.645,1.90]],-0.76,0.76,0,true);
  prism('paint',[[-0.68,1.39],[-0.61,1.39],[-0.61,1.55],[-0.68,1.55]],-0.88,0.88,0,true);
  // Intérieur : plancher, tableau de bord, sièges, volant
  box('inside',0,1.405,0.22,1.72,0.02,1.6,0);
  prism('inside',[[0.82,1.40],[1.10,1.40],[1.02,1.50],[0.84,1.52]],-0.84,0.84,0.02);
  [0.45,-0.45].forEach(x=>{prism('inside',[[-0.28,1.40],[-0.10,1.40],[-0.18,1.74],[-0.32,1.72]],x-0.22,x+0.22,0.035);box('inside',x,1.80,-0.27,0.2,0.1,0.08,0.025);});
  add('inside',new T.TorusGeometry(0.128,0.015,6,18).translate(0.45,1.52,0.735));
  box('inside',0.45,1.52,0.735,0.25,0.025,0.02,0);box('inside',0.45,1.455,0.76,0.05,0.13,0.05,0.01);
  [-0.3,-0.15,0,0.15,0.3].forEach(x=>box('amber',x,2.083,0.42,0.07,0.028,0.05));
  rod('trim',-0.86,1.75,1.22,0.008,0.65,'y',6);
  /* ---- Portes, rétroviseurs, marchepieds, élargisseurs d'ailes ---- */
  [1,-1].forEach(s=>{
    [-0.56,0.155,1.13].forEach(z=>box('seam',s*0.951,1.04,z,0.006,0.68,0.012,0));
    box('seam',s*0.951,0.70,0.285,0.006,0.012,1.70,0);
    [0.31,-0.40].forEach(z=>box('chrome',s*0.963,1.25,z,0.025,0.035,0.15,0.008));
    box('trim',s*1.02,1.44,1.03,0.16,0.045,0.07);
    box('paint',s*1.15,1.555,1.02,0.14,0.25,0.13,0.045);
    box('glass2',s*1.15,1.555,0.951,0.11,0.21,0.012,0.004);
    box('trim',s*1.03,0.54,0.24,0.18,0.07,1.62,0.025);
    [-0.35,0.8].forEach(z=>box('trim',s*0.92,0.58,z,0.12,0.05,0.1));
    [1.6,-1.6].forEach(zc=>{const a=Math.asin((0.62-0.42)/0.62);
      prism('trim',[...arc(zc,0.42,0.62,a,Math.PI-a,18),...arc(zc,0.42,0.53,Math.PI-a,a,18)],s*0.93,s*1.04,0.018);
      rod('seam',s*0.5,0.52,zc,0.07,0.9,'x',10);});
  });
  /* ---- Boîte ---- */
  [1,-1].forEach(s=>prism('paint',[[-2.68,0.66],...arc(-1.6,0.42,0.54,Math.PI-A,A),[-0.71,0.60],[-0.71,1.52],[-2.68,1.52],[-2.70,1.46],[-2.70,0.72]],s*0.87,s*0.97,0.012));
  box('paint',0,1.06,-0.745,1.76,0.92,0.07,0.015);
  box('liner',0,0.95,-1.68,1.74,0.06,1.94,0);
  for(let i=0;i<9;i++)box('liner',-0.66+i*0.165,0.981,-1.68,0.05,0.008,1.86,0);
  [1,-1].forEach(s=>{
    prism('liner',[[-2.08,0.97],[-1.12,0.97],[-1.20,1.14],[-1.38,1.21],[-1.82,1.21],[-2.00,1.14]],s*0.60,s*0.875,0.03);
    box('liner',s*0.866,1.24,-1.68,0.012,0.52,1.9,0);
    box('trim',s*0.92,1.535,-1.69,0.13,0.04,1.97);
    box('trim',s*0.925,1.25,-2.69,0.13,0.44,0.07,0.02);
    box('tail',s*0.93,1.30,-2.715,0.10,0.28,0.05,0.016);
    box('white',s*0.93,1.10,-2.718,0.10,0.08,0.045,0.012);
    box('tail',s*0.974,1.30,-2.66,0.014,0.28,0.09,0.004);
    box('trim',s*0.86,0.45,-2.17,0.34,0.38,0.025,0.006);box('trim',s*0.86,0.48,1.02,0.30,0.26,0.025,0.006);   // garde-boue
  });
  box('trim',0,1.535,-0.74,1.86,0.04,0.1);
  box('paint',0,1.20,-2.665,1.74,0.62,0.075,0.022);
  box('trim',0,1.525,-2.665,1.76,0.04,0.095);
  box('trim',0,1.35,-2.708,0.26,0.075,0.02);box('chrome',0,1.35,-2.722,0.18,0.03,0.012,0.004);
  box('seam',0,1.16,-2.705,1.50,0.014,0.006,0);box('seam',0,1.01,-2.705,1.50,0.014,0.006,0);
  box('lamp3',0,2.0,-0.69,0.3,0.035,0.025,0.006);
  /* ---- Devant ---- */
  prism('chrome',[[2.66,0.90],[2.715,0.90],[2.70,1.30],[2.65,1.30]],-0.58,0.58,0.02);
  box('seam',0,1.10,2.718,1.04,0.33,0.02,0.008);
  [0.99,1.07,1.15,1.23].forEach(y=>box('chrome',0,y,2.733,1.02,0.022,0.018,0.005));
  box('chrome',0,1.10,2.74,0.05,0.33,0.02,0.006);rod('chrome',0,1.11,2.752,0.065,0.02,'z',16);
  [1,-1].forEach(s=>{
    box('trim',s*0.765,1.14,2.66,0.34,0.27,0.09,0.035);
    box('lamp',s*0.735,1.17,2.708,0.22,0.13,0.025,0.01);
    box('lamp',s*0.735,1.06,2.708,0.22,0.035,0.025,0.008);
    box('amber',s*0.885,1.14,2.695,0.065,0.19,0.035,0.012);
    box('lamp',s*0.70,0.70,2.87,0.17,0.075,0.02,0.008);
    box('chrome',s*0.33,0.60,2.88,0.045,0.09,0.07,0.01);
  });
  prism('chrome',[[2.62,0.62],[2.84,0.62],[2.87,0.68],[2.86,0.84],[2.80,0.87],[2.62,0.87]],-0.99,0.99,0.035);
  box('trim',0,0.70,2.872,0.80,0.12,0.012,0.004);
  prism('trim',[[2.52,0.46],[2.78,0.50],[2.82,0.62],[2.52,0.62]],-0.86,0.86,0.02);
  /* ---- Arrière et dessous ---- */
  box('chrome',0,0.70,-2.76,1.94,0.17,0.16,0.035);
  box('trim',0,0.795,-2.77,1.0,0.022,0.15,0.006);
  box('trim',0,0.55,-2.74,0.12,0.09,0.22);rod('chrome',0,0.59,-2.85,0.03,0.07,'y',10);
  box('white',0,0.71,-2.846,0.32,0.11,0.008,0);
  [0.55,-0.55].forEach(x=>box('seam',x,0.55,0,0.12,0.14,5.0,0.01));
  box('seam',0,0.62,0.1,1.5,0.1,1.7,0.02);
  rod('trim',-0.68,0.50,-2.30,0.055,0.9,'z');rod('chrome',-0.68,0.50,-2.76,0.065,0.12,'z');
  box('trim',0.975,1.18,-0.95,0.012,0.17,0.17,0.005);   // trappe à essence
  /* ---- Roue (axe x, face extérieure vers +x) ---- */
  lathe('w_tire',[[-0.13,0.26],[-0.16,0.30],[-0.158,0.37],[-0.12,0.398],[0.12,0.398],[0.158,0.37],[0.16,0.30],[0.13,0.26]]);
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2;spoke('w_tire',a,0.036,0.392,0.42,-0.135,-0.012,0.09);spoke('w_tire',a+Math.PI/22,0.036,0.392,0.42,0.012,0.135,-0.09);}
  lathe('w_rim',[[0.09,0.272],[0.148,0.272],[0.158,0.255],[0.135,0.235],[0.07,0.228]]);
  lathe('w_dark',[[0.07,0.228],[0.06,0.001]]);
  lathe('w_dark',[[-0.12,0.001],[-0.12,0.262],[0.07,0.272]]);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;[-0.032,0.032].forEach(d=>spoke('w_rim',a+d,0.019,0.07,0.236,0.095,0.132));}
  rod('w_rim',0.115,0,0,0.09,0.06,'x',20);rod('w_dark',0.152,0,0,0.04,0.025,'x',16);
  for(let i=0;i<6;i++){const a=(i+0.5)/6*Math.PI*2;rod('w_rim',0.148,0.064*Math.cos(a),0.064*Math.sin(a),0.011,0.018,'x',8);}
  return done();
})();
function makePickup(){
  const g=new T.Group(),G=PICKUP_GEO;
  const ph=(c,s,sp)=>new T.MeshPhongMaterial({color:c,shininess:s,specular:sp,side:T.DoubleSide});
  const M={paint:ph(0x9e2b25,60,0x555555),trim:ph(0x25272a,18,0x222222),seam:ph(0x121212,4,0x000000),inside:ph(0x33302d,6,0x111111),
    liner:ph(0x2c2c2e,8,0x111111),chrome:ph(0xc4c8cc,90,0x999999),glass:ph(0x22313d,100,0x8899aa),glass2:ph(0x22313d,100,0x8899aa),
    lamp:new T.MeshBasicMaterial({color:0xfff6c8}),lamp3:new T.MeshBasicMaterial({color:0xa01e18}),amber:new T.MeshBasicMaterial({color:0xe8951c}),
    tail:new T.MeshBasicMaterial({color:0xc0261e}),white:new T.MeshBasicMaterial({color:0xd8d8d4})};
  let glass;
  for(const k in M){const me=new T.Mesh(G[k],M[k]);g.add(me);if(k==='glass')glass=me;}
  g.userData.glass=[glass];
  const tire=ph(0x1b1b1b,4,0x111111),rim=ph(0xaeb3b8,70,0x777777),hub=ph(0x303236,20,0x222222);
  const wheels=[],pivots=[];
  [[0.9,1.6],[-0.9,1.6],[0.9,-1.6],[-0.9,-1.6]].forEach(([x,z])=>{
    const w=new T.Group(),face=new T.Group();if(x<0)face.rotation.y=Math.PI;w.add(face);
    face.add(new T.Mesh(G.w_tire,tire),new T.Mesh(G.w_rim,rim),new T.Mesh(G.w_dark,hub));
    if(z>0){const pv=new T.Group();pv.position.set(x,0.42,z);pv.add(w);g.add(pv);pivots.push(pv);}
    else{w.position.set(x,0.42,z);g.add(w);}
    wheels.push(w);
  });
  shadows(g);addSilhouette(g);
  const cargo=new T.Group();cargo.position.set(0,0.98,-1.5);g.add(cargo);
  return {g,wheels,pivots,cargo};
}
/* Petite remorque : plancher et ridelles en planches, garde-boue, timon en V, feux */
function makeTrailer(){
  const g=new T.Group();
  const wood=new T.MeshPhongMaterial({color:0x8f6d45,flatShading:true,shininess:6}),metal=new T.MeshPhongMaterial({color:0x3f4346,shininess:30,specular:0x333333});
  const planks=[];for(let k=0;k<3;k++){const y=0.66+k*0.11;planks.push(new T.BoxGeometry(0.05,0.09,2.1).translate(0.62,y,0),new T.BoxGeometry(0.05,0.09,2.1).translate(-0.62,y,0),new T.BoxGeometry(1.24,0.09,0.05).translate(0,y,1.05),new T.BoxGeometry(1.24,0.09,0.05).translate(0,y,-1.05));}
  for(let k=0;k<6;k++)planks.push(new T.BoxGeometry(0.2,0.04,2.06).translate(-0.52+k*0.208,0.6,0));
  g.add(new T.Mesh(mergeGeos(planks),wood));
  const steel=[new T.BoxGeometry(1.3,0.08,0.08).translate(0,0.55,0.9),new T.BoxGeometry(1.3,0.08,0.08).translate(0,0.55,-0.9),new T.BoxGeometry(0.08,0.08,2.1).translate(0.6,0.52,0),new T.BoxGeometry(0.08,0.08,2.1).translate(-0.6,0.52,0),
    new T.BoxGeometry(0.06,0.06,0.95).rotateY(-0.32).translate(0.2,0.5,1.4),new T.BoxGeometry(0.06,0.06,0.95).rotateY(0.32).translate(-0.2,0.5,1.4),new T.BoxGeometry(0.1,0.08,0.16).translate(0,0.5,1.86),
    new T.BoxGeometry(0.06,0.06,0.06).translate(0.62,0.92,1.05),new T.BoxGeometry(0.06,0.06,0.06).translate(-0.62,0.92,1.05),new T.BoxGeometry(0.06,0.06,0.06).translate(0.62,0.92,-1.05),new T.BoxGeometry(0.06,0.06,0.06).translate(-0.62,0.92,-1.05)];
  [0.77,-0.77].forEach(x=>{const fs=new T.Shape();fs.moveTo(-0.42,0.55);fs.absarc(0,0.3,0.42,Math.PI*0.95,Math.PI*0.05,true);fs.lineTo(0.42,0.55);fs.lineTo(-0.42,0.55);steel.push(sideExtrude(fs,0.28,0.01).translate(x,0,0));});
  g.add(new T.Mesh(mergeGeos(steel),metal));
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.1,0.05,0.03).translate(0.55,0.62,-1.09),new T.BoxGeometry(0.1,0.05,0.03).translate(-0.55,0.62,-1.09)]),new T.MeshBasicMaterial({color:0xc0261e})));
  const W=wheelGeo(0.3,0.24),tire=mat(0x1b1b1b),hub=new T.MeshPhongMaterial({color:0x8a8e92,shininess:50});
  const wheels=[];
  [0.77,-0.77].forEach(x=>{const w=new T.Group();w.add(new T.Mesh(W.tread,tire),new T.Mesh(W.rim,hub));w.position.set(x,0.3,0);g.add(w);wheels.push(w);});
  shadows(g);addSilhouette(g);
  const cargo=new T.Group();cargo.position.y=0.63;g.add(cargo);
  return {g,wheels,cargo};
}
function addTandem(g,wr,ww,wx,dz){
  const W=wheelGeo(wr,ww),tire=mat(0x1b1b1b),hub=new T.MeshPhongMaterial({color:0x8a8e92,shininess:50});
  const wheels=[];
  [[wx,dz],[-wx,dz],[wx,-dz],[-wx,-dz]].forEach(([x,z])=>{const w=new T.Group();w.add(new T.Mesh(W.tread,tire),new T.Mesh(W.rim,hub));w.position.set(x,wr,z);g.add(w);wheels.push(w);});
  return wheels;
}
/* Remorque chargeuse : châssis en poutre, ranchers, garde-boue des roues jumelées, timon avec béquille,
   stabilisateurs, poste de l'opérateur et grue (colonne, flèche avec vérin, grappin à griffes courbes). */
// Bras articulé à deux segments : angles d'élévation (par rapport à l'horizontale) pour atteindre (dh, dy)
function armIK(L1,L2,dh,dy){
  const r=clamp(Math.hypot(dh,dy),Math.abs(L1-L2)+0.01,L1+L2-0.01),th=Math.atan2(dy,dh);
  const a=th+Math.acos(clamp((L1*L1+r*r-L2*L2)/(2*L1*r),-1,1));   // coude en haut
  const ex=L1*Math.cos(a),ey=L1*Math.sin(a);
  return {a,b:Math.atan2(dy-ey,dh-ex)};
}
function armBeam(L,w,h,mat,dir){return new T.Mesh(mergeGeos([new T.BoxGeometry(w,h,L).translate(0,0,(dir||1)*L/2),new T.CylinderGeometry(h*0.55,h*0.55,w+0.06,10).rotateZ(Math.PI/2)]),mat);}
function clawGeo(){
  const sh=new T.Shape();sh.moveTo(-0.04,0);sh.lineTo(0.04,0);sh.quadraticCurveTo(0.1,-0.3,0.0,-0.55);sh.lineTo(-0.06,-0.52);sh.quadraticCurveTo(0.02,-0.3,-0.04,0);
  const g=new T.ExtrudeGeometry(sh,{depth:0.3,bevelEnabled:false,curveSegments:8});g.translate(0,0,-0.15);return g;   // pivot en haut, griffe vers -y : le dos bombé du côté +x, la pointe revient vers x=0
}
function makeLoader(){
  const g=new T.Group();
  const frame=new T.MeshPhongMaterial({color:0x2f4f3a,flatShading:true,shininess:25,specular:0x222222}),metal=new T.MeshPhongMaterial({color:0x4b4e50,shininess:40,specular:0x333333});
  const yel=new T.MeshPhongMaterial({color:0xe0a91c,flatShading:true,shininess:35,specular:0x333333}),dark=mat(0x222222),chrome=new T.MeshPhongMaterial({color:0xb8bcc0,shininess:90});
  const fr=[new T.BoxGeometry(0.28,0.24,5.6).translate(0,0.62,0.7),new T.BoxGeometry(0.34,0.04,5.6).translate(0,0.75,0.7),new T.BoxGeometry(0.34,0.04,5.6).translate(0,0.49,0.7),
    new T.BoxGeometry(0.08,0.08,1.2).rotateY(-0.25).translate(0.16,0.55,3.5),new T.BoxGeometry(0.08,0.08,1.2).rotateY(0.25).translate(-0.16,0.55,3.5),new T.BoxGeometry(1.1,0.12,0.8).translate(0,0.8,2.35)];
  [-1.6,0,1.6].forEach(z=>{fr.push(new T.BoxGeometry(1.8,0.16,0.22).translate(0,0.8,z));[-0.84,0.84].forEach(x=>{fr.push(new T.BoxGeometry(0.1,1.45,0.12).translate(x,1.52,z),new T.BoxGeometry(0.14,0.06,0.16).translate(x,2.26,z));});});
  // Stabilisateurs de chaque côté de la grue
  [-1,1].forEach(sx=>fr.push(new T.BoxGeometry(0.7,0.1,0.12).translate(sx*0.85,0.72,2.6),new T.BoxGeometry(0.1,0.55,0.1).translate(sx*1.2,0.47,2.6),new T.BoxGeometry(0.26,0.04,0.26).translate(sx*1.2,0.2,2.6)));
  g.add(new T.Mesh(mergeGeos(fr),frame));
  // Garde-boue des roues jumelées, béquille, attelage
  const steel=[new T.BoxGeometry(0.06,0.5,0.06).translate(0.18,0.28,3.35),new T.BoxGeometry(0.2,0.03,0.2).translate(0.18,0.03,3.35),new T.CylinderGeometry(0.05,0.05,0.12,10).translate(0,0.55,4.0)];
  [0.98,-0.98].forEach(x=>{const fs=new T.Shape();fs.moveTo(-0.95,0.9);fs.quadraticCurveTo(-0.9,0.98,0,0.98);fs.quadraticCurveTo(0.9,0.98,0.95,0.9);fs.lineTo(0.95,0.86);fs.lineTo(-0.95,0.86);steel.push(sideExtrude(fs,0.36,0.01).translate(x,0,0));});
  g.add(new T.Mesh(mergeGeos(steel),metal));
  // Poste de l'opérateur : siège et leviers
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.42,0.08,0.4).translate(-0.55,0.95,2.35),new T.BoxGeometry(0.42,0.4,0.08).translate(-0.55,1.15,2.15),new T.BoxGeometry(0.06,0.45,0.06).translate(-0.55,0.75,2.35)]),dark));
  g.add(new T.Mesh(mergeGeos([0,1,2].map(k=>new T.CylinderGeometry(0.012,0.012,0.3,6).rotateX(-0.3).translate(-0.3+k*0.06,1.0,2.6))),chrome));
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.12,0.05,0.03).translate(0.6,0.62,-2.11),new T.BoxGeometry(0.12,0.05,0.03).translate(-0.6,0.62,-2.11)]),new T.MeshBasicMaterial({color:0xc0261e})));
  const wheels=addTandem(g,0.38,0.28,0.98,0.45);
  // Grue
  const slew=new T.Group();slew.position.set(0,0.86,2.35);g.add(slew);
  slew.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.32,0.36,0.14,16).translate(0,0.07,0),new T.CylinderGeometry(0.15,0.17,1.9,12).translate(0,1.05,0),
    new T.BoxGeometry(0.3,0.36,0.46).translate(0,1.95,0.1),new T.CylinderGeometry(0.06,0.06,0.36,10).rotateZ(Math.PI/2).translate(0,1.95,0.0)]),yel));
  slew.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.045,0.045,1.2,8).rotateX(0.62).translate(0,1.45,0.35),new T.CylinderGeometry(0.03,0.03,0.6,8).rotateX(0.62).translate(0,1.75,0.62)]),chrome));
  // Flèche et balancier articulés (le grappin pend au bout, toujours vertical)
  const LB=3.4,LS=3.3;
  const boom=new T.Group();boom.position.set(0,1.95,0);slew.add(boom);
  boom.add(armBeam(LB,0.22,0.26,yel));
  boom.add(new T.Mesh(new T.CylinderGeometry(0.05,0.05,1.5,8).rotateX(Math.PI/2).translate(0,-0.22,0.95),chrome));
  const stick=new T.Group();stick.position.set(0,0,LB);boom.add(stick);
  stick.add(armBeam(LS,0.18,0.22,yel));
  stick.add(new T.Mesh(new T.CylinderGeometry(0.04,0.04,1.1,8).rotateX(Math.PI/2).translate(0,0.2,0.7),chrome));
  const link=new T.Group();
  const grapple=new T.Group();grapple.position.set(0,0,LS);stick.add(grapple);
  grapple.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.1,0.12,0.16,12).translate(0,0.08,0),new T.BoxGeometry(0.36,0.1,0.2).translate(0,-0.02,0)]),dark));
  const cg=clawGeo();
  const clawL=new T.Mesh(cg,yel);clawL.position.set(0.14,-0.04,0);grapple.add(clawL);
  const clawR=new T.Mesh(cg,yel);clawR.position.set(-0.14,-0.04,0);clawR.scale.x=-1;grapple.add(clawR);
  const hold=new T.Group();hold.position.y=-0.32;grapple.add(hold);
  shadows(g);addSilhouette(g);
  const cargo=new T.Group();cargo.position.set(0,0.87,0);g.add(cargo);
  return {g,wheels,cargo,crane:{slew,boom,stick,link,grapple,clawL,clawR,hold,LB,LS}};
}
/* Débusqueuse articulée : capot moteur incliné avec calandre et cheminée, lame, cabine à arceaux vitrée,
   arche et grappin à griffes courbes, gros pneus forestiers. */
// Bras de la débusqueuse (repère de la partie arrière, vers l'arrière = -z)
const SKA={L1:1.05,L2:1.15,px:0,py:2.5,pz:-2.0,hz:-3.15,yLow:0.5,yHigh:1.35,hold:0.42};
function skidHoldY(k){return SKA.yLow+(SKA.yHigh-SKA.yLow)*k;}
function skidArmPose(m,k){
  const sy=skidHoldY(k)+SKA.hold,ik=armIK(SKA.L1,SKA.L2,-(SKA.hz-SKA.pz),sy-SKA.py);
  m.boom.rotation.x=ik.a;m.stick.rotation.x=ik.b-ik.a;m.grapple.rotation.x=-ik.b;
}
function makeSkidder(){
  const g=new T.Group();
  const yel=new T.MeshPhongMaterial({color:0xd9a520,flatShading:true,shininess:35,specular:0x333333}),dark=mat(0x262626),metal=new T.MeshPhongMaterial({color:0x55595d,shininess:40,specular:0x333333});
  const glassM=new T.MeshPhongMaterial({color:0x22313d,shininess:100,specular:0x8899aa});
  const front=new T.Group(),rear=new T.Group();g.add(front);g.add(rear);
  // Avant : capot moteur
  const hd=new T.Shape();hd.moveTo(0.3,0.8);hd.lineTo(0.3,1.72);hd.lineTo(1.6,1.68);hd.quadraticCurveTo(2.15,1.6,2.25,1.3);hd.lineTo(2.25,0.8);hd.lineTo(0.3,0.8);
  front.add(new T.Mesh(sideExtrude(hd,1.36,0.05),yel));
  front.add(new T.Mesh(mergeGeos([new T.BoxGeometry(1.5,0.3,0.6).translate(0,0.8,0.35),new T.BoxGeometry(0.9,0.42,0.04).translate(0,1.2,2.27),
    new T.CylinderGeometry(0.06,0.07,0.75,10).translate(0.42,2.05,1.5),new T.CylinderGeometry(0.075,0.075,0.08,10).translate(0.42,2.44,1.5)]),dark));
  front.add(new T.Mesh(mergeGeos([0,1,2,3,4].map(k=>new T.BoxGeometry(0.86,0.03,0.03).translate(0,1.04+k*0.08,2.3))),metal));
  front.add(new T.Mesh(new T.BoxGeometry(0.2,0.1,0.04).translate(0.5,1.5,2.26),new T.MeshBasicMaterial({color:0xfff3b0})),new T.Mesh(new T.BoxGeometry(0.2,0.1,0.04).translate(-0.5,1.5,2.26),new T.MeshBasicMaterial({color:0xfff3b0})));
  // Lame avant (profil courbe) et ses bras
  const bl=new T.Shape();bl.moveTo(0,0.18);bl.quadraticCurveTo(-0.16,0.5,-0.06,0.92);bl.lineTo(0.04,0.9);bl.quadraticCurveTo(-0.04,0.5,0.1,0.2);bl.lineTo(0,0.18);
  front.add(new T.Mesh(mergeGeos([sideExtrude(bl,2.5,0.02).translate(0,0,2.62),new T.BoxGeometry(0.14,0.14,0.8).rotateX(0.3).translate(0.6,0.62,2.25),new T.BoxGeometry(0.14,0.14,0.8).rotateX(0.3).translate(-0.6,0.62,2.25)]),yel));
  // Arrière : châssis, réservoirs, cabine à arceaux
  const rb=new T.Shape();rb.moveTo(-2.35,0.75);rb.lineTo(-2.35,1.25);rb.lineTo(-0.2,1.4);rb.lineTo(0.2,1.4);rb.lineTo(0.2,0.75);rb.lineTo(-2.35,0.75);
  rear.add(new T.Mesh(sideExtrude(rb,1.5,0.04),yel));
  const cab=[];
  [[0.62,0.24],[-0.62,0.24],[0.62,-0.95],[-0.62,-0.95]].forEach(([x,z])=>cab.push(new T.BoxGeometry(0.1,1.2,0.1).translate(x,1.98,z)));
  cab.push(new T.BoxGeometry(1.46,0.1,1.36).translate(0,2.6,-0.35),new T.BoxGeometry(1.36,0.06,1.26).translate(0,2.68,-0.35));
  rear.add(new T.Mesh(mergeGeos(cab),dark));
  rear.add(new T.Mesh(mergeGeos([new T.BoxGeometry(1.3,0.8,1.16).translate(0,2.0,-0.35)]),glassM));
  rear.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.5,0.12,0.45).translate(0,1.5,-0.45),new T.BoxGeometry(0.5,0.5,0.1).translate(0,1.75,-0.7)]),dark));
  // Arche tubulaire et treuil
  const arch=new T.TubeGeometry(new T.CatmullRomCurve3([[0.62,1.2,-2.0],[0.65,2.2,-2.08],[0.4,2.62,-2.1],[-0.4,2.62,-2.1],[-0.65,2.2,-2.08],[-0.62,1.2,-2.0]].map(a=>new T.Vector3(...a))),30,0.08,8,false);
  rear.add(new T.Mesh(mergeGeos([arch,new T.CylinderGeometry(0.22,0.22,0.9,14).rotateZ(Math.PI/2).translate(0,1.4,-1.75)]),dark));
  rear.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.16,0.08,0.04).translate(0.6,1.2,-2.39),new T.BoxGeometry(0.16,0.08,0.04).translate(-0.6,1.2,-2.39)]),new T.MeshBasicMaterial({color:0xc0261e})));
  // Bras articulé (flèche + balancier) au-dessus de l'arche, grappin au bout
  const boom=new T.Group();boom.position.set(0,2.5,-2.0);rear.add(boom);
  boom.add(armBeam(SKA.L1,0.2,0.22,yel,-1));
  boom.add(new T.Mesh(new T.CylinderGeometry(0.045,0.045,0.8,8).rotateX(Math.PI/2).translate(0,-0.16,-0.35),metal));
  const stick=new T.Group();stick.position.set(0,0,-SKA.L1);boom.add(stick);
  stick.add(armBeam(SKA.L2,0.16,0.18,yel,-1));
  const grapple=new T.Group();grapple.position.set(0,0,-SKA.L2);stick.add(grapple);
  grapple.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.12,0.14,0.3,12).translate(0,0.2,0),new T.BoxGeometry(0.5,0.14,0.26).translate(0,0.02,0)]),metal));
  const cg=clawGeo();
  const cl=new T.Mesh(cg,dark);cl.position.set(0.18,-0.02,0);cl.scale.set(1.3,1.15,1.2);cl.rotation.z=0.45;grapple.add(cl);
  const cr=new T.Mesh(cg,dark);cr.position.set(-0.18,-0.02,0);cr.scale.set(-1.3,1.15,1.2);cr.rotation.z=-0.45;grapple.add(cr);
  // Gros pneus forestiers, jantes jaunes
  const W=wheelGeo(0.65,0.5),tire=mat(0x1b1b1b),hub=new T.MeshPhongMaterial({color:0xd9a520,shininess:35});
  const wheels=[];
  [[front,1.25],[rear,-1.3]].forEach(([grp,z])=>[1.05,-1.05].forEach(x=>{const w=new T.Group();w.add(new T.Mesh(W.tread,tire),new T.Mesh(W.rim,hub));w.position.set(x,0.65,z);grp.add(w);wheels.push(w);}));
  shadows(g);addSilhouette(g);
  const m={g,wheels,pivots:[],front,rear,grapple,clawL:cl,clawR:cr,boom,stick};skidArmPose(m,0);
  return m;
}
const SPECS={
  vtt:{name:'VTT',build:makeVTT,arm:0.76,hitch:1.15,wb:1.25,wr:0.37,maxF:9,maxR:3.5,acc:6.5,mudLoss:0.6,steer:0.55,hl:0.8,hw:0.55,
       cols:[[0.55,0.68],[-0.55,0.68]],enterR:2.6,ride:true,seat:[0,0.15,-0.3],hide:false,eye:[0,1.8,-0.28],side:1.4,cam:[7.5,3.0],arrowY:2.7},
  pickup:{name:'Pick-up',build:makePickup,hitch:2.85,wb:3.2,wr:0.42,maxF:16,maxR:4,acc:5.5,mudLoss:0.75,steer:0.6,hl:1.6,hw:0.85,
       cols:[[1.8,1.0],[0.6,1.05],[-0.6,1.05],[-1.8,1.0]],enterR:3.2,seat:[0.45,0.3,0.2],pass:[-0.45,0.3,0.2],passEye:[-0.45,1.78,0.25],hide:true,eye:[0.45,1.78,0.25],side:1.9,cam:[11,4.2],arrowY:3.6,bedCap:8},
  skid:{name:'Débusqueuse',build:makeSkidder,hitch:null,wb:2.6,wr:0.65,maxF:8,maxR:3.5,acc:4.5,mudLoss:0.2,steer:0.4,steerRate:2.5,hl:1.5,hw:1.0,
       cols:[[1.7,1.15],[0.4,1.15],[-1.0,1.15],[-2.2,0.9]],enterR:3.3,seat:[0,0.9,-0.35],hide:true,eye:[0,2.25,-0.1],side:2.0,cam:[11,4.6],arrowY:3.9}
};
const BED_SLOTS=[[-0.52,0.22],[0,0.22],[0.52,0.22],[-0.52,0.64],[0,0.64],[0.52,0.64],[-0.26,1.06],[0.26,1.06]];
const TSPECS={
  small:{pslots:[[-0.3,-0.6],[0.3,-0.6],[-0.3,0],[0.3,0],[-0.3,0.6],[0.3,0.6]],name:'remorque',label:'Remorque',build:makeTrailer,tl:1.9,cols:[[0.55,0.62],[-0.55,0.62]],hl:0.9,hw:0.7,cap:6,r:2.6,wr:0.3,tilt:0.11,
         slots:[[-0.44,0.22],[0,0.22],[0.44,0.22],[-0.22,0.6],[0.22,0.6],[0,0.98]]},
  loader:{name:'remorque chargeuse',label:'Chargeuse',build:makeLoader,tl:3.75,cols:[[1.9,0.85],[0.7,0.85],[-0.5,0.85],[-1.7,0.85]],hl:1.7,hw:0.95,cap:10,r:2.8,wr:0.38,tilt:0.06,crane:true,
         slots:[[-0.46,0.24],[0,0.24],[0.46,0.24],[-0.46,0.68],[0,0.68],[0.46,0.68],[-0.46,1.12],[0,1.12],[0.46,1.12],[0,1.56]]}
};
const vehicles=[],trailers=[];
// Réservoirs : l = litres, use = litres brûlés par 100 m parcourus (en avant ou en reculant). Pas de réservoir pour la chaloupe (à rames).
const TANK={vtt:{l:10,use:0.4/6},pickup:{l:70,use:0.9/2},skid:{l:90,use:1.2},abat:{l:150,use:2.0},moto:{l:7,use:0.25/6}};
function makeVehicle(type,x,z,th,id){
  const spec=SPECS[type],m=spec.build();scene.add(m.g);markDynamic(m.g);
  const tk=TANK[type];
  const v={id:id||uid(),type,spec,x,z,th,v:0,steer:0,spin:0,q:new T.Quaternion(),mesh:m,bed:null,drag:null,driver:null,tank:tk?tk.l:0,fuel:tk?tk.l:0};
  if(spec.bedCap)v.bed={name:'boîte du pick-up',cap:spec.bedCap,load:[],pails:[],pslots:[[-0.4,-0.7],[0.4,-0.7],[-0.4,0],[0.4,0],[-0.4,0.7],[0.4,0.7]],cargo:m.cargo,slots:BED_SLOTS,r:2.4,
    center:()=>({x:v.x-Math.sin(v.th)*1.5,z:v.z-Math.cos(v.th)*1.5}),yaw:()=>v.th};
  ground(x,z,th,spec.hl,spec.hw,v.q);
  vehicles.push(v);return v;
}
function makeTrailerObj(kind,x,z,th,id){
  const spec=TSPECS[kind],m=spec.build();scene.add(m.g);markDynamic(m.g);
  const t={id:id||uid(),kind,spec,x,z,th,q:new T.Quaternion(),hitch:null,mesh:m};
  t.c={name:spec.name,cap:spec.cap,load:[],pails:[],pslots:spec.pslots||null,cargo:m.cargo,slots:spec.slots,r:spec.r,center:()=>({x:t.x,z:t.z}),yaw:()=>t.th};
  if(spec.boatTr)t.boat=true;
  if(spec.crane)t.crane={slew:0,reach:3,grip:0,phase:'idle',y:1.9,target:0,held:null,heldMesh:null,onDone:null};
  t.mark=new T.Mesh(new T.RingGeometry(0.55,0.8,28),new T.MeshBasicMaterial({color:0xffc83d,transparent:true,opacity:0.85,side:T.DoubleSide,depthTest:false}));
  t.mark.rotation.x=-Math.PI/2;t.mark.renderOrder=15;t.mark.visible=false;scene.add(t.mark);
  ground(x,z,th,spec.hl,spec.hw,t.q);
  trailers.push(t);return t;
}
function towed(v){return trailers.find(t=>t.hitch===v)||null;}

/* ---------- Flèche d'objectif ---------- */
const arrow=new T.Group();
{const m=new T.MeshBasicMaterial({color:0xffc83d,transparent:true,opacity:0.9,depthTest:false});
 const c=new T.Mesh(new T.ConeGeometry(0.35,0.9,4),m);c.rotation.x=Math.PI/2;c.position.z=0.9;c.renderOrder=21;
 const s=new T.Mesh(new T.BoxGeometry(0.2,0.08,0.9),m);s.position.z=0.2;s.renderOrder=21;
 arrow.add(c);arrow.add(s);}
scene.add(arrow);

// Marqueur de destination (toucher/clic)
const marker=new T.Mesh(new T.RingGeometry(0.3,0.5,24),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.8,side:T.DoubleSide,depthTest:false}));
marker.rotation.x=-Math.PI/2;marker.visible=false;marker.renderOrder=15;scene.add(marker);
