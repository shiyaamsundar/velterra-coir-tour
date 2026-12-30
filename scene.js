import * as T from 'three';
import {pressedProducts, pressedProduct, growBag, huskChips} from './product-models.js';
import {createJourney} from './journey.js';
const canvas=document.querySelector('#world'),s=window.tourState;
const clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>clamp(x)**2*(3-2*clamp(x));
const div=document.createElement('div');
function fallback(){
 div.className='solid';canvas.after(div);
 const texture='url('+(window.offlineAssets?.texture||'assets/texture.webp')+') center/210px';
 const leaf='radial-gradient(ellipse at 30% 25%,#a5cb57,#46832d 66%,#245224)';
 const grow=document.querySelector('#grow');
 if(grow)grow.hidden=false;
 let old=-1,animate=()=>{};
 const face=(parent,x,y,z,w,h,rotate,background,style='')=>{
  const el=document.createElement('i');parent.append(el);
  el.style.cssText='position:absolute;left:'+(-w/2)+'px;top:'+(-h/2)+'px;width:'+w+'px;height:'+h+'px;transform:translate3d('+x+'px,'+y+'px,'+z+'px) '+rotate+';background:'+background+';'+style;
  return el;
 };
 const layer=()=>{
  const el=document.createElement('div');
  div.append(el);
  return el;
 };
 function plant(x,y){
  const group=layer();
  group.style.transform='translate3d('+x+'px,'+y+'px,0)';
  face(group,0,-28,0,5,56,'','#719a36','border-radius:70% 50% 0 0');
  face(group,-18,-43,1,39,15,'rotate(31deg)',leaf,'border-radius:0 95% 0 95%');
  face(group,16,-54,1,39,17,'rotate(-37deg)',leaf,'border-radius:95% 0 95% 0');
  face(group,0,-65,0,23,12,'rotate(-83deg)',leaf,'border-radius:90% 0 90% 0');
  return group;
 }
 function buildFallback(){
  div.replaceChildren();
  const spec=pressedProducts[s.part];
  if(spec){
   const {round}=spec,w=spec.width*60,d=spec.depth*60,h=spec.layer*60;
   const layers=Array.from({length:3},()=>{
    const l=layer();
    for(const side of [-1,1]){
     face(l,0,side*h/2,0,w,d,'rotateX(90deg)',texture,'border-radius:'+(round?'50%':'3px')+';filter:brightness('+(side<0?1.22:.68)+')');
    }
    if(round)for(let i=0;i<32;i++){
     const a=i*Math.PI/16;
     face(l,w*.5*Math.sin(a),0,w*.5*Math.cos(a),w*.102,h,'rotateY('+a+'rad)',texture,'filter:brightness('+(.83+.19*Math.sin(a))+')');
    }
    else for(const side of [-1,1]){
     face(l,0,0,side*d/2,w,h,'',texture,'filter:brightness(.82)');
     face(l,side*w/2,0,0,d,h,'rotateY(90deg)',texture,'filter:brightness(.65)');
    }
    return l;
   });
   const shoot=plant(0,-h*1.5);
   return (split,wet)=>{
    layers.forEach((l,i)=>{
     l.style.transform='translateY('+(i-1)*(h*(1+wet*.3)+43*split-.25)+'px) scaleY('+(1+wet*.3)+')';
    });
    shoot.style.display=wet?'':'none';
    shoot.style.transform='translateY('+(-h*1.5*(1+wet*.3)-43*split)+'px)';
   };
  }
  if(s.part===4){
   const bag=layer(),lid=layer(),w=242,d=113,h=35;
   const wrap='linear-gradient(#eee9d9 73%,#c5a35f 73%,#c5a35f 77%,#225441 77%)';
   for(const side of [-1,1]){
    const label=face(bag,0,6,side*d/2,w,h,'rotateY('+(side>0?0:180)+'deg)',wrap,'border-radius:5px;color:#174632;font:bold 16px Georgia;text-align:left;box-sizing:border-box;padding:2px 12px');
    label.textContent='Velterra  ·  Coir Grow Bag';
    face(bag,side*w/2,6,0,d,h,'rotateY(90deg)','#e0dccc','border-radius:5px');
   }
   face(bag,0,-7,0,w,d,'rotateX(90deg)',texture,'border-radius:8px');
   face(bag,0,24,0,w,d,'rotateX(90deg)','#e0dbca','border-radius:8px');
   const holes=[-36,0,36].map(x=>'radial-gradient(ellipse 20px 19px at '+(121+x*2)+'px 50%,transparent 90%,#bdb39d 94%,#f0ecdf 100%)');
   const top=face(lid,0,-13,0,w,d,'rotateX(90deg)',texture,'border-radius:8px;overflow:hidden');
   for(const [i,mask] of holes.entries()){
    const strip=document.createElement('span');top.append(strip);
    strip.style.cssText='position:absolute;inset:0;background:'+mask+';clip-path:inset(0 '+(100-(i+1)*33.333)+'% 0 '+i*33.333+'%)';
   }
   const shoots=[-72,0,72].map(x=>plant(x,-13));
   return (split,wet)=>{
    lid.style.transform='translate3d(0,'+(-split*44)+'px,'+(-split*17)+'px) rotateX('+split*18+'deg)';
    shoots.forEach(shoot=>{shoot.style.display=wet?'':'none'});
   };
  }
  const chips=[];
  for(let i=0;i<49;i++){
   const l=layer(),a=i*2.4,r=Math.sqrt((i+1)/49)*94,x=r*Math.cos(a),z=r*Math.sin(a)*.79;
   const size=12+14*(.5+.5*Math.sin(i*4)),y=-18+(i%3)*11+r*.11;
   const colors=['#945e37','#6e462e','#b17947','#835638','#aa6940'];
   face(l,0,0,0,size,size*.75,'rotateX(35deg) rotate('+i*43+'deg)',texture,'clip-path:polygon(7% 23%,32% 2%,76% 13%,98% 46%,83% 91%,52% 100%,7% 70%);background-color:'+colors[i%5]+';background-blend-mode:multiply');
   chips.push({l,x,y,z,i});
  }
  const shoot=plant(0,-24);
  return (split,wet)=>{
   chips.forEach(({l,x,y,z,i})=>{l.style.transform='translate3d('+x*(1+split*.16)+'px,'+(y+((i%3)-1)*split*36)+'px,'+z+'px) rotateY('+i*39+'deg) scale('+(1+.21*wet)+')'});
   shoot.style.display=wet?'':'none';
   shoot.style.transform='translateY('+(-24-28*split)+'px)';
  };
 }
 window.drawTour=()=>{
  div.style.opacity=s.shop?1:0;
  if(old!==s.part){old=s.part;animate=buildFallback()}
  const split=Number(s.split),wet=Number(s.grow);
  animate(split,wet);
  const scale=Math.min(innerWidth*(s.mobile?.68:.40)/300,innerHeight*(s.mobile?.35:.53)/280,2.1);
  div.style.transform='perspective(950px) scale('+scale+') rotateX('+(-.39-s.tilt)+'rad) rotateY('+(s.angle-.6)+'rad)';
 };
 window.drawTour();
}
if(!canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true}) || (location.protocol==='file:' && !window.offlineAssets))fallback();
else init();
function init(){
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
const camera=new T.PerspectiveCamera(44,1,.025,90);
const loader=new T.TextureLoader();
function tex(name){const m=loader.load(window.offlineAssets?.[name]||'assets/'+name+'.webp',()=>window.drawTour?.());m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
const coir=tex('texture');
const peat=new T.MeshStandardMaterial({map:coir,bumpMap:coir,bumpScale:.04,roughness:1});
const studio=new T.Scene(),model=new T.Group();studio.add(model);
function light(scene,x,y,z,p,color){const l=new T.DirectionalLight(color,p);l.position.set(x,y,z);scene.add(l)}
studio.add(new T.HemisphereLight(0xfff9e2,0xdec4a1,1.98));light(studio,3,5,2,3.1,0xffefd5);light(studio,-1,3,-4,3,0xffe0a1);
const products=[];
let seed=1912;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function build(i){
 const spec=pressedProducts[i];
 const g=spec?pressedProduct(spec,peat,rand):i===4?growBag(peat):huskChips(peat,rand);
 model.add(g);
 return g;
}
// Arched leaves with a folded midrib, veins, stem and branch roots.
const V=(x,y,z)=>new T.Vector3(x,y,z);
function twig(parent,points,rad,color){
 const mesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),10,rad,6,false),new T.MeshStandardMaterial({color,roughness:.82}));
 parent.add(mesh);return mesh
}
function seedling(){
 const shoot=new T.Group(),roots=new T.Group();model.add(shoot,roots);
 twig(shoot,[V(0,-.08,0),V(-.045,.38,0),V(.049,.91,0),V(0,1.45,0)],.038,0x87ae33);
 for(let b=0;b<5;b++){
 const leaf=new T.Group();shoot.add(leaf);
 const length=[1.12,1.05,.86,.69,.58][b],pitch=[.26,.33,.48,.65,.85][b];
 leaf.position.set(.02,.63+b*.19,0);leaf.rotation.y=b*2.46+.34;
 const at=(u,v=0)=>{
 let w=.33*Math.pow(Math.max(0,Math.sin(Math.PI*u)),.79)*length;
 return V(length*u, length*(Math.sin(u*2.87)*.22+pitch*u)+w*(.25*v*v-.19*Math.abs(v)+.06*Math.sin(u*20)*v),w*v)
 };
 let points=[],cols=[],ids=[];
 for(let i=0;i<=22;i++)for(let j=0;j<=8;j++){
 const u=i/22,v=j/4-1;points.push(...at(u,v).toArray());
 const col=new T.Color(b>2?0x98c538:0x539520);col.lerp(new T.Color(0xd8ef65),u*.38+(j===4?.3:0)+.07*rand());cols.push(...col.toArray());
 const k=i*9+j;if(i<22&&j<8)ids.push(k,k+1,k+9,k+9,k+1,k+10)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(ids);geo.computeVertexNormals();
 const skin=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.49,emissive:0x142904}));
 leaf.add(skin);
 twig(leaf,[0,.2,.4,.6,.8,.95].map(t=>at(t).add(V(0,.006,0))),.009,0xc4d75a);
 for(let j=1;j<=4;j++)for(let side of [-1,1])twig(leaf,[0,.27,.55,.84].map(q=>at(.14*j+q*.18,q*side).add(V(0,.003,0))),.003,0xa8ce51)
 }
 for(let i=0;i<13;i++){
 const a=i*2.4,r=.48+rand()*.79;
 const path=Array.from({length:10},(_,j)=>{const t=j/9;return V(r*Math.cos(a)*t+.09*Math.sin(j+i),-t*(.67+.026*i),r*Math.sin(a)*t+.06*Math.sin(j*2+i))});
 twig(roots,path,.018,0xe4bd7d);
 for(let n of [3,5,7]){let o=path[n];twig(roots,[o,o.clone().add(V(.12,-.045,.07)),o.clone().add(V(.17,-.14,.19))],.0055,0xf8d495)}
 }
 return {shoot,roots}
}
let plant,growth=0,wetPeat=peat.clone();
const droplets=new T.InstancedMesh(new T.SphereGeometry(.027,9,7),new T.MeshStandardMaterial({color:0xb4e6f4,emissive:0x344e58,transparent:true,opacity:.72,roughness:.1}),42);
const tracer=new T.Object3D();studio.add(droplets);droplets.frustumCulled=false;
function hydrate(t,dt,motion){
 let dest=Number(s.grow);
 growth=motion?Math.min(1,Math.max(0,growth+(dest?1:-1)*dt*(dest?.53:1.1))):dest;
 if(!plant)plant=seedling();
 const {shoot,roots}=plant,wet=ease(growth*1.65),live=ease((growth-.22)/.78);
 const product=products[s.part];
 wetPeat.color.setRGB(1-.38*wet,1-.45*wet,1-.49*wet);
 let top;
 if(product.userData.update){
  top=product.userData.update(split,wet,wetPeat);
 }else{
  const h=pressedProducts[s.part].layer;
  const lift=h*(1+wet*(s.part===1?.15:.51));
  product.children.forEach(m=>{
   const n=m.userData.n;
   m.material=wetPeat;m.position.y=n*(lift+.69*split-.004);m.scale.y=lift/h;m.rotation.y=n*split*.105;
  });
  top=1.5*lift+.69*split;
 }
 shoot.position.y=top-.035;shoot.visible=live>.001;shoot.scale.setScalar(live);
 shoot.rotation.z=.042*Math.sin(t*1.6)*motion;
 for(let i=1;i<shoot.children.length;i++){
 const leaf=shoot.children[i];leaf.rotation.z=.66*(1-live)+.055*Math.sin(i+t*1.9)*motion;leaf.scale.setScalar(.3+.7*ease(live*1.55-.11*i))
 }
 roots.visible=live*split>.015;roots.position.y=top;roots.scale.set(live,live*top*1.98,live);
 droplets.visible=!!(motion&&dest&&growth<.67);
 if(droplets.visible)for(let i=0;i<42;i++){
 let a=i*2.4,k=(i*.073+growth*3.85)%1,r=.92*Math.sin(i*7);
 tracer.position.set(r*Math.cos(a),top+2.6*(1-k*k),r*Math.sin(a));tracer.scale.set(1,1+k*1.6,1).multiplyScalar(ease(growth*16)*ease((.67-growth)*6));tracer.updateMatrix();droplets.setMatrixAt(i,tracer.matrix);droplets.instanceMatrix.needsUpdate=true
 }
 droplets.position.y=-live*.50;
 model.position.y=-live*.50+.042*Math.sin(t*1.32)*motion;
 const fit=s.part===4?.86:s.part===1?.95:1;
 const scale=fit*(1-.245*live-.055*split);
 model.scale.setScalar(scale);droplets.scale.setScalar(scale);
}

