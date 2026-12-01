/* Cabanes préfabriquées : cinq modèles à placer librement (catalogue, sur ses terres, angle libre).
   Chacune a un plancher qui suit le terrain, une porte (on peut entrer : le toit disparaît quand on est dedans),
   un mât électrique sur le faîte et des lanternes extérieures (fermé / ouvert / auto, comme la cabane du camp). */
const CAB_TYPES={
  cabinette:{name:'Petite cabane',art:'la',icon:'🛖',price:2500,W:4.6,D:3.8,H:2.5,pitch:0.38,walls:'plank',wc:['#8a5a3c','#5a3a26'],roof:'tin',porch:0,chim:false,kw:0.25,
    desc:'Une petite cabane en planches avec un toit de tôle : un abri simple pour la nuit ou pour ranger le matériel.'},
  chalet:{name:'Chalet en rondins',art:'le',icon:'🏡',price:6500,W:6.8,D:5.6,H:2.9,pitch:0.5,walls:'log',roof:'red',porch:2.0,chim:true,kw:0.5,
    desc:'Un chalet en rondins avec une galerie couverte à l\'avant et une cheminée de pierres.'},
  cabane_a:{name:'Chalet en A',art:'le',icon:'⛺',price:8500,W:6.4,D:8.0,H:0,pitch:0,walls:'a',roof:'dark',porch:1.6,chim:false,kw:0.6,
    desc:'Un chalet en A : un grand toit en pente jusqu\'au sol, une grande fenêtre en façade et une petite terrasse.'},
  grande:{name:'Grande cabane en rondins',art:'la',icon:'🏠',price:15000,W:10.4,D:7.8,H:3.3,pitch:0.5,walls:'log',roof:'green',porch:2.4,chim:true,kw:0.9,gableP:true,
    desc:'Une grande cabane en rondins avec une galerie sur toute la façade, un toit vert et une grosse cheminée.'},
  pavillon:{name:'Pavillon de chasse',art:'le',icon:'🏰',price:28000,W:15,D:9.6,H:3.7,pitch:0.46,walls:'log',roof:'dark',porch:3.0,chim:true,chim2:true,kw:1.4,gableP:true,
    desc:'Un immense pavillon en rondins : grande galerie, deux cheminées, assez de place pour toute la gang.'},
  sucrerie_s:{name:'Cabane à sucre (petite)',art:'la',icon:'🍁',price:5500,W:6.6,D:5.8,H:3.2,pitch:0.38,walls:'plank',wc:['#7b5236','#4b311f'],roof:'tin',porch:0,chim:false,kw:0.3,sugar:1,
    desc:'Cabane à sucre préfabriquée : abrite 1 évaporateur avec son équipement (pompe, osmose, cuve, réservoir). Pose l\'équipement à l\'intérieur, où tu veux : tout se relie tout seul au raccord de tuyau (devant, à droite) et au mât.'},
  sucrerie_m:{name:'Cabane à sucre (moyenne)',art:'la',icon:'🍁',price:9500,W:10,D:6.8,H:3.3,pitch:0.4,walls:'plank',wc:['#7b5236','#4b311f'],roof:'tin',porch:0,chim:false,kw:0.5,sugar:2,
    desc:'Cabane à sucre préfabriquée : abrite jusqu\'à 2 évaporateurs avec leur équipement. Tout ce qu\'on pose à l\'intérieur se relie tout seul au raccord de tuyau (devant, à droite) et au mât.'},
  sucrerie_l:{name:'Cabane à sucre (grande)',art:'la',icon:'🍁',price:30000,W:19,D:11.6,H:3.8,pitch:0.4,walls:'plank',wc:['#7b5236','#4b311f'],roof:'tin',porch:0,chim:false,kw:0.8,sugar:4,
    desc:'Grande cabane à sucre préfabriquée : abrite jusqu\'à 4 évaporateurs avec leur équipement. Tout ce qu\'on pose à l\'intérieur se relie tout seul au raccord de tuyau (devant, à droite) et au mât.'},
  camp:{name:'Camp',art:'le',icon:'🏕️',price:0,W:12,D:9,H:3.4,pitch:0.5,walls:'log',roof:'red',porch:2.8,chim:true,kw:1.0,gableP:true,fixed:true,rockers:[-4.6,-3.1],
    desc:'La cabane du camp de départ.'}
};
const CAB_MATS={};
function cabMat(key,mk){return CAB_MATS[key]||(CAB_MATS[key]=mk());}
const xgMat=r=>cabMat('xg'+r,()=>{const m=texMat(r==='green'?shingleTex('#35553f','#223829'):r==='red'?shingleTex('#5a2a22','#3e1c17'):shingleTex('#3d312b','#261e1a'),1,1);m.side=T.DoubleSide;return m;});
const roofMat=r=>cabMat('roof'+r,()=>r==='tin'?texMat(sidingTex('#8396a0','#566872',true),14,1):r==='red'?texMat(shingleTex('#5a2a22','#3e1c17'),16,6):r==='green'?texMat(shingleTex('#35553f','#223829'),16,6):texMat(shingleTex('#3d312b','#261e1a'),16,6));
const plankMat=(c0,c1,rx)=>cabMat('plank'+c0+rx,()=>texMat(sidingTex(c0,c1,true),rx,1));
const woodMat=()=>cabMat('wood',()=>mat(0x6e5236));
const deckMat=()=>cabMat('deck',()=>texMat(sidingTex('#9a7a55','#5e4632',true),1,1));
const stoneBase=()=>cabMat('base',()=>mat(0x7b7870));
const WALL_LOG=()=>[CABIN_LOG,RING_M,RING_M];

