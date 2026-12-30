// Near-field motes, drifting coir and a distant flock move on independent planes.
(()=>{
const s=window.tourState,c=document.querySelector('#air'),ctx=c.getContext('2d');
let seed=37481;const random=()=>((seed=seed*16807%2147483647)/2147483647);
const motes=Array.from({length:122},(_,i)=>({u:random(),v:random(),d:random()**2,phi:random()*6.283,h:random(),fiber:i%4===0}));
let x=0,y=0,tx=0,ty=0,then=0,frame=0;
const wake=()=>{if(!frame&&!document.hidden)frame=requestAnimationFrame(paint)};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}});
function paint(now){
 frame=0;
 if(s.reduced||document.hidden){ctx.clearRect(0,0,c.width,c.height);return}
 wake();if(now-then<31)return;then=now;
 const w=c.clientWidth,h=c.clientHeight,p=s.p,t=now*.001;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}else ctx.clearRect(0,0,w,h);
 x+=(tx-x)*.06;y+=(ty-y)*.06;s.x=x;s.y=y;
 document.querySelector('.backdrops').style.translate=(-x*13)+'px '+(-y*10)+'px';
 if(p>5.7&&!s.shop)return;let fiber=s.shop?.48:Math.max(0,1-Math.abs(p-2)*1.4,1-Math.abs(p-4)*.96);
 if(!s.shop&&(p<.7||Math.abs(p-3)<.45)){
 const fade=p<.7?1-p/.7:1-Math.abs(p-3)/.45;
 const bx=w*(.43+((t*.019+.15)%.5)),by=h*(.158+.017*Math.sin(t*.43));
 ctx.strokeStyle='#161e11';
 for(let j=0;j<7;j++){
 let phase=t*(4.6+j*.23)+j*2.4,k=2.6+w*.0017-j*.15;
 ctx.save();ctx.translate(bx-j*13,by+(j%2?1:-1)*j*3+8*Math.cos(j+t*.72));
 ctx.globalAlpha=.75*fade*Math.min(1,(bx/w-.43)*15,(.93-bx/w)*15);
 ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-k,Math.sin(phase)*k*.72);ctx.quadraticCurveTo(-k*.43,-k*.3,0,.6);ctx.quadraticCurveTo(k*.41,-k*.26,k,Math.sin(phase)*k*.72);ctx.stroke();ctx.restore();
 }}
 ctx.globalCompositeOperation='lighter';
 for(let m of motes){
 let d=m.d,z=1+d*p*.035;
 let px=w*(.5+(((m.u+t*(.003+.005*d))%1)-.5)*z)+Math.sin(t*.26+m.phi)*18*d-x*68*d;
 let py=h*((m.v-t*(.006+.016*d)-p*d*.13+40)%1)+Math.cos(t*.33+m.phi)*13-y*54*d;
 let a=(.16+.39*d)*(.64+.33*Math.sin(m.phi+t*.94))*Math.min(1,py/95,(h-py)/80);
 if(px<w*.4)a*=.44;
 if(m.fiber&&fiber>.04){
 ctx.save();ctx.translate(px,py);ctx.rotate(t*.54+m.phi);ctx.strokeStyle='rgba(237,161,75,'+a*fiber+')';ctx.lineWidth=.6+.74*d;
 ctx.beginPath();ctx.moveTo(-9*d,0);ctx.quadraticCurveTo(-5*d,4*d,1,1);ctx.quadraticCurveTo(8*d,-2,9*d,0);ctx.stroke();ctx.restore()
 }else{
 let r=.45+1.5*d;ctx.fillStyle='rgba(255,210,132,'+Math.max(0,a)+')';ctx.beginPath();ctx.arc(px,py,r,0,7);ctx.fill();
 if(d>.64){ctx.fillStyle='rgba(255,184,85,'+Math.max(0,a*.14)+')';ctx.beginPath();ctx.arc(px,py,r*2.9,0,7);ctx.fill()}
 }}
 ctx.globalCompositeOperation='source-over'
}
window.wakeAir=wake;document.addEventListener('visibilitychange',wake);matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',wake);wake()
})();
