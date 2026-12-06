/* L'avion de brousse : ailes hautes, gros pneus, queue à roulette. Pilotage simple et indulgent :
   joystick (ou WASD) = monter / descendre et tourner; gaz + et gaz − (boutons, ou Maj et X au clavier).
   Il décolle vers 55 km/h en tirant sur le manche, se redresse tout seul quand on lâche le joystick, ne décroche pas,
   et un atterrissage trop dur fait simplement rebondir. Pas d'essence. L'avant est vers +z, l'origine sous les roues. */
const PLANE={vLift:15,vAuto:23,vMin:12.5,ceil:130};

// Fuselage : sections [z, demi-largeur, bas, haut] reliées par des anneaux à 12 côtés (arêtes marquées, comme le reste du jeu)
function planeLoft(secs,n){
  n=n||12;const ring=([z,hw,yb,yt])=>{const yc=(yb+yt)/2,hh=(yt-yb)/2,a=[];
    for(let i=0;i<n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);a.push([hw*Math.sign(c)*Math.pow(Math.abs(c),0.75),yc+hh*Math.sign(s)*Math.pow(Math.abs(s),0.75),z]);}return a;};
  const R=secs.map(ring),pos=[];
  const tri=(a,b,c)=>pos.push(...a,...b,...c);
  for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=R[k][i],b=R[k][j],c=R[k+1][j],d=R[k+1][i];tri(a,b,c);tri(a,c,d);}
  const cap=(r,fl)=>{const c=r.reduce((m,p)=>[m[0]+p[0]/n,m[1]+p[1]/n,m[2]+p[2]/n],[0,0,0]);for(let i=0;i<n;i++){const j=(i+1)%n;fl?tri(c,r[j],r[i]):tri(c,r[i],r[j]);}};
  cap(R[0],true);cap(R[R.length-1],false);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
}
// Vitrage qui épouse le fuselage : mêmes sections, re-découpées finement, légèrement gonflées; keep(x,y,z,yc,hh) choisit les carreaux
function planeGlass(secs,n,sub,keep,grow){
  const R=[];for(let k=0;k<secs.length-1;k++)for(let j=0;j<sub;j++){const t=j/sub,a=secs[k],b=secs[k+1];R.push(a.map((v,i)=>v+(b[i]-v)*t));}
  R.push(secs[secs.length-1]);
  const ring=([z,hw,yb,yt])=>{const yc=(yb+yt)/2,hh=(yt-yb)/2,a=[];
    for(let i=0;i<n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);a.push([hw*Math.sign(c)*Math.pow(Math.abs(c),0.75)*grow,yc+hh*Math.sign(s)*Math.pow(Math.abs(s),0.75)*grow,z,yc,hh]);}return a;};
  const Q=R.map(ring),pos=[];
  for(let k=0;k<Q.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=Q[k][i],b=Q[k][j],c=Q[k+1][j],d=Q[k+1][i];
    const cx=(a[0]+b[0]+c[0]+d[0])/4,cy=(a[1]+b[1]+c[1]+d[1])/4,cz=(a[2]+b[2]+c[2]+d[2])/4;
    if(!keep(cx,cy,cz,(a[3]+c[3])/2,(a[4]+c[4])/2))continue;
    pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
}
function planeQuad(a,b,c,d){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();return g;}

