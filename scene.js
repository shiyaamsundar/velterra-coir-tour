import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const canvas=document.querySelector('#world'),s=window.tourState;
const clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>clamp(x)**2*(3-2*clamp(x));
const div=document.createElement('div');
function fallback(){
 // CSS solids keep rotation and sectional views available without WebGL.
 div.className='solid';canvas.after(div);
 let old=-1;
 window.drawTour=()=>{
 div.style.opacity=ease((s.p-3.92)/.45)*ease((6.44-s.p)/.52);
 const round=s.part>=2, w=round?192:172,h=[28,50,15,24][s.part];
 if(old!==s.part){
 old=s.part;div.replaceChildren();
 for(let n=0;n<3;n++){
 const l=document.createElement('div');div.append(l);
 function face(x,y,z,a,b,r,c){
 let el=document.createElement('i');l.append(el);el.style.cssText='position:absolute;left:'+(-a/2)+'px;top:'+(-b/2)+'px;width:'+a+'px;height:'+b+'px;transform:translate3d('+x+'px,'+y+'px,'+z+'px) '+r+';background:url('+(window.offlineAssets?.texture||'assets/texture.webp')+') center/240px;filter:brightness('+c+');border-radius:'+(round&&b>h?'50%':'1px')
 }
 for(let j of [-1,1])face(0,j*h/2,0,w,w,'rotateX(90deg)',j<0?1.35:.65);
 let m=round?42:4;
 for(let i=0;i<m;i++){let a=i*2*Math.PI/m;face(w/2*Math.sin(a),0,w/2*Math.cos(a),round?15:w,h,'rotateY('+a+'rad)',.9+.18*Math.sin(a))}
 }}
 div.style.transform='perspective(950px) scale('+Math.min(innerWidth*.4/300,innerHeight*(s.mobile?.26:.5)/320,2.1)+') rotateX('+(-.39-s.tilt)+'rad) rotateY('+(s.angle-.6+s.p-4.65)+'rad)';
 [...div.children].forEach((l,i)=>{l.style.transform='translateY('+(i-1)*(h+44*s.split)+'px)'})
 };window.drawTour()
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
 const g=new T.Group(),radius=[1.43,1.12,1.58,1.47][i],h=[.465,.725,.195,.335][i];
 for(let n=-1;n<=1;n++){
 let geo=i<2?new RoundedBoxGeometry(radius*2,h,radius*2,7,.038):new T.CylinderGeometry(radius,radius,h,128,6);
 // Small irregularities around the compressed edges.
 let pos=geo.attributes.position;
 for(let j=0;j<pos.count;j++){
 let x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j),a=.008*Math.sin(x*78+y*54+z*80);
 pos.setXYZ(j,x*(1+a),y,z*(1-a))
 }
 const slab=new T.Mesh(geo,peat);slab.userData={n,h};g.add(slab);
 const strands=[];
 for(let j=0;j<900;j++){
 let a=rand()*Math.PI*2,y=(rand()-.5)*h,rx=Math.cos(a),rz=Math.sin(a),r=radius/(i>=2?1:Math.max(Math.abs(rx),Math.abs(rz)));
 let x=rx*r,z=rz*r;
 for(let k=0;k<4;k++){
 let x1=x+rz*.023+(rand()-.5)*.03,y1=y+(rand()-.5)*.032,z1=z-rx*.023+(rand()-.5)*.025;
 strands.push(x,y,z,x1,y1,z1);x=x1;y=y1;z=z1
 }}
 const hair=new T.BufferGeometry();hair.setAttribute('position',new T.Float32BufferAttribute(strands,3));
 slab.add(new T.LineSegments(hair,new T.LineBasicMaterial({color:0xe89b52,transparent:true,opacity:.38})))
 }
 model.add(g);return g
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
 const h=products[s.part].children[0].userData.h;
 const lift=h*(1+wet*(s.part===1?.15:.51));
 wetPeat.color.setRGB(1-.38*wet,1-.45*wet,1-.49*wet);
 products[s.part].children.forEach(m=>{
 const n=m.userData.n;
 m.material=wetPeat;m.position.y=n*(lift+.69*split-.004);m.scale.y=lift/h;m.rotation.y=n*split*.105
 });
 const top=1.5*lift+.69*split;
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
 const scale=1-.245*live-.055*split;
 model.scale.setScalar(scale);droplets.scale.setScalar(scale);
}

