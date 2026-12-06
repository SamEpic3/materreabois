/* Véhicules et remorques : modèles 3D, caractéristiques, création */
/* ---------- VTT ---------- */
const TL=1.9;
/* VTT : carrosserie moulée (ailes avant et arrière), réservoir, siège rembourré, guidon qui tourne,
   supports tubulaires, pneus à crampons. L'avant est vers +z. */
const VTT_GEO=(()=>{
  // Aile avant : nez qui descend vers les phares, arche au-dessus des roues
  const fr=new T.Shape();
  fr.moveTo(0.22,0.86);fr.lineTo(0.72,0.9);fr.quadraticCurveTo(1.0,0.9,1.08,0.72);fr.lineTo(1.08,0.62);
  fr.lineTo(0.98,0.62);fr.absarc(0.62,0.34,0.46,Math.PI*0.17,Math.PI*0.83,false);fr.lineTo(0.22,0.66);fr.lineTo(0.22,0.86);
  const front=sideExtrude(fr,1.18,0.03);
  // Aile arrière
  const rr=new T.Shape();
  rr.moveTo(-0.3,0.84);rr.lineTo(-0.85,0.88);rr.quadraticCurveTo(-1.08,0.88,-1.1,0.7);rr.lineTo(-1.1,0.62);rr.lineTo(-1.0,0.62);
  rr.absarc(-0.62,0.34,0.46,Math.PI*0.83,Math.PI*0.17,true);rr.lineTo(-0.3,0.66);rr.lineTo(-0.3,0.84);
  const rear=sideExtrude(rr,1.18,0.03);
  // Réservoir et capot central, siège rembourré
  const tk=new T.Shape();tk.moveTo(0.0,0.86);tk.lineTo(0.42,0.88);tk.quadraticCurveTo(0.5,1.04,0.34,1.08);tk.lineTo(0.06,1.06);tk.quadraticCurveTo(-0.02,1.0,0.0,0.86);
  const tank=sideExtrude(tk,0.5,0.05);
  const st=new T.Shape();st.moveTo(-0.66,0.92);st.lineTo(0.04,0.92);st.lineTo(0.04,1.02);st.quadraticCurveTo(-0.03,1.08,-0.13,1.08);st.lineTo(-0.56,1.06);st.quadraticCurveTo(-0.68,1.04,-0.66,0.92);
  const seat=sideExtrude(st,0.42,0.04);
  // Châssis, moteur, repose-pieds
  const frame=mergeGeos([new T.BoxGeometry(0.5,0.34,1.5).translate(0,0.56,-0.05),new T.BoxGeometry(0.44,0.3,0.5).translate(0,0.5,-0.05)]);
  const feet=mergeGeos([new T.BoxGeometry(0.26,0.04,0.62).translate(0.4,0.46,-0.08),new T.BoxGeometry(0.26,0.04,0.62).translate(-0.4,0.46,-0.08)]);
  // Supports tubulaires avant et arrière (cadre + barreaux)
  function rack(z0,z1,y){
    const parts=[],w=1.04,d=Math.abs(z1-z0),zc=(z0+z1)/2;
    [-w/2,w/2].forEach(x=>parts.push(cyl(0.018,d,6).rotateX(Math.PI/2).translate(x,y,zc)));
    [z0,z1].forEach(z=>parts.push(cyl(0.018,w,6).rotateZ(Math.PI/2).translate(0,y,z)));
    for(let k=1;k<4;k++)parts.push(cyl(0.012,d,5).rotateX(Math.PI/2).translate(-w/2+k*w/4,y,zc));
    [[-w/2,z0],[w/2,z0],[-w/2,z1],[w/2,z1]].forEach(([x,z])=>parts.push(cyl(0.016,0.1,6).translate(x,y-0.05,z)));
    return mergeGeos(parts);
  }
  const racks=mergeGeos([rack(0.6,1.02,0.97),rack(-0.62,-1.06,0.95)]);
  // Pare-chocs avant tubulaire et attache-remorque
  const bump=mergeGeos([cyl(0.025,0.7,8).rotateZ(Math.PI/2).translate(0,0.56,1.2),cyl(0.022,0.2,6).rotateX(Math.PI/2).translate(0.3,0.56,1.12),cyl(0.022,0.2,6).rotateX(Math.PI/2).translate(-0.3,0.56,1.12),
    new T.BoxGeometry(0.08,0.06,0.32).translate(0,0.42,-1.08),new T.SphereGeometry(0.035,8,6).translate(0,0.48,-1.22)]);
  // Guidon (tourne avec la direction)
  const bars=mergeGeos([cyl(0.022,0.32,6).translate(0,0.16,0),cyl(0.02,0.78,8).rotateZ(Math.PI/2).translate(0,0.3,-0.03),new T.BoxGeometry(0.16,0.07,0.1).translate(0,0.31,0.02)]);
  const grips=mergeGeos([cyl(0.03,0.13,8).rotateZ(Math.PI/2).translate(0.33,0.3,-0.03),cyl(0.03,0.13,8).rotateZ(Math.PI/2).translate(-0.33,0.3,-0.03)]);
  // Phares et feu arrière, silencieux
  const lamps=mergeGeos([cyl(0.075,0.05,12).rotateX(Math.PI/2).translate(0.28,0.76,1.1),cyl(0.075,0.05,12).rotateX(Math.PI/2).translate(-0.28,0.76,1.1)]);
  const tail=new T.BoxGeometry(0.16,0.06,0.03).translate(0,0.8,-1.12);
  const muffler=mergeGeos([cyl(0.06,0.4,10).rotateX(Math.PI/2).translate(0.34,0.68,-0.9),cyl(0.03,0.1,8).rotateX(Math.PI/2).translate(0.34,0.68,-1.12)]);
  return {front,rear,tank,seat,frame,feet,racks,bump,bars,grips,lamps,tail,muffler};
})();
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
  const g=new T.Group(),G=VTT_GEO;
  const body=new T.MeshPhongMaterial({color:0x3d6b35,flatShading:true,shininess:30,specular:0x333333});
  const black=mat(0x1c1c1c),steel=new T.MeshPhongMaterial({color:0x2e3134,shininess:40,specular:0x444444}),chrome=new T.MeshPhongMaterial({color:0xb8bcc0,shininess:90,specular:0x888888});
  const seatM=new T.MeshPhongMaterial({color:0x232323,shininess:20,specular:0x222222});
  const add=(geo,m)=>{const me=new T.Mesh(geo,m);g.add(me);return me;};
  add(G.frame,steel);add(G.feet,black);add(G.front,body);add(G.rear,body);add(G.tank,body);add(G.seat,seatM);
  add(G.racks,steel);add(G.bump,steel);add(G.muffler,chrome);
  add(G.lamps,new T.MeshBasicMaterial({color:0xfff3b0}));add(G.tail,new T.MeshBasicMaterial({color:0xc0261e}));
  const bars=new T.Group();bars.position.set(0,0.98,0.38);bars.rotation.x=-0.25;g.add(bars);
  bars.add(new T.Mesh(G.bars,steel),new T.Mesh(G.grips,black));
  const {wheels,pivots}=addWheels(g,0.34,0.3,0.56,0.62,-0.62);
  shadows(g);addSilhouette(g);
  return {g,wheels,pivots,bars};
}
function addWheels(g,wr,ww,wx,zf,zr){
  const W=wheelGeo(wr,ww),tire=mat(0x1b1b1b),hub=new T.MeshPhongMaterial({color:0x8a8e92,shininess:50,specular:0x555555});
  const wheels=[],pivots=[];
  const mk=()=>{const w=new T.Group();w.add(new T.Mesh(W.tread,tire));w.add(new T.Mesh(W.rim,hub));return w;};
  [[wx,zf],[-wx,zf]].forEach(([x,z])=>{const pv=new T.Group();pv.position.set(x,wr,z);const w=mk();pv.add(w);g.add(pv);pivots.push(pv);wheels.push(w);});
  [[wx,zr],[-wx,zr]].forEach(([x,z])=>{const w=mk();w.position.set(x,wr,z);g.add(w);wheels.push(w);});
  return {wheels,pivots};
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
const PICKUP_GEO=(()=>{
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
  const lathe=(m,pts)=>add(m,new T.LatheGeometry(pts.map(([x,r])=>new T.Vector2(r,x)),28).rotateZ(-Math.PI/2));
  // Bloc en éventail autour de l'essieu : crampons et rayons (skew : décalage d'un bout à l'autre)
  function spoke(m,ang,half,r0,r1,x0,x1,skew){
    const g=new T.BoxGeometry(1,1,1),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const far=p.getX(i)>0,r=p.getY(i)>0?r1:r0,t=ang+(p.getZ(i)>0?half:-half)/r+(far?skew||0:0);p.setXYZ(i,far?x1:x0,r*Math.cos(t),r*Math.sin(t));}
    add(m,g);
  }
  lathe('w_tire',[[-0.13,0.26],[-0.16,0.30],[-0.158,0.37],[-0.12,0.398],[0.12,0.398],[0.158,0.37],[0.16,0.30],[0.13,0.26]]);
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2;spoke('w_tire',a,0.036,0.392,0.42,-0.135,-0.012,0.09);spoke('w_tire',a+Math.PI/22,0.036,0.392,0.42,0.012,0.135,-0.09);}
  lathe('w_rim',[[0.09,0.272],[0.148,0.272],[0.158,0.255],[0.135,0.235],[0.07,0.228]]);
  lathe('w_dark',[[0.07,0.228],[0.06,0.001]]);
  lathe('w_dark',[[-0.12,0.001],[-0.12,0.262],[0.07,0.272]]);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;[-0.032,0.032].forEach(d=>spoke('w_rim',a+d,0.019,0.07,0.236,0.095,0.132));}
  rod('w_rim',0.115,0,0,0.09,0.06,'x',20);rod('w_dark',0.152,0,0,0.04,0.025,'x',16);
  for(let i=0;i<6;i++){const a=(i+0.5)/6*Math.PI*2;rod('w_rim',0.148,0.064*Math.cos(a),0.064*Math.sin(a),0.011,0.018,'x',8);}
  const out={};for(const k in parts)out[k]=softNormals(mergeGeos(parts[k]));
  return out;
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
  vtt:{name:'VTT',build:makeVTT,hitch:1.15,wb:1.25,wr:0.34,maxF:9,maxR:3.5,acc:6.5,mudLoss:0.6,steer:0.55,hl:0.8,hw:0.55,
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