const AVION_GEO=(()=>{
  const S=shaper(),{add,prism,box,rod,bar,done}=S;
  // Fuselage jaune, du capot à la queue
  // Fuselage jaune, ouvert sous la verrière (le pilote est assis dedans, pas à travers)
  const FUS=[[2.50,0.26,1.12,1.66],[2.25,0.38,0.98,1.72],[1.55,0.46,0.62,1.74],[1.0,0.6,0.2,1.72],[0.2,0.64,0.18,1.70],[-1.0,0.58,0.4,1.66],[-2.0,0.38,0.92,1.54],[-3.2,0.20,1.14,1.46],[-3.75,0.09,1.22,1.42]];
  add('paint',planeGlass(FUS,12,4,(x,y,z)=>!(z<0.95&&z>-1.0&&y>1.55),1));
  add('paint',planeLoft([FUS[0],[FUS[0][0]-0.005,...FUS[0].slice(1)]]));add('paint',planeLoft([[FUS[8][0]+0.005,...FUS[8].slice(1)],FUS[8]]));
  // Habitacle : plancher, rebords, tableau de bord
  box('trim',0,0.36,-0.1,0.6,0.04,1.6,0.01);

  // Capot moteur : tore d'entrée d'air, bande blanche
  add('trim',new T.TorusGeometry(0.27,0.05,6,14).translate(0,1.39,2.5));
  add('white',planeLoft([[1.45,0.465,0.86,1.74],[1.30,0.468,0.85,1.745],[1.30,0.468,0.85,1.745],[1.20,0.468,0.85,1.745]]));
  // Cabine : montants, toit, vitres (transparentes)
  [1,-1].forEach(s=>{
    bar('paint',[s*0.47,1.5,0.97],[s*0.42,2.3,0.55],0.04);bar('paint',[s*0.52,1.46,-0.2],[s*0.47,2.28,-0.15],0.035);bar('paint',[s*0.47,1.48,-1.05],[s*0.40,2.26,-0.95],0.04);
    box('paint',s*0.45,2.29,-0.2,0.05,0.05,1.55,0.01);
  });
  prism('paint',[[0.6,2.26],[-1.05,2.24],[-1.12,2.31],[0.6,2.34]],-0.46,0.46,0.02);
  // Vitres plates entre les montants : pare-brise, deux carreaux de chaque côté, lunette arrière
  const gq=[planeQuad([-0.47,1.5,0.97],[0.47,1.5,0.97],[0.42,2.3,0.55],[-0.42,2.3,0.55]),
    planeQuad([0.47,1.48,-1.05],[-0.47,1.48,-1.05],[-0.40,2.26,-0.95],[0.40,2.26,-0.95])];
  [1,-1].forEach(s=>{gq.push(planeQuad([s*0.47,1.5,0.97],[s*0.52,1.46,-0.2],[s*0.47,2.28,-0.15],[s*0.42,2.3,0.55]),
    planeQuad([s*0.52,1.46,-0.2],[s*0.47,1.48,-1.05],[s*0.40,2.26,-0.95],[s*0.47,2.28,-0.15]));});
  const gl=mergeGeos(gq);
  // Siège et manche
  box('seat',0,0.62,-0.25,0.55,0.12,0.55,0.03);box('seat',0,1.02,-0.55,0.5,0.7,0.1,0.03);
  bar('steel',[0,0.62,0.55],[0,1.15,0.5],0.025);rod('trim',0,1.17,0.5,0.045,0.12,'x',8);
  box('trim',0,1.42,0.82,0.85,0.3,0.06,0.01);   // tableau de bord
  // Aile haute (effilée vers les bouts), becs blancs, ailerons
  const WP=(c,y)=>[[c*1.15+0.1,y-0.03],[c*0.95+0.05,y+0.07],[c*0.2,y+0.1],[-c*0.6,y+0.05],[-c*0.85,y-0.01],[-c*0.55,y-0.05],[c*0.3,y-0.07],[c,y-0.06]];
  prism('paint',WP(1,2.46),-3.4,3.4,0.045);
  [1,-1].forEach(s=>{prism('paint',WP(0.8,2.45).map(p=>p),s*3.4,s*4.7,0.04);prism('white',WP(0.74,2.45),s*4.6,s*4.8,0.03);
    box('trim',s*2.9,2.505,-0.55,2.4,0.012,0.06,0.003);box('trim',s*1.35,2.50,-0.66,0.04,0.012,0.4,0.003);
    // Mâts : un en V devant, un derrière
    bar('steel',[s*0.55,1.12,0.55],[s*2.9,2.4,0.55],0.04);bar('steel',[s*0.55,1.12,-0.15],[s*2.9,2.4,-0.12],0.04);bar('steel',[s*2.3,2.4,0.55],[s*2.3,2.4,-0.12],0.03);
    bar('steel',[s*0.3,2.3,0.5],[s*0.5,2.43,0.5],0.04);bar('steel',[s*0.3,2.28,-0.5],[s*0.5,2.42,-0.5],0.04);
  });
  // Empennage : stabilisateur, gouverne de profondeur, dérive
  prism('paint',[[-2.35,1.31],[-2.55,1.37],[-3.35,1.37],[-3.55,1.31],[-3.35,1.28],[-2.55,1.28]],-1.55,1.55,0.035);
  prism('white',[[-2.5,1.34],[-2.6,1.36],[-3.35,1.36],[-3.5,1.34]],-1.45,-1.57,0.01);prism('white',[[-2.5,1.34],[-2.6,1.36],[-3.35,1.36],[-3.5,1.34]],1.45,1.57,0.01);
  prism('paint',[[-2.55,1.38],[-3.0,2.25],[-3.55,2.3],[-3.75,1.38]],-0.045,0.045,0.012);
  prism('white',[[-3.25,1.5],[-3.4,2.22],[-3.55,2.25],[-3.7,1.5]],-0.05,0.05,0.01);
  // Train d'atterrissage : jambes, essieu, roulette de queue
  [1,-1].forEach(s=>{
    bar('steel',[s*0.3,0.74,0.9],[s*0.95,0.5,0.6],0.045);bar('steel',[s*0.3,0.7,0.2],[s*0.95,0.48,0.6],0.04);bar('chrome',[s*0.62,0.64,0.75],[s*0.82,0.48,0.62],0.028);
    bar('steel',[s*0.78,0.4,0.6],[s*1.05,0.4,0.6],0.035);
    prism('white',[[0.2,0.62],[1.1,0.62],[1.25,0.44],[0.9,0.38],[0.3,0.38]],s*0.86,s*1.06,0.015);   // carénage de roue
  });
  bar('steel',[0,1.18,-3.05],[0,0.24,-3.4],0.04);
  // Moteur : capot arrondi, hélice et cône d'hélice sont à part
  add('paint',new T.LatheGeometry([[0.0,2.78],[0.24,2.74],[0.38,2.62],[0.46,2.4],[0.47,2.1]].map(([r,z])=>new T.Vector2(r,z)),14).rotateX(Math.PI/2).translate(0,1.39,0).scale(1,1,1));
  add('steel',new T.LatheGeometry([[0.0,2.78],[0.1,2.7],[0.2,2.45]].map(([r,z])=>new T.Vector2(r,z)),12).rotateX(Math.PI/2).translate(0,1.39,0));
  [1,-1].forEach(s=>{bar('exhaust',[s*0.3,1.0,1.9],[s*0.42,0.8,1.2],0.04);box('trim',s*0.42,1.36,2.35,0.03,0.2,0.05,0.005);});
  // Hélice : deux pales, moyeu, disque flou
  const P=shaper();P.rod('chrome',0,0,0.05,0.13,0.1,'z',12);
  P.prism('prop',[[0.0,-0.05],[0.08,-0.05],[0.08,1.06],[0.0,1.06]],-0.045,0.045,0.01);
  P.prism('prop',[[0.0,-1.06],[0.08,-1.06],[0.08,0.05],[0.0,0.05]],-0.045,0.045,0.01);
  P.box('white',0.0,0.95,0.04,0.12,0.18,0.012,0.003);P.box('white',0.0,-0.95,0.04,0.12,0.18,0.012,0.003);
  const prop=P.done();
  // Roues : gros pneus basse pression
  const W=shaper(),h=0.12,R=0.4;
  W.lathe('tire',[[-h*0.7,0.22],[-h,0.3],[-h*1.05,0.36],[-h*0.7,R],[h*0.7,R],[h*1.05,0.36],[h,0.3],[h*0.7,0.22]],24);
  W.lathe('rim',[[-0.1,0.001],[-0.1,0.22],[0.1,0.22],[0.1,0.001]],20);W.rod('steel',0.1,0,0,0.07,0.03,'x',12);
  const wheel=W.done();
  const T2=shaper();T2.lathe('tire',[[-0.04,0.09],[-0.06,0.13],[-0.04,0.15],[0.04,0.15],[0.06,0.13],[0.04,0.09]],14);T2.lathe('rim',[[-0.05,0.001],[-0.05,0.09],[0.05,0.09],[0.05,0.001]],10);
  return {body:done(),glass:gl,prop,wheel,tail:T2.done()};
})();
function makeAvion(){
  const g=new T.Group(),G=AVION_GEO,M=vehMats(0xe5b422);
  M.glass=new T.MeshPhongMaterial({color:0x2f566e,transparent:true,opacity:0.62,shininess:120,specular:0xffffff,side:T.DoubleSide,depthWrite:false});
  M.prop=new T.MeshPhongMaterial({color:0x2c2118,shininess:25,side:T.DoubleSide});
  M.white=new T.MeshPhongMaterial({color:0xf0eee6,shininess:45,specular:0x444444,side:T.DoubleSide});
  M.tire=new T.MeshPhongMaterial({color:0x1b1b1b,shininess:4,specular:0x111111});
  addParts(g,G.body,M);
  const glass=new T.Mesh(G.glass,M.glass);glass.renderOrder=3;g.add(glass);g.userData.glass=[glass];
  const prop=new T.Group();prop.position.set(0,1.39,2.78);g.add(prop);addParts(prop,G.prop,M);
  const disc=new T.Mesh(new T.CircleGeometry(1.06,24),new T.MeshBasicMaterial({color:0x222222,transparent:true,opacity:0.18,side:T.DoubleSide,depthWrite:false}));disc.position.z=0.04;disc.visible=false;prop.add(disc);
  const wheels=[];
  [1,-1].forEach(s=>{const w=new T.Group(),f=new T.Group();if(s<0)f.rotation.y=Math.PI;w.add(f);addParts(f,G.wheel,M);w.position.set(s*0.95,0.4,0.6);g.add(w);wheels.push(w);});
  const tw=new T.Group();addParts(tw,G.tail,M);tw.position.set(0,0.15,-3.42);g.add(tw);wheels.push(tw);
  shadows(g);disc.castShadow=false;addSilhouette(g);
  return {g,wheels,pivots:[],prop,disc,bars:null};
}
SPECS.avion={name:'Avion de brousse',build:makeAvion,plane:true,hitch:null,wb:3,wr:0.4,maxF:31,maxR:3,acc:5,mudLoss:0,steer:0.5,steerRate:4,hl:1.8,hw:0.95,
  cols:[[2.0,0.55],[1.0,0.7],[-0.2,0.7],[-1.4,0.55],[-2.6,0.4],[-3.4,0.25]],enterR:3.4,seat:[0,0.13,-0.1],arm:0.62,hide:false,eye:[0,1.95,0.3],side:2.6,cam:[12,4.6],arrowY:4};