document.querySelector('#grow').hidden=false;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
let hall,belt,ram,dustCloud,signal;
function makeHall(){
 hall=new T.Scene();hall.background=new T.Color(0xffce88);hall.fog=new T.FogExp2(0xf6c382,.016);
 hall.add(new T.HemisphereLight(0xffedc6,0xc3946f,1.4));light(hall,1,5,5,.84,0xfff4ee);
 const reflections=tex('press');reflections.mapping=T.EquirectangularReflectionMapping;
 hall.environment=reflections;hall.environmentIntensity=.8;
 const warm=new T.PointLight(0xffcf8e,22,8);warm.position.set(2.75,4.2,.9);hall.add(warm);
 const fill=new T.PointLight(0xffedb8,13,7);fill.position.set(-.8,3,4.3);hall.add(fill);
 const paint=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.48});
 const green=paint(0x165336,.22),iron=paint(0x343b34,.43),chrome=paint(0xe8eee9,.85),ochre=paint(0xf0a739),floor=paint(0x8a7762),black=paint(0x211e18),wood=paint(0xba8a54);
 chrome.roughness=.24;green.roughness=.35;const unit=new T.BoxGeometry();
 function box(mat,x,y,z,w,h,d,root=hall){const m=new T.Mesh(unit,mat);m.scale.set(w,h,d);m.position.set(x,y,z);root.add(m);return m}
 function roller(mat,x,y,z,r,h,flat=false){let m=new T.Mesh(new T.CylinderGeometry(r,r,h,24),mat);if(flat)m.rotation.z=Math.PI/2;m.position.set(x,y,z);hall.add(m)}
 const outside=new T.MeshBasicMaterial({map:tex('dry'),side:T.DoubleSide});
 for(let side of [-1,1]){
 box(outside,side*9,3,0,.1,11,36);box(iron,side*3.6,6.7,0,7.6,.14,32).rotation.z=-side*.21;
 box(floor,side*7,.5,0,.25,1,32)
 }
 box(outside,0,3,-15,28,12,.1);box(floor,0,-.11,0,20,.2,40);
 const glow=new T.MeshBasicMaterial({color:0xffefc3});
 for(let z=-14;z<=14;z+=4){
 box(iron,0,5.9,z,14.5,.21,.2);box(glow,0,5.75,z,2.2,.07,.25);
 for(let k of [-1,1]){
 box(iron,k*7,3,z,.24,6,.24);box(iron,k*6,5,z,.14,2.8,.18).rotation.z=k*.78;box(iron,k*3.5,6.69,z,7.35,.15,.18).rotation.z=-k*.21;
 box(iron,k*3.5,6.3,z,.1,1.12,.1).rotation.z=-k*.63;
 }}
 for(let k of [-1,1])for(let i=0;i<7;i++)box(iron,k*(i+.2),7.3-i*.217,0,.09,.09,30);
 // Hydraulic press and feeder
 box(green,0,.6,-3,4,1.2,3);box(green,0,4.28,-3,4,.95,3);
 for(let k of [-1,1]){
 box(green,k*1.76,2.44,-3,.44,3.26,2.94);
 box(ochre,k*1.76,2.4,-1.512,.16,2.16,.04);
 roller(chrome,k*1.31,2.45,-2.07,.085,3);
 roller(iron,k*.65,4.86,-3,.34,.54);
 for(let y of [1,3.94,4.49])box(chrome,k*1.75,y,-1.45,.1,.1,.075);
 box(iron,k*1.3,.94,5,.15,.31,13);box(ochre,k*1.3,1.03,5,.16,.07,13);
 for(let z=-1;z<=12;z+=2)box(iron,k*1.27,.46,z,.13,.93,.15)
 }
 box(black,0,2.2,-4.39,3.3,2.9,.15);ram=new T.Group();hall.add(ram);
 box(chrome,0,0,-3,3,.38,2.7,ram);box(iron,0,-.2,-3,2.86,.12,2.6,ram);
 for(let k of [-1,1])box(chrome,k*.62,1,-3,.32,1.98,.5,ram);
 for(let z=-1.4;z<12;z+=.29)roller(chrome,0,1,z,.118,2.47,true);
 belt=new T.Group();hall.add(belt);
 for(let z=-3;z<12;z+=3)box(peat,0,1.46,z,1.94,.69,1.86,belt);
 for(let x of [-4.6,4.7])for(let z of [-8,-4,1,6,11]){
 box(wood,x,.15,z,3,.22,2.84);
 for(let y=0;y<4;y++)for(let j of [-.72,.72])box(peat,x+j,.58+y*.665,z,1.39,.64,2.71);
 for(let j of [-1,1])box(black,x+j,1.56,z,.044,2.72,2.74)
 }
 let dust=[];for(let i=0;i<900;i++)dust.push((rand()-.5)*13,rand()*6,(rand()-.5)*18);
 const d=new T.BufferGeometry();d.setAttribute('position',new T.Float32BufferAttribute(dust,3));dustCloud=new T.Points(d,new T.PointsMaterial({size:.02,color:0xffe1a6,transparent:true,opacity:.53}));hall.add(dustCloud);