// Lanternes extérieures : [x,z,orientation] (0 = vers +z). Chaque cabane a son propre verre pour s'allumer seule.
function makeLamps(spots,y){
  const dark=cabMat('lampdark',()=>new T.MeshPhongMaterial({color:0x23272b,shininess:20,flatShading:true})),glass=new T.MeshBasicMaterial({color:0x6a6450}),g=new T.Group(),glows=[];
  spots.forEach(([px,pz,rot])=>{
    const lamp=new T.Group();
    lamp.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.06,0.06,0.2).translate(0,0.18,0.1),new T.ConeGeometry(0.15,0.1,8).translate(0,0.33,0.2),new T.CylinderGeometry(0.1,0.1,0.04,8).translate(0,-0.03,0.2)]),dark));
    lamp.add(new T.Mesh(new T.CylinderGeometry(0.1,0.1,0.22,8).translate(0,0.15,0.2),glass));
    lamp.position.set(px,y,pz);lamp.rotation.y=rot;g.add(lamp);
    const sp=new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));
    sp.scale.setScalar(2.2);sp.position.set(px+Math.sin(rot)*0.45,y+0.15,pz+Math.cos(rot)*0.45);g.add(sp);glows.push(sp);
  });
  return {g,glass,glows};
}
// Mât électrique sur le faîte : tuyau, platine, deux jambes de force, traverse, connecteur
function makeMast(x,z,baseY,topY){
  const g=new T.Group(),steel=cabMat('mast',()=>new T.MeshPhongMaterial({color:0x9aa0a4,shininess:50,flatShading:true})),dark=cabMat('lampdark',()=>null),h=topY-baseY;
  g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.05,0.06,h,8).translate(0,h/2,0),new T.BoxGeometry(0.5,0.05,0.5).translate(0,0.03,0)]),steel));
  const con=new T.Mesh(new T.BoxGeometry(0.16,0.16,0.16),dark);con.position.set(0,h,0);g.add(con);g.position.set(x,baseY,z);return g;
}
function openingsX(W,doorX,step){const xs=[];for(let x=-W/2+1.3;x<=W/2-1.3+0.01;x+=step)if(Math.abs(x-doorX)>1.5)xs.push(x);return xs;}

