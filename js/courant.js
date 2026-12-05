/* Le courant : réseaux de fils, accumulateurs et alimentation des cabanes (mât et éclairage de chaque cabane : cabanes.js).
   Un réseau = des prises reliées par des fils. Il produit (éolienne, panneaux), stocke (accumulateurs) et alimente la cabane.
   Énergie : 1 kW pendant 60 s de jeu = 1 kWh (c'est l'unité du jeu, pas celle du vrai monde). */
const HOUR_S=60,BATT_KWH=10,BATT_PRICE=700;
const fmtK=n=>(Math.round(n*10)/10).toFixed(1).replace('.',',');

/* ----- Accumulateur : un gros bloc de batteries avec un voyant ----- */
SOCK.batterie=[0.5,1.77,0.22];SOCK_KINDS.push('batterie');
function makeBatterieModel(){
  const g=new T.Group(),body=new T.MeshPhongMaterial({color:0x2f4a3a,shininess:25,flatShading:true}),dark=new T.MeshPhongMaterial({color:0x23272b,shininess:20,flatShading:true}),
        metal=new T.MeshPhongMaterial({color:0x9a9fa3,shininess:50,flatShading:true}),wood=new T.MeshPhongMaterial({color:0x7a5a3a,flatShading:true,shininess:4});
  // Structure de bois : quatre pattes, traverses et plateau (le bloc est en hauteur, à l'abri de la neige et de l'eau)
  const SY=0.8,st=[];[-0.6,0.6].forEach(x=>[-0.33,0.33].forEach(z=>st.push(new T.BoxGeometry(0.1,SY,0.1).translate(x,SY/2,z))));
  [-0.33,0.33].forEach(z=>st.push(new T.BoxGeometry(1.3,0.06,0.05).translate(0,0.3,z)));
  [-0.6,0.6].forEach(x=>st.push(new T.BoxGeometry(0.05,0.06,0.66).translate(x,0.3,0)));
  st.push(new T.BoxGeometry(1.6,0.07,0.9).translate(0,SY+0.035,0));
  g.add(new T.Mesh(mergeGeos(st),wood));
  const top=new T.Group();top.position.y=SY+0.07;g.add(top);
  top.add(new T.Mesh(new T.BoxGeometry(1.3,0.8,0.7).translate(0,0.4,0),body));
  top.add(new T.Mesh(mergeGeos([new T.BoxGeometry(1.34,0.08,0.74).translate(0,0.84,0),new T.BoxGeometry(0.12,0.06,0.12).translate(-0.4,0.9,0.22),new T.BoxGeometry(0.12,0.06,0.12).translate(-0.4,0.9,-0.2)]),dark));
  top.add(new T.Mesh(mergeGeos([new T.BoxGeometry(0.5,0.06,0.04).translate(-0.3,0.5,0.355),new T.BoxGeometry(0.04,0.06,0.5).translate(0.655,0.5,0)]),metal));
  const led=new T.Mesh(new T.BoxGeometry(0.5,0.07,0.02),new T.MeshBasicMaterial({color:0x2a2a2a}));led.position.set(0.1,0.68,0.36);top.add(led);g.userData.led=led;
  const con=new T.Mesh(new T.BoxGeometry(0.14,0.14,0.14),dark);con.position.set(0.5,0.9,0.22);top.add(con);
  return g;
}
KINDS.batterie={name:'Accumulateur',art:'l\'',price:BATT_PRICE,icon:'🔋',dist:2.4,foot:[[-0.3,0,0.45],[0.3,0,0.45]],model:makeBatterieModel,
  create:(b,o)=>{const g=makeBatterieModel();o.add(g);o.led=g.userData.led;[-0.3,0.3].forEach(x=>{const p=lw(b,x,0);o.col(p.x,p.z,0.4);});},
  init:()=>({kwh:0}),near:b=>b,nearR:2.2,
  desc:`Stocke ${BATT_KWH} kWh : il se charge quand le réseau produit plus qu'il ne consomme, et fournit le courant la nuit ou sans vent. À relier au fil.`};
KIND_IDS.push('batterie');

