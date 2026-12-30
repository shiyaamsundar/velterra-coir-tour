const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion:reduce)'), portrait=matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)');
const stops=[0,1,2,3,4.65,6.7],chapters=['The factory','Husk separation','Sun drying','The press room','3D products','Packing & export'];
const formats=[
 ['Blocks','Coco peat blocks','Add water to loosen pressed coco peat for potting mixes and hydroponic systems.','650 g  ·  1 kg  ·  5 kg'],
 ['Cubes','Coco grow cubes','Give young plants a contained root zone before transplanting into a greenhouse system.','Mesh, plastic or fabric open tops'],
 ['Discs','Coco peat discs','Place a disc in a pot and hydrate it to expand the growing medium in place.','Ask for a diameter to suit your pots'],
 ['Coins','Garden coins','Start individual seedlings in compact portions of compressed coco peat.','30  ·  35  ·  50  ·  70  ·  100 mm']
];
const state=window.tourState={p:0,part:0,split:0,angle:0,tilt:0,grow:false,x:0,y:0,mobile:false,reduced:false};
const backs=all('.backdrops>*'),copies=all('.copy'), clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
let active=0,manual=null,drag=null,updating=false;
function go(n){
 all('dialog[open]').forEach(d=>d.close());
 window.scrollTo({top:stops[n]/6.7*(document.documentElement.scrollHeight-innerHeight),behavior:state.reduced?'instant':'smooth'})
}
function show(d){all('dialog[open]').forEach(a=>a.close());d.showModal()}
function refresh(){
 updating=false;
 let p=state.p=6.7*clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
 state.mobile=portrait.matches;state.reduced=$('#motion input').checked;document.body.classList.toggle('reduced',state.reduced);
 const blend=[1, ...[.56,1.56,2.56,4.13,6.15].map(t=>smooth((p-t+.32)/.64)),0];
 active=blend.findLastIndex(x=>x>.5);
 $('.stage').classList.toggle('mill',active===3);
 $('.stage').classList.toggle('viewer',active===4);
 for(let i=0;i<6;i++){
 const alpha=blend[i]*(1-blend[i+1]),o=backs[i],c=copies[i];
 o.style.opacity=alpha===0?0:blend[i];o.style.visibility=alpha===0?'hidden':'visible';
 o.style.transform=state.reduced?'none':'scale('+(1+(i===0?.68:.20)*Math.pow(clamp((p-stops[i]+(i? .55:0))/(i===0?.94:1.8)),2))+')';
 c.inert=i!==active;c.style.opacity=clamp(1.5*alpha-.38);
 c.style.translate='0 '+(state.reduced?0:Math.round((1-alpha)*(p>stops[i]?-44:44)))+'px'
 }
 $('.hotspot').hidden=active!==0;$('.hotspot').style.opacity=clamp(1-p*3);
 $('#current').textContent='0'+(active+1);$('.line i').style.width=(1+p*5/6.7)/6*100+'%';
 $('#scroll span').textContent=active===5?'Back to start':active===4&&p<5.3&&manual===null?'Scroll for layers':'Scroll to explore';
 $('#tour').classList.toggle('active',active!==4);$('#products').classList.toggle('active',active===4);
 $('.explore').inert=active!==4;$('.explore').style.opacity=blend[4]*(1-blend[5]);
 if(active!==4){manual=null;state.grow=false}
 state.split=manual===null?smooth((p-4.88)/.7):manual;
 $('#grow span').textContent=state.grow?'Dry view':'Add water';
 $('#grow').setAttribute('aria-pressed',state.grow);
 $('#note').textContent=state.grow?'Growth illustration · Not to scale':'Drag to rotate · Illustrative cross-sections';
 $('#split span').textContent=state.split>.5?'Join layers':'Separate layers';
 $('#split').setAttribute('aria-pressed',state.split>.5);
 window.drawTour?.()
}
function update(){if(!updating){updating=true;requestAnimationFrame(refresh)}}
function choose(i){
 state.part=i;state.angle=state.tilt=0;
 all('#choices button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 $('#title').textContent=formats[i][1];$('#description').textContent=formats[i][2];$('#sizes').textContent=formats[i][3];$('select').selectedIndex=i;update()
}
formats.forEach(([label,name],i)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>choose(i);$('#choices').append(b);$('select').add(new Option(name,name))
})
chapters.forEach((name,i)=>{const b=document.createElement('button');b.innerHTML='<span>0'+(i+1)+'</span>'+name;b.dataset.go=i;$('#chapterlist').append(b)})
all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
all('[data-about]').forEach(b=>b.onclick=()=>show($('#about')));
all('[data-quote]').forEach(b=>b.onclick=()=>{$('select').selectedIndex=state.part;$('#edit').click();show($('#quote'))});
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!d.matches(':hover'))d.close()})});
$('#prev').onclick=()=>go((active+5)%6);$('#forward').onclick=()=>go((active+1)%6);
$('#scroll').onclick=()=>{if(active===4&&state.p<5.3&&manual===null){manual=null;scrollTo({top:5.7/6.7*(document.documentElement.scrollHeight-innerHeight),behavior:state.reduced?'instant':'smooth'})}else $('#forward').click()};
$('#menu').onclick=$('#index').onclick=()=>show($('#chapters'));
$('#grow').onclick=()=>{state.grow=!state.grow;update()};
$('#split').onclick=()=>{manual=state.split>.5?0:1;update()};
const surface=$('#drag');
surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,state.angle,state.tilt]};
surface.onpointermove=e=>{if(drag){state.angle=drag[2]+(e.clientX-drag[0])*.014;state.tilt=Math.max(-1,Math.min(.9,drag[3]+(e.clientY-drag[1])*.009));update()}};
surface.onlostpointercapture=surface.onpointercancel=()=>drag=null;
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 e.preventDefault();let d=e.key==='ArrowRight'?1:-1;
 if(e.target===surface){state.angle+=.3*d;update()}else go((active+d+6)%6)
 }
});
$('form').onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.target);
 $('#draft textarea').value=['Hello Velterra,','','Please quote for '+f.get('format')+'.','Quantity: '+f.get('amount'),'Destination: '+f.get('port'),f.get('needs').trim(),'','Please include packing, minimum order, lead time, delivery terms and available sample options. Could you share the product specification and test method for EC?','','Thank you.'].join('\n');
 $('form').hidden=true;$('#draft').hidden=false;$('#copy').textContent='Copy enquiry'
}
$('#edit').onclick=()=>{$('#draft').hidden=true;$('form').hidden=false}
$('#copy').onclick=async()=>{const t=$('#draft textarea');try{await navigator.clipboard.writeText(t.value);$('#copy').textContent='Copied'}catch{t.focus();t.select();$('#copy').textContent='Text selected'}}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);const motionToggle=$('#motion input');
motionToggle.checked=reduce.matches;
motionToggle.onchange=()=>{refresh();window.wakeAir?.()};
reduce.onchange=()=>{motionToggle.checked=reduce.matches;motionToggle.onchange()};choose(0);refresh()