// Cabane à toit en deux pans (rondins ou planches)
function buildGableCabin(s){
  const W=s.W,D=s.D,H=s.H,p=s.pitch,g=new T.Group(),rg=new T.Group(),cols=[],f=D/2,doorX=W*0.18,log=s.walls==='log';
  // Fondation de pierre (cache les pentes) et murs
  g.add(new T.Mesh(new T.BoxGeometry(W+0.5,1.4,D+0.5).translate(0,-0.66,0),stoneBase()));
  if(log)g.add(new T.Mesh(logWalls(W,D,H,0.17),WALL_LOG()));
  else{const pm=plankMat(s.wc[0],s.wc[1],6);g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(W+0.36,H,0.36).translate(0,H/2,f),new T.BoxGeometry(W+0.36,H,0.36).translate(0,H/2,-f),new T.BoxGeometry(0.36,H,D).translate(W/2,H/2,0),new T.BoxGeometry(0.36,H,D).translate(-W/2,H/2,0)]),pm));}
  // Pignons en planches et toit (le toit, les pignons et les cheminées disparaissent quand on entre)
  const over=0.6,L=D/2/Math.cos(p)+over,ry=H-0.2+L/2*Math.sin(p),ridge=H-0.2+L*Math.sin(p)+0.1;
  // Pignons : leur bord du haut suit le dessous du toit (pas de jour entre le pignon et les tuiles)
  const up=z=>H-0.2+L*Math.sin(p)-0.05*Math.tan(p)-Math.abs(z)*Math.tan(p)-0.09/Math.cos(p),zb=D/2+0.1,yb=H-0.08,ye=Math.max(yb,up(zb)+0.07),gs=new T.Shape();
  gs.moveTo(-zb,yb);gs.lineTo(zb,yb);gs.lineTo(zb,ye);gs.lineTo(0,up(0)+0.07);gs.lineTo(-zb,ye);gs.lineTo(-zb,yb);
  const gg=sideExtrude(gs,0.14,0);
  rg.add(new T.Mesh(mergeGeos([gg.clone().translate(W/2,0,0),gg.clone().translate(-W/2,0,0),new T.BoxGeometry(0.28,0.4,D+0.2).translate(W/2,H-0.02,0),new T.BoxGeometry(0.28,0.4,D+0.2).translate(-W/2,H-0.02,0)]),plankMat('#7a5232','#4d3220',Math.round(W*1.2))));
  roofTex(rg,W,D,ry,roofMat(s.roof),p,over);
  // Porte, fenêtres
  const dg=doorGeo(1.1,2.2,doorX,f+0.19);g.add(new T.Mesh(dg.door,mat(0x6a4426)),new T.Mesh(dg.frame,mat(0x4d3220)),new T.Mesh(dg.knob,mat(0x2a2a2a)));
  const wo=log?0:0.035;   // murs en planches : le verre était dans le même plan que le mur (scintillement) → on sort un peu les fenêtres
  const wf=[],wg=[],win=(x,z,ry2,w)=>{const ww=windowGeo(w,0.95,x,1.6,z,ry2);wf.push(ww.frame);wg.push(ww.glass);};
  const fx=openingsX(W,doorX,Math.max(2.6,W/4));fx.forEach(x=>{win(x,f+0.19+wo,0,1.1);win(x,-f-0.19-wo,Math.PI,1.1);});
  for(let z=-D/2+1.4;z<=D/2-1.4+0.01;z+=Math.max(2.6,D/3)){win(W/2+0.19+wo,z,Math.PI/2,1.0);win(-W/2-0.19-wo,z,-Math.PI/2,1.0);}
  g.add(new T.Mesh(mergeGeos(wf),mat(0xe8e0cc)),new T.Mesh(mergeGeos(wg),CABIN_WIN));
  // Même porte et mêmes fenêtres vus de l'intérieur (les rondins les cachent autrement)
  { const i=0.2+wo,dgi=doorGeo(1.1,2.2,doorX,f-i,Math.PI);g.add(new T.Mesh(dgi.door,mat(0x6a4426)),new T.Mesh(dgi.frame,mat(0x4d3220)),new T.Mesh(dgi.knob,mat(0x2a2a2a)));
    const wfi=[],wgi=[],wi=(x,z,ry2,w)=>{const ww=windowGeo(w,0.95,x,1.6,z,ry2);wfi.push(ww.frame);wgi.push(ww.glass);};
    fx.forEach(x=>{wi(x,f-i,Math.PI,1.1);wi(x,-f+i,0,1.1);});
    for(let z=-D/2+1.4;z<=D/2-1.4+0.01;z+=Math.max(2.6,D/3)){wi(W/2-i,z,-Math.PI/2,1.0);wi(-W/2+i,z,Math.PI/2,1.0);}
    g.add(new T.Mesh(mergeGeos(wfi),mat(0xe8e0cc)),new T.Mesh(mergeGeos(wgi),CABIN_WIN)); }
  // Cheminée(s) de pierres, dans le toit
  const chim=[];if(s.chim)chim.push([-W/2+1.2,-D/4]);if(s.chim2)chim.push([W/2-1.2,-D/4]);
  chim.forEach(([cx,cz],i)=>rg.add(new T.Mesh(stoneStack(0.7,0.7,ridge+0.9,cx,0,cz,9+i),new T.MeshPhongMaterial({color:0x8d8a84,flatShading:true,vertexColors:true,shininess:3}))));
  // Galerie couverte
  if(s.porch){const dep=s.porch,x0=-W/2-0.1,x1=W/2+0.1,w=x1-x0,mx=0,zp=f+dep-0.15,px=[],qs=0.2,tq=Math.tan(qs),y0=up(f)+0.02,ys=z=>y0-(z-f)*tq,hp=ys(zp)-0.13-0.15;   // le versant de la galerie colle sous l'avant-toit
    g.add(new T.Mesh(new T.BoxGeometry(w,0.18,dep).translate(mx,0.09,f+dep/2),deckMat()));
    const n=Math.max(2,Math.round(w/2.6));for(let k=0;k<=n;k++)px.push(x0+0.12+k*(w-0.24)/n);
    if(s.gableP)px.push(doorX-1.8,doorX+1.8);
    g.add(new T.Mesh(mergeGeos(px.map(x=>new T.CylinderGeometry(0.09,0.1,hp,8).translate(x,0.15+hp/2,zp))),woodMat()));px.forEach(x=>cols.push([x,zp,0.15]));
    const rp=[];[[x0+0.1,doorX-0.8],[doorX+0.8,x1-0.1]].forEach(([a,b])=>{rp.push(new T.BoxGeometry(b-a,0.07,0.09).translate((a+b)/2,0.95,zp+0.03),new T.BoxGeometry(b-a,0.05,0.06).translate((a+b)/2,0.3,zp+0.03));for(let x=a+0.2;x<b-0.05;x+=0.22)rp.push(new T.BoxGeometry(0.04,0.62,0.04).translate(x,0.62,zp+0.03));});
    [x0+0.1,x1-0.1].forEach(x=>{rp.push(new T.BoxGeometry(0.07,0.07,dep-0.3).translate(x,0.95,f+dep/2));for(let z=f+0.3;z<zp-0.05;z+=0.22)rp.push(new T.BoxGeometry(0.04,0.62,0.04).translate(x,0.62,z));});
    rp.push(new T.BoxGeometry(1.5,0.09,0.4).translate(doorX,0.045,zp+0.3));g.add(new T.Mesh(mergeGeos(rp),woodMat()));
    // Versant de la galerie : sa face du haut touche le dessous de l'avant-toit, puis il descend vers l'avant
    const zEnd=f+dep+0.3,Ls=(zEnd-(f-0.05))/Math.cos(qs),zc=(zEnd+f-0.05)/2,pr=new T.Mesh(new T.BoxGeometry(w+0.5,0.12,Ls),roofMat(s.roof));
    pr.position.set(mx,ys(zc)-0.06,zc);pr.rotation.x=qs;rg.add(pr);
    // Petit toit à deux versants au-dessus de la porte : posé sur le versant de la galerie (même pente) et il rentre dans le grand toit
    // Petit pignon au-dessus de la porte : crête de niveau, bas des versants sur le versant de la galerie,
    // et l'arrière découpé (trapèze) pour finir pile sur la surface du grand toit (rien ne dépasse dedans)
    if(s.gableP){const hw=1.9,gp=0.55,tp=Math.tan(p),A=up(0)+0.17/Math.cos(p),zF=zEnd,eav=z=>ys(z)+0.02,
      yR=eav(zF)+hw*Math.tan(gp),zR=(A-yR)/tp,zE=(A-y0-f*tq-0.02)/(tp-tq),yE=eav(zE),K=1.3,pos=[],uv=[];
      [1,-1].forEach(sd=>{const v=[[sd*hw,eav(zF),zF],[0,yR,zF],[0,yR,zR],[sd*hw,yE,zE]];
        [0,1,2,0,2,3].forEach(i=>{const q=v[i];pos.push(q[0],q[1],q[2]);uv.push((hw-Math.abs(q[0]))/Math.cos(gp)*K,q[2]*K);});});
      const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gg.computeVertexNormals();
      rg.add(new T.Mesh(gg,xgMat(s.roof)));
      // Planches de rive, faîtière, pignon en planches
      const GL=Math.hypot(hw,yR-eav(zF));
      [1,-1].forEach(sd=>{const r=new T.Mesh(new T.BoxGeometry(GL+0.1,0.14,0.1),woodMat());r.position.set(sd*hw/2,(yR+eav(zF))/2,zF);r.rotation.z=-sd*Math.atan2(yR-eav(zF),hw);rg.add(r);});
      rg.add(new T.Mesh(new T.BoxGeometry(0.2,0.08,zF-zR).translate(0,yR+0.03,(zF+zR)/2),mat(0x2b2623)));
      const zt=zF-0.3,yb=eav(zt)-0.02,sh=new T.Shape();sh.moveTo(-hw+0.1,0);sh.lineTo(hw-0.1,0);sh.lineTo(0,yR-0.06-yb);sh.lineTo(-hw+0.1,0);
      const tri=new T.Mesh(new T.ShapeGeometry(sh),plankMat('#7a5232','#4d3220',4));tri.position.set(doorX,yb,zt);rg.add(tri);
      // tout le pignon est centré sur la porte
      for(let i=rg.children.length-5;i<rg.children.length-1;i++)rg.children[i].position.x+=doorX;}
  }else g.add(new T.Mesh(new T.BoxGeometry(1.5,0.16,0.55).translate(doorX,0.08,f+0.5),stoneBase()));
  // Lanternes et mât
  const lamps=makeLamps([[doorX-1.15,f+0.2,0],[doorX+1.15,f+0.2,0],[W/2+0.2,D/4,Math.PI/2],[-W/2-0.2,D/4,-Math.PI/2],[0,-f-0.2,Math.PI]],2.1);
  const mx=W*0.2,top=ridge+2.9;g.add(lamps.g);
  g.add(rg);
  return {g,rg,lamps,cols,doorX,top,mx,mast:()=>makeMast(mx,0,ridge-0.1,top),wallsRect:[W/2,D/2],front:f};
}