// Side light through the loading bay casts the roof trusses onto the floor.
const sun=new T.DirectionalLight(0xffdfa0,3.35);
sun.position.set(12,7,-3);hall.add(sun);sun.castShadow=true;
const span=12;Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.5,far:38});sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(s.mobile?1024:2048,s.mobile?1024:2048);sun.shadow.bias=-.00034;sun.shadow.normalBias=.018;sun.shadow.radius=3;
const metal=paint(0x88978e,.37),red=paint(0xe04624);
for(const k of [-1,1]){
 for(let j=0;j<4;j++){
  const z=1.4+j*3;
  box(metal,1.32*k,.69,z,.12,.065,2.1);
  box(iron,1.42*k,.94,z,.1,.23,.22);
  box(ochre,1.28*k,.055,z-.4,.42,.095,.42)
 }
 for(let j=0;j<14;j++){
  let z=-1+j*.9;
  box(metal,k*1.388,.94,z,.04,.09,.09)
 }
 for(let j=0;j<8;j++)box(black,k*1.76,1.45+j*.264,-1.475,.19,.094,.032).rotation.z=.52*k;
 for(let j=0;j<4;j++)box(metal,k*1.29,4.62-j*.235,-1.48,.086,.086,.08);
 for(let j=0;j<2;j++)twig(hall,[V(k*1.73,4.44-j*.31,-2),V(k*2.18,4.54-j*.23,-2.1),V(k*(2.26+j*.12),2.95,-2),V(k*2,1.42,-2.3)],.058,0x151c1c)
}
box(metal,2.04,2.27,-1.96,.58,1.18,.58);box(black,2.04,2.45,-1.65,.48,.43,.056);
for(let j=0;j<3;j++)box(glow,1.94+j*.09,2.43,-1.616,.048,.04+j*.059,.01);
box(red,2.14,1.93,-1.632,.13,.13,.14);box(ochre,1.89,1.93,-1.632,.13,.13,.14);
box(black,1.81,4.94,-2,.088,.64,.088);
signal=new T.MeshBasicMaterial({color:0x9ffc59});roller(signal,1.81,5.2,-2,.134,.26);
for(let i=0;i<7;i++)box(metal,0,4.04+i*.096,-1.482,1.14,.042,.04);
for(let x of [-1.8,1.8])box(ochre,x,.004,4,.062,.01,18);
const rough=coir.clone();rough.colorSpace=T.NoColorSpace;rough.wrapS=rough.wrapT=T.RepeatWrapping;rough.repeat.set(5,5);
floor.bumpMap=rough;floor.bumpScale=.013;floor.roughness=.84;
const cast=new Set([green,iron,chrome,wood,peat,black,ochre]);
hall.traverse(m=>{if(m.isMesh){m.castShadow=cast.has(m.material);m.receiveShadow=m.material!==outside}});

}
let width,height,split=0,frame,last=0,elapsed=0;
function draw(){
 frame=0;const p=s.p;
 if(p<2.56||p>6.48){canvas.style.opacity='0';return}
 if(width!==canvas.clientWidth||height!==canvas.clientHeight){
 width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height
 }
 const motion=s.reduced?0:1;
 const now=performance.now(),dt=Math.min(.06,(now-last)*.001);
 if(motion&&!document.hidden){window.drawTour();if(dt<(s.mobile?.029:.015))return}
 last=now;elapsed+=dt*motion;
 const time=motion?elapsed:0;
 camera.clearViewOffset();
 if(p<4.06){
 if(!hall)makeHall();
 const t=clamp((p-2.68)/1.36),v=motion?t:.5;
 canvas.style.opacity=ease((p-2.67)/.32)*ease((4.04-p)/.38);
 camera.position.set(-3.05+v*2.6+motion*s.x*.58+.12*Math.sin(time*.5),2.85-v*1.05+motion*s.y*.28,12.7-v*11.25);
 camera.lookAt(0,1.92,-2.2);
 camera.setViewOffset(width,height,s.mobile?0:-width*.187,s.mobile?height*.105:0,width,height);
 const cycle=(time*.245)%1;
 const pressure=ease((cycle-.01)/.21)*(1-ease((cycle-.28)/.16));
 belt.position.z=3*ease((cycle-.44)/.56);
 ram.position.y=2.98-.9*pressure;
 dustCloud.position.y=Math.sin(time*.48)*.27;dustCloud.position.x=Math.sin(time*.32)*.37;
 signal.color.set(pressure>.2?0xff982a:0x83f976);
 renderer.shadowMap.enabled=true;
 renderer.render(hall,camera)
 }else{
 canvas.style.opacity=ease((p-4.08)/.4)*ease((6.45-p)/.55);
 products[s.part]??=build(s.part);
 products.forEach((g,i)=>g.visible=i===s.part);
 split=motion?split+(s.split-split)*.15:s.split;
 if(Math.abs(split-s.split)>.002)window.drawTour();
 renderer.shadowMap.enabled=false;hydrate(time,dt,motion);
 model.rotation.set(.36+s.tilt-.21*split,-.57+s.angle+motion*((p-4.65)*.83+.16*Math.sin(time*.62)+s.x*.16),-.05,'XYZ');
 const space=s.mobile?.25:.46;
 camera.position.set(0,0,Math.max(4.55/(.81*space),4.7/(camera.aspect*(s.mobile?.78:.42)*.81))*.87);
 camera.lookAt(0,0,0);
 camera.setViewOffset(width,height,s.mobile?0:-width*.22,s.mobile?-height*.102:height*.046,width,height);
 renderer.render(studio,camera)
 }}
document.addEventListener('visibilitychange',()=>window.drawTour());
window.drawTour=()=>{if(!frame)frame=requestAnimationFrame(draw)};window.drawTour()
}
