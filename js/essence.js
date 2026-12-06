/* Essence : réservoirs des véhicules, station-service du village, plein à la pompe, jerrican rouge.
   Chaque véhicule a un réservoir (TANK dans vehicules.js : v.tank litres, v.fuel litres restants) qui se vide
   selon la distance parcourue, en avant comme en reculant. À sec, il ne repart plus : il faut un jerrican ou la pompe.
   Pendant le plein, le véhicule est immobilisé (v.fueling). L'argent est prélevé à la fin; si le compte ne suffit pas,
   le réservoir se remplit jusqu'à ce que le compte soit à 0 $. */
const GAS_PRICE=1.85;        // $ le litre
const FILL_RATE=5;           // litres par seconde (véhicule et jerrican)
const CAN_CAP=20;            // litres dans le jerrican rouge
const CAN_PRICE=25;
const GAS={lx:-8.5,lz:2.2};  // centre de l'îlot des pompes (repère du village)
const PUMP_ZS=[-3,0,3];      // position des pompes le long de l'îlot
const PUMPS=PUMP_ZS.map(z=>vpos(GAS.lx,GAS.lz+z));
const fuelTxt=n=>(Math.round(n*10)/10).toString().replace('.',',');
const canL=it=>it&&it.d&&it.d.l?it.d.l:0;
let GAS_ROOF=null;           // toit de la station (devient transparent quand on est dessous)