// Chalet en A : toit en pente jusqu'au sol, pignons en planches, grande fenêtre en façade
function buildAFrame(s){
  const W=s.W,D=s.D,a=1.05,hw=W/2+0.15,Hr=hw*Math.tan(a),g=new T.Group(),rg=new T.Group(),cols=[],f=D/2;
  g.add(new T.Mesh(new T.BoxGeometry(W+0.5,1.2,D+0.5).translate(0,-0.56,0),stoneBase()));
  // Pignon : le haut suit le dessous des pans de toit
  const yu=x=>Hr+0.06-Math.abs(x)*Math.tan(a)-0.09/Math.cos(a),xb=W/2+0.12,sh=new T.Shape();
  sh.moveTo(-xb,0);sh.lineTo(xb,0);sh.lineTo(xb,Math.max(0,yu(xb)+0.06));sh.lineTo(0,yu(0)+0.06);sh.lineTo(-xb,Math.max(0,yu(xb)+0.06));sh.lineTo(-xb,0);
  const gt=new T.ShapeGeometry(sh);const wallM=cabMat('aWall',()=>{const m=texMat(sidingTex('#9a7a55','#5e4632',true),5,1);m.side=T.DoubleSide;return m;});
  [1,-1].forEach(sd=>{const m=new T.Mesh(gt,wallM);m.position.set(0,0,sd*f);g.add(m);});
  const Lr=hw/Math.cos(a)+0.2,rm=roofMat(s.roof);
  [1,-1].forEach(sd=>{const sl=new T.Mesh(new T.BoxGeometry(Lr,0.18,D+0.6),rm);sl.position.set(sd*hw/2,Hr/2+0.06,0);sl.rotation.z=-sd*a;rg.add(sl);});
  rg.add(new T.Mesh(new T.BoxGeometry(0.3,0.16,D+0.7).translate(0,Hr+0.04,0),mat(0x2b2623)));
  // Porte au pied de la façade, grande fenêtre dans le pignon
  const dg=doorGeo(1.1,2.2,0,f+0.06);g.add(new T.Mesh(dg.door,mat(0x6a4426)),new T.Mesh(dg.frame,mat(0x4d3220)),new T.Mesh(dg.knob,mat(0x2a2a2a)));
  const wf=[],wg=[];[[-1.4,1.75,0.8,1.1],[1.4,1.75,0.8,1.1],[0,3.15,1.7,1.0],[0,4.4,0.6,0.8]].forEach(([x,y,w,h])=>{const ww=windowGeo(w,h,x,y,f+0.07,0);wf.push(ww.frame);wg.push(ww.glass);});
  const wb=windowGeo(1.4,1.0,0,2.0,-f-0.07,Math.PI);wf.push(wb.frame);wg.push(wb.glass);
  g.add(new T.Mesh(mergeGeos(wf),mat(0xe8e0cc)),new T.Mesh(mergeGeos(wg),CABIN_WIN));
  { // Porte et fenêtres vues de l'intérieur (le mur du pignon les cache sinon)
    const dgi=doorGeo(1.1,2.2,0,f-0.08,Math.PI);g.add(new T.Mesh(dgi.door,mat(0x6a4426)),new T.Mesh(dgi.frame,mat(0x4d3220)),new T.Mesh(dgi.knob,mat(0x2a2a2a)));
    const wfi=[],wgi=[];[[-1.4,1.75,0.8,1.1],[1.4,1.75,0.8,1.1],[0,3.15,1.7,1.0],[0,4.4,0.6,0.8]].forEach(([x,y,w,h])=>{const ww=windowGeo(w,h,x,y,f-0.08,Math.PI);wfi.push(ww.frame);wgi.push(ww.glass);});
    const wbi=windowGeo(1.4,1.0,0,2.0,-f+0.08,0);wfi.push(wbi.frame);wgi.push(wbi.glass);
    g.add(new T.Mesh(mergeGeos(wfi),mat(0xe8e0cc)),new T.Mesh(mergeGeos(wgi),CABIN_WIN)); }
  // Terrasse devant
  const dep=s.porch,rp=[];g.add(new T.Mesh(new T.BoxGeometry(W,0.18,dep).translate(0,0.09,f+dep/2),deckMat()));
  [-W/2+0.1,W/2-0.1].forEach(x=>{rp.push(new T.BoxGeometry(0.07,0.07,dep-0.1).translate(x,0.95,f+dep/2));for(let z=f+0.2;z<f+dep-0.05;z+=0.22)rp.push(new T.BoxGeometry(0.04,0.62,0.04).translate(x,0.62,z));});
  [[-W/2+0.1,-0.8],[0.8,W/2-0.1]].forEach(([x0,x1])=>{rp.push(new T.BoxGeometry(x1-x0,0.07,0.09).translate((x0+x1)/2,0.95,f+dep-0.06));for(let x=x0+0.1;x<x1;x+=0.22)rp.push(new T.BoxGeometry(0.04,0.62,0.04).translate(x,0.62,f+dep-0.06));});
  g.add(new T.Mesh(mergeGeos(rp),woodMat()));
  const lamps=makeLamps([[-1.2,f+0.2,0],[1.2,f+0.2,0],[0,-f-0.2,Math.PI]],2.3);
  g.add(lamps.g);g.add(rg);
  return {g,rg,lamps,cols,doorX:0,mast:()=>makeMast(0,0,Hr-0.1,Hr+2.8),top:Hr+2.8,mx:0,wallsRect:[W/2,D/2],front:f,aFrame:true,inW:W/2-0.7};
}

