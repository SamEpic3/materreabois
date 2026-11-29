/* Énergie du personnage : une seule jauge (0 à 100), rien de grave.
   Elle baisse quand on marche, court, porte ou frappe (hache, tronçonneuse, pelle); elle remonte en s'asseyant,
   en mangeant (poisson ou viande cuits) et surtout en dormant. En dessous de 30, on va moins vite et les coups
   sont plus lents (jusqu'à 40 % plus lents). On ne peut jamais être bloqué. Chaque joueur a la sienne. */
S.energy=100;
const EN_LOW=30,EN_WALK=0.03,EN_RUN=0.08,EN_SWING=0.5,EN_CARRY=0.04,EN_SIT=0.25,EN_SLEEP=8;
const EN_FOOD={cuit:15,grille:25};   // énergie rendue par objet mangé
function energyK(){const e=S.energy;return e>=EN_LOW?1:0.6+0.4*Math.max(0,e)/EN_LOW;}
let enPrev=null,enLowSaid=false,enHudSig='';
// Barre dans le panneau du haut
{const st=$('stats'),sp=document.createElement('span');sp.className='sep';const el=document.createElement('span');el.className='st';el.id='sEnergy';el.title='Énergie';
 el.innerHTML='<span>⚡</span><i class="ebar"><i></i></i>';st.insertBefore(sp,$('sSpeedWrap'));st.insertBefore(el,$('sSpeedWrap'));}
function updateEnergy(dt){
  if(dt<=0||dt>1)return;
  const m=S.mode;let d=0;
  if(m==='sleep')d=EN_SLEEP;
  else if(m==='sit')d=EN_SIT;
  else if(m==='foot'){
    const sp=enPrev?Math.hypot(P.x-enPrev.x,P.z-enPrev.z)/dt:0;
    if(sp>5)d-=EN_RUN;else if(sp>0.4)d-=EN_WALK;
    if(P.carry&&sp>0.4)d-=EN_CARRY;
    if(P.swing>0)d-=EN_SWING;
  }
  enPrev={x:P.x,z:P.z};
  if(d)S.energy=clamp(S.energy+d*dt,0,100);
  if(S.energy<20&&!enLowSaid){enLowSaid=true;toast('😮‍💨 Tu es fatigué : va dormir, assieds-toi ou mange quelque chose');}
  else if(S.energy>40)enLowSaid=false;
  const sig=Math.round(S.energy);
  if(sig!==enHudSig){enHudSig=sig;const b=$('sEnergy').querySelector('.ebar i');b.style.width=sig+'%';b.style.background=sig<20?'#e0663a':sig<EN_LOW?'#e0b83a':'#7ed957';$('sEnergy').title='Énergie : '+sig+' %';}
}
function eatable(it){if(!it)return 0;const k=it.id.split(':')[0];return EN_FOOD[k]||0;}
{const _ctx=context;context=function(){
  const r=_ctx();
  if(S.mode!=='foot'||S.inShack&&false)return r;
  const it=heldItem(),v=eatable(it);
  if(v&&!P.carry&&!P.pail){
    const act={label:`Manger : ${itemDef(it.id).name.toLowerCase()} (+${v} énergie)`,fn:()=>{
      if(S.energy>=100){toast('Tu n\'as pas faim');return;}
      invTake(S.hot,1);S.energy=Math.min(100,S.energy+v);sfxKnock(P.x,P.z,0.2);toast(`😋 Miam ! Énergie : ${Math.round(S.energy)} %`);}};
    if(!r.act)r.act=act;else if(!r.act2)r.act2=act;
  }
  return r;
};}
{const _uc=updateCamp;updateCamp=function(dt){_uc(dt);updateEnergy(dt);};}
