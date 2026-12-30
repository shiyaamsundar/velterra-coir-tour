import {finish} from './finish.js';
import {decorate} from './accents.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Metres, Y up. The pedestrian lane runs along -Z, with the port east of it.
export function createJourney(renderer,tex,peat,s){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.055,380);
 const {sin,cos,PI}=Math, V=(...a)=>new T.Vector3(...a);
 const clamp=x=>Math.max(0,Math.min(1,x)),e=x=>clamp(x)**2*(3-2*clamp(x));
 let seed=303;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const hdPass=finish(renderer,camera);
 const mats=new Map();
 function paint(color,metalness=0,roughness=.73){return new T.MeshStandardMaterial({color,metalness,roughness})}
 function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,paint(c));return mats.get(c)}
 const green=paint(0x18614c,.32,.41),iron=paint(0x293833,.41),steel=paint(0xc2c8c6,.69,.24),dark=0x151f22,yellow=0xf2ad32,red=0xc4502e,cream=0xf1ebcf,black=0x142124,wood=0xb78958;
 const light=new T.MeshBasicMaterial({color:0xfff2bf});
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,32),ball=new T.IcosahedronGeometry(.5,1);
 function group(root,x=0,y=0,z=0){let g=new T.Group();root.add(g);g.position.set(x,y,z);return g}
 function mesh(root,geo,c,x,y,z,a=1,b=1,d=1){
 let m=new T.Mesh(geo,mat(c));root.add(m);m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m
 }
 const beveled=new Map();
 function box(g,c,x,y,z,a,b,d){
 const r=Math.min(.047,Math.min(a,b,d)*.12);
 if((c===green||c===yellow||c===steel||c===cream||c===glassPaint||c===peat)&&r>.018&&Math.max(a,b,d)<6){
 const id=[a,b,d].join(',');
 if(!beveled.has(id))beveled.set(id,new RoundedBoxGeometry(a,b,d,2,r));
 return mesh(g,beveled.get(id),c,x,y,z)
 }
 return mesh(g,cube,c,x,y,z,a,b,d)
 }
 const glassPaint=paint(0x193945,.64,.16);
 const orb=(g,c,...a)=>mesh(g,ball,c,...a);
 function drum(g,c,x,y,z,r,h,axis='y'){
 const m=mesh(g,cyl,c,x,y,z,2*r,h,2*r);
 if(axis==='x')m.rotation.z=PI/2;if(axis==='z')m.rotation.x=PI/2;return m
 }
 function bar(g,c,a,b,r,round=false){
 let u=V(...a),v=V(...b),len=u.distanceTo(v),mid=u.clone().lerp(v,.5);
 const m=mesh(g,round?cyl:cube,c,...mid.toArray(),r,len,r);m.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return m
 }
 // Instance repeated geometry per station. Animated pivots use separate groups.
 function batch(root){
 let bins=new Map();root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();
 root.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.live)return;
 const k=m.geometry.uuid+m.material.uuid;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(m)});
 for(const arr of bins.values()){
 if(arr.length<3)continue;
 const a=arr[0],ins=new T.InstancedMesh(a.geometry,a.material,arr.length);
 arr.forEach((m,j)=>{ins.setMatrixAt(j,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));m.removeFromParent()});
 ins.castShadow=a.castShadow;ins.receiveShadow=true;root.add(ins)
 }}
 function noise(c,amount,n=256){
 const el=document.createElement('canvas');el.width=el.height=n;const ctx=el.getContext('2d'),pixels=ctx.createImageData(n,n);
 for(let i=0;i<n*n;i++){
 const d=(rand()-.5)*amount+3*sin(i*.002);for(let j=0;j<3;j++)pixels.data[i*4+j]=(c>>((2-j)*8)&255)+d;pixels.data[i*4+3]=255
 }
 ctx.putImageData(pixels,0,0);const t=new T.CanvasTexture(el);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,16);t.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.016,roughness:.86})
 }
 const floor=noise(0xa89f8c,25),road=noise(0x575954,24);
 const labelMaterials=new Map();
 function sign(g,text,x,y,z,w,h,bg='#174935',fg='#fffbdb',angle=0){
 const key=[text,w,h,bg,fg].join('/');
 if(!labelMaterials.has(key)){
 let el=document.createElement('canvas');el.width=1024;el.height=Math.max(96,Math.round(1024*h/w));let ctx=el.getContext('2d');
 ctx.fillStyle=bg;ctx.fillRect(0,0,1024,el.height);ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.textAlign='center';
 ctx.font=(text==='Velterra'?'bold '+el.height*.72+'px Georgia':'bold '+el.height*.53+'px Arial');ctx.fillText(text,512,el.height*.526,918);
 let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 labelMaterials.set(key,new T.MeshBasicMaterial({map:t}))
 }
 const m=mesh(g,new T.PlaneGeometry(w,h),labelMaterials.get(key),x,y,z);m.rotation.y=angle;m.castShadow=false;return m
 }
 // Layered material detail: brushed steel, chipped coatings, timber grain and tyre rubber.
 function finishTexture(kind){
 const n=512,c=document.createElement('canvas');c.width=c.height=n;
 const ctx=c.getContext('2d'),img=ctx.createImageData(n,n);
 let a=new Float32Array(n*n);
 for(let step of [2,4,8,16,32,64,128]){
 const dim=n/step,field=Float32Array.from({length:dim*dim},rand);
 const at=(i,j)=>field[(j%dim)*dim+(i%dim)];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 let u=x/step,v=y/step,i=u|0,j=v|0;u-=i;v-=j;
 a[y*n+x]+=((at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v-.5)*(step===2?19:11)
 }}
 for(let i=0;i<a.length;i++){
 const x=i%n,y=i/n|0;
 let grain=kind==='wood'?sin(y*1.15+5*sin(x*.017)+a[i]*.084)*17:kind==='paint'?sin(y*.016)*3.4:0;
 let k=kind==='concrete'?1.9:.77;
 let level=218+(a[i]+(rand()-.5)*27)*k+grain;
 for(let q=0;q<3;q++)img.data[i*4+q]=level;
 img.data[i*4+3]=255
 }
 ctx.putImageData(img,0,0);
 for(let i=0;i<1600;i++){
 ctx.strokeStyle=rand()>.48?'#fff2':'#14090418';let x=rand()*n,y=rand()*n;
 ctx.lineWidth=.18+rand()*.89;ctx.beginPath();ctx.moveTo(x,y);
 ctx.lineTo(x+(kind==='wood'?rand()*132:rand()**5*30),y+rand()*2);ctx.stroke()
 }
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }
 const worn=finishTexture('paint'),board=finishTexture('wood'),conc=finishTexture('concrete');
 const patina=(m,t,b)=>{m.map=t;m.bumpMap=t;m.bumpScale=b;m.roughnessMap=t;m.needsUpdate=true};
 for(const m of [green,iron,mat(yellow),mat(red),mat(cream),mat(0x626d65)])patina(m,worn,.025);
 patina(mat(wood),board,.027);
 floor.map=conc;floor.map.repeat.set(5,14);floor.color.set(0x998d7a);floor.bumpMap=conc;floor.bumpScale=.092;
 const asphalt=conc.clone();asphalt.repeat.set(3,12);road.map=asphalt;road.color.set(0x525352);road.bumpMap=asphalt;road.bumpScale=.085;
 const tinted=peat.clone();tinted.color.set(0xf0cda2);
 const huskGeo=new T.SphereGeometry(.5,19,16);
 let hv=huskGeo.attributes.position;
 for(let i=0;i<hv.count;i++){
 const x=hv.getX(i),y=hv.getY(i),z=hv.getZ(i);
 let a=1-.32*z*z-.22*z+.057*sin(Math.atan2(y,x)*4+z*.6);
 hv.setXYZ(i,x*a,y*a,z*(1+x*.12));
 }huskGeo.computeVertexNormals();
 const cotton=[];
 for(let i=0;i<230;i++){
 const a=rand()*6.28,r=.155;
 let u=cos(a)*r,v=sin(a)*r,z=(rand()-.5)*.3;
 cotton.push(u,v,z,u*1.08,v*1.074,z+.03,u*1.08,v*1.074,z+.03,u*1.03,v*1.04,z+.08)
 }
 const tangles=new T.BufferGeometry();tangles.setAttribute('position',new T.Float32BufferAttribute(cotton,3));
 const threads=new T.LineBasicMaterial({color:0xc48a45,transparent:true,opacity:.46});
 const strand=new T.LineSegments(tangles,threads);
 // Soft grounding for vehicles, racks and machinery, including the shaded bay.
 const patch=document.createElement('canvas');patch.width=patch.height=128;
 let brush=patch.getContext('2d'),gradient=brush.createRadialGradient(64,64,0,64,64,64);
 gradient.addColorStop(0,'#000e');gradient.addColorStop(.53,'#0009');gradient.addColorStop(1,'#0000');brush.fillStyle=gradient;brush.fillRect(0,0,128,128);
 const shadowMap=new T.CanvasTexture(patch);
 function soft(g,x,z,w,d,opacity=.84,y=.044){
 const a=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity,color:0x1d1008}));
 a.rotation.x=-PI/2;a.position.set(x,y,z);g.add(a)
 }
 for(let a of [[4,1,8,6],[4.4,3,4,9],[4.2,-38.5,6.64,6.64],[5,-30,9,9],[4.6,-26,4.4,10],[-6,-30,12,32],[8,-42,9,11],[5.3,12,11,8]])soft(scene,...a);

 const sky=new T.Mesh(new T.SphereGeometry(298,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 sky;void main(){sky=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 sky;
 float hash(vec2 p){return fract(sin(dot(p,vec2(138.1,312.7)))*41732.53);}
 float noise(vec2 p){vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(k),hash(k+vec2(1.,0.)),f.x),mix(hash(k+vec2(0.,1.)),hash(k+1.),f.x),f.y);}
 void main(){vec3 d=normalize(sky);float cosA=max(0.,dot(d,normalize(vec3(0.94,.32,-.52))));float y=clamp(d.y*1.8,0.,1.);vec3 col=mix(vec3(1.,.76,.46),vec3(.21,.55,.74),pow(y,.63));col+=vec3(1.,.62,.17)*(pow(cosA,16.)*.44+pow(cosA,110.)*.58+smoothstep(.9993,.9996,cosA)*2.);vec2 q=d.xz/max(.07,d.y)*1.6;
 float haze=noise(q)*.53+noise(q*2.3)*.29+noise(q*5.7)*.125+noise(q*11.3)*.055;
 col=mix(col,vec3(1.,.91,.77),smoothstep(.46,.82,haze)*smoothstep(.03,.33,d.y)*.68);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}));
 scene.add(sky);scene.fog=new T.FogExp2(0xead7ae,.0145);
 let env=tex('press');env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.65;
 scene.add(new T.HemisphereLight(0xfff8e4,0xdec4a0,1.57));
 const sun=new T.DirectionalLight(0xffe2ad,3.5);scene.add(sun,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(s.mobile?1024:2048);
 Object.assign(sun.shadow.camera,{near:.5,far:120,left:-23,right:23,top:23,bottom:-23});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00028;sun.shadow.normalBias=.026;
 const scenery=group(scene);
 box(scenery,0x71743c,-14,-.32,-18,132,.45,135);
 box(scenery,floor,0,-.115,-16,25,.22,80);
 box(scenery,road,4,-.15,-65,14,.28,52);
 for(let z=22;z>=-49;z-=3){
 box(scenery,0xaaa28e,0,-.018,z,24,.04,.023);
 for(let k of [-1,1])box(scenery,yellow,k*1.23,.009,z,.084,.012,3);
 if(z%2===0)for(let k of [-1,1])box(scenery,cream,k*.18,.012,z,.46,.013,.085).rotation.y=-k*.72
 }
 for(let x of [-1,1])for(let z=-52;z>-100;z-=4)box(scenery,cream,5+x*2.65,.027,z,.1,.01,2.2);
 for(let i=0;i<85;i++){
 let x=-68+rand()*170,z=rand()*75-59;if(x>-54&&x<42)z=36+rand()*30;
 orb(scenery,0x597152,x,-6,z,16+rand()*40,12+rand()*32,30)
 }
 batch(scenery);
 // Feathered leaflets built around arched midribs, with separate trunk and fruit.
 const verts=[],colors=[];
 const tri=(a,b,c,color)=>{verts.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(...color.toArray())};
 for(let f=0;f<12;f++){
 const a=f*2.4,L=3.3+rand()*1.5,up=.7+rand()*3;
 const point=(u,k)=>{let r=L*u,d=k*(.12+.62*sin(PI*u)),y=up*u-3*u*u-.5*Math.abs(d);return [cos(a)*r+sin(a)*d,y,sin(a)*r-cos(a)*d]};
 for(let j=0;j<17;j++)for(let k of [-1,1]){
 let u=j/18,c=new T.Color([0x305323,0x48681e,0x647c27,0x24451e][(j+f)%4]);
 let a=point(u,0),b=point(u+.065,0),tip=point(u+.182,k),m=point(u+.115,k*.79);
 tri(a,b,m,c);tri(b,tip,m,c);
 }}
 const leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));leafGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));leafGeo.computeVertexNormals();
 const palmMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});
 function palm(g,x,z,h){
 const dx=rand()*2-1;
 bar(g,0x655543,[x,0,z],[x+dx*.3,h*.5,z],.4,true);bar(g,0x826649,[x+dx*.3,h*.49,z],[x+dx,h,z],.32,true);
 const crown=mesh(g,leafGeo,palmMat,x+dx,h,z,1.15,1.1,1.15);crown.rotation.y=rand()*6.2;
 for(let j=0;j<7;j++)orb(g,0x8c872c,x+dx+.35*cos(j),h-.22-rand()*.3,z+.35*sin(j),.39,.52,.39)
 }
 for(let j=0;j<5;j++){
 const g=group(scene);
 for(let i=0;i<22;i++){
 const z=26-j*22-rand()*22,x=(i%2?1:-1)*((z<-55?9:14)+rand()*24)+(z<-55?4:0);if(z<-55&&x>11)continue;palm(g,x,z,5.3+rand()*7.2);
 orb(g,i%2?0x465f21:0x364f24,x,.6,z,5,3.2,6)
 }batch(g)
 }
 function shed(z,l){
 const g=group(scene,0,0,z);
 for(let k of [-1,1]){
 box(g,0x626d65,5.5*k,6.55,0,11.43,.15,l+.9).rotation.z=-k*.175;
 for(let j=0;j<=10;j++)box(g,iron,k*(j+.5),7.37-j*.177,0,.094,.105,l);
 for(let n=-l/2;n<=l/2;n+=4){
 box(g,iron,k*10.1,2.91,n,.3,5.82,.3);box(g,yellow,k*10.1,.67,n,.35,1.34,.35);
 bar(g,iron,[0,7.4,n],[k*10.1,5.48,n],.18);bar(g,iron,[k*10.1,4,n],[k*8.3,5.59,n],.155);
 box(g,iron,k*5.05,5.46,n,10.1,.17,.18);
 for(let a=0;a<5;a++)bar(g,iron,[a*k*2,5.49,n],[(a+.5)*k*2,7.22-a*.36,n],.083);
 box(g,light,k*3.8,5.32,n,2.75,.065,.24)
 }}
 batch(g)
 }
 shed(2,12);shed(-36,24);
 function rail(g,x,z,l){
 for(let i=0;i<=l;i+=2)drum(g,yellow,x,.54,z+i,.043,1.08);
 for(let h of [.47,1.06])drum(g,yellow,x,h,z+l/2,.041,l,'z')
 }
 function stack(g,x,y,z,rows=4){
 box(g,wood,x,y+.09,z,1.35,.14,1.16);
 for(let k of [-1,0,1])box(g,wood,x+k*.5,y+.03,z,.16,.08,1.14);
 for(let i=0;i<rows;i++)for(let j of [-1,1])box(g,peat,x+j*.326,y+.32+i*.323,z,.643,.315,1.08);
 for(let k of [-1,1]){
 box(g,0x183b31,x+k*.445,y+.16+rows*.162,z,.055,rows*.325,1.107);
 box(g,0x183b31,x+k*.445,y+.166+rows*.324,z,.055,.012,1.115)
 }
 sign(g,'Velterra',x,y+.47,z+.558,.73,.264,'#f8edcc','#124334')
 }
 const yard=group(scene);
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
 const x=-4.3-j*1.48,z=-24-i*3.7;stack(yard,x,0,z,5);if(i%2)stack(yard,x,1.81,z,5)
 }
 rail(yard,1.69,-32,8);rail(yard,1.69,-4,10);
 for(let i=0;i<5;i++)palm(yard,3+i*2,19+rand()*2,6+rand()*2);
 for(let i=0;i<7;i++)palm(yard,-4-rand()*5,8+i*2,6+rand()*2);
 function husk(g,x,y,z){
 let a=rand()*6,b=mesh(g,huskGeo,rand()>.38?tinted:peat,x,y,z,.322,.336,.51);
 b.rotation.set(.38*rand(),a,rand());
 if(g!==yard||rand()>.966){let hairs=strand.clone();hairs.position.copy(b.position);hairs.rotation.copy(b.rotation);g.add(hairs)}
 }
 for(let i=0;i<4;i++){
 const x=3.5+i%2*3.6,z=13-Math.floor(i/2)*3.1;
 box(yard,wood,x,.18,z,3,.3,2.62);
 for(let k of [-1,1]){
 for(let j=0;j<5;j++){
 box(yard,wood,x,.33+j*.155,z+1.26*k,3,.125,.072);
 box(yard,wood,x+1.47*k,.33+j*.155,z,.074,.125,2.46)
 }
 for(let r of [-1,1])box(yard,iron,x+k*1.45,.54,z+r*1.24,.11,1.08,.11)
 }
 for(let j=0;j<195;j++){let a=rand()*2.62-1.31,b=rand()*2.3-1.15;husk(yard,x+a,1.42-.22*(a*a+b*b)+rand()*.31,z+b)}
 }
 for(let k of [-1,1])box(yard,iron,5+k*1.72,1.7,10.4,.095,3.4,.095);
 sign(yard,'COCONUT HUSKS',5,3,10.49,3.67,.65);
 // Drying beds run in parallel, with timber rakes at the edge of the yard.
 for(let k of [-1,1])for(let j=0;j<10;j++){
 const x=k*(2.1+j*1.05);
 const ridge=drum(yard,peat,x,.024,-15,.454,12.4,'z');ridge.scale.z=.5;
 for(let n=0;n<13;n++)orb(yard,peat,x,.094,-20.5+n*.94,.86,.37,1.32)
 }
 for(let x of [2.1,3.2]){
 bar(yard,wood,[x,.1,-10],[x+.65,1.46,-10.76],.054,true);
 box(yard,wood,x,.14,-10,.94,.11,.082);
 for(let j=-4;j<=4;j++)box(yard,iron,x+j*.095,.071,-9.94,.016,.13,.016)
 }
 batch(yard);
 // Processing line
 function conveyor(g,x,z,l,w){
 box(g,black,x,.87,z,w,.2,l);
 for(let k of [-1,1]){
 box(g,green,x+k*w/2,.86,z,.118,.32,l);box(g,yellow,x+k*w/2,1.02,z,.121,.047,l);
 for(let i=-l/2+.18;i<l/2;i+=1.25)box(g,iron,x+k*w*.47,.42,z+i,.092,.84,.102)
 }
 for(let j=-l/2+.09;j<l/2;j+=.165)drum(g,steel,x,.98,z+j,.073,w-.11,'x')
 }
 const mill=group(scene);conveyor(mill,4,2.9,5.8,1.78);
 box(mill,green,4,1.09,.5,3.8,2.14,1.7);box(mill,dark,4,1.64,1.37,2.9,1.14,.08);
 const rotor=group(scene,4,1.61,1.52);drum(rotor,steel,0,0,0,.477,2.42,'x');
 for(let i=0;i<22;i++)for(let j=-6;j<=6;j++){
 let a=i*.2856+j*.077;
 box(rotor,iron,j*.176,.515*sin(a),.515*cos(a),.119,.082,.13).rotation.x=-a
 }
 batch(rotor);
 for(let k of [-1,1]){
 box(mill,green,4+k*1.45,1.63,1.52,.42,1.44,1.4);drum(mill,yellow,4+k*1.74,1.62,1.52,.46,.22,'x');
 box(mill,green,4+k*1.53,2.73,.66,.15,1.47,1.95).rotation.z=-k*.44;
 box(mill,green,4,2.78,.68+k*.88,3.32,1.39,.1);
 box(mill,yellow,4,3.49,.68+k*.88,3.94,.09,.147)
 }
 sign(mill,'FIBRE SEPARATION',4,2.8,1.624,2.94,.49);
 box(mill,iron,4,1.66,2.13,2.52,.051,.05);
 for(let i=-15;i<=15;i++)box(mill,iron,4+.081*i,1.66,2.135,.014,1.18,.023);
 const feed=group(scene);
 for(let j=0;j<10;j++)for(let i=0;i<4;i++)husk(feed,3.37+.42*i,1.21,1.87+j*.39);
 batch(feed);
 // Pneumatic discharge and pile of separated pith
 for(let j=0;j<2;j++){
 let x=6.45+j*1.86;bar(mill,steel,[5.55,1.87,.27],[x,3.81,1.78],.32,true);
 bar(mill,steel,[x,3.81,1.78],[x,3.56,3],.32,true);
 drum(mill,steel,x,3.29,3,.18,.61);
 orb(mill,peat,x,0,3,2.8,2.78,2.8)
 }
 const grains=new T.BufferGeometry(),xyz=new Float32Array(450*3);grains.setAttribute('position',new T.BufferAttribute(xyz,3));
 const stream=new T.Points(grains,new T.PointsMaterial({color:0xcc7830,size:.05}));stream.frustumCulled=false;scene.add(stream);
 const press=group(scene,4.65,0,-30),ram=group(press),belt=group(press),body=group(press);
 conveyor(body,0,2.94,5.86,2.36);
 box(body,green,0,.48,-.81,4,.95,2.94);box(body,green,0,4.17,-.81,4,1,2.94);
 box(body,iron,0,2.33,-2.13,3.4,3,.11);
 sign(body,'Velterra',0,4.19,.68,2.34,.78);
 for(let k of [-1,1]){
 box(body,green,k*1.74,2.28,-.81,.49,3.56,2.89);
 drum(body,steel,k*1.32,2.43,.28,.11,3.3);
 drum(body,green,k*.69,4.75,-.77,.4,.55);
 box(body,yellow,k*1.74,2.29,.656,.23,2.56,.036);
 for(let i=0;i<9;i++)box(body,black,k*1.74,1.15+i*.28,.68,.25,.105,.039).rotation.z=k*.45;
 for(let i of [.52,3.96,4.41])drum(body,steel,k*1.75,i,.665,.062,.13,'z');
 drum(ram,steel,k*.62,1,-.61,.2,2.1);
 for(let i=0;i<3;i++){
 let a=k*(2.3+i*.134);
 bar(body,dark,[k*1.79,4.19,-.61],[a,3.83,-.75],.11,true);bar(body,dark,[a,3.83,-.75],[a,1.36,-.63],.11,true);
 bar(body,dark,[a,1.36,-.63],[k*1.88,.85,-.71],.11,true)
 }}
 box(ram,steel,0,0,-.6,3,.41,2.49);box(ram,iron,0,-.23,-.6,2.82,.12,2.38);
 for(let j=0;j<4;j++)box(belt,peat,0,1.34,-.86+j*1.65,1.81,.596,1.39);
 box(body,cream,-2.13,2,.42,.71,.99,.46);box(body,dark,-2.13,2.18,.66,.58,.35,.063);
 for(let i=0;i<3;i++)box(body,light,-2.28+i*.13,2.15,.7,.069,.045+i*.06,.01);
 drum(body,red,-2.15,1.77,.72,.09,.14,'z');
 let status=new T.MeshBasicMaterial({color:0xb9fe72});drum(body,status,-1.76,4.84,.1,.12,.37);
 batch(body);batch(mill);batch(belt);
 // Turntable and travelling stretch-film carriage
 const wrap=group(scene,4.2,0,-38.5),table=group(wrap),film=group(wrap,0,0,0);
 drum(wrap,iron,0,.18,0,1.785,.36);drum(table,yellow,0,.39,0,1.58,.12);
 
 const sleeve=new T.MeshPhysicalMaterial({color:0xbfdedd,transparent:true,opacity:.22,roughness:.19,metalness:.18,depthWrite:false});
 box(wrap,green,1.85,1.69,0,.44,3.38,.44);
 box(wrap,iron,1.56,1.85,0,.21,3.62,.21);box(film,yellow,1.49,0,0,.65,.18,.74);
 drum(film,cream,1.26,.41,0,.174,.74);drum(film,steel,1.26,.85,0,.071,.25);
 box(film,sleeve,.91,.41,.24,.78,.69,.018).rotation.y=.54;
 sign(wrap,'PACKING',1.85,3.09,.254,1.93,.55);batch(table);
 const inventory=group(scene);
 for(let k=0;k<4;k++)for(let j=0;j<3;j++)stack(inventory,7.2+j*1.5,0,-40-k*1.42,5);
 batch(inventory);
 const lamps=[];
 for(let [x,z] of [[4,3],[3,-28],[5,-38]]){
 const l=new T.PointLight(0xffd298,17,9);l.position.set(x,4.45,z+1.78);scene.add(l);lamps.push(l)
 }
 // Export load, doors and truck share the same container all the way to the ship.
 const truck=group(scene),lorry=group(truck),wheels=[];
 soft(truck,0,-1.72,4.5,21,.94,.054);
 for(let k of [-1,1])for(let z of [-8.6,-4.95,3.63])soft(truck,k*1.07,z,1.48,z>0?5.55:2.82,.95,.056);
 const tyres=paint(0x182126,0,.84),glass=glassPaint;
 function wheel(g,x,y,z,r){
 const axle=group(g,x,y,z);drum(axle,tyres,0,0,0,r,.32,'x');
 for(let k of [-1,1]){
 drum(axle,steel,k*.16,0,0,r*.64,.05,'x');drum(axle,iron,k*.19,0,0,r*.28,.045,'x');
 for(let i=0;i<6;i++)drum(axle,dark,k*.19,r*.45*cos(i*PI/3),r*.45*sin(i*PI/3),.046,.026,'x')
 }
 batch(axle);return axle
 }
 box(lorry,iron,0,.89,-1.6,2.35,.34,15.9);box(lorry,red,0,1.11,0,2.58,.154,12.41);
 box(lorry,green,0,1.49,-8.16,2.56,1.51,3.13);
 box(lorry,glass,0,2.707,-8.16,2.48,1.09,3.06);
 box(lorry,cream,0,3.51,-8.16,2.59,.53,3.22);
 box(lorry,green,0,2.747,-7.08,2.54,1.42,.94);
 box(lorry,iron,0,1.45,-9.747,1.75,.81,.08);
 for(let j=-2;j<=2;j++)box(lorry,steel,0,1.46+j*.148,-9.803,1.62,.051,.04);
 box(lorry,steel,0,.812,-9.79,2.61,.22,.27);
 sign(lorry,'Velterra',0,3.5,-9.783,1.55,.45,'#f2e8cf','#114633',PI);
 for(let k of [-1,1]){
 for(let i of [-8.6,-5.54,-4.26,2.37,3.63,4.9])wheels.push(wheel(truck,k*1.07,.57,i,.563));
 box(lorry,green,k*1.178,2.71,-9.641,.124,1.16,.12);
 box(lorry,light,k*1.052,1.243,-9.767,.33,.27,.072);
 box(lorry,red,k*.91,.91,6.353,.44,.19,.08);
 box(lorry,steel,k*1.34,2.83,-9.4,.42,.077,.084);box(lorry,iron,k*1.56,2.78,-9.4,.14,.42,.22);
 drum(lorry,steel,k*.981,.677,-1.08,.343,3.12,'z');
 for(let j=-5;j<=5;j++)box(lorry,cream,k*1.299,1.11,j,.023,.102,.42);
 }
 batch(lorry);
 const cargo=group(scene),bin=group(cargo),doors=[];
 box(bin,iron,0,.067,0,2.55,.134,12.09);box(bin,green,0,2.64,0,2.55,.124,12.1);box(bin,green,0,1.36,-6,2.55,2.6,.12);
 for(let k of [-1,1]){
 box(bin,green,1.24*k,1.35,0,.094,2.6,12.04);
 for(let i=-24;i<=24;i++)box(bin,green,1.3*k,1.35,i*.24,.059,2.48,.09);
 sign(bin,'Velterra',1.343*k,1.5,.28,5.87,1.47,'#155443','#fff8d9',k*PI/2);
 for(let a=0;a<3;a++)box(bin,a===1?yellow:cream,1.35*k,1.37,4.16+.37*a,.031,2.55,.154).rotation.x=.29;
 const door=group(cargo,1.26*k,0,6.047);doors.push(door);
 box(door,green,-k*.63,1.35,0,1.25,2.64,.114);
 for(let a of [.29,.98]){drum(door,steel,-a*k,1.35,.1,.04,2.44);box(door,steel,-a*k,.86,.18,.29,.064,.07)}
 }
 sign(doors[0],'Velterra',.627,1.98,.186,1.03,.38);
 for(let j=0;j<5;j++)stack(bin,0,.135,-4.9+j*1.73,6);
 batch(bin);
 const lift=group(scene,5,0,-44),fork=group(lift),load=group(scene);
 soft(lift,0,0,3.2,4.6,.91,.052);
 box(fork,yellow,0,.81,.21,1.58,.91,2.17);box(fork,iron,0,1.4,.49,1,.5,.78);
 box(fork,dark,0,2.48,.19,1.63,.13,1.83);
 for(let k of [-1,1]){
 for(let z of [-.53,.94])box(fork,iron,k*.69,1.79,z,.084,1.38,.093);
 for(let z of [-.64,.83])wheel(lift,.76*k,.368,z,.366);
 box(fork,iron,k*.52,1.48,-.96,.118,2.85,.175);

 }
 box(fork,cream,0,.87,1.31,1.31,.27,.035);sign(fork,'Velterra',0,.87,1.337,1.22,.24);
 batch(fork);
 // Use one display pallet through wrapping, fork pickup, road and crane transfer.
 const packs=[];
 function bundle(i){
 const g=group(load);
 box(g,wood,0,.121,0,1.36,.075,1.11);
 for(let k of [-1,0,1])box(g,wood,k*.57,.044,0,.13,.088,1.09);
 if(i===0||i===1){
 let cols=i?4:2,rows=i?5:5;
 for(let a=0;a<rows;a++)for(let b=0;b<cols;b++)for(let d=0;d<cols;d++){
 const size=1.28/cols;
 box(g,peat,(b+.5-cols/2)*size,.316+a*.317,(d+.5-cols/2)*1.06/cols,size-.011,.308,1.06/cols-.008)
 }
 }else if(i<4){
 let n=i===2?4:6,rad=.51/n;
 for(let j=0;j<n;j++)for(let k=0;k<n;k++)for(let b=0;b<12;b++){
 drum(g,peat,(k+.5-n/2)*1.28/n,.233+b*.132,(j+.5-n/2)*1.06/n,rad,.126)
 }
 }else{
 for(let j=0;j<8;j++)for(let k of [-1,1]){
 const y=.262+j*.196;
 box(g,i===4?cream:0xc29d6a,0,y,k*.266,1.308,.194,.519);
 if(i===4)for(let n=-1;n<=1;n++)drum(g,peat,n*.382,y+.098,k*.266,.11,.011);
 box(g,green,0,y-.046,k*.53,1.245,.047,.017)
 }}
 for(const k of [-1,1]){
 box(g,green,k*.484,.952,0,.065,1.599,1.105);box(g,green,k*.484,1.751,0,.065,.014,1.103);
 sign(g,['PEAT BLOCKS','GROW CUBES','PEAT DISCS','GARDEN COINS','GROW BAGS','HUSK CHIPS'][i],0,1.13,k*.561,.889,.183,'#f4f0d4','#134536',k===1?0:PI);
 sign(g,'Velterra',0,.886,k*.561,.89,.305,'#174935','#f4f0d4',k===1?0:PI);
 }
 box(g,sleeve,0,.948,0,1.35,1.62,1.142).castShadow=false;
 for(let j=0;j<12;j++)box(g,sleeve,0,.19+j*.132,0,1.357,.009,1.145);
 batch(g);return g
 }
 const blades=group(lift);
 for(const k of [-1,1])box(blades,steel,k*.415,.085,-1.67,.119,.06,1.47);

 const dock=group(scene);
 box(dock,floor,-23,-1.08,-127,72,2.1,84);
 box(dock,iron,12.65,-.44,-127,.52,1.25,84);
 for(let i=-163;i<-85;i+=3){
 box(dock,yellow,12.71,.14,i,.46,.09,1.5);
 if(i%2)drum(dock,dark,11.93,.28,i,.274,.58)
 }
 const palettes=[0xa74228,0x355d66,0xa5966c,0x993d26,0xd99d36,0x426a5a,0x36536a,0xdfcab0];
 function container(g,x,y,z,c){
 box(g,c,x,y+1.19,z,2.44,2.36,11.92);
 for(let k of [-1,1]){
 for(let i=-5;i<=5;i++)box(g,c,x+k*1.24,y+1.19,z+i,.073,2.31,.15);
 box(g,iron,x+k*.91,y+1.17,z+5.972,.036,2.18,.034)
 }}
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<2;k++)container(dock,-8-j*3.1,k*2.45,-100-i*14,palettes[Math.floor(rand()*8)]);
 function frame(x,z){
 const g=group(dock,x,0,z),paint=red;
 for(let i of [-1,1])for(let j of [-1,1]){
 const a=i*6.15,b=j*5.4;
 box(g,iron,a,.57,b,1.55,1.15,4);
 bar(g,paint,[a,.74,b],[i*4.85,17,j*3.1],.71);
 bar(g,paint,[a,.74,b],[i*4.85,11,-j*3.1],.33);
 box(g,red,i*4.8,13.89,j*3.19,.54,8.29,.55)
 }
 for(let i of [-1,1]){
 box(g,red,i*4.83,12.01,0,.76,1.03,8.38);
 box(g,red,7.2,17.8,i*3.16,39,1.17,.62);
 box(g,yellow,7.2,17.12,i*3.16,39,.17,.26);
 bar(g,red,[-4.85,18,i*3.16],[2,25.6,i*3.16],.684);
 bar(g,red,[4.85,18,i*3.16],[2,25.6,i*3.16],.684);
 for(let end of [-12,19,26])bar(g,iron,[2,25.5,i*3.16],[end,18.1,i*3.16],.085,true)
 }
 box(g,red,2,25.57,0,.7,.7,6.98);box(g,cream,-7.2,19.3,0,4.8,2.23,6.6);
 }
 frame(5,-104);frame(5,-144);batch(dock);
 const trolley=group(scene),spreader=group(scene),wires=[];
 box(trolley,iron,0,0,0,3.72,.51,7.35);box(trolley,yellow,0,-.5,0,2.47,.56,5.89);
 box(spreader,yellow,0,.22,0,2.65,.39,12);box(spreader,iron,0,.42,0,2.185,.14,7);
 for(let k of [-1,1])for(let j of [-1,1])wires.push([drum(scene,iron,0,0,0,.052,1),k,j]);
 const ship=group(scene);
 // Loft the hull through tapered waterline and deck sections.
 const hull=[];
 const stations=[[-40,.22,4.9],[-36,4.7,4.14],[-30,7.9,3.5],[-24,8.3,3.45],[24,8.3,3.45],[31,7.67,3.66],[33,6.62,3.83]];
 for(let i=0;i<stations.length-1;i++){
 const ring=([z,b,h])=>[[-b*.76,-2.6,z],[-b,-.42,z],[-b,h,z],[b,h,z],[b,-.42,z],[b*.76,-2.6,z]];
 const a=ring(stations[i]),b=ring(stations[i+1]);
 for(let j=0;j<5;j++)hull.push(...a[j],...b[j],...a[j+1],...a[j+1],...b[j],...b[j+1]);
 }
 const hullGeo=new T.BufferGeometry();hullGeo.setAttribute('position',new T.Float32BufferAttribute(hull,3));hullGeo.computeVertexNormals();
 const blue=paint(0x142e3a);blue.side=T.DoubleSide;mesh(ship,hullGeo,blue,0,0,0);
 box(ship,blue,0,1.05,32.94,13.2,5.56,.15);
 for(let i of [-1,1]){
 box(ship,red,i*8.34,.07,.1,.1,.38,48);
 box(ship,cream,i*8.33,3.39,0,.15,.166,48);
 sign(ship,'Velterra',i*8.39,1.94,9.5,8.65,2.05,'#15303b','#fff9dc',i*PI/2)
 }
 for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)for(let k=0;k<(j===1?2:3);k++){
 container(ship,i*2.58,3.49+k*2.446,-18+j*13,palettes[Math.floor(rand()*8)])
 }
 box(ship,cream,0,7.7,20,11.3,8.49,7.48);box(ship,cream,0,12.9,19,14,2,7.75);
 for(let z of [15.067,22.916])box(ship,glass,0,13.16,z,13.82,.77,.095);
 for(let k of [-1,1]){
 box(ship,glass,k*7.032,13.16,19,.075,.77,7.76);
 for(let j=0;j<3;j++)for(let r=0;r<5;r++)box(ship,glass,k*5.68,6.46+j*1.89,17.39+r*1.21,.09,.68,.77);
 box(ship,iron,k*3,8.67,26,2.6,10.44,3.86);box(ship,red,k*3,12.54,26,2.69,1.15,3.94);
 }
 drum(ship,cream,0,16,18,.21,6.51);box(ship,cream,0,17.17,18,5.2,.17,.21);
 orb(ship,cream,3,14.75,19,1.87,1.92,1.87);batch(ship);
 // Wind ripples and reflected sunlight. The tide is below the concrete quay.
 const water=new T.Mesh(new T.PlaneGeometry(520,520),new T.ShaderMaterial({
 uniforms:{time:{value:0},stern:{value:V(0,0,0)}},vertexShader:`varying vec3 v;void main(){vec4 w=modelMatrix*vec4(position,1.);v=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 v;uniform float time;uniform vec3 stern;
 float wave(vec2 p){return sin(p.y*4.+time*1.16+sin(p.x*1.7+time))*0.028+sin(p.y*1.36-time*.65+p.x*.5)*.085+sin(p.x*7.+sin(p.y*8.+time)*2.+time)*.008;}
 void main(){vec2 p=v.xz;float w=wave(p);vec3 N=normalize(vec3(wave(p-vec2(.075,0))-w,.075,wave(p-vec2(0,.075))-w));vec3 D=normalize(cameraPosition-v);vec3 R=reflect(-D,N);float r=max(0.,dot(R,normalize(vec3(.94,.32,-.52))));vec3 col=mix(vec3(.027,.18,.205),vec3(.21,.46,.47),clamp(R.y,0.,1.));col+=vec3(1.,.75,.44)*(.32*pow(r,12.)+1.57*pow(r,175.));vec2 q=p-stern.xy;
 float behind=smoothstep(-2.,4.,q.y)*(1.-smoothstep(8.,74.,q.y));
 float n=wave(p*2.7-vec2(0.,time))*4.+wave(p*1.7)*2.;
 float edge=abs(q.x+.14*q.y)-7.-max(q.y,0.)*.205;
 float foam=(1.-smoothstep(-.1,1.8,abs(edge+n)))*.74+(.25+n*.6)*(1.-smoothstep(-1.,0.,edge));
 col=mix(col,vec3(.95,.96,.87),clamp(behind*foam*stern.z,0.,1.));
 col=mix(col,vec3(.84,.73,.52),smoothstep(56.,165.,length(cameraPosition-v)));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}));
 water.rotation.x=-PI/2;water.position.set(0,-.64,-135);scene.add(water);
 decorate({T,scene,group,box,orb,drum,bar,sign,batch,paint,green,iron,steel,yellow,cream,red,dark,light,lorry,fork,body,mill,ship,dock,rand});
 const route=[
 // chapter, eye X Y Z, heading, pitch
 [.16,-.3,1.72,24,13,0],[1,0,1.67,17.38,37,-3],[1.46,-.27,1.69,11.4,17,0],
 [2,-.28,1.69,6.87,39,0],[2.48,.01,1.7,.025,19,0],[3,-.58,1.65,-7.1,33,-7],
 [3.58,-.32,1.67,-16.7,14,1],[4,-.34,1.69,-22.31,26,3],[4.48,-.19,1.7,-27.63,33,1],
 [5,-.31,1.71,-34.16,43,-2],[5.53,-.27,1.66,-39,30,0],[6,-.61,1.72,-42.7,36,1],
 [6.46,-.16,2.17,-48.1,29,2],[7,-1.42,3.56,-72,46,-6],[7.42,-3.5,4.72,-84,24,7],
 [8,-5,7.86,-88,42,12],[8.48,2,14.8,-79,36,0],[8.69,23,20,-69,1,-10],[8.87,56,18,-78,-33,-9],[9,82,15,-113,-55,-8]
 ];
 function sample(p){
 let i=Math.max(0,route.findLastIndex(v=>v[0]<=p));if(i===route.length-1)return route[i];
 let a=route[Math.max(0,i-1)],b=route[i],c=route[i+1],d=route[Math.min(route.length-1,i+2)],u=clamp((p-b[0])/(c[0]-b[0]));
 return b.map((v,j)=>v+.5*u*((c[j]-a[j])+u*(2*a[j]-5*v+4*c[j]-d[j]+u*(3*(v-c[j])+d[j]-a[j]))))
 }
 let travel=0,prev=0;
 return function render(p,time,dt,aspect){
 const cycle=time%4/4,pressure=e((cycle-.02)/.21)*(1-e((cycle-.27)/.18));
 rotor.rotation.x=-time*2.38;feed.position.z=-((time*.56)%.39);
 for(let n=0;n<450;n++){
 let t=(n*.137+time*.95)%1;
 xyz[n*3]=6.45+n%2*1.86+.114*sin(n*45+t);xyz[n*3+1]=3-1.79*t*t;xyz[n*3+2]=3+.14*cos(n)
 }grains.attributes.position.needsUpdate=true;
 ram.position.y=2.91-.95*pressure;belt.position.z=e((cycle-.46)/.54)*1.65;status.color.set(pressure>.18?0xff9223:0xb9fe72);
 table.rotation.y=time*1.38;film.position.y=.59+.44*(1+sin(time*.87));
 const picked=s.order?.part??0;
 packs[picked]??=bundle(picked);
 packs.forEach((g,i)=>g.visible=i===picked);
 const rise=e((p-5.12)/.14),reverse=e((p-5.23)/.22),turn=e((p-5.36)/.29);
 const offset=.46+.87*rise;blades.position.y=offset;
 const forward=e((p-5.67)/.44),back=e((p-6.11)/.28),shut=e((p-6.39)/.19);
 const run=e((p-6.56)/.85);
 truck.position.set(5,0,-54-50*run);for(const wheel of wheels)wheel.rotation.x=-50*run/.56;
 lift.position.z=-40.25-3.94*reverse-2.67*(forward-back);lift.position.x=4.2+.8*reverse-1.88*back;lift.rotation.y=PI*(1-turn)+.33*back;
 load.position.set(5,1.33,-45.94-2.67*forward);load.visible=true;
 if(p<5.67)load.position.set(lift.position.x-sin(lift.rotation.y)*1.75,offset,lift.position.z-cos(lift.rotation.y)*1.75);
 let spin=(time*1.38+PI)%(2*PI)-PI;load.rotation.y=p<5.36?spin*(1-e((p-5.05)/.1)):turn*PI;
 doors.forEach((m,j)=>m.rotation.y=(j===0?-1:1)*(1-shut)*2.63);
 const up=e((p-7.46)/.44),swing=e((p-7.88)/.42),down=e((p-8.33)/.3),sail=e((p-8.66)/.34);
 ship.position.set(23.5+11*sail,0,-99-50*sail);
 const xx=5+13.34*swing,yy=1.188+11.42*up-4.227*down;
 cargo.position.set(xx+11*sail,yy,truck.position.z-50*sail);
 if(p>=6.4)load.position.copy(cargo.position).add(V(0,.145,5.39));
 const hookY=yy+2.72+4.45*(1-e((p-7.36)/.1))+3.6*e((p-8.63)/.16);
 trolley.position.set(xx,16.6,-104);spreader.position.set(xx,hookY,-104);
 for(const [wire,k,j] of wires){wire.position.set(xx+k*.94,(16.21+hookY)/2,-104+j*2.63);wire.scale.y=Math.max(.01,16.21-hookY)}
 water.material.uniforms.time.value=time;
 water.material.uniforms.stern.value.set(ship.position.x,ship.position.z+32,sail);
 const [_,x,y,z,yaw,pitch]=sample(p);
 const walk=s.reduced?0:clamp(6.44-p)*Math.min(1,Math.abs(prev-p)/Math.max(.002,dt)*3);
 travel+=(walk-travel)*Math.min(1,dt*12);prev=p;
 const shake=s.reduced?0:travel;
 camera.position.set(x+.027*sin(z*4.26)*shake,y+.032*sin(z*8.52)*shake,z);
 camera.rotation.order='YXZ';camera.rotation.y=-(yaw*PI/180)+s.lookX+(s.reduced?0:-s.x*.078);
 camera.rotation.x=pitch*PI/180+s.lookY+(s.reduced?0:-s.y*.05);
 camera.aspect=aspect;camera.fov=s.mobile?73:56;
 camera.clearViewOffset();
 camera.setViewOffset(1000*aspect,1000,s.mobile?0:-157*aspect,s.mobile?143:56,1000*aspect,1000);
 sky.position.copy(camera.position);
 const far=e((p-6.52)/.84);
 scene.fog.density=.012-far*.0069;
 sun.target.position.set(x+5,y-1,z-6);sun.position.copy(sun.target.position).add(V(32,21,-16));
 renderer.shadowMap.enabled=true;
 if(s.hd)hdPass(scene);else renderer.render(scene,camera);
 const anchor=[null,[3.69,1.41,13],[4,1.69,1.66],[3.27,.27,-11.52],[4.6,2.45,-29.5],[4.24,1.86,-38.3],[5,2,-47.74],[5,2.67,truck.position.z+2],[xx,yy+1.34,-104],null][s.current];
 const spot=document.getElementById('inspect');
 if(anchor&&Math.abs(s.current-p)<.42&&!s.shop){
 const hit=V(...anchor).project(camera),u=50+50*hit.x,v=50-50*hit.y;
 spot.hidden=!(hit.z<1&&u>5&&u<94&&v>14&&v<(s.mobile?49:77)&&(s.mobile||u>46));
 spot.style.left=u+'%';spot.style.top=v+'%'
 }else spot.hidden=true
 }
}