MASS_V.avion=700;ENG_BASE.avion=[34,1.3];

/* ----- Stationnement et aide ----- */
function parkPlane(v,quiet){
  const sp=(v.spec.heli?heliSpotFree():planeSpotFree())||(v.spec.heli?{x:AERO.helis[0][0],z:AERO.helis[0][1],th:0}:{x:AERO.spots[0][0],z:AERO.spots[0][1],th:AERO.spots[0][2]});
  v.x=sp.x;v.z=sp.z;v.th=sp.th;v.v=0;v.air=false;v.thr=0;v.pit=0;v.rol=0;v.vy=0;v.alt=roadH(v.x,v.z);
  if(V===v&&S.mode==='vtt'){P.x=v.x;P.z=v.z;}
  if(!quiet)toast('✈️ Avion ramené à l\'aire de stationnement');
}
{const _r=rescueVehicle;rescueVehicle=function(v,quiet,force){if(v&&v.spec.plane){if(v.air||force||!vehSpotFree(v,v.x,v.z,v.th))parkPlane(v,quiet);return true;}return _r(v,quiet,force);};}
{const _b=bodyCircles;bodyCircles=function(except){const a=_b(except);return a;};}   // (les avions en vol sont retirés ci-dessous)

/* ----- Obstacles en vol : on frôle les arbres et les bâtiments, on rebondit au lieu de s'écraser ----- */
function planeObstacle(x,z,alt){
  let top=-1e9;
  eachNear(x,z,c=>{const dx=x-c.x,dz=z-c.z,rr=c.r+1.6;if(dx*dx+dz*dz>=rr*rr)return false;
    let t;if(c.tree){if(!c.tree.alive)return false;t=c.tree.y+5.5*c.tree.s;}else if(c.rock)t=H(c.x,c.z)+1.2;else if(c.r>=0.6)t=roadH(c.x,c.z)+7;else return false;
    if(t>top)top=t;return false;});
  return top;
}