CABIN_WIN.side=T.DoubleSide;   // les vitres se voient aussi de l'intérieur
const cabBuild=(k,s)=>s.walls==='a'?buildAFrame(s):buildGableCabin(s);
function cabModel(k){const m=cabBuild(k,CAB_TYPES[k]);return m.g;}

// Plancher en planches qui suit le relief (coordonnées du monde)
// Plancher PLAT : au niveau du point le plus haut du terrain sous la cabane (il ne suit jamais la pente)
function cabFloorLevel(b,hw,hd){let m=-1e9;for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const w=lw(b,-hw+2*hw*i/6,-hd+2*hd*j/6);m=Math.max(m,H(w.x,w.z));}return m+0.07;}
function makeCabFloor(b,hw,hd){
  const sx=Math.max(2,Math.ceil(hw*2/1.2)),sz=Math.max(2,Math.ceil(hd*2/1.2)),g=new T.PlaneGeometry(hw*2,hd*2,sx,sz).rotateX(-Math.PI/2),pos=g.attributes.position;
  b._fl=cabFloorLevel(b,hw,hd);
  for(let i=0;i<pos.count;i++){const w=lw(b,pos.getX(i),pos.getZ(i));pos.setXYZ(i,w.x,b._fl,w.z);}
  g.computeVertexNormals();
  const m=new T.Mesh(g,cabMat('floor'+Math.round(hw),()=>texMat(sidingTex('#a98558','#6b5033',true),Math.round(hw*2.2),1)));m.receiveShadow=true;return m;
}
function createCabin(k){return (b,o)=>{
  const s=CAB_TYPES[k],m=cabBuild(k,s);
  bakeStatic(m.g);o.add(m.g);if(b.mast){const w=new T.Group();w.add(m.mast());o.add(w);}   // le mât électrique s'achète à part (Meubles)
  o.roof=m.rg;o.glass=m.lamps.glass;o.glows=m.lamps.glows;o.lk=0;o.type=k;
  const [hw,hd]=m.wallsRect,fl=makeCabFloor(b,hw,hd);fl.userData.isFloor=true;scene.add(fl);o.meshes.push(fl);
  // Chaises berçantes sur la galerie (le camp)
  (s.rockers||[]).forEach(x=>{const p=lw(b,x,hd+1.4),ch=makeRocker();ch.g.position.set(p.x,H(p.x,p.z)+0.18,p.z);ch.g.rotation.y=b.rot||0;shadows(ch.g);scene.add(ch.g);o.meshes.push(ch.g);o.seat(p.x,p.z,b.rot||0,0.36,ch.rock,'chaise');});
  // Murs : des petits cercles tout le tour, sauf devant la porte
  const put=(x,z)=>{const c=lw(b,x,z);o.col(c.x,c.z,0.42);};
  if(m.aFrame){for(let z=-hd;z<=hd+0.01;z+=0.6){put(m.inW,z);put(-m.inW,z);}for(let x=-m.inW;x<=m.inW+0.01;x+=0.6){put(x,-hd);put(x,hd);}}
  else{for(let x=-hw;x<=hw+0.01;x+=0.6){put(x,-hd);put(x,hd);}for(let z=-hd+0.6;z<hd-0.01;z+=0.6){put(-hw,z);put(hw,z);}}
  m.cols.forEach(([x,z,r])=>{if(Math.abs(x-m.doorX)<0.55)return;const c=lw(b,x,z);o.col(c.x,c.z,r);});
};}
// Zones de pose : des cercles qui couvrent le rectangle
function footOf(s){const r=1.7,out=[],hw=s.W/2-r*0.7,hd=s.D/2-r*0.7,nx=Math.max(1,Math.ceil(2*hw/2.4)),nz=Math.max(1,Math.ceil(2*hd/2.4));
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)out.push([-hw+2*hw*i/nx,-hd+2*hd*j/nz,r]);return out;}

