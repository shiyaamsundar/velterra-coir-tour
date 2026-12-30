// Small-scale fittings are kept in their own groups so animated assemblies retain their pivots.
export function decorate({T,scene,group,box,orb,drum,bar,sign,batch,paint,green,iron,steel,yellow,cream,red,dark,light,lorry,fork,body,mill,ship,dock,rand}) {
 const black=paint(0x17201f,.15,.66), rubber=paint(0x242a27,0,.9), amber=paint(0xe6a12f,.15,.28), lens=paint(0xe7f1dc,.18,.19), orange=paint(0xc56e35,.18,.55), white=paint(0xd9ded6,.32,.4);
 const bolt=(g,x,y,z,r=.045)=>drum(g,steel,x,y,z,r,.025,'z');
 const rail=(g,a,b)=>bar(g,steel,a,b,.045,true);
 // Compression frame: service plates, fasteners, manifold, pressure gauge and hoses.
 {
 const g=group(body);
 for(const k of [-1,1]){
  for(const y of [1.02,1.42,2.85,3.57,4.48])for(const x of [k*1.54,k*1.91])bolt(g,x,y,.679,.037);
  box(g,iron,k*2.011,2.65,-.92,.035,1.04,1.1);
  for(let j=0;j<7;j++)box(g,steel,k*2.035,2.24+j*.13,-.92,.025,.035,.77);
  for(const z of [-1.86,.2])for(const y of [.3,.65,3.95,4.48])drum(g,steel,k*2.025,y,z,.04,.03,'x');
 }
 box(g,iron,-2.21,2.02,.682,.57,.84,.035);
 for(let j=0;j<4;j++)drum(g,j===0?red:j===1?amber:light,-2.37+j*.105,1.88,.716,.035,.027,'z');
 drum(g,black,-2.18,2.25,.725,.105,.045,'z');drum(g,cream,-2.18,2.25,.752,.079,.012,'z');
 bar(g,dark,[-2.18,2.25,.765],[-2.135,2.29,.765],.011);
 for(let j=0;j<3;j++){
  const x=-.38+j*.38;drum(g,steel,x,4.72,-.3,.065,.18);
  bar(g,black,[x,4.81,-.3],[x,4.95,-.8],.065,true);
  bar(g,black,[x,4.95,-.8],[1.15,4.95,-1.25],.065,true);
 }
 batch(g);
 }
 // Separator covers and flange hardware.
 {
 const g=group(mill);
 for(const k of [-1,1]){
  const x=4+k*1.87;
  drum(g,iron,x,1.62,1.52,.31,.055,'x');drum(g,steel,x+k*.035,1.62,1.52,.12,.035,'x');
  for(let j=0;j<8;j++){let a=j*Math.PI/4;drum(g,steel,x+k*.04,1.62+.375*Math.sin(a),1.52+.375*Math.cos(a),.035,.03,'x')}
  for(let j=0;j<6;j++)box(g,iron,4+k*1.7,2.15+j*.12,1.0,.035,.038,.55);
 }
 for(let j=0;j<9;j++){bolt(g,2.4+j*.4,3.46,1.59,.035);bolt(g,2.4+j*.4,.25,1.37,.035)}
 box(g,cream,5.93,2.05,.46,.14,.65,.58);
 for(let j=0;j<3;j++)drum(g,j===0?red:light,6.01,1.86+j*.17,.62,.045,.04,'x');
 batch(g);
 }
 // Cab trim: lamps, wipers, door seams and steps.
 {
 const g=group(lorry);
 for(const k of [-1,1]){
  box(g,black,k*.99,1.24,-9.816,.48,.34,.04);
  box(g,lens,k*.99,1.25,-9.844,.37,.21,.025);
  box(g,amber,k*1.19,1.25,-9.86,.10,.18,.022);
  box(g,amber,k*1.294,1.54,-9.25,.028,.13,.29);
  box(g,black,k*1.296,2.25,-8.22,.026,.035,1.66);
  box(g,black,k*1.296,2.11,-7.55,.026,.06,.25);
  box(g,steel,k*1.32,1.01,-7.66,.075,.08,.64);
  box(g,steel,k*1.32,1.22,-7.66,.075,.08,.64);
  bar(g,black,[k*.12,2.21,-9.71],[k*.95,2.37,-9.72],.036,true);
  box(g,iron,k*1.12,.92,-9.94,.14,.08,.06);
 }
 box(g,black,0,1.7,-9.82,.64,.15,.035);
 box(g,cream,0,.83,-9.95,.57,.13,.028);
 for(let j=-3;j<=3;j++)box(g,iron,j*.21,3.74,-8.18,.07,.035,2.66);
 batch(g);
 }
 // Operator compartment and protective fittings on the forklift.
 {
 const g=group(fork);
 box(g,black,0,1.55,.39,.65,.19,.57);box(g,black,0,1.83,.64,.65,.62,.13).rotation.x=-.12;
 bar(g,steel,[.27,1.49,-.12],[.24,1.85,-.35],.055,true);
 const wheel=drum(g,black,.24,1.87,-.36,.23,.035,'z');wheel.rotation.x=.35;
 drum(g,steel,.24,1.87,-.385,.075,.04,'z');
 for(let j=0;j<3;j++){bar(g,iron,[.42+j*.1,1.48,.1],[.42+j*.1,1.73,-.03],.025,true);orb(g,black,.42+j*.1,1.73,-.03,.07,.07,.07)}
 drum(g,amber,.6,2.62,.72,.1,.22);drum(g,black,.6,2.51,.72,.11,.05);
 for(const k of [-1,1]){
  box(g,black,k*.53,2.57,.12,.19,.04,1.63);
  box(g,lens,k*.52,1.13,-.89,.23,.16,.04);
  box(g,red,k*.55,1.08,1.31,.18,.12,.03);
  bar(g,steel,[k*.52,.33,-.96],[k*.52,2.45,-.96],.045,true);
  for(let y=.55;y<2.3;y+=.25)box(g,steel,k*.5,y,-1.065,.12,.035,.04);
 }
 batch(g);
 }
 // Deck perimeter handrails, bridge fittings, lifeboats and mooring bitts.
 {
 const g=group(ship);
 for(const k of [-1,1]){
  for(let z=-23;z<=24;z+=2){bar(g,cream,[k*8.12,3.48,z],[k*8.12,4.25,z],.055,true)}
  for(const y of [3.84,4.23])rail(g,[k*8.12,y,-23],[k*8.12,y,24]);
  for(let z of [-28,27,30]){
   drum(g,iron,k*6.5,3.75,z,.24,.55);drum(g,iron,k*6.5,4.02,z,.32,.12);
   bar(g,iron,[k*6.17,3.83,z],[k*6.84,3.83,z],.13,true);
  }
  // Enclosed rescue craft suspended from davits.
  orb(g,orange,k*6.1,8.4,22,1.03,.64,2.4);box(g,cream,k*6.1,8.62,22,.72,.18,1.8);
  for(let z of [21.35,22.65]){bar(g,steel,[k*5.5,9.75,z],[k*6.1,9.4,z],.08,true);bar(g,steel,[k*6.1,9.4,z],[k*6.1,8.7,z],.035,true)}
  for(let z of [16,18,20,22])box(g,cream,k*7.09,13.18,z,.1,.82,.065);
 }
 for(let x=-6;x<=6;x+=1.5)bar(g,cream,[x,14,15.15],[x,14.65,15.15],.045,true);
 rail(g,[-6,14.63,15.15],[6,14.63,15.15]);
 bar(g,steel,[0,19.2,18],[0,21,18],.08,true);bar(g,steel,[-1.1,20.1,18],[1.1,20.1,18],.055,true);
 orb(g,light,0,21,18,.16,.16,.16);
 batch(g);
 }
}