/* ----- Mise à jour ----- */
const _pq=new T.Quaternion(),_pe=new T.Euler(0,0,0,'YXZ');
let _planeMsg=0;
function planeToast(m){if(S.time>_planeMsg){_planeMsg=S.time+3;toast(m);}}
function planeKeys(){return {gas:pedal.gas||keys.ShiftLeft||keys.ShiftRight,brake:pedal.brake||keys.KeyX};}
function updatePlane(v,dt){
  if(v.spec.heli)return updateHeli(v,dt);
  const sp=v.spec,driving=S.mode==='vtt'&&V===v;
  if(v.alt===undefined){v.alt=roadH(v.x,v.z);v.air=false;v.thr=0;v.pit=0;v.rol=0;v.vy=0;}
  const k=1-Math.exp(-10*dt);
  if(v.net&&!driving){   // piloté par l'autre joueur : on suit ce qu'il envoie
    const n=v.net;v.air=!!n.air;v.v=n.sp||0;v.alt=lerp(v.alt,n.h!==undefined?n.h:v.alt,k);v.pit=lerp(v.pit,n.pt||0,k);v.rol=lerp(v.rol,n.rl||0,k);v.thr=n.tr||0;
  }else if(!driving){
    if(v.air&&!v.driver)parkPlane(v,true);
    v.v=Math.abs(v.v)<0.3?0:v.v*Math.exp(-3*dt);v.thr=0;
  }else{
    const inp=readInput(false),jx=inp.x,jy=inp.y,kk=planeKeys();
    if(kk.gas)v.thr=Math.min(1,v.thr+0.6*dt);if(kk.brake)v.thr=Math.max(0,v.thr-0.8*dt);
    if(v.fueling){v.v=0;}
    if(!v.air){
      // Au sol : on roule comme un VTT; en freinant à l'arrêt on recule doucement
      const target=v.thr*sp.maxF,rev=kk.brake&&v.thr<0.03;
      if(rev)v.v=v.v>0.2?Math.max(0,v.v-7*dt):Math.max(-sp.maxR*1.6,v.v-2.2*dt);   // gaz à zéro + frein tenu : on recule
      else{
        if(v.v<target)v.v+=sp.acc*Math.max(0.25,1-v.v/(sp.maxF*1.15))*dt;else v.v-=2.2*dt;
        if(v.thr<0.03&&v.v<0)v.v=Math.min(0,v.v+3*dt);
      }
      const rate=clamp(Math.abs(v.v)/3,0,1)*1.0/(1+Math.abs(v.v)/14);
      const nth=v.th-jx*rate*(v.v<0?-1:1)*dt*2.1;
      const nx=clamp(v.x+Math.sin(nth)*v.v*dt,WB.x0+3,WB.x1-3),nz=clamp(v.z+Math.cos(nth)*v.v*dt,WB.z0+3,WB.z1-3);
      if(circlesHit(vehCircles(v,nx,nz,nth),bodyCircles(v))){if(Math.abs(v.v)>6)toast('Bang ! 💥');v.v=Math.abs(v.v)<1.5?0:-v.v*0.25;}
      else{v.x=nx;v.z=nz;v.th=nth;}
      if((v.v>=PLANE.vLift&&jy>0.25)||(v.v>=PLANE.vAuto&&v.thr>0.8)){v.air=true;v.vy=1.5;v.pit=0.1;v.alt=roadH(v.x,v.z)+0.05;toast('Décollage ! 🛫');}
    }else{
      // En vol : vitesse selon les gaz, nez qui suit le joystick, ailes qui se redressent seules
      const minV=PLANE.vMin,target=Math.max(minV,v.thr*sp.maxF);
      v.v+=(target-v.v)*0.45*dt-v.pit*5*dt;v.v=clamp(v.v,minV-0.5,sp.maxF+2);
      let pt=jy*0.4;if(v.thr<0.2)pt=Math.min(pt,-0.07);
      if(v.alt>roadH(v.x,v.z)+PLANE.ceil)pt=Math.min(pt,0);
      v.pit+=(pt-v.pit)*(1-Math.exp(-2.4*dt));
      const rt=jx*0.55;v.rol+=(rt-v.rol)*(1-Math.exp(-3*dt));
      v.th-=Math.tan(v.rol)*9.8/Math.max(v.v,14)*1.1*dt;
      // bord du territoire : demi-tour automatique en douceur
      const m=Math.min(v.x-WB.x0,WB.x1-v.x,v.z-WB.z0,WB.z1-v.z);
      if(m<40){const want=Math.atan2((WB.x0+WB.x1)/2-v.x,(WB.z0+WB.z1)/2-v.z);v.th+=clamp(wrapAng(want-v.th),-1,1)*Math.min(1,(40-m)/20)*1.3*dt;planeToast('Fin du territoire : l\'avion tourne de lui-même');}
      v.vy=Math.sin(v.pit)*v.v;
      v.x=clamp(v.x+Math.sin(v.th)*Math.cos(v.pit)*v.v*dt,WB.x0+3,WB.x1-3);v.z=clamp(v.z+Math.cos(v.th)*Math.cos(v.pit)*v.v*dt,WB.z0+3,WB.z1-3);
      v.alt+=v.vy*dt;
      const gh=roadH(v.x,v.z),agl=v.alt-gh;
      // arrondi automatique près du sol : on ne tombe jamais vite
      if(agl<3.5&&v.vy<-2.2){v.alt=gh+Math.max(agl,0.01)+(-2.2-v.vy)*dt*0.6;v.vy=-2.2;}
      const top=planeObstacle(v.x,v.z,v.alt);
      if(v.alt<top+0.4){v.alt+=Math.min(top+0.4-v.alt,9*dt);v.pit=Math.max(v.pit,0.14);v.v*=1-0.5*dt;planeToast('Frôlé ! Monte un peu 🌲');}
      if(v.alt<=gh+0.05){
        v.alt=gh+0.05;
        if(waterDepth(v.x,v.z)>0.2){v.vy=3;v.pit=0.2;v.alt+=0.6;planeToast('Pas dans l\'eau !');}
        else if(v.vy<-4.5||Math.abs(v.rol)>0.4){v.alt+=0.5;v.pit=0.16;v.rol*=0.3;v.v*=0.85;planeToast('Boing ! Atterris plus doucement');}
        else{v.air=false;v.pit=0;v.rol=0;v.vy=0;toast('Atterri ✔');}
      }
    }
  }
  v.spin+=v.v*dt/sp.wr*(v.air?0.15:1);
  const m=v.mesh;
  if(v.air){_pe.set(-v.pit,v.th,v.rol);v.q.setFromEuler(_pe);m.g.position.set(v.x,v.alt,v.z);}
  else{const g1=ground(v.x,v.z,v.th,sp.hl,sp.hw,_pq,surfH);v.q.slerp(_pq,1-Math.exp(-12*dt));v.alt=g1.h;m.g.position.set(v.x,g1.h,v.z);}
  m.g.quaternion.copy(v.q);
  m.wheels.forEach(w=>w.rotation.x=v.spin);
  const rpm=(driving||v.driver)?6+(v.thr||0)*50:(v.prop&&0);
  m.prop.rotation.z+=(driving||v.driver?rpm:0)*dt;m.disc.visible=(driving||!!v.driver)&&(v.thr||0)>0.12;
  if(driving){P.x=v.x;P.z=v.z;P.rot=v.th;}
}
{const _uv=updateVehicle;updateVehicle=function(v,dt){if(v.spec.plane){updatePlane(v,dt);return;}_uv(v,dt);};}
// Un avion en vol n'est un obstacle pour personne, et ne se pousse pas
{const _bc=bodyCircles;bodyCircles=function(except){
  const a=[];vehicles.forEach(v=>{if(v!==except&&!v.air)a.push(...vehCircles(v,v.x,v.z,v.th));});
  trailers.forEach(t=>{if(!except||t.hitch!==except)a.push(...trCircles(t,t.x,t.z,t.th));});return a;};}