Object.keys(CAB_TYPES).forEach(k=>{const s=CAB_TYPES[k],m=cabBuild(k,s);
  SOCK[k]=[m.mx,m.top,0];SOCK_KINDS.push(k);
  KINDS[k]={name:s.name,art:s.art,price:s.price,icon:s.icon,dist:Math.max(s.W,s.D)/2+3,foot:footOf(s),model:()=>cabModel(k),create:createCabin(k),init:()=>({mode:'auto'}),near:b=>b,nearR:Math.max(s.W,s.D)/2+2,
    fixed:!!s.fixed,rect:[s.W/2,s.D/2],doorX:m.doorX,camH:s.walls==='a'?2.9:s.H,camW:s.walls==='a'?s.W/2-0.9:s.W/2,cabinKw:s.kw,desc:s.desc+` Lanternes (${fmtK(s.kw)} kW) comprises; le mât électrique s'achète à part (bouton Meubles, dedans). Pose-la sur un terrain presque plat.`};
  if(!s.fixed)KIND_IDS.push(k);m.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});});

// Terrain presque plat : les quatre coins à moins de 0,7 m du centre
{const _pp=placeProblem;placeProblem=function(k,pos,moving){
  const w=_pp(k,pos,moving);if(w||!KINDS[k].rect)return w;
  const [hw,hd]=KINDS[k].rect,h0=H(pos.x,pos.z);
  for(const [x,z] of [[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd]]){const c=lw(pos,x,z);if(Math.abs(H(c.x,c.z)-h0)>0.7)return 'Terrain trop en pente pour cette cabane';}
  return '';};}

/* ----- Lumières de chaque cabane ----- */
const cabins=()=>S.builds.filter(b=>b._o&&KINDS[b.k]&&KINDS[b.k].cabinKw);
function cabWants(b){const m=b.mode||'auto';return m==='on'||(m==='auto'&&SKY.day<0.55);}
function cabLit(b){const n=ELEC.nets.get(b.id);return !!(cabWants(b)&&n&&n.powered);}
const insideCab=b=>{const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=P.x-b.x,dz=P.z-b.z,lx=c*dx-s*dz,lz=s*dx+c*dz,[hw,hd]=KINDS[b.k].rect;return Math.abs(lx)<hw-0.2&&Math.abs(lz)<hd-0.2;};
{const _uc=updateCamp;updateCamp=function(dt){
  _uc(dt);
  {const cs=S.builds.filter(b=>b.k==='camp');   // un seul camp : on garde celui qui a un mât
   if(cs.length>1){const keep=cs.find(b=>b.mast)||cs[0];cs.forEach(b=>{if(b!==keep){despawnBuild(b);S.builds.splice(S.builds.indexOf(b),1);}});}}
  if(!S.builds.some(b=>b.k==='camp'))addBuild('camp',{x:CABIN.x,z:CABIN.z,rot:0},{id:'camp'});   // la cabane du camp existe toujours
  let best=null,bd=1e9;
  cabins().forEach(b=>{const o=b._o;
    const t=cabLit(b)?1:0;o.lk+=(t-o.lk)*Math.min(1,dt*3);
    o.glass.color.setRGB(0.42+0.58*o.lk,0.39+0.55*o.lk,0.31+0.3*o.lk);o.glows.forEach(sp=>{sp.material.opacity=0.9*o.lk;});
    if(o.lk>0.05){const d=Math.hypot(P.x-b.x,P.z-b.z);if(d<bd){bd=d;best=b;}}
  });
  // L'unique vraie lumière de la scène suit la cabane allumée la plus proche
  if(best){const [hw,hd]=KINDS[best.k].rect,q=lw(best,0,hd+2.4);campLight.position.set(q.x,H(best.x,best.z)+2.9,q.z);campLight.intensity=1.3*best._o.lk;}
  else campLight.intensity=0;
};}

