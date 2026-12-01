/* Cabanes à sucre préfabriquées : on y pose l'équipement (évaporateurs, pompe, osmose, cuve, réservoir) où l'on veut.
   Tout ce qui est à l'intérieur se relie tout seul : tuyaux au raccord de la façade, courant au mât de la cabane. */
const SUCRERIES=['sucrerie_s','sucrerie_m','sucrerie_l'];
const isSucrerie=b=>b&&SUCRERIES.includes(b.k);
const sucreries=()=>S.builds.filter(b=>isSucrerie(b)&&b._o);
const inCabRect=(b,x,z,m)=>{const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=x-b.x,dz=z-b.z,lx=c*dx-s*dz,lz=s*dx+c*dz,[hw,hd]=KINDS[b.k].rect;return Math.abs(lx)<hw-(m||0.3)&&Math.abs(lz)<hd-(m||0.3);};
const SUCRE_EQ=e=>e.k==='cuve'||e.k==='pompevide'||e.k==='osmose'||e.k==='evaporateur'||e.k==='resSirop';
const insideEq=b=>S.builds.filter(e=>e!==b&&e._o&&SUCRE_EQ(e)&&inCabRect(b,e.x,e.z,0.2));
const sucrePort=b=>{const [hw,hd]=KINDS[b.k].rect,p=lw(b,hw-0.9,hd+0.14);return new T.Vector3(p.x,H(b.x,b.z)+1.5,p.z);};   // raccord de tuyau : façade, devant à droite
/* Liens automatiques */
function autoTubes(){const out=[];sucreries().forEach(b=>insideEq(b).forEach(e=>{if(isTubeEquip(e)||isBoiler(e))out.push({a:b.id,b:e.id,auto:true});}));return out;}
function autoWires(){const out=[];sucreries().forEach(b=>{if(!b.mast)return;insideEq(b).forEach(e=>{if(isTubeEquip(e))out.push({a:b.id,b:e.id,auto:true});});});return out;}
{const _n=tubeNodePos;tubeNodePos=function(id){const b=typeof id==='string'&&id[0]!=='T'?buildById(id):null;if(b&&isSucrerie(b)&&b._o)return sucrePort(b);return _n(id);};}
{const _n=nearTubeNode;nearTubeNode=function(){
  let best=null,bd=2.6;sucreries().forEach(b=>{const p=sucrePort(b),d=Math.hypot(P.x-p.x,P.z-p.z);if(d<bd){bd=d;best={id:b.id,what:'raccord de la cabane à sucre'};}});
  return best||_n();};}
// Un seul évaporateur par emplacement : la cabane limite le nombre d'évaporateurs
{const _pp=placeProblem;placeProblem=function(k,pos,moving){
  const w=_pp(k,pos,moving);if(w||k!=='evaporateur')return w;
  const cab=sucreries().find(b=>inCabRect(b,pos.x,pos.z,0.1));if(!cab)return '';
  const cap=CAB_TYPES[cab.k].sugar,n=insideEq(cab).filter(e=>e.k==='evaporateur').length;
  return n>=cap+(moving?1:0)?`Cette cabane ne peut contenir que ${cap} évaporateur${cap>1?'s':''}`:'';};}
/* Tuyauterie visible : raccord sur la façade, puis tuyaux au plafond jusqu'à chaque appareil */
const CAB_PIPE_MAT=new T.MeshPhongMaterial({color:0x2f6fd0,shininess:40});
function cabPipeGeo(pts,r){const gs=[];for(let i=0;i<pts.length-1;i++){if(pts[i].distanceTo(pts[i+1])<0.01)continue;gs.push(new T.TubeGeometry(new T.LineCurve3(pts[i],pts[i+1]),1,r,6,false));}
  pts.forEach(p=>gs.push(new T.SphereGeometry(r*1.15,6,5).translate(p.x,p.y,p.z)));return mergeGeos(gs);}
function updateCabPipes(){
  sucreries().forEach(b=>{
    const o=b._o,eq=insideEq(b).filter(e=>isTubeEquip(e)||isBoiler(e));
    const sig=[b.x,b.z,b.rot||0].map(v=>Math.round(v*20)).join(',')+'|'+eq.map(e=>`${e.id}:${Math.round(e.x*20)},${Math.round(e.z*20)},${Math.round((e.rot||0)*20)}`).join(';');
    if(o.cpSig===sig)return;o.cpSig=sig;
    if(o.cpipes){scene.remove(o.cpipes);o.cpipes.geometry.dispose();o.cpipes=null;}
    const [hw,hd]=KINDS[b.k].rect,h0=H(b.x,b.z),ceil=h0+CAB_TYPES[b.k].H-0.45,out=sucrePort(b),pin=lw(b,hw-0.9,hd-0.3);
    const geos=[],vin=new T.Vector3(pin.x,out.y,pin.z),top=new T.Vector3(pin.x,ceil,pin.z);
    geos.push(cabPipeGeo([out,vin,top],0.05));
    {const o2=lw(b,hw-0.9,hd+0.42);geos.push(cabPipeGeo([new T.Vector3(o2.x,out.y,o2.z),out],0.085));geos.push(new T.CylinderGeometry(0.13,0.13,0.05,12).rotateX(Math.PI/2).rotateY(-(b.rot||0)).translate(o2.x,out.y,o2.z));}   // raccord de façade bien visible
    eq.forEach((e,i)=>{const pe=tubeNodePos(e.id);if(!pe)return;const y=ceil-0.1*(i%3);
      geos.push(cabPipeGeo([new T.Vector3(pin.x,y,pin.z),new T.Vector3(pe.x,y,pin.z),new T.Vector3(pe.x,y,pe.z),pe],0.035));});
    const m=new T.Mesh(mergeGeos(geos),CAB_PIPE_MAT);scene.add(m);o.cpipes=m;
  });
}
{const _u=updateSugar;updateSugar=function(dt){_u(dt);updateCabPipes();};}
{const _d=despawnBuild;despawnBuild=function(b){if(b._o&&b._o.cpipes){scene.remove(b._o.cpipes);b._o.cpipes=null;}return _d(b);};}