document.querySelector('#grow').hidden=false;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
let journey;
function loadRoute(){
 if(journey)return;
 journey=createJourney(renderer,tex,peat,s);
}
if('requestIdleCallback' in window)requestIdleCallback(loadRoute,{timeout:850});else setTimeout(loadRoute,380);
let width,height,split=0,frame,last=0,elapsed=0;
function draw(){
 frame=0;const p=s.p;
 if(!s.shop&&p<.075){canvas.style.opacity='0';return}
 const ratio=s.hd?Math.min(Math.max(devicePixelRatio,1.13),s.mobile?1.65:1.8,Math.sqrt(3500000/(canvas.clientWidth*canvas.clientHeight))):1;
 if(width!==canvas.clientWidth||height!==canvas.clientHeight||ratio!==renderer.getPixelRatio()){
 renderer.setPixelRatio(ratio);
 width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height
 }
 const motion=s.reduced?0:1;
 const now=performance.now(),dt=Math.min(.06,(now-last)*.001);
 if(motion&&!document.hidden){window.drawTour();if(dt<(s.mobile?.029:.015))return}
 last=now;elapsed+=dt*motion;
 const time=motion?elapsed:0;
 camera.clearViewOffset();
 if(!s.shop){
 loadRoute();canvas.style.opacity=ease((p-.075)/.37);
 journey(p,time,dt,width/height)
 }else{
 canvas.style.opacity=1;
 products[s.part]??=build(s.part);
 products.forEach((g,i)=>g.visible=i===s.part);
 split=motion?split+(s.split-split)*.15:s.split;
 if(Math.abs(split-s.split)>.002)window.drawTour();
 renderer.shadowMap.enabled=false;hydrate(time,dt,motion);
 model.rotation.set(.36+s.tilt-.21*split,-.57+s.angle+motion*(.16*Math.sin(time*.62)+s.x*.16),-.05,'XYZ');
 const space=s.mobile?.25:.46;
 camera.position.set(0,0,Math.max(4.55/(.81*space),4.7/(camera.aspect*(s.mobile?.78:.42)*.81))*.87);
 camera.lookAt(0,0,0);
 camera.setViewOffset(width,height,s.mobile?0:-width*.22,s.mobile?-height*.052:height*.046,width,height);
 renderer.render(studio,camera)
 }}
document.addEventListener('visibilitychange',()=>window.drawTour());
window.drawTour=()=>{if(!frame)frame=requestAnimationFrame(draw)};window.drawTour()
}
