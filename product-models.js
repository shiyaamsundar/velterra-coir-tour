import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const pressedProducts = [
 {width:3.48, depth:2.35, layer:.43, bevel:.055},
 {width:2.22, depth:2.22, layer:.76, bevel:.06},
 {width:3.15, depth:3.15, layer:.155, bevel:.028, round:true},
 {width:1.72, depth:1.72, layer:.218, bevel:.045, round:true}
];

export function pressedProduct(spec, peat, rand) {
 const g=new T.Group();
 const {width,depth,layer,round,bevel}=spec;
 const radius=width/2;
 const fiber=new T.LineBasicMaterial({color:0xc3844c,transparent:true,opacity:.45});
 for(let n=-1;n<=1;n++){
  const profile=round&&[
   [0,-layer/2],[radius-bevel,-layer/2],[radius,-layer/2+bevel],
   [radius,layer/2-bevel],[radius-bevel,layer/2],[0,layer/2]
  ].map(([r,y])=>new T.Vector2(r,y));
  const geometry=round?new T.LatheGeometry(profile,128):new RoundedBoxGeometry(width,layer,depth,6,bevel);
  const pos=geometry.attributes.position;
  for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j),rough=.006*Math.sin(x*71+y*53+z*87);
   pos.setXYZ(j,x*(1+rough),y+.006*Math.sin(x*39+z*36),z*(1-rough));
  }
  geometry.computeVertexNormals();
  if(round){
   const uv=geometry.attributes.uv;
   for(let j=0;j<pos.count;j++)if(Math.abs(pos.getY(j))>layer/2-.01)uv.setXY(j,.5+pos.getX(j)/width,.5+pos.getZ(j)/depth);
  }
  const slab=new T.Mesh(geometry,peat);
  slab.userData={n,h:layer};g.add(slab);
  const strands=[];
  for(let j=0;j<720;j++){
   const a=rand()*Math.PI*2,rx=Math.cos(a),rz=Math.sin(a);
   const extent=round?radius:Math.min(radius/Math.abs(rx),depth*.5/Math.abs(rz));
   let y=(rand()-.5)*layer*.96,x=rx*extent,z=rz*extent;
   for(let k=0;k<3;k++){
    const x1=x+rz*.022+(rand()-.5)*.022,y1=y+(rand()-.5)*.026,z1=z-rx*.022+(rand()-.5)*.022;
    strands.push(x,y,z,x1,y1,z1);x=x1;y=y1;z=z1;
   }
  }
  const hair=new T.BufferGeometry();
  hair.setAttribute('position',new T.Float32BufferAttribute(strands,3));
  slab.add(new T.LineSegments(hair,fiber));
 }
 return g;
}

function wrapMaterial(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=384;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#eee9d9';ctx.fillRect(0,0,1024,384);
 ctx.fillStyle='#144735';ctx.fillRect(0,280,1024,104);
 ctx.fillStyle='#cfad62';ctx.fillRect(0,276,1024,4);
 ctx.fillStyle='#134734';ctx.font='bold 116px Georgia';ctx.fillText('Velterra',72,156);
 ctx.font='bold 41px sans-serif';ctx.fillText('COIR GROW BAG',80,233);
 ctx.font='bold 26px sans-serif';ctx.fillStyle='#f4e9d1';ctx.fillText('COCONUT COIR  /  PLANTING SUBSTRATE',80,346);
 ctx.strokeStyle='#225541';ctx.lineWidth=4;
 for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(849+i*15,108+i*12,63,22,-.56,0,Math.PI*2);ctx.stroke()}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshStandardMaterial({map,roughness:.52,side:T.DoubleSide});
}