const MODE_NEXT={auto:'on',on:'off',off:'auto'},MODE_TXT={auto:'Auto',on:'Ouvert',off:'Fermé'};
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inShack||P.carry||P.wire)return r;
  const c=Math.cos,s=Math.sin;let near=null;
  cabins().forEach(b=>{const dx=P.x-b.x,dz=P.z-b.z,lx=c(b.rot||0)*dx-s(b.rot||0)*dz,lz=s(b.rot||0)*dx+c(b.rot||0)*dz,[hw,hd]=KINDS[b.k].rect,d=Math.hypot(Math.max(0,Math.abs(lx)-hw),Math.max(0,Math.abs(lz)-hd));if(d<2.2&&(!near||d<near.d))near={b,d};});
  if(!near)return r;
  const b=near.b,net=ELEC.nets.get(b.id),m=b.mode||'auto';
  if(!r.act)r.act={label:`💡 Lumières : ${MODE_TXT[m]} (changer)`,fn:()=>{b.mode=MODE_NEXT[m];toast(`💡 ${KINDS[b.k].name} : lumières ${MODE_TXT[b.mode].toLowerCase()}`);}};
  let st=net?`⚡ ${fmtK(net.prod)} kW produits`+(net.cap?` · batteries ${fmtK(net.stored)}/${fmtK(net.cap)} kWh`:''):'⚡ pas branché';
  if(!b.mast)st='⚡ pas de mât électrique (Meubles, dedans)';
  r.info=(r.info?r.info+' · ':'')+`${KINDS[b.k].name} · ${st}`;
  return r;};}

/* ----- Caméra à la 3e personne : elle ne traverse pas les murs des cabanes (vue de l'extérieur) ----- */
function camBoxes(){
  // Boîtes orientées : centre, axes locaux u (x) et v (z), demi-dimensions, hauteur du dessus
  const rot=(x,z,r,hw,hd,top)=>({x,z,ux:Math.cos(r),uz:-Math.sin(r),vx:Math.sin(r),vz:Math.cos(r),hw,hd,top});
  const out=[];
  S.builds.forEach(b=>{if(!b._o)return;const r=b.rot||0,h=H(b.x,b.z);
    if(KINDS[b.k]&&KINDS[b.k].cabinKw)out.push(rot(b.x,b.z,r,KINDS[b.k].rect[0],KINDS[b.k].rect[1],h+SOCK[b.k][1]-2.8));
    else if(b.k==='evapo')out.push(rot(b.x,b.z,r,SUC_W/2,SUC_D/2,h+SUC_H+SUC_RISE));
    else if(b.k==='garage')out.push(rot(b.x,b.z,r,GAR_W/2,GAR_D/2,h+GAR_H+2));
    else if(b.k==='becosse')out.push(rot(b.x,b.z,r,0.8,0.8,h+2.6));});
  VBOX.forEach(([lx,lz,hw,hd])=>{const p=vpos(lx,lz);out.push({x:p.x,z:p.z,ux:VR.x,uz:VR.z,vx:VF.x,vz:VF.z,hw,hd,top:VIL_H+11});});
  return out;
}
let camPushK=1;
function camWallPush(t,cx,cy,cz,dt){
  const sx=t.x,sy=t.y+1.5,sz=t.z,boxes=camBoxes().filter(q=>Math.hypot(q.x-cx,q.z-cz)<Math.max(q.hw,q.hd)*1.5+3||Math.hypot(q.x-sx,q.z-sz)<Math.max(q.hw,q.hd)*1.5+3);
  if(S.inShack||!boxes.length){camPushK=1;return {x:cx,y:cy,z:cz};}
  const inb=(q,x,y,z,m)=>{if(y>q.top)return false;const dx=x-q.x,dz=z-q.z,lx=q.ux*dx+q.uz*dz,lz=q.vx*dx+q.vz*dz;return Math.abs(lx)<q.hw+m&&Math.abs(lz)<q.hd+m;};
  const hit=k=>{const x=sx+(cx-sx)*k,y=sy+(cy-sy)*k,z=sz+(cz-sz)*k;return boxes.some(q=>inb(q,x,y,z,0.4)&&!inb(q,sx,sy,sz,0));};
  let target=1;
  if(hit(1)||boxes.some(q=>{for(let i=1;i<20;i++)if(hit(i/20))return true;return false;})){
    let lo=0,hi=1;for(let i=1;i<=20;i++)if(hit(i/20)){hi=i/20;lo=(i-1)/20;break;}
    for(let i=0;i<7;i++){const mid=(lo+hi)/2;if(hit(mid))hi=mid;else lo=mid;}
    target=lo;}
  const D=Math.hypot(cx-sx,cy-sy,cz-sz);target=Math.max(target,Math.min(1,0.55/D));
  // Se rapproche tout de suite, s'éloigne doucement : pas de saccades en longeant un mur
  camPushK=target<camPushK?target:camPushK+(target-camPushK)*Math.min(1,(dt||0.016)*5);
  const k=camPushK,lift=1.4*(1-clamp(k*D/4,0,1));
  return {x:sx+(cx-sx)*k,y:sy+(cy-sy)*k+lift,z:sz+(cz-sz)*k};
}

/* Niveau du plancher d'une cabane (plat) : on marche dessus, et l'équipement y est posé */
function floorAt(x,z,m){
  for(const b of S.builds){if(b._fl===undefined||!b._o||!KINDS[b.k]||!KINDS[b.k].rect)continue;
    const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=x-b.x,dz=z-b.z,lx=c*dx-s*dz,lz=s*dx+c*dz,[hw,hd]=KINDS[b.k].rect;
    if(Math.abs(lx)<hw-(m===undefined?0.2:m)&&Math.abs(lz)<hd-(m===undefined?0.2:m))return b._fl;}
  return null;
}
{const _w=walkH;walkH=function(x,z){const f=floorAt(x,z,0.05);return f!==null?f:_w(x,z);};}