/* ----- Contexte, bouton de sortie, brouillard, commandes à l'écran ----- */
{const _dc=driveContext;driveContext=function(){
  if(!V||!V.spec.plane)return _dc();
  const kmh=Math.round(Math.abs(V.v)*3.6);
  if(V.spec.heli){const agl=Math.round(V.alt-roadH(V.x,V.z));return {enter:'Débarquer',act:null,act2:null,full:false,
    info:V.air?`🚁 altitude ${agl} m · ${Math.round(Math.abs(V.v)*3.6)} km/h · Gaz + monte, Gaz − descend`:'Gaz + pour décoller à la verticale · joystick : avancer et tourner'};}
  return {enter:'Débarquer',act:null,act2:null,full:false,
    info:V.air?`✈️ ${kmh} km/h · altitude ${Math.round(V.alt-roadH(V.x,V.z))} m · gaz ${Math.round(V.thr*100)} %`:
      V.thr<0.05&&Math.abs(V.v)<0.5?'Gaz + pour rouler · à 55 km/h, joystick vers le haut pour décoller':`Gaz ${Math.round(V.thr*100)} % · ${kmh} km/h · joystick vers le haut à 55 km/h pour décoller`};
};}
{const _de=doEnter;doEnter=function(){
  if(S.mode==='vtt'&&V&&V.spec.plane){
    if(V.air){toast('Atterris d\'abord !');return;}
    if(Math.abs(V.v)>1.5){toast('Arrête l\'avion pour débarquer (gaz −)');return;}
    V.thr=0;V.v=0;
  }
  _de();};}
{const _us=updateSky;updateSky=function(dt,focus){
  _us(dt,focus);
  const rv=RV();
  if(rv&&rv.spec.plane&&rv.air&&camMode!=='iso'){const k=smoothstep(2,40,rv.alt-roadH(rv.x,rv.z));FOG.near*=1+3*k;FOG.far*=1+3.4*k;}
};}
{const _hud=updateHUD;updateHUD=function(){
  _hud();
  const pl=S.mode==='vtt'&&V&&V.spec.plane;
  if(pl){const he=V.spec.heli;$('btnGas').innerHTML=he?'Monter':'Gaz +';$('btnBrake').innerHTML=he?'Descendre':'Gaz −<br>/ frein';$('btnHorn').style.display='none';}
  else if(['Gaz +','Monter'].includes($('btnGas').textContent)){$('btnGas').textContent='Gaz';$('btnBrake').innerHTML='Frein<br>/ recul';$('btnHorn').style.display='';}
};}
{const _ch=canHorn;canHorn=function(){return _ch()&&!(V&&V.spec.plane);};}

/* Sauvegarde : un appareil en vol est enregistré à son stationnement (sinon il reviendrait posé dans les arbres) */
{const _sn=snapshot;snapshot=function(){
  const air=vehicles.filter(v=>v.spec.plane&&v.air),bak=air.map(v=>[v,v.x,v.z,v.th]);
  air.forEach(v=>{const sp=(v.spec.heli?heliSpotFree():planeSpotFree())||(v.spec.heli?{x:AERO.helis[0][0],z:AERO.helis[0][1],th:0}:{x:AERO.spots[0][0],z:AERO.spots[0][1],th:AERO.spots[0][2]});v.x=sp.x;v.z=sp.z;v.th=sp.th;});
  try{return _sn();}finally{bak.forEach(([v,x,z,th])=>{v.x=x;v.z=z;v.th=th;});}};}