const plantingSites=[-1.22,0,1.22];
function plasticSurface(shape,height,material){
 const geo=new T.ShapeGeometry(shape,48);
 geo.rotateX(-Math.PI/2);geo.translate(0,height,0);
 return new T.Mesh(geo,material);
}
export function growBag(peat){
 const g=new T.Group(),body=new T.Group(),lid=new T.Group();
 const white=new T.MeshStandardMaterial({color:0xece7d7,roughness:.47,side:T.DoubleSide});
 const seam=new T.MeshStandardMaterial({color:0xc5bdab,roughness:.65});
 const shellGeometry=new RoundedBoxGeometry(4.03,.57,1.86,6,.14);
 const pos=shellGeometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  pos.setXYZ(i,x,y+.027*Math.sin(9*x+5*z)+.018*Math.sin(17*x),z+.023*Math.cos(15*x+6*y));
 }
 shellGeometry.computeVertexNormals();
 const shell=new T.Mesh(shellGeometry,white);shell.position.y=-.24;body.add(shell);
 for(const side of [-1,1]){
  const closure=new T.Mesh(new RoundedBoxGeometry(.42,.072,1.7,3,.026),white);
  closure.position.set(side*2.03,-.22,0);closure.rotation.z=-side*.13;body.add(closure);
  for(let i=0;i<3;i++){
   const weld=new T.Mesh(new T.BoxGeometry(.009,.01,1.61),seam);
   weld.position.set(side*(2.13+i*.032),-.194+i*-.005,0);body.add(weld);
  }
 }
 const label=wrapMaterial();
 for(const side of [-1,1]){
  const labelGeo=new T.PlaneGeometry(3.71,.46,64,3);
  const lpos=labelGeo.attributes.position;
  for(let i=0;i<lpos.count;i++){
   const x=lpos.getX(i),y=lpos.getY(i);
   lpos.setZ(i,.018*Math.cos(15*x+6*y));
  }
  labelGeo.computeVertexNormals();
  const print=new T.Mesh(labelGeo,label);
  print.position.set(0,-.233,side*.949);print.rotation.y=side>0?0:Math.PI;body.add(print);
 }
 const coir=new T.Mesh(new RoundedBoxGeometry(3.84,.36,1.68,5,.09),peat);
 coir.position.y=.005;g.add(body,coir,lid);
 const top=new T.Shape();
 top.moveTo(-1.94,-.83);top.lineTo(1.94,-.83);top.quadraticCurveTo(2.03,-.83,2.03,-.74);
 top.lineTo(2.03,.74);top.quadraticCurveTo(2.03,.88,1.89,.89);
 top.lineTo(-1.89,.89);top.quadraticCurveTo(-2.03,.88,-2.03,.74);
 top.lineTo(-2.03,-.74);top.quadraticCurveTo(-2.03,-.83,-1.94,-.83);
 for(const x of plantingSites){
  const hole=new T.Path();hole.absellipse(x,0,.37,.34,0,2*Math.PI,true);top.holes.push(hole);
 }
 lid.add(plasticSurface(top,.193,white));
 for(const x of plantingSites){
  const rim=new T.Mesh(new T.TorusGeometry(.357,.018,8,40),seam);
  rim.rotation.x=-Math.PI/2;rim.scale.y=.91;rim.position.set(x,.196,0);lid.add(rim);
 }
 g.userData.update=(split,wet,material)=>{
  lid.position.set(0,split*.65,-split*.35);
  lid.rotation.x=-split*.19;
  body.scale.y=1+wet*.08;
  coir.material=material;coir.position.y=.005+split*.11;coir.scale.y=1+split*.52;
  return .19+split*.11+wet*.02;
 };
 return g;
}

export function huskChips(peat,rand){
 const group=new T.Group();
 const chips=[];
 for(let i=0;i<60;i++){
  const scale=.14+rand()*.23,depth=.07+rand()*.17;
  const geometry=new T.IcosahedronGeometry(1,1);
  const positions=geometry.attributes.position;
  const colors=[];
  const shade=new T.Color().setHSL(.062+rand()*.038,.42+rand()*.19,.30+rand()*.23);
  for(let j=0;j<positions.count;j++){
   const x=positions.getX(j),y=positions.getY(j),z=positions.getZ(j);
   const irregular=1+.25*Math.sin(x*11+y*13+z*8+i*2)+.09*Math.cos(x*26-z*23);
   positions.setXYZ(j,x*scale*1.35*irregular,y*depth*irregular+.105*x*x,z*scale*.79*irregular);
   const tone=shade.clone().multiplyScalar(.68+.32*irregular+.16*y);
   colors.push(tone.r,tone.g,tone.b);
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const map=peat.map;
  const material=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.024,vertexColors:true,flatShading:true,roughness:1,color:0xffffff});
  const mesh=new T.Mesh(geometry,material);
  const angle=i*2.39996,r=Math.sqrt((i+.5)/60)*1.65,layer=i%3;
  const base=new T.Vector3(Math.cos(angle)*r,(1-r/1.9)*.43+layer*.15-.28,Math.sin(angle)*r*.80);
  const rotation=new T.Euler((rand()-.5)*1.45,rand()*6.28,(rand()-.5)*1.35);
  mesh.rotation.copy(rotation);group.add(mesh);
  chips.push({mesh,base,rotation,layer});
 }
 group.userData.update=(split,wet)=>{
  for(const {mesh,base,rotation,layer} of chips){
   mesh.position.copy(base).multiplyScalar(1+split*.14);
   mesh.position.y+=split*(layer-1)*.49;
   mesh.rotation.z=rotation.z+split*(layer-1)*.33;
   mesh.scale.setScalar(1+wet*.12);
   mesh.material.color.setRGB(1-wet*.30,1-wet*.36,1-wet*.40);
  }
  return .51+split*.42+wet*.04;
 };
 return group;
}
