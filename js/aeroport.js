/* L'aéroport : piste asphaltée de 164 m au bout de la route de l'est, aire de stationnement, hangar, manche à air
   et la guérite où l'on achète un avion de brousse (voir avion.js). Tout est plat : le terrain y est aplani (monde.js). */
const AIRPORT=(()=>{
  const Y=AIR_H,R=AERO.runway,A=AERO.apron,g=new T.Group();
  const asph=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#3d3f42';c.fillRect(0,0,w,h);for(let i=0;i<3500;i++){const v=40+Math.random()*50|0;c.fillStyle=`rgba(${v},${v+2},${v+5},0.55)`;c.fillRect(Math.random()*w,Math.random()*h,2,2);}});
  asph.wrapS=asph.wrapT=T.RepeatWrapping;
  const am=new T.MeshLambertMaterial({map:asph,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const flat=(x0,x1,z0,z1,y,u)=>{const gg=new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2).translate((x0+x1)/2,y,(z0+z1)/2);
    if(u){const uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(x1-x0)/6,uv.getY(i)*(z1-z0)/6);}return gg;};
  const road=new T.Mesh(mergeGeos([flat(R.x0,R.x1,R.z0,R.z1,Y+0.04,true),flat(A.x0,A.x1,A.z0,A.z1,Y+0.04,true)]),am);road.receiveShadow=true;g.add(road);
  // Marquages : ligne centrale pointillée, seuils, bords, lignes des places
  const lm=c=>new T.MeshBasicMaterial({color:c,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  const zc=(R.z0+R.z1)/2,wl=[],yl=[];
  for(let x=R.x0+14;x<R.x1-20;x+=12)wl.push(flat(x,x+6,zc-0.18,zc+0.18,Y+0.06));
  [R.x0+3,R.x1-3-12].forEach(x0=>{for(let k=0;k<6;k++){const z=R.z0+1.2+k*2.0;wl.push(flat(x0,x0+10,z,z+0.9,Y+0.06));}});
  wl.push(flat(R.x0,R.x1,R.z0+0.25,R.z0+0.45,Y+0.06),flat(R.x0,R.x1,R.z1-0.45,R.z1-0.25,Y+0.06));
  AERO.spots.forEach(([x,z])=>{yl.push(flat(x-4.6,x-4.4,z-5,z+5,Y+0.06),flat(x-4.6,x+4.6,z-5.05,z-4.85,Y+0.06),flat(x-4.6,x+4.6,z+4.85,z+5.05,Y+0.06));});
  g.add(new T.Mesh(mergeGeos(wl),lm(0xf2f2f2)),new T.Mesh(mergeGeos(yl),lm(0xe8c23a)));
  // Numéros de piste, lisibles à l'approche (09 vers l'est, 27 vers l'ouest)
  [['09',R.x0+17,-Math.PI/2],['27',R.x1-17,Math.PI/2]].forEach(([t,x,ry])=>{
    const tex=canvasTex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f2f2f2';c.font='bold 96px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h/2);});
    const m=new T.Mesh(new T.PlaneGeometry(5,5).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tex,transparent:true,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}));
    m.rotation.y=ry;m.position.set(x,Y+0.07,zc);g.add(m);});
  // Balises de bord de piste
  const bl=[];for(let x=R.x0+6;x<=R.x1-5;x+=18)[R.z0-0.8,R.z1+0.8].forEach(z=>bl.push(new T.BoxGeometry(0.25,0.3,0.25).translate(x,Y+0.15,z)));
  g.add(new T.Mesh(mergeGeos(bl),new T.MeshPhongMaterial({color:0xf2d24a,flatShading:true})));
  // Hangar : arche de tôle ouverte vers la piste
  {const H0=AERO.hangar,hw=H0.w/2,hd=H0.d/2,hg=new T.Group();
    const tin=new T.MeshPhongMaterial({color:0x9aa2a6,shininess:40,flatShading:true,side:T.DoubleSide});
    const arch=new T.Mesh(new T.CylinderGeometry(hw,hw,H0.d,20,1,true,Math.PI/2,Math.PI).rotateX(Math.PI/2),tin);hg.add(arch);
    const back=new T.Mesh(new T.CircleGeometry(hw,20,0,Math.PI).translate(0,0,hd),new T.MeshPhongMaterial({color:0x7d858a,flatShading:true,side:T.DoubleSide}));hg.add(back);
    const ribs=[];for(let k=0;k<=4;k++)ribs.push(new T.TorusGeometry(hw,0.07,5,20,Math.PI).translate(0,0,-hd+k*H0.d/4));
    hg.add(new T.Mesh(mergeGeos(ribs),new T.MeshPhongMaterial({color:0x5d666b,flatShading:true})));
    hg.scale.set(1,0.62,1);hg.position.set(H0.x,Y+0.04,H0.z);hg.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});g.add(hg);
    for(let k=0;k<=8;k++){const z=H0.z-hd+k*H0.d/8;addCol(H0.x-hw,z,0.7);addCol(H0.x+hw,z,0.7);}
    for(let k=1;k<7;k++)addCol(H0.x-hw+k*H0.w/7,H0.z+hd,0.7);}
  // Guérite : petit comptoir avec panneau
  {const K=AERO.kiosk,kg=new T.Group();
    box(2.6,2.3,2.0,mat(0xb23a2a),0,1.15,0,kg);box(3.0,0.14,2.4,mat(0x3a3430),0,2.37,0,kg);box(1.5,0.9,0.06,mat(0x9ec3d6),0,1.45,1.03,kg);box(2.0,0.1,0.5,mat(0xc9c2b4),0,0.95,1.2,kg);
    const sign=new T.Mesh(new T.PlaneGeometry(2.6,1.0),new T.MeshBasicMaterial({map:canvasTex(512,192,(c,w,h)=>{c.fillStyle='#16324a';c.fillRect(0,0,w,h);c.fillStyle='#f4f1e8';c.font='bold 54px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('✈ AVIONS',w/2,h*0.34);c.font='bold 40px Arial';c.fillStyle='#f2c744';c.fillText('à vendre',w/2,h*0.72);})}));
    sign.position.set(0,3.1,1.0);kg.add(sign);box(0.1,0.8,0.1,mat(0x444444),-1.1,2.75,1.0,kg);box(0.1,0.8,0.1,mat(0x444444),1.1,2.75,1.0,kg);
    kg.position.set(K.x,Y,K.z);kg.rotation.y=Math.PI;kg.traverse(o=>{if(o.isMesh){o.castShadow=true;}});g.add(kg);addCol(K.x,K.z,1.5);}
  // Manche à air
  const S0=AERO.sock,sockG=new T.Group();
  box(0.12,6,0.12,mat(0xdddddd),0,3,0,sockG);
  const cone=new T.Group();cone.position.set(0,5.9,0);sockG.add(cone);
  [0xff7a1a,0xf4f4f4,0xff7a1a,0xf4f4f4].forEach((c,i)=>{const m=new T.Mesh(new T.CylinderGeometry(0.34-i*0.06,0.4-i*0.06,0.5,10,1,true).rotateZ(Math.PI/2).translate(0.35+i*0.5,0,0),new T.MeshPhongMaterial({color:c,side:T.DoubleSide}));cone.add(m);});
  sockG.position.set(S0.x,Y,S0.z);g.add(sockG);addCol(S0.x,S0.z,0.3);
  scene.add(g);
  label('Aéroport',AERO.hangar.x-4,Y+9,AERO.runway.z1+8,40);
  return {g,cone};
})();
{const _pl=pavedLift;pavedLift=function(x,z){
  if(x>AERO.runway.x0-2&&x<AERO.apron.x1+170&&z>AERO.runway.z0-1&&z<AERO.apron.z1+1){
    const R=AERO.runway,A=AERO.apron;
    if((x>=R.x0&&x<=R.x1&&z>=R.z0&&z<=R.z1)||(x>=A.x0&&x<=A.x1&&z>=A.z0&&z<=A.z1))return 0.04;}
  return _pl(x,z);};}
{const _u=updateVTT;updateVTT=function(dt){_u(dt);AIRPORT.cone.rotation.y=Math.PI*0.62+Math.sin(S.time*0.35)*0.25;AIRPORT.cone.rotation.z=-0.25+Math.sin(S.time*1.7)*0.08;};}

/* ----- La guérite : acheter un avion ----- */
const AVION_PRICE=25000;
let _avConfirm=0;
function planeSpotFree(){
  for(const [x,z,th] of AERO.spots){if(vehSpotFree({spec:SPECS.avion,id:'_'},x,z,th)&&!vehicles.some(v=>Math.hypot(v.x-x,v.z-z)<5))return {x,z,th};}
  return null;
}
function avionBuyContext(){
  const K=AERO.kiosk;if(Math.hypot(P.x-K.x,P.z-K.z)>3.8)return null;
  const own=vehicles.filter(v=>v.type==='avion').length;
  return {act:{label:`✈️ ${own?'Acheter un autre avion':'Acheter l\'avion de brousse'} — ${AVION_PRICE.toLocaleString('fr-CA')} $`,fn:()=>{
    if(S.money<AVION_PRICE){toast('Pas assez d\'argent : l\'avion coûte '+AVION_PRICE.toLocaleString('fr-CA')+' $');return;}
    const sp=planeSpotFree();if(!sp){toast('Aucune place de libre sur l\'aire de stationnement');return;}
    if(!(_avConfirm>S.time)){_avConfirm=S.time+6;toast('Appuie encore pour confirmer l\'achat : '+AVION_PRICE.toLocaleString('fr-CA')+' $');return;}
    _avConfirm=0;S.money-=AVION_PRICE;J.buy('un avion de brousse',AVION_PRICE);sfxCash();
    makeVehicle('avion',sp.x,sp.z,sp.th);toast('✈️ Ton avion t\'attend sur l\'aire de stationnement !');}},
    info:'Un avion de brousse : 2 places, gros pneus, décolle en moins de 80 m'};
}
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inShack||P.carry||P.pail)return r;
  const a=avionBuyContext();if(!a)return r;
  if(!r.act)return Object.assign({},r,{act:a.act,info:a.info});
  return Object.assign({},r,{act2:a.act,info:r.info||a.info});};}
