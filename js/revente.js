/* Vente : au magasin général et au concessionnaire, on revend ce qu'ils vendent (rayon « Vente », en dernier onglet).
   Prix repris : la moitié du prix neuf. Les poissons et la viande ont leurs propres rayons au magasin général. */
const SELL_RATE=0.5;
const SELL_WHERE={store:'le magasin général',dealer:'le concessionnaire'};
const SELL_HINT={store:'jerricans d\'essence et bonbonnes de propane',dealer:'outils, armes, munitions, chaudières, raccords, seaux, barils et plants'};

// Valeur neuve d'une unité de l'objet et comptoir qui le reprend : {v, shop} ou null (pas à vendre)
function resaleOf(it){
  if(!it)return null;
  const id=it.id,d=itemDef(id);
  if(d.kind==='tool')return d.tool.price>0?{v:d.tool.price,shop:'dealer'}:null;   // la hachette de départ ne vaut rien
  if(d.kind==='plant'){const pr=SEED_PRICE[d.sp];return pr?{v:pr/SEED_PACK,shop:'dealer'}:null;}
  if(id==='seau')return {v:15,shop:'dealer'};
  if(id==='baril')return {v:BARREL_PRICE,shop:'dealer'};
  if(id==='chaudiere')return {v:25,shop:'dealer'};
  if(id==='raccord')return {v:TAP_PRICE,shop:'dealer'};
  if(id==='jerrican')return {v:CAN_PRICE+canL(it)*GAS_PRICE,shop:'store'};          // le jerrican, plus l'essence qu'il contient
  if(id==='propane')return {v:PROPANE.price*gasOf(it),shop:'store'};                  // proportionnel au gaz qui reste
  if(id==='propane_vide')return {v:PROPANE.price-PROPANE.swap,shop:'store'};
  const g=typeof HUNT_GEAR!=='undefined'&&HUNT_GEAR.find(x=>x.id===id);
  if(g)return {v:g.price/g.n,shop:'dealer'};
  return null;
}
const resaleTotal=(it,r,n)=>Math.max(1,Math.floor(r.v*SELL_RATE*n));
const hasContent=it=>!!(it.d&&((it.d.L>0.05)||(it.d.sap>0.05)));

function sellInvSlot(i,n){
  const s=INV[i],r=resaleOf(s);if(!s||!r)return;
  n=Math.min(n,s.n);const v=resaleTotal(s,r,n),what=itemLabel(n<s.n?{id:s.id,n,d:s.d}:s);
  invTake(i,n);S.money+=v;J.sell(what.toLowerCase(),v);sfxCash();toast(`💰 +${v} $`);renderShop();
}

{const _rs=renderShop;renderShop=function(){
  _rs();
  const L=$('shopList'),h=document.createElement('div');h.className='shopSec';h.textContent='Vente';L.appendChild(h);
  const slots=INV.map((s,i)=>[s,i]).filter(([s])=>{const r=resaleOf(s);return r&&r.shop===SHOP_MODE;});
  if(!slots.length){
    const d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="thumb emoji">💰</div><div class="txt"><b>Rien à vendre ici</b><p>Ton inventaire n'a rien que ${SELL_WHERE[SHOP_MODE]} reprenne : ${SELL_HINT[SHOP_MODE]}. Il les rachète à ${Math.round(SELL_RATE*100)} % du prix neuf.</p></div>`;
    L.appendChild(d);return;
  }
  slots.forEach(([s,i])=>{
    const r=resaleOf(s),d=document.createElement('div');d.className='item';
    d.innerHTML=`<div class="thumb fishThumb">${itemIcon(s)}</div><div class="txt"><b>${itemLabel(s)}</b> — ${resaleTotal(s,r,s.n)} $<p>Repris à ${Math.round(SELL_RATE*100)} % du prix neuf${s.n>1?` (${resaleTotal(s,r,1)} $ chacun)`:''}${hasContent(s)?' · le contenu sera perdu':''}</p></div>`;
    const b=document.createElement('button');b.textContent=s.n>1?'Vendre 1':'Vendre';b.onclick=()=>sellInvSlot(i,1);d.appendChild(b);
    if(s.n>1){const b2=document.createElement('button');b2.textContent=`Vendre les ${s.n}`;b2.onclick=()=>sellInvSlot(i,s.n);d.appendChild(b2);}
    L.appendChild(d);
  });
};}