/* ---------- La station : îlot, trois pompes, grand toit plat sur deux poteaux ---------- */
{
  const mk=(c,o)=>new T.MeshPhongMaterial(Object.assign({color:c,flatShading:true,shininess:20},o||{}));
  const red=mk(0xb3241f),white=mk(0xf2f0ea),dark=mk(0x2b2f33),conc=mk(0xb9b6ae),black=mk(0x161616);
  const g=new T.Group(),p0=vpos(GAS.lx,GAS.lz);
  // Asphalte autour des pompes et devant le magasin (de la façade jusqu'à la rue)
  const pad=new T.Mesh(new T.PlaneGeometry(13.1,15.8).rotateX(-Math.PI/2).translate(-2.45,0.045,0.1),new T.MeshLambertMaterial({color:0x3d3f42,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  pad.receiveShadow=true;g.add(pad);
  PAVED.push([GAS.lx-9,GAS.lx+4.1,GAS.lz-7.8,GAS.lz+8,0.05]);
  // Îlot de béton
  box(1.3,0.2,11.6,conc,0,0.1,0,g);
  // Pompes : corps blanc, haut rouge, écran, flexible et pistolet de chaque côté
  const disp=new T.MeshBasicMaterial({map:canvasTex(128,64,(c,w,h)=>{c.fillStyle='#10200f';c.fillRect(0,0,w,h);c.fillStyle='#7dff8a';c.font='bold 30px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('1,85 $/L',w/2,h/2);})});
  PUMP_ZS.forEach(z=>{
    box(0.55,1.15,0.9,white,0,0.2+0.575,z,g);box(0.6,0.5,0.95,red,0,0.2+1.15+0.25,z,g);box(0.64,0.08,1.0,dark,0,0.2+1.65+0.04,z,g);
    [-1,1].forEach(s=>{
      const d=new T.Mesh(new T.PlaneGeometry(0.62,0.3),disp);d.position.set(s*0.285,1.2,z);d.rotation.y=s*Math.PI/2;g.add(d);
      box(0.1,0.34,0.2,black,s*0.33,0.82,z+0.27,g);box(0.05,0.55,0.05,black,s*0.34,0.6,z+0.27,g);   // pistolet et flexible
    });
  });
  // Poteaux et toit plat (assez haut pour passer l'abatteuse); le toit devient transparent quand on est dessous
  [-5.6,5.6].forEach(z=>box(0.4,5.0,0.4,white,0,2.5,z,g));
  GAS_ROOF=new T.MeshPhongMaterial({color:0xe8e6e0,flatShading:true,shininess:10,transparent:true,opacity:1});
  box(8.4,0.3,14.6,GAS_ROOF,0,5.15,0,g);
  [-1,1].forEach(s=>{box(8.8,0.8,0.2,red,0,5.2,s*7.4,g);box(0.2,0.8,14.8,red,s*4.4,5.2,0,g);});
  const sg=new T.MeshBasicMaterial({map:canvasTex(1024,64,(c,w,h)=>{c.fillStyle='#b3241f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 40px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('STATION-SERVICE  ·  ESSENCE  ·  1,85 $/L',w/2,h/2+2);})});
  [-1,1].forEach(s=>{const sp=new T.Mesh(new T.PlaneGeometry(12,0.7),sg);sp.position.set(s*4.51,5.2,0);sp.rotation.y=s*Math.PI/2;g.add(sp);});
  const glow=new T.Mesh(new T.PlaneGeometry(7.4,13).rotateX(Math.PI/2).translate(0,4.99,0),new T.MeshBasicMaterial({color:0xfff6d8,transparent:true,opacity:1,depthWrite:false}));glow.userData.fade=true;g.add(glow);
  GAS_ROOF.userData.glow=glow.material;
  g.position.set(p0.x,VIL_H,p0.z);g.rotation.y=VROT;shadows(g);scene.add(g);
  // Collisions : l'îlot (pompes comprises) et les poteaux
  PUMP_ZS.forEach(z=>{const w=vpos(GAS.lx,GAS.lz+z);addCol(w.x,w.z,0.62);});   // seulement les pompes : on passe entre elles
  label('Station-service',p0.x,VIL_H+7.2,p0.z,16);
}

/* ---------- Le jerrican rouge : un objet qui contient de l'essence (d.l litres), jamais empilable ---------- */
{const _d=itemDef;itemDef=function(id){
  if(id==='jerrican')return {kind:'jerrican',name:'Jerrican d\'essence',stack:1};
  return _d(id);};}
function makeCanModel(){
  const g=new T.Group(),r=new T.MeshPhongMaterial({color:0xc4261d,shininess:40,flatShading:true}),y=new T.MeshPhongMaterial({color:0xe8c23a,shininess:30}),k=new T.MeshPhongMaterial({color:0x222222});
  g.add(new T.Mesh(new T.BoxGeometry(0.36,0.46,0.17).translate(0,0.25,0),r));
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.2,0.04,0.1).translate(0,0.5,0),new T.BoxGeometry(0.04,0.1,0.1).translate(-0.1,0.45,0),new T.BoxGeometry(0.04,0.1,0.1).translate(0.1,0.45,0)]),r));   // poignée
  g.add(new T.Mesh(mergeGeos([new T.CylinderGeometry(0.03,0.038,0.17,10).rotateZ(-0.7).translate(0.185,0.55,0),new T.CylinderGeometry(0.04,0.04,0.025,10).rotateZ(-0.7).translate(0.236,0.607,0)]),y));   // bec : incliné vers le haut, collé au coin du dessus
  g.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.2,0.02,0.01).translate(0,0.28,0.09),new T.BoxGeometry(0.02,0.2,0.01).translate(0,0.28,0.09)]),k));
  return g;
}
// Jerrican tenu en main par sa poignée
const handCan=makeCanModel();handCan.position.set(0,-1.18,0.02);handCan.visible=false;player.armR.add(handCan);
{const _u=updateToolVisual;updateToolVisual=function(){_u();const s=INV[S.hot];handCan.visible=S.mode==='foot'&&!P.carry&&!P.pail&&!!s&&s.id==='jerrican';};}
{const _il=itemLabel;itemLabel=function(it){if(it&&it.id==='jerrican')return `Jerrican d'essence (${fuelTxt(canL(it))}/${CAN_CAP} L)`;return _il(it);};}
{const _ic=itemIcon;itemIcon=function(it){
  if(it&&it.id==='jerrican'){const src=thumb('jerrican',makeCanModel,false);return src?`<img src="${src}" alt="">`:'<span class="emo">⛽</span>';}
  return _ic(it);};}
{const _dm=dropModel;dropModel=function(it){
  if(it.id==='jerrican'){const g=new T.Group(),m=makeCanModel();m.scale.setScalar(0.9);g.add(m);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
  return _dm(it);};}

/* ----- Au magasin général (rayon Carburant) ----- */
STORE_SECS.push('Carburant');
{const _hs=renderHuntShop;renderHuntShop=function(L,sec){
  _hs(L,sec);
  sec('Carburant');
  const d=document.createElement('div');d.className='item';const src=thumb('jerrican',makeCanModel,false);
  d.innerHTML=(src?`<img class="thumb" src="${src}" alt="">`:'<div class="thumb emoji">⛽</div>')+`<div class="txt"><b>Jerrican rouge ${CAN_CAP} L</b> — ${CAN_PRICE} $<p>Vide à l'achat : remplis-le à une pompe de la station-service, puis sers-t'en pour dépanner un véhicule tombé à sec. Il ne s'empile pas.</p><p class="stats">Essence : ${fuelTxt(GAS_PRICE)} $ le litre</p></div>`;
  const b=document.createElement('button');b.textContent='Acheter';b.disabled=S.money<CAN_PRICE;
  b.onclick=()=>{const item={id:'jerrican',n:1,d:{l:0}};if(S.money<CAN_PRICE||!buyCheck(item))return;S.money-=CAN_PRICE;giveItem(item);J.buy('un jerrican',CAN_PRICE);sfxCash();toast('⛽ Jerrican : dans ton inventaire');renderShop();};
  d.appendChild(b);L.appendChild(d);
};}

/* ---------- Consommation : seulement quand on conduit, en avant comme en reculant ---------- */
{const _uv=updateVehicle;updateVehicle=function(v,dt){
  const x=v.x,z=v.z;_uv(v,dt);
  if(!v.tank||!(S.mode==='vtt'&&V===v)||v.fueling)return;
  const d=Math.hypot(v.x-x,v.z-z);
  if(d>0&&v.fuel>0){
    v.fuel=Math.max(0,v.fuel-d*TANK[v.type].use/100);
    if(v.fuel<=0){toast('⛽ Panne sèche ! Un jerrican d\'essence ou la pompe du village');v._dry=true;}
    else if(v.fuel<v.tank*0.15&&!v._low){v._low=true;toast('⛽ Le réservoir est presque vide');}
  }
  if(v.fuel>v.tank*0.2)v._low=false;
};}

/* ---------- Faire le plein ---------- */
let FUELING=null;   // {kind:'veh'|'can', v, it, pump, added, max, limited, charged}
const fuelCost=l=>Math.min(S.money,Math.ceil(l*GAS_PRICE-1e-9));
function pumpAt(x,z,r){let b=null,bd=r;PUMPS.forEach(p=>{const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;b=p;}});return b;}
function pumpVehicle(pump){   // le véhicule (avec réservoir) le plus proche du joueur, garé près de la pompe
  let b=null,bd=7;
  vehicles.forEach(v=>{if(!v.tank||v.spec.boat||Math.hypot(v.x-pump.x,v.z-pump.z)>4.8)return;const d=Math.hypot(v.x-P.x,v.z-P.z);if(d<bd){bd=d;b=v;}});
  return b;
}
function startFuel(kind,pump,v,it){
  const space=kind==='veh'?v.tank-v.fuel:CAN_CAP-canL(it);
  if(space<0.1){toast(kind==='veh'?'⛽ Le réservoir est déjà plein':'⛽ Le jerrican est déjà plein');return;}
  const afford=Math.floor(S.money/GAS_PRICE*10)/10;
  if(afford<0.1){toast('⛽ Pas assez d\'argent pour de l\'essence');return;}
  FUELING={kind,v,it,pump,added:0,max:Math.min(space,afford),limited:afford<space};
  if(kind==='veh'){v.fueling=true;v.v=0;}
  sfxKnock(pump.x,pump.z,0.4);toast(`⛽ Plein en cours : ${fuelTxt(GAS_PRICE)} $ le litre`);
}
function endFuel(why){
  const f=FUELING;if(!f)return;FUELING=null;
  if(f.v)f.v.fueling=false;
  const cost=f.added>0.01?fuelCost(f.added):0;
  if(cost>0){S.money-=cost;J.buy(`${fuelTxt(f.added)} L d'essence`,cost);sfxCash();}
  if(f.kind==='can')renderInv();
  if(f.added<=0.01){toast(why==='stop'?'⛽ Plein arrêté':'⛽ Plein annulé');return;}
  if(why==='done')toast(f.limited?`⛽ Plus d'argent : +${fuelTxt(f.added)} L, −${cost} $`:`⛽ Plein fait : +${fuelTxt(f.added)} L, −${cost} $`);
  else toast(`⛽ Plein ${why==='stop'?'arrêté':'annulé'} : +${fuelTxt(f.added)} L, −${cost} $`);
}
function tickGas(){
  const dt=Math.min(0.1,Math.max(0,S.time-(tickGas.t||S.time)));tickGas.t=S.time;
  const f=FUELING;
  if(f){
    let ok=true;
    if(f.kind==='veh')ok=vehicles.includes(f.v)&&(S.mode==='vtt'?V===f.v:S.mode==='foot'&&Math.hypot(P.x-f.pump.x,P.z-f.pump.z)<6);
    else ok=S.mode==='foot'&&heldItem()===f.it&&Math.hypot(P.x-f.pump.x,P.z-f.pump.z)<3.6;   // jerrican : on change d'outil ou on s'éloigne = annulé
    if(!ok)endFuel('cancel');
    else{
      const d=Math.min(FILL_RATE*dt,f.max-f.added);f.added+=d;
      if(f.kind==='veh')f.v.fuel=Math.min(f.v.tank,f.v.fuel+d);
      else{f.it.d=f.it.d||{};f.it.d.l=Math.min(CAN_CAP,canL(f.it)+d);}
      if(f.added>=f.max-1e-6){if(f.kind==='veh')f.v.fuel=Math.min(f.v.tank,f.v.fuel);endFuel('done');}
      else if(f.kind==='can')renderInv();
    }
  }
  // Toit : transparent quand on est dessous (sinon on ne voit plus rien en vue isométrique)
  if(GAS_ROOF){
    const m=S.mode==='vtt'&&V?V:P,dx=m.x-PUMPS[1].x,dz=m.z-PUMPS[1].z,lx=dx*VR.x+dz*VR.z,lz=dx*VF.x+dz*VF.z;
    const under=Math.abs(lx)<5.2&&Math.abs(lz)<8;
    GAS_ROOF.opacity+=((under?0.15:1)-GAS_ROOF.opacity)*Math.min(1,dt*6);GAS_ROOF.userData.glow.opacity=GAS_ROOF.opacity;
    // Toit estompé : il n'écrit plus dans le tampon de profondeur, sinon le joueur et les véhicules (dessinés après) disparaissent derrière lui
    GAS_ROOF.depthWrite=GAS_ROOF.opacity>0.97;
  }
  // Jauge d'essence dans le haut de l'écran, pendant qu'on conduit
  const gauge=S.mode==='vtt'&&V&&V.tank>0;
  $('sFuelWrap').classList.toggle('hidden',!gauge);
  if(gauge){const pc=Math.round(V.fuel/V.tank*100);$('sFuel').textContent=pc;$('sFuel').style.color=pc<=15?'#ff6b5a':'';}
}
{const _uh=updateHUD;updateHUD=function(){tickGas();_uh();};}

/* ---------- Boutons d'action ---------- */
function pourCan(v){
  const it=heldItem();if(!it||it.id!=='jerrican')return;
  const n=Math.min(canL(it),v.tank-v.fuel);if(n<0.05)return;
  v.fuel=Math.min(v.tank,v.fuel+n);it.d.l=Math.max(0,canL(it)-n);v._dry=false;
  sfxKnock(v.x,v.z,0.4);renderInv();toast(`⛽ +${fuelTxt(n)} L dans le ${v.spec.name} (${fuelTxt(v.fuel)}/${v.tank} L)`);
}
function putAction(r,a){if(!r.act)r.act=a;else if(!r.act2)r.act2=a;}
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'&&S.mode!=='vtt')return r;
  if(S.mode==='foot'&&(S.inShack||P.carry||P.pail))return r;
  const f=FUELING;
  if(f){r.act=r.act2=null;r.act={label:`Arrêter le plein (+${fuelTxt(f.added)} L · ${fuelCost(f.added)} $)`,fn:()=>endFuel('stop'),cool:true};r.info=`⛽ ${fuelTxt(GAS_PRICE)} $ le litre`;return r;}
  const held=S.mode==='foot'?heldItem():null,can=held&&held.id==='jerrican'?held:null;
  if(S.mode==='vtt'){
    if(!V||!V.tank)return r;
    const pump=pumpAt(V.x,V.z,4.8);
    if(pump){
      const full=V.tank-V.fuel<0.1;
      if(!full)putAction(r,{label:`Faire le plein (${fuelTxt(V.fuel)}/${V.tank} L)`,fn:()=>startFuel('veh',pump,V)});
      r.info=full?'⛽ Réservoir plein':`⛽ ${fuelTxt(GAS_PRICE)} $ le litre`;
    }
    return r;
  }
  const pump=pumpAt(P.x,P.z,3.2);
  let filled=false;
  if(pump){
    const veh=pumpVehicle(pump);
    if(can&&CAN_CAP-canL(can)>=0.1){putAction(r,{label:`Remplir le jerrican (${fuelTxt(canL(can))}/${CAN_CAP} L)`,fn:()=>startFuel('can',pump,null,can)});filled=true;r.info=`⛽ ${fuelTxt(GAS_PRICE)} $ le litre`;}
    else if(veh&&veh.tank-veh.fuel>=0.1){putAction(r,{label:`Faire le plein : ${veh.spec.name} (${fuelTxt(veh.fuel)}/${veh.tank} L)`,fn:()=>startFuel('veh',pump,veh)});r.info=`⛽ ${fuelTxt(GAS_PRICE)} $ le litre`;}
    else if(veh)r.info='⛽ Réservoir plein';
    else r.info=(r.info?r.info+' · ':'')+'⛽ Stationne un véhicule près de la pompe, ou prends un jerrican';
  }
  // Jerrican en main avec de l'essence : on dépanne le véhicule le plus proche
  if(can&&canL(can)>0.05){
    let b=null,bd=1e9;
    vehicles.forEach(v=>{if(!v.tank||v.spec.boat||v.tank-v.fuel<0.1)return;const d=Math.hypot(v.x-P.x,v.z-P.z);if(d<(v.spec.enterR||3)+0.8&&d<bd){bd=d;b=v;}});
    if(b)putAction(r,{label:`Verser l'essence dans le ${b.spec.name} (${fuelTxt(canL(can))} L)`,fn:()=>pourCan(b)});
  }
  return r;};}