/* ----- Réseaux : on regroupe les prises reliées par des fils ----- */
const ELEC={nets:new Map(),t:0};
function computeNets(){
  const nodes=S.builds.filter(b=>b._o&&SOCK_KINDS.includes(b.k)&&(!KINDS[b.k].cabinKw||b.mast));
  const par=new Map();nodes.forEach(n=>par.set(n.id,n.id));
  const find=x=>{while(par.get(x)!==x){par.set(x,par.get(par.get(x)));x=par.get(x);}return x;};
  S.wires.concat(typeof autoWires==='function'?autoWires():[]).forEach(w=>{if(par.has(w.a)&&par.has(w.b))par.set(find(w.a),find(w.b));});
  const comps=new Map();
  nodes.forEach(n=>{const r=find(n.id);let c=comps.get(r);if(!c){c={prod:0,stored:0,cap:0,batts:[],cabins:[],extra:[],load:0,n:0};comps.set(r,c);}
    c.n++;if(n.k==='eolienne'||n.k==='solaire')c.prod+=powerOf(n);else if(n.k==='batterie'){c.batts.push(n);c.cap+=BATT_KWH;c.stored+=n.kwh||0;}else if(n.k==='cuve'||n.k==='pompevide'||n.k==='osmose'||n.k==='evapelec')c.extra.push(n);else if(KINDS[n.k]&&KINDS[n.k].cabinKw)c.cabins.push(n);});
  ELEC.nets=new Map();nodes.forEach(n=>ELEC.nets.set(n.id,comps.get(find(n.id))));
  return comps;
}
function stepNets(dt){
  const comps=computeNets(),host=leadsWorld();
  comps.forEach(c=>{
    c.load=c.cabins.reduce((t,b)=>t+(cabWants(b)?KINDS[b.k].cabinKw:0)+(typeof lampLoad==='function'?lampLoad(b):0),0)+c.extra.reduce((t,b)=>t+(typeof cuveKw==='function'?cuveKw(b):0),0);
    c.evLoad=c.extra.reduce((t,b)=>t+(b.k==='evapelec'&&typeof cuveKw==='function'?cuveKw(b):0),0);   // évaporateurs électriques : derniers servis
    const base=c.load-c.evLoad;
    c.fridgeLoad=typeof fridgeLoad==='function'?c.cabins.reduce((t,b)=>t+fridgeLoad(b),0):0;   // le frigo passe avant les lanternes
    c.fridgeOn=c.prod>=c.fridgeLoad-1e-6&&(c.prod>0||c.stored>0.01)||c.stored>0.01;
    c.powered=base===0?(c.prod>0||c.stored>0.01):(c.prod>=base-1e-6||c.stored>0.01);
    c.evRatio=c.evLoad<=0?(c.powered?1:0):(c.stored>0.01?1:clamp((c.prod-base)/c.evLoad,0,1));
    if(!host||dt<=0)return;
    let e=(c.prod-c.load)*dt/HOUR_S;
    if(e>0)c.batts.forEach(b=>{const t=Math.min(e,BATT_KWH-(b.kwh||0));b.kwh=(b.kwh||0)+t;e-=t;});
    else if(e<0){let need=-e;c.batts.forEach(b=>{const t=Math.min(need,b.kwh||0);b.kwh=(b.kwh||0)-t;need-=t;});}
  });
}

/* ----- Lumière unique de la scène (déplacée par cabanes.js vers la cabane allumée la plus proche) ----- */
const campLight=new T.PointLight(0xffd9a0,0,16,2);scene.add(campLight);
const GLOW_TEX=canvasTex(64,64,(c,w,h)=>{const gr=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,236,180,1)');gr.addColorStop(0.35,'rgba(255,214,130,0.45)');gr.addColorStop(1,'rgba(255,200,100,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);});

/* ----- Boucle : réseaux et voyants ----- */
{const _uc=updateCamp;updateCamp=function(dt){
  _uc(dt);
  stepNets(dt);
  S.builds.forEach(b=>{if(b.k==='batterie'&&b._o&&b._o.led){const k=clamp((b.kwh||0)/BATT_KWH,0,1);b._o.led.material.color.setRGB(k<0.15?0.9:0.2*(1-k),k<0.15?0.15:0.4+0.6*k,0.1);}});
};}

/* ----- Infos en s'approchant ----- */
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inShack)return r;
  const sk=nearSocket();if(!sk||P.wire)return r;
  const c=ELEC.nets.get(sk.id),add=t=>{r.info=(r.info?r.info+' · ':'')+t;};
  if(sk.k==='batterie')add(`🔋 Accumulateur : ${fmtK(sk.kwh||0)} / ${BATT_KWH} kWh`);
  return r;};}
