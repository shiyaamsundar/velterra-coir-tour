const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion:reduce)'), portrait=matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)');
const chapters=[
 ['The factory'],
 ['Sourcing','Coconut <em>husks.</em>','Nearby growers supply the fibrous husks left after coconuts are opened. At the receiving yard, the husks are collected for processing.','See the separator'],
 ['Separation','Fibre <em>&amp; pith.</em>','The feed conveyor carries husks to a rotating drum. It separates long fibres from the fine, spongy pith known as coco peat.','Walk to the yard'],
 ['Sun drying','The drying <em>yard.</em>','Workers spread the pith in rows on concrete and turn it to expose damp pockets. The dried material is ready for pressing.','Enter the press room'],
 ['Compression','Under <em>pressure.</em>','A hydraulic ram compresses loose coco peat into compact blocks. Add water at the nursery and the growing medium expands again.','Choose your product'],
 ['Packing','Wrap <em>&amp; secure.</em>','Blocks are stacked on wooden pallets. Straps hold the load together while a rotating platform winds protective film around it.','Follow the pallet'],
 ['Loading bay','Into the <em>truck.</em>','A forklift places the strapped pallet inside a shipping container. The doors close for the road journey to the port.','Follow the truck'],
 ['Road transport','Bound for <em>port.</em>','Follow the green Velterra container as it travels by road. At the terminal, the truck lines up beneath a ship-to-shore crane.','Watch the lift'],
 ['Port terminal','From road <em>to sea.</em>','The crane locks onto the container, lifts it off the trailer and carries it across the quay to an open position on the ship.','See the ship sail'],
 ['Ocean freight','On <em>board.</em>','With the container aboard, the ship leaves the terminal. Tell us the format, quantity and destination you need for your shipment.','Request a quote']
];
const stops=[0,1,2,3,4,5,6,7,8.02,9];
const titles=['The factory','Sourcing coconut husks','Fibre separation','Sun drying','Hydraulic press','Pallet wrapping','Forklift loading','Truck to port','Container crane','Ship departure'];
const formats=[
 ['Blocks','Coco peat blocks','Add water to loosen pressed coco peat for potting mixes and hydroponic systems.','650 g  ·  1 kg  ·  5 kg'],
 ['Cubes','Coco grow cubes','Give young plants a contained root zone before transplanting into a greenhouse system.','Mesh, plastic or fabric open tops'],
 ['Discs','Coco peat discs','Place a disc in a pot and hydrate it to expand the growing medium in place.','Ask for a diameter to suit your pots'],
 ['Coins','Garden coins','Start individual seedlings in compact portions of compressed coco peat.','30  ·  35  ·  50  ·  70  ·  100 mm'],
 ['Grow bags','Coco grow bags','A sleeve of coir with planting openings for greenhouse crops such as tomatoes or cucumbers.','Confirm the slab size and planting layout'],
 ['Chips','Husk chips','Coarse coconut husk pieces leave air spaces in orchid pots and other free-draining mixes.','Ask about chip grade and blend options']
];
const state=window.tourState={p:0,current:0,hd:true,order:null,part:0,split:0,angle:0,tilt:0,grow:false,x:0,y:0,mobile:false,reduced:false,shop:false,lookX:0,lookY:0};
const backs=all('.backdrops>*'),copies=all('.copy'), clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
let runningP=null,active=-1,drag=null,updating=false,playing=false,key=0,anim=0,clock=0,target=null,look=null;
const maxScroll=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight);
const locationP=()=>9*clamp(scrollY/maxScroll());
const jump=p=>window.scrollTo(0,p*maxScroll()/9);
const num=n=>String(n).padStart(2,'0');
function syncPlay(){
 $('#pause').textContent=playing?'Pause walk':'Play walk';
 $('#pause').hidden=(active===9&&!playing)||state.reduced;
}
function stop(){runningP=null;playing=false;target=null;key=0;syncPlay()}
function center(){state.lookX=state.lookY=0;$('#resetView').hidden=true;update()}
function tick(t){
 anim=0;
 const dt=Math.min(.064,(t-clock)/1000);clock=t;
 if(document.hidden||$('dialog[open]')){stop();return}
 let p=runningP??locationP();
 if(target){
 const u=clamp((t-target.t)/target.ms);
 p=target.from+(target.to-target.from)*smooth(u);if(u===1)target=null
 }else if(key)p+=key*dt*.58;
 else if(playing){
 const near=Math.abs(p-Math.round(p));p+=dt*(.124+.165*smooth((near-.15)/.32));
 if(p>=9){p=9;stop()}
 }
 runningP=Math.min(9,Math.max(0,p));jump(p);
 if(playing&&!state.order&&p>=4.08&&p<4.22){stop();shop(true);return}
 if(target||playing||key)animate();else runningP=null
}
function animate(){if(!anim){clock=performance.now();anim=requestAnimationFrame(tick)}}
function go(n,auto=false){
 stop();all('dialog[open]').forEach(d=>d.close());state.shop=false;center();
 const p=locationP(),to=stops[n];
 if(state.reduced||Math.abs(to-p)>2.5||Math.abs(to-p)<.02){jump(to);refresh();return}
 target={from:p,to,t:performance.now(),ms:Math.abs(to-p)*1750+310};
 playing=auto;syncPlay();animate()
}
function show(d){stop();all('dialog[open]').forEach(a=>a.close());d.showModal()}
function shop(on){stop();all('dialog[open]').forEach(a=>a.close());state.shop=on;state.grow=false;state.split=0;refresh()}
function refresh(){
 updating=false;const p=state.p=locationP(),viewer=state.shop;
 state.mobile=portrait.matches;state.reduced=$('#motion input').checked;document.body.classList.toggle('reduced',state.reduced);
 const old=active;active=state.current=p<8.89?Math.max(0,Math.min(8,Math.floor(p+.5))):9;
 all('#chapterlist button').forEach((b,i)=>b.setAttribute('aria-current',i===active?'step':'false'));
 if(!active||viewer)$('#inspect').hidden=true;
 const stage=$('.stage'),walking=!viewer&&active>0;
 stage.classList.toggle('walking',walking);stage.classList.toggle('viewer',viewer);
 $('#look').hidden=!walking;$('#resume').hidden=!viewer;$('#walkHint').hidden=!walking||Math.abs(state.lookX)>.02||Math.abs(state.lookY)>.02;
 $('#resetView').hidden=!walking||!$('#walkHint').hidden;
 if((old!==active||state.redraw)&&active){state.redraw=false;
 const [label,title,copy,next]=chapters[active];$('#zone').textContent=label;$('#station').innerHTML=title;$('#caption').textContent=copy;$('#continue').textContent=active===9&&state.order?'Review shipment':active===4&&state.order?'Open showroom':active===5&&!state.order?'Choose a product':next;
 if(state.order){
 const order=state.order;
 if(active===5)$('#caption').textContent='Your demo order is confirmed. The packing team prepares '+order.product.toLowerCase()+' for '+order.destination+'. Watch the film secure the load.';
 if(active===9)$('#caption').textContent='Your demo container has left the terminal for '+order.destination+'. Review the order or prepare an enquiry for the supplier.';
 }
 if(!state.reduced)copies[1].animate([{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
 }
 const frame=viewer?4:[0,1,1,2,3,5,5,5,5,5][active];
 backs.forEach((b,i)=>{b.style.visibility=i===frame?'visible':'hidden';b.style.opacity=i===frame?1:0});
 backs[0].style.transform='scale('+(1+(state.reduced?0:.23*smooth(p/.52)))+')';
 const ix=viewer?2:walking?1:0;
 copies.forEach((c,i)=>{c.inert=i!==ix;c.style.opacity=i===ix?1:0});
 $('#manifest').hidden=!(state.order&&walking&&active>=5);
 $('#manifest').textContent=state.order?'Demo  /  '+state.order.quantity+'  ·  '+state.order.product:'';
 $('.hotspot').hidden=ix!==0;$('.hotspot').style.opacity=clamp(1-p*3);
 $('#current').textContent=num(viewer?state.part+1:active+1);$('#index span:last-child').textContent=viewer?'06':'10';$('.line i').style.width=(viewer?(state.part+1)*100/6:(1+p)*10)+'%';
 $('#scroll span').textContent=viewer?'Back to tour':active===9?'Back to start':active?'Scroll to walk':'Scroll to explore';
 $('#tour').classList.toggle('active',!viewer);$('#products').classList.toggle('active',viewer);
 $('.explore').inert=!viewer;$('.explore').style.opacity=viewer?1:0;
 $('#grow span').textContent=state.grow?'Dry view':'Add water';
 $('#grow').setAttribute('aria-pressed',state.grow);
 $('#note').textContent=state.grow?'Growth illustration · Not to scale':'Drag to rotate · Illustrative cross-sections';
 $('#split span').textContent=state.part===5?(state.split>.5?'Gather chips':'Spread chips'):state.part===4?(state.split>.5?'Close sleeve':'Open sleeve'):state.split>.5?'Join layers':'Separate layers';
 $('#split').setAttribute('aria-pressed',state.split>.5);syncPlay();
 window.drawTour?.()
}
function update(){if(!updating){updating=true;requestAnimationFrame(refresh)}}
function choose(i){
 state.part=i;state.grow=false;state.split=0;state.angle=state.tilt=0;
 all('#choices button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 $('#title').textContent=formats[i][1];$('#description').textContent=formats[i][2];$('#sizes').textContent=formats[i][3];$('select').selectedIndex=i;update()
}
formats.forEach(([label,name],i)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>choose(i);$('#choices').append(b);$('select').add(new Option(name,name))
})
titles.forEach((name,i)=>{const b=document.createElement('button');b.innerHTML='<span>'+num(i+1)+'</span> '+name;b.dataset.go=i;$('#chapterlist').append(b)})
all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go,+b.dataset.go===1&&b.closest('.stage')!==null));
all('[data-shop]').forEach(b=>b.onclick=()=>shop(true));
$('#tour').onclick=()=>state.shop?shop(false):show($('#chapters'));
$('#resume').onclick=()=>shop(false);
$('#continue').onclick=()=>{
 if(active===4||(active===5&&!state.order)){shop(true);return}
 if(active===9){if(state.order)showSummary();else $('.contact').click();return}
 go(active+1,playing)
};
$('#pause').onclick=()=>{if(playing)stop();else{target=null;playing=true;syncPlay();animate()}};
$('#prev').onclick=()=>state.shop?choose((state.part+5)%6):go((active+9)%10);$('#forward').onclick=()=>state.shop?choose((state.part+1)%6):go((active+1)%10);
$('#scroll').onclick=()=>state.shop?shop(false):$('#forward').click();
$('#menu').onclick=$('#index').onclick=()=>show($('#chapters'));
$('#grow').onclick=()=>{state.grow=!state.grow;update()};
$('#split').onclick=()=>{state.split=state.split>.5?0:1;update()};
const view=$('#look');view.onpointerdown=ev=>{view.setPointerCapture(ev.pointerId);look=[ev.clientX,ev.clientY,state.lookX,state.lookY]};
view.onpointermove=ev=>{if(look){
 const dx=ev.clientX-look[0],dy=ev.clientY-look[1];
 if(Math.abs(dx)+Math.abs(dy)>5){stop();state.lookX=look[2]+dx*.005;state.lookY=Math.max(-.78,Math.min(.85,look[3]+dy*.004));update()}
}};
view.onlostpointercapture=view.onpointercancel=()=>look=null;$('#resetView').onclick=center;

addEventListener('wheel',e=>{if($('dialog[open]'))return;stop();if(state.shop){e.preventDefault();state.split=clamp(state.split+e.deltaY*.003);update()}else center()},{passive:false});
addEventListener('touchstart',e=>{if(!e.target.closest('button,dialog'))stop()},{passive:true});
addEventListener('blur',stop);
all('[data-about]').forEach(b=>b.onclick=()=>show($('#about')));
all('[data-quote]').forEach(b=>b.onclick=()=>{$('select').selectedIndex=state.part;$('#edit').click();show($('#quote'))});
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!d.matches(':hover'))d.close()})});
const surface=$('#drag');
surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,state.angle,state.tilt]};
surface.onpointermove=e=>{if(drag){state.angle=drag[2]+(e.clientX-drag[0])*.014;state.tilt=Math.max(-1,Math.min(.9,drag[3]+(e.clientY-drag[1])*.009));update()}};
surface.onlostpointercapture=surface.onpointercancel=()=>drag=null;
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
 const k=e.key.toLowerCase();
 if(k==='escape'){if(state.shop)shop(false);else {stop();center()}return}
 if(k==='arrowright'||k==='arrowleft'){
 e.preventDefault();let d=k==='arrowright'?1:-1;
 if(state.shop){state.angle+=.3*d;update()}else if(!e.repeat)go((active+d+10)%10)
 }else if(!state.shop&&['w','s','arrowup','arrowdown'].includes(k)){
 e.preventDefault();if(e.repeat)return;stop();center();key=(k==='w'||k==='arrowup')?1:-1;animate()
 }else if(!state.shop&&['pagedown','pageup','home','end',' '].includes(k))stop()
});
addEventListener('keyup',e=>{if(['w','s','arrowup','arrowdown'].includes(e.key.toLowerCase()))key=0});
$('form').onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.target);
 $('#draft textarea').value=['Hello Velterra,','','Please quote for '+f.get('format')+'.','Quantity: '+f.get('amount'),'Destination: '+f.get('port'),f.get('needs').trim(),'','Please include packing, minimum order, lead time, delivery terms and available sample options. Could you share the product specification and test method for EC?','','Thank you.'].join('\n');
 $('form').hidden=true;$('#draft').hidden=false;$('#copy').textContent='Copy enquiry'
}
$('#edit').onclick=()=>{$('#draft').hidden=true;$('form').hidden=false}
$('#copy').onclick=async()=>{const t=$('#draft textarea');try{await navigator.clipboard.writeText(t.value);$('#copy').textContent='Copied'}catch{t.focus();t.select();$('#copy').textContent='Text selected'}}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);const motionToggle=$('#motion input');
motionToggle.checked=reduce.matches;
motionToggle.onchange=()=>{stop();refresh();window.wakeAir?.()};
reduce.onchange=()=>{motionToggle.checked=reduce.matches;motionToggle.onchange()};choose(0);refresh()
const guide=[
 ['Compressed rectangular blocks for potting mixes, substrate blending and hydroponic systems. Confirm the required grade before ordering.','Put the dry block in a clean tub with room to expand.','Add water gradually, following the product sheet. Loosen the expanded material.','Check the crop requirements before filling your pots or mixing with other components.'],
 ['A small coir root zone held in an open sleeve. Used by nurseries and greenhouse growers to raise individual plants.','Choose the sleeve and dimensions that fit your growing system.','Hydrate evenly and set the young plant or plug in the centre.','Monitor drainage and move the rooted plant into its next growing position.'],
 ['A flat, compressed round that fits inside a pot. It expands in place for propagation and potting.','Match the disc to the inside diameter of your pot.','Set the disc flat and water gradually so it expands evenly.','Loosen the surface before sowing or transplanting.'],
 ['Small compressed portions for individual seeds and propagation trays. Coin size depends on cell size.','Place one coin in each clean tray cell.','Moisten the coin and allow the coir to expand.','Sow at the depth recommended for the seed and keep the medium evenly moist.'],
 ['An elongated coir slab inside a sleeve. Commercial growers use the planting positions along the bag to space greenhouse crops.','Agree the slab size, openings and irrigation layout with the supplier.','Place the bag level and hydrate the entire slab. Check drainage.','Set plugs at the planting points and monitor water delivery along the row.'],
 ['Irregular pieces of husk used to open up a potting mix. Larger particles help maintain air spaces around orchid roots.','Confirm particle size and preparation with the supplier.','Moisten as directed and blend with the chosen potting medium.','Check drainage in a trial pot before using the blend at scale.']
];
const details=[
 null,['At intake','husk','The brown outer husk contains both long strands and fine pith. The growing medium comes from this fibrous layer.'],
 ['Inside the drum','husk','The conveyor feeds husks to the drum. Mechanical action loosens the longer fibres and releases pith, the fine material used for coco peat.'],
 ['Turning the rows','dry','Spreading and turning the pith helps expose damp areas to sunlight. Moisture is a useful specification to confirm for a purchase.'],
 ['The hydraulic ram','press','Look for the silver plate above the belt. The ram presses dried coir into a smaller volume for transport. Explore the block in 3D to see the growing medium inside.'],
 ['Packing a pallet','shipping','Straps steady the stacked packs. The turntable rotates as a film carriage moves vertically to cover the load. Confirm retail and pallet packaging separately.'],
 ['Inside the container','shipping','The forks slide beneath the pallet and carry it over the container floor. After loading, the doors close and the container stays on the trailer for the trip to port.'],
 ['Road to quay','shipping','The container travels intact to the terminal. Follow the three stripes near its rear doors to see the same box transferred to the ship.'],
 ['The spreader',null,'The yellow lifting frame locks onto the top corners of the container. The crane raises the frame, moves it sideways over the deck and lowers the box into place.']
];
$('#inspect').onclick=()=>{
 const detail=details[active];if(!detail)return;
 const [title,image,copy]=detail,photo=$('#detailImage');
 photo.hidden=!image;if(image)photo.src=window.offlineAssets?.[image]||'assets/'+image+'.webp';
 $('#closeup h2').textContent=title;$('#closeup p').textContent=copy;show($('#closeup'))
};
$('#details').onclick=$('#phoneDetails').onclick=()=>{
 const i=state.part;$('#usage h2').textContent=formats[i][1];$('#usage p').textContent=guide[i][0];$('#usage ol').replaceChildren(...guide[i].slice(1).map(t=>{let el=document.createElement('li');el.textContent=t;return el}));
 show($('#usage'))
};
$('#quality input').onchange=e=>{state.hd=e.target.checked;update()};
function commitOrder(order){
 state.order=order;state.redraw=true;state.shop=false;state.grow=false;center();
 jump(4.56);refresh();
 go(5,true);
}
$('#order').onclick=$('#phoneOrder').onclick=$('#guideChoose').onclick=()=>window.reviewOrder(state.part,commitOrder,state.order);
function showSummary(){
 const order=state.order;if(!order)return;
 const modal=$('#receipt');
 modal.querySelector('p').textContent=order.product+' · '+order.option+' · '+order.quantity;
 modal.querySelector('strong').textContent=order.destination;
 show(modal)
}
$('#receipt button[data-draft]').onclick=()=>{
 const o=state.order;choose(o.part);$('.contact').click();$('#quote [name=amount]').value=o.quantity;$('#quote [name=port]').value=o.destination;$('#quote [name=needs]').value=o.option
};
$('#manifest').onclick=showSummary;