/* ----- La lumière du soleil entre par les fenêtres : taches de lumière sur le plancher et faisceaux dans la poussière ----- */
function cabWindows(k){   // [x, z, nx, nz (vers l'extérieur), largeur] dans le repère de la cabane, comme les fenêtres du modèle
  const s=CAB_TYPES[k];if(!s||s.walls==='a')return [];
  const W=s.W,D=s.D,f=D/2,out=[];
  openingsX(W,W*0.18,Math.max(2.6,W/4)).forEach(x=>{out.push([x,f,0,1,1.1],[x,-f,0,-1,1.1]);});
  for(let z=-D/2+1.4;z<=D/2-1.4+0.01;z+=Math.max(2.6,D/3)){out.push([W/2,z,1,0,1.0],[-W/2,z,-1,0,1.0]);}
  return out;
}
const SUNP_MAT=new T.MeshBasicMaterial({color:0xfff0c4,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:T.DoubleSide});
const SUNB_MAT=new T.MeshBasicMaterial({color:0xffe9b0,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
let sunLightT=0;
function updateCabSun(dt){
  sunLightT-=dt;if(sunLightT>0)return;sunLightT=0.35;
  const L=new T.Vector3().copy(sun.position).sub(sun.target.position).normalize(),dir=L.clone().negate();
  const k=clamp(L.y*2.5,0,1)*SKY.day*(1-0.6*SKY.cloud);
  S.builds.forEach(b=>{
    if(b._fl===undefined||!b._o||!KINDS[b.k]||!KINDS[b.k].rect)return;
    const o=b._o,show=k>0.05&&L.y>0.12&&Math.hypot(P.x-b.x,P.z-b.z)<70;
    if(!show){if(o.sunP){o.sunP.visible=false;o.sunB.visible=false;}return;}
    const [hw,hd]=KINDS[b.k].rect,y0=H(b.x,b.z),fl=b._fl+0.03,cs=Math.cos(b.rot||0),sn=Math.sin(b.rot||0);
    const dl=[cs*dir.x-sn*dir.z,sn*dir.x+cs*dir.z];   // direction de la lumière dans le repère de la cabane
    const pp=[],bp=[];
    cabWindows(b.k).forEach(([wx,wz,nx,nz,w])=>{
      if(dl[0]*nx+dl[1]*nz>=-0.05)return;   // le soleil est de l'autre côté du mur
      const tx=Math.abs(nz),tz=Math.abs(nx),top=[],bot=[];
      [[-1,1.075],[1,1.075],[1,0.125],[-1,0.125]].forEach(([sg,yy])=>{   // coins de la fenêtre (haut puis bas)
        const lx=wx-nx*0.2+sg*tx*w/2,lz=wz-nz*0.2+sg*tz*w/2,wp=lw(b,lx,lz),py=y0+0.525+yy,t=(fl-py)/dir.y;
        top.push(new T.Vector3(wp.x,py,wp.z));
        let qx=lx+dl[0]*t,qz=lz+dl[1]*t;qx=clamp(qx,-hw+0.2,hw-0.2);qz=clamp(qz,-hd+0.2,hd-0.2);const qw=lw(b,qx,qz);bot.push(new T.Vector3(qw.x,fl,qw.z));});
      const quad=(a,c,d,e,arr)=>{[a,c,d,a,d,e].forEach(v=>arr.push(v.x,v.y,v.z));};
      quad(bot[0],bot[1],bot[2],bot[3],pp);
      for(let i=0;i<4;i++){const j=(i+1)%4;quad(top[i],top[j],bot[j],bot[i],bp);}
    });
    const mk=(arr,mat,key)=>{if(o[key]){o[key].geometry.dispose();}else{const m=new T.Mesh(new T.BufferGeometry(),mat.clone());m.renderOrder=5;m.frustumCulled=false;scene.add(m);o.meshes.push(m);o[key]=m;}
      const m=o[key];m.geometry=new T.BufferGeometry();m.geometry.setAttribute('position',new T.Float32BufferAttribute(arr,3));m.visible=arr.length>0;return m;};
    mk(pp,SUNP_MAT,'sunP').material.opacity=0.2*k;mk(bp,SUNB_MAT,'sunB').material.opacity=0.045*k;
  });
}
{const _uc=updateCamp;updateCamp=function(dt){_uc(dt);updateCabSun(dt);};}

/* ----- Lumière du jour à l'intérieur : quand on est dans une cabane, une lumière diffuse qui vient des fenêtres l'éclaire ----- */
const dayInLight=new T.PointLight(0xfffaf0,0,30,1.2);scene.add(dayInLight);
{const _uc=updateCamp;updateCamp=function(dt){_uc(dt);
  const b=S.inShack&&S.inShack._fl!==undefined&&S.inShack._o?S.inShack:null;
  let target=0;
  if(b){const s=CAB_TYPES[b.k];target=1.5*(0.15+0.85*SKY.day)*(1-0.4*SKY.cloud);   // un peu de clarté même la nuit n'est pas voulue : les lanternes s'en chargent
    if(SKY.day<0.3)target*=SKY.day/0.3;
    dayInLight.position.set(b.x,b._fl+2.5,b.z);dayInLight.distance=Math.max(s.W,s.D)*1.35;}
  dayInLight.intensity+=(target-dayInLight.intensity)*Math.min(1,dt*3);
  dayInLight.visible=dayInLight.intensity>0.01;};}
