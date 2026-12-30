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
let hall,belt,ram;
function makeHall(){
 hall=new T.Scene();hall.background=new T.Color(0xffce88);hall.fog=new T.FogExp2(0xf6c382,.026);
 hall.add(new T.HemisphereLight(0xffedc6,0xc3946f,1.05));light(hall,8,6,-5,2.8,0xffe1ac);light(hall,1,5,5,1.2,0xfff4ee);
 const paint=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.48});
 const green=paint(0x21533c,.25),iron=paint(0x343b34,.43),chrome=paint(0xcac7b9,.6),ochre=paint(0xf0a739),floor=paint(0x8a7762),black=paint(0x211e18),wood=paint(0xba8a54);
 const unit=new T.BoxGeometry();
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
 const d=new T.BufferGeometry();d.setAttribute('position',new T.Float32BufferAttribute(dust,3));hall.add(new T.Points(d,new T.PointsMaterial({size:.018,color:0xffe1a6,transparent:true,opacity:.55})));
}
let width,height,split=0,frame;
function draw(){
 frame=0;const p=s.p;
 if(p<2.56||p>6.48){canvas.style.opacity='0';return}
 if(width!==canvas.clientWidth||height!==canvas.clientHeight){
 width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height
 }
 const motion=s.reduced?0:1;
 camera.clearViewOffset();
 if(p<4.06){
 if(!hall)makeHall();
 const t=clamp((p-2.68)/1.36),v=motion?t:.5;
 canvas.style.opacity=ease((p-2.67)/.32)*ease((4.04-p)/.38);
 camera.position.set(-3.05+v*2.6,2.85-v*1.05,12.7-v*11.25);
 camera.lookAt(0,1.92,-2.2);
 camera.setViewOffset(width,height,s.mobile?0:-width*.187,s.mobile?height*.105:0,width,height);
 belt.position.z=(v*5.9)%3;ram.position.y=2.53+.43*Math.cos(v*12.36);
 renderer.render(hall,camera)
 }else{
 canvas.style.opacity=ease((p-4.08)/.4)*ease((6.45-p)/.55);
 products[s.part]??=build(s.part);
 products.forEach((g,i)=>g.visible=i===s.part);
 split=motion?split+(s.split-split)*.15:s.split;
 if(Math.abs(split-s.split)>.002)window.drawTour();
 products[s.part].children.forEach(m=>{let {n,h}=m.userData;m.position.y=n*(h+.69*split-.003);m.rotation.y=n*split*.105});
 model.rotation.set(.36+s.tilt,-.57+s.angle+motion*((p-4.65)*.83),-.05,'XYZ');
 const space=s.mobile?.25:.46;
 camera.position.set(0,0,Math.max(4.55/(.81*space),4.7/(camera.aspect*(s.mobile?.78:.42)*.81))*.87);
 camera.lookAt(0,0,0);
 camera.setViewOffset(width,height,s.mobile?0:-width*.22,s.mobile?-height*.102:height*.046,width,height);
 renderer.render(studio,camera)
 }}
window.drawTour=()=>{if(!frame)frame=requestAnimationFrame(draw)};window.drawTour()
}
