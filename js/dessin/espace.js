// Globe vu de l’espace
/* le globe vu de l'espace : formes posées sur une sphère */
let GL={};
function buildGlobe(){const r=rng(S.seed^977);GL={land:Array.from({length:26},()=>[r()*6.28,(r()-.5)*2.2,.16+r()*.34,.35+r()*.5,['#c2552f','#e07c4c','#b84c33','#d96f43'][r()*4|0]]),hole:Array.from({length:22},()=>[r()*6.28,(r()-.5)*2,.035+r()*.07]),star:Array.from({length:110},()=>[r(),r(),.5+r()*1.4,r()*6])}}
function drawSpace(t){
  c.fillStyle='#1d1026';c.fillRect(0,0,W,H);for(const[x,y,q,o]of GL.star){c.globalAlpha=sv*(.55+Math.sin(t+o)*.35);c.fillStyle='#ffe9d6';c.beginPath();c.arc(x*W,y*H,q,0,7);c.fill()}c.globalAlpha=sv;
  const q=Math.min(W*.42,(H-$('hud').offsetHeight-$('dock').offsetHeight)*.42)*(1.7-.7*sv),T=.28;
  const at3=(lo,la)=>{const x=Math.cos(la)*Math.sin(lo-spin),z=Math.cos(la)*Math.cos(lo-spin),y=Math.sin(la);return[x,-(y*Math.cos(T)-z*Math.sin(T)),z*Math.cos(T)+y*Math.sin(T)]};
  const patch=(lo,la,ra,fl,col)=>{if(at3(lo,la)[2]<-ra)return;c.beginPath();for(let i=0;i<=22;i++){const a=i/22*6.283,k=ra*(1+(ra>.13?.16:0)*Math.sin(a*3+lo*9)),l2=la+Math.sin(a)*k*fl;let[x,y,z]=at3(lo+Math.cos(a)*k/Math.max(.25,Math.cos(la)),l2);if(z<0){const m=Math.hypot(x,y)||1;x/=m;y/=m}c.lineTo(x*q,y*q)}c.fillStyle=col;c.fill()};
  c.save();c.translate(W/2,midY);
  const sky=vigor(),wet=LV.wet/100,green=LV.green/100;for(const[k,col]of[[1.13,hue('#f08a55','#6fb8ea',sky)+'14'],[1.07,hue('#f59a64','#7cc4f0',sky)+'30'],[1.025,hue('#ffc08a','#bfe6fb',sky)+'70']]){c.beginPath();c.arc(0,0,q*k,0,7);c.fillStyle=col;c.fill()}
  c.save();c.beginPath();c.arc(0,0,q,0,7);c.fillStyle='#d0633b';c.fill();c.clip();
  if(wet>0){const sea=ease(.55,.95,wet);for(let i=0;i<30;i++){const la=Math.asin(1-(i+.5)/15),lo=i*2.4;patch(lo,la,Math.sqrt(wet)*(.3+(i*7%5)*.035),1,'#3f93bd')}if(sea>0){const a=c.globalAlpha;c.globalAlpha=a*sea;c.fillStyle='#3f93bd';c.fillRect(-q,-q,q*2,q*2);c.globalAlpha=a}}
  GL.land.forEach((l,i)=>patch(l[0],l[1],l[2],l[3],hue(l[4],['#5f9f48','#79b557','#8fbf63'][i%3],part(LV.green*GL.land.length/100,i))));
  GL.hole.forEach(([lo,la,ra],i)=>{const w=part(LV.wet*GL.hole.length/100,i);patch(lo,la,ra*(1-green*.35),1,hue('#9f4230','#3f93bd',w));patch(lo+ra*.18*(1-w),la-ra*.15*(1-w),ra*.74*(1-green*.35),1,hue('#c4603f','#58b0d8',w))});
  for(const la of[1.27,-1.3]){c.beginPath();for(let i=0;i<=40;i++){let[x,y,z]=at3(i/40*6.283,la+Math.sin(i*1.7)*.05);if(z<0){const m=Math.hypot(x,y);x/=m;y/=m}c.lineTo(x*q,y*q)}c.fillStyle='#e8f6fb';c.fill()}
  patch(0,.12,.3,.9,hue('#e08a58','#79b557',green));
  c.beginPath();c.rect(-q*2,-q*2,q*4,q*4);c.arc(q*.34,-q*.16,q*1.08,0,7);c.fillStyle='#2a0f3370';c.fill('evenodd');
  c.beginPath();c.rect(-q*2,-q*2,q*4,q*4);c.arc(q*.62,-q*.28,q*1.3,0,7);c.fillStyle='#2a0f3360';c.fill('evenodd');
  for(let k=0;k<N*N;k++)if(S.soil[k]>=1){const x=k%N,y=k/N|0;patch((x-MID)*.024-(y-MID)*.024,.12-(x+y-N)*.02,.024,1,S.soil[k]>=3?hue('#6fae4f','#cdb55a',S.sick[k]):S.soil[k]>=2?'#84563f':'#c4825a')}
  const spot=(x,y,s,col)=>{const p=at3((x-MID)*.024+(y-MID)*-.024,.12-(x+y-N)*.02);if(p[2]>.05){c.beginPath();c.arc(p[0]*q,p[1]*q,s,0,7);c.fillStyle=col;c.fill()}};
  for(const k of R)spot(nx_(k>>1)-.5,ny_(k>>1)-.5,.9,'#ffd9a0aa');for(const b of[...S.b,{x:BX+.5,y:BY+.5,l:3}]){spot(b.x,b.y,4+b.l,'#ffc53d38');spot(b.x,b.y,1.3+b.l*.4,'#fff3c4')}
  c.restore();c.restore();c.globalAlpha=1}

