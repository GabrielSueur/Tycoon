// Dessins du village : grande place, port volant, vêtements
/* ================= PLACE ================= 4 × 2 cases, à l'endroit de l'ancienne base ; chaque élément est une image à part, pour que les habitants passent devant ou derrière */
const LAMPS=[[.12,.12],[1.5,.1],[3.9,.1],[.1,1.9],[1.4,1.92],[2.7,1.92],[3.9,1.9]];
/* obstacles [x, y, rayon] : on ne s'arrête pas dessus */
const SOLID=l=>[[.72,.72,.38],[3.3,.6,.6],...(l>1?[[2,1,.7]]:[]),...(l>2?[[2.72,.3,.3],[.6,1.5,.34],[1.45,1.68,.3],[3.45,1.5,.34]]:[])];
function squareParts(l){ // [dessin, x, y, taille, ordre, bouge]
  const o=[['dalles0',0,0,2,-1.2],['dalles1',2,0,2,-3.2],...LAMPS.map(([x,y])=>['lampe',x-.5,y-.5,1,0,1]),['arbre',.22,.22,1,0,1],['massif',.02,-.3,1,0],['massif',1.55,-.33,1,0],['massif',2.35,1.28,1,0]];
  if(l<2)o.push(['banc',1.5,.95,1,0],['banc',2.2,.15,1,0]);else o.push(['jet',1,0,2,1,1]);
  if(l<3)o.push(['parterre',2.8,.1,1,0],['banc',2.9,.75,1,0]);else o.push(['halle',2.95,.02,1,.1,1],['beffroi',2.22,-.2,1,0,1],['etal0',.1,1,1,0,1],['etal1',.95,1.18,1,0,1],['etal2',2.95,1,1,0,1]);
  return o}
const shrub=(x,y,z,s,f)=>{const[m,n]=P(x,y,z);for(const[i,j,q,col]of[[-2.6,0,3.4,'#4f9a3f'],[2.6,.2,3.4,'#5fa84a'],[0,-2.6,3.6,'#7ab957']]){c.beginPath();c.arc(m+i*s,n+j*s,q*s,0,7);c.fillStyle=col;c.fill()}if(f)for(const[i,j]of[[-3,-2],[1,-5],[3,-1]]){c.beginPath();c.arc(m+i*s,n+j*s,1.3*s,0,7);c.fillStyle=f;c.fill()}};
const stall=(x,y,w,d,col,i)=>{cast(x,y,w,d,.06);box(x,y,w,d,0,8,'#d9a066','#8f5b2e','#bd8348');for(let k=0;k<12;k++){const[m,n]=P(x+.05+(k%6)*.084,y+d*(k<6?.3:.72),10);c.beginPath();c.arc(m,n,2.1,0,7);c.fillStyle=['#e8402f','#ffb03a','#6dbb4e','#f4d35e','#b36bc9','#ff8d6b'][(k+i*2+(k/6|0))%6];c.fill()}
  for(const[u,v]of[[0,0],[w,0],[0,d],[w,d]])line([P(x+u,y+v,7),P(x+u,y+v,24)],'#8a5530',1.3);for(let k=0;k<6;k++){const f=k%2?'#fff8ec':col,e=(w+.08)/6,a=x-.04+k*e;poly([P(a,y-.04,29),P(a+e,y-.04,29),P(a+e,y+d+.08,22),P(a,y+d+.08,22)],f);poly([P(a,y+d+.08,22),P(a+e,y+d+.08,22),P(a+e,y+d+.08,18),P(a,y+d+.08,18)],f)}beam(x+w/2,y+d,12,14,.3)};
/* ================= VÊTEMENTS ================= */
const TINTS=[['rouge brique','#d07a66'],['bleu ciel','#82abd0'],['vert tendre','#8db986'],['jaune miel','#e2b65c'],['violet clair','#b295c4'],['crème','#eadcbd'],['bleu canard','#5f9a9c'],['rose ancien','#d08f9f']];
const VIVID=[['orange vif','#f2733f'],['bleu vif','#3f9fdc'],['jaune vif','#f5bf2f'],['vert vif','#58b45a'],['rose vif','#e0609a']];
const PANTS=['#56657d','#7a5f4a','#4f5d55','#8d7b69'],SEWN=['pull','robe','veste','salopette','chemise','pull rayé'];
const WORKWEAR={shop:['tablier de marchand','#eadcbd'],clinic:['blouse blanche','#ffffff'],saw:['chemise à carreaux','#c8503f'],green:['tablier de jardinier','#eadcbd'],nursery:['tablier de jardinier','#eadcbd']};
function outfit(f){const i=f.id,j=!f.kid&&f.j&&at(...f.j)?.t,w=WORKWEAR[j],t=f.kid?[0,1,3,5][i%4]:(i*5+(i/6|0))%6,[n,col]=f.kid?VIVID[i%5]:TINTS[(i*3+(i/8|0))%8];
  return{job:w&&j,t:w?-1:t,col:w?w[1]:col,pants:PANTS[i%4],hat:j==='green'||j==='nursery'?1:w?0:i%7===0?1:i%7===3?2:0,n:w?w[0]:`${SEWN[t]} ${n}`}}
function dress(w,R){const d='#00000024'; // le buste, dans le repère de l'habitant
  if(w.t===1){c.beginPath();c.moveTo(-4,-17);c.lineTo(4,-17);c.lineTo(6.6,-3);c.quadraticCurveTo(0,-.8,-6.6,-3);c.closePath();c.fillStyle=w.col;c.fill();c.beginPath();c.moveTo(-4,-17);c.lineTo(-1.2,-17);c.lineTo(-3,-2.2);c.lineTo(-6.6,-3);c.closePath();c.fillStyle=d;c.fill();R(-4.8,-10.4,9.6,1.7,0,'#ffffffa0');return}
  const shirt=w.t===3||w.job==='shop'||w.job==='green'||w.job==='nursery'?'#f3e7d0':w.col;R(-5,-17,10,w.job==='clinic'?13.500:11,3.2,shirt);
  if(w.t===0)R(-5,-7.600,10,1.800,.5,'#ffffff55');if(w.t===5)for(const y of[-14.500,-11.500,-8.500])R(-5,y,10,1.500,0,'#fff8ecd0');
  if(w.t===2){R(-.6,-17,3.200,11,0,'#fff3df');R(2.600,-17,.9,11,0,d)}if(w.t===4){R(.7,-16,.9,9.500,0,'#ffffffa0');for(const y of[-14,-11,-8])R(.8,y,.8,.8,.4,'#6b4a34')}
  if(w.t===3){R(-3.800,-12.500,7.800,7,1,w.col);R(-3.600,-17,1.500,5,0,w.col);R(2.200,-17,1.500,5,0,w.col)}
  if(w.job==='saw')for(let i=0;i<3;i++){R(-5,-15.500+i*3.200,10,1.100,0,'#35202c66');R(-3.500+i*3,-17,1.100,11,0,'#35202c66')}
  if(w.job==='clinic'){R(.9,-16.500,.8,12.500,0,'#b9c6cf');R(-3.400,-14,2.800,1,0,'#3fae84');R(-2.500,-14.900,1,2.800,0,'#3fae84')}
  if(w.job==='shop'||w.job==='green'||w.job==='nursery'){R(-3.300,-14,8,10.500,1.200,w.job==='shop'?'#c8503f':'#4f9a5a');R(-.5,-9,3.800,2.600,.6,'#ffffff55')}
  R(-5,-17,3.2,11,2.4,d)}
function hat(k,R){if(k===1){c.beginPath();c.ellipse(.4,-25.6,8.2,2.3,0,0,7);c.fillStyle='#e6c273';c.fill();R(-3.8,-30,8.4,5,2.6,'#f0d28c');R(-3.8,-27,8.4,1.5,0,'#b3573f')}else if(k===2){c.beginPath();c.arc(.3,-24.2,5.9,Math.PI,0);c.fillStyle='#4f8a99';c.fill();R(-5.9,-25,12.4,2.3,1.1,'#dfeaec');c.beginPath();c.arc(.3,-30.4,1.9,0,7);c.fillStyle='#dfeaec';c.fill()}}
Object.assign(ART,{
 dalles(h){const o=h*2;c.save();c.beginPath();[[-.01,0],[2.01,0],[2.01,2],[-.01,2]].forEach((p,i)=>c[i?'lineTo':'moveTo'](...P(...p)));c.clip();
  quad(-.02,0,2.04,2,'#a8886c');quad(h?-.02:.05,.05,h?1.97:1.97,1.9,'#d9c3a2');for(let y=0;y<8;y++)for(let x=0;x<8;x++)quad((h?-.02:.08)+x*.244,.08+y*.231,.232,.219,['#eadcc4','#e0cfb3','#e6d6bb','#d8c5a6'][(x*3+y*5+x*y+h)%4]);
  for(const[r,col]of[[.95,'#a56f50'],[.9,'#f2e7d3'],[.72,'#c48f6c'],[.68,'#e9d9bd']])oval(2-o,1,r,0,col);
  for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?.8:.89,w=.07;poly([P(2-o+Math.cos(a-w)*.72,1+Math.sin(a-w)*.72),P(2-o+Math.cos(a)*q,1+Math.sin(a)*q),P(2-o+Math.cos(a+w)*.72,1+Math.sin(a+w)*.72)],i%2?'#d9a066':'#a56f50')}
  for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/8,s=a-Math.PI/8,C=[2-o,1],q=(a,r)=>P(C[0]+Math.cos(a)*r,C[1]+Math.sin(a)*r);poly([P(...C),q(s,.24),q(a,.64)],'#c48f6c');poly([P(...C),q(b,.24),q(a,.64)],'#f6ecda')}oval(2-o,1,.1,0,'#a56f50');c.restore()},
 dalles0(){ART.dalles(0)},dalles1(){ART.dalles(1)},
 lampe(){oval(.5,.5,.06,0,'#4a4048');line([P(.5,.5),P(.5,.5,25)],'#4a4048',1.8);const[m,n]=P(.5,.5,25);line([[m-6,n+1],[m+6,n+1]],'#4a4048',1.4);for(const x of[-6,6]){glass([[m+x-2.3,n-5],[m+x+2.3,n-5],[m+x+1.7,n],[m+x-1.7,n]],'#ffe9b0');line([[m+x-2.8,n-5.2],[m+x+2.8,n-5.2]],'#4a4048',1.5)}beam(.5,.5,2,26,.5)},
 massif(l){cast(.14,.38,.72,.24,.05);box(.14,.38,.72,.24,0,5,'#6b4a34','#9a8570','#c9b596');for(let i=0;i<5;i++)shrub(.22+i*.14,.5,7,.72,['#ff8fa8','#ffe08a','#fff','#f2733f','#c9a0e8'][i])},
 banc(){cast(.3,.42,.4,.13,.04);box(.3,.42,.4,.13,3,1.8,'#d9a066','#8f5b2e','#bd8348');box(.3,.4,.4,.03,5,5,'#d9a066','#a8703a','#bd8348');for(const x of[.33,.67])line([P(x,.55),P(x,.55,3)],'#4a4048',1.5)},
 arbre(l,t){oval(.47,.53,.42,0,'#2f1f2430');cyl(.5,.5,.33,0,5,'#9a8570','#c9b596','#e6d6bb');oval(.5,.5,.25,5,'#6b4a34');for(let i=0;i<9;i++){const a=i*.7;oval(.5+Math.cos(a)*.19,.5+Math.sin(a)*.19,.035,6,['#ff8fa8','#ffe08a','#fff'][i%3])}
  const[a,b]=P(.5,.5,5),w=Math.sin((t||0)*.8)*1.1;poly([[a-5,b],[a-2.4,b-14],[a-3,b-32],[a+3,b-32],[a+2.8,b-14],[a+5.5,b]],'#6b4a34');poly([[a+.5,b],[a+1,b-32],[a+3,b-32],[a+2.8,b-14],[a+5.5,b]],'#8a6245');line([[a,b-22],[a-10,b-34]],'#6b4a34',3);line([[a+1,b-24],[a+11,b-36]],'#8a6245',3);
  for(const[x,y,q,col]of[[-15,-38,11,'#38743a'],[14,-37,11,'#47883f'],[0,-36,13,'#3f7d3a'],[-10,-51,12,'#4b9043'],[11,-52,12,'#62a84d'],[1,-62,12,'#6fb455'],[0,-48,13,'#57a048'],[6,-66,6.500,'#96cf72'],[15,-56,5,'#8cc968'],[-6,-58,5,'#7ab957']]){c.beginPath();c.arc(a+x+w*(-y/50),b+y,q,0,7);c.fillStyle=col;c.fill()}beam(.5,.5,20,26,.2)},
 parterre(){cyl(.5,.5,.4,0,4,'#9a8570','#c9b596','#e6d6bb');oval(.5,.5,.34,4,'#5f9f48');for(let r=0;r<3;r++)for(let i=0;i<[14,9,4][r];i++){const a=i*6.283/[14,9,4][r],q=[.29,.19,.08][r];oval(.5+Math.cos(a)*q,.5+Math.sin(a)*q,.032,6,['#ff8fa8','#ffe08a','#fff8ec'][r])}shrub(.5,.5,9,.9,'#f2733f')},
 jet(l,t){const T=t||.4,[a]=P(1,1);oval(.97,1.03,.68,0,'#2f1f2438');cyl(1,1,.64,0,4,'#a39a92','#ddd3c6','#eee5d8');cyl(1,1,.57,4,6,'#aaa199','#e6ddd0','#f6efe4');oval(1,1,.5,10,'#3f9fcf');oval(1,1,.44,10,'#5bb9df');
  const drop=(x,y,q,o)=>{c.globalAlpha=o;c.beginPath();c.arc(x,y,q,0,7);c.fillStyle='#f0fbff';c.fill();c.globalAlpha=1};
  for(let i=0;i<3;i++){const q=(T*.5+i/3)%1,[m,n]=P(1,1,10);c.globalAlpha=(1-q)*.6;c.beginPath();c.ellipse(m,n,10+q*12,5+q*6,0,0,7);c.strokeStyle='#dff6ff';c.lineWidth=1;c.stroke()}c.globalAlpha=1;
  for(let i=0;i<10;i++){const g=i*.628,ux=Math.cos(g)*21,uy=Math.sin(g)*10.500,[m,n]=P(1,1,11);if(uy<0)for(let k=0;k<5;k++){const q=(T*.9+k/5+i*.13)%1;drop(m+ux*(1-q*.72),n+uy*(1-q*.72)-Math.sin(q*Math.PI)*17,1.100,.9)}}
  cyl(1,1,.1,9,15,'#a39a92','#e6ddd0','#f6efe4');cyl(1,1,.3,24,4,'#a39a92','#e6ddd0','#f6efe4');oval(1,1,.26,28,'#6cc4e6');cyl(1,1,.06,28,12,'#a39a92','#e6ddd0','#f6efe4');cyl(1,1,.15,40,3,'#a39a92','#e6ddd0','#f6efe4');oval(1,1,.12,43,'#8dd6f0');
  for(let i=0;i<12;i++){const g=i*.5236,s=Math.sin(g),[m,n]=P(1,1,28),[u,v]=P(1,1,43);if(s<-.3)continue;for(let k=0;k<3;k++){const q=(T*1.100+k/3+i*.21)%1;drop(m+Math.cos(g)*(13.500+q*3),n+s*6.500+q*q*17,1.150,.95-q*.3)}if(i%2)for(let k=0;k<2;k++){const q=(T*1.200+k/2+i*.17)%1;drop(u+Math.cos(g)*(6.500+q*2.500),v+s*3+q*q*14,1,.9)}}
  {const[m,n]=P(1,1,44);for(let i=0;i<16;i++){const q=(T*.8+i/16)%1,g=i*2.4;drop(m+Math.cos(g)*q*7,n-Math.sin(q*Math.PI*.93)*19+q*3,1.300,1-q*.5)}line([[m,n],[m,n-14-Math.sin(T*9)]],'#e6f8ffb0',2)}
  for(let i=0;i<10;i++){const g=i*.628+.31,ux=Math.cos(g)*21,uy=Math.sin(g)*10.500,[m,n]=P(1,1,11);if(uy>=0)for(let k=0;k<5;k++){const q=(T*.9+k/5+i*.13)%1;drop(m+ux*(1-q*.72),n+uy*(1-q*.72)-Math.sin(q*Math.PI)*17,1.100,.9)}}
  beam(1,1,10,50,.4);beam(1,1,34,26,.3)},
 halle(l,t){quad(.04,.06,.92,.9,'#c9a27c');cast(.06,.08,.88,.86,.1);const H=25,K=19;for(const[x,y]of[[.1,.12],[.5,.12],[.9,.12]])line([P(x,y),P(x,y,H)],'#6b4a2c',2.6);
  for(const[x,y,col]of[[.18,.3,'#e8402f'],[.45,.3,'#ffb03a'],[.7,.3,'#6dbb4e'],[.18,.6,'#f4d35e'],[.45,.62,'#8fb7d8'],[.7,.6,'#b36bc9']]){box(x,y,.17,.15,0,6,'#d9a066','#8f5b2e','#bd8348');for(let i=0;i<4;i++){const[m,n]=P(x+.05+(i%2)*.07,y+.045+(i/2|0)*.06,8);c.beginPath();c.arc(m,n,2,0,7);c.fillStyle=col;c.fill()}}
  for(const[x,y]of[[.1,.88],[.5,.88],[.9,.88],[.9,.5]])line([P(x,y),P(x,y,H)],'#8a5f38',2.8);for(const x of[.1,.5]){const[a,b]=P(x,.88,H-7),[u,v]=P(x+.13,.88,H);line([[a,b],[u,v]],'#8a5f38',1.5);const[m,n]=P(x+.4,.88,H-7),[p,q]=P(x+.27,.88,H);line([[m,n],[p,q]],'#8a5f38',1.5)}
  const e=.06,q=H+K;poly([P(.94,.06,H),P(.94,.94,H),P(.94,.5,q)],'#d9a066');line([P(.94,.5,H),P(.94,.5,q-2)],'#8a5f38',1.6);poly([P(0,0,H-1),P(1,0,H-1),P(1,.5,q+1),P(0,.5,q+1)],'#8f3a2c');poly([P(0,1,H-2),P(1,1,H-2),P(1,.5,q+1),P(0,.5,q+1)],'#c8604a');
  for(let i=1;i<5;i++){const k=i/5;line([P(0,1-k*.5,H-2+k*(K+3)),P(1,1-k*.5,H-2+k*(K+3))],'#a84a38',.9)}line([P(0,.5,q+1.5),P(1,.5,q+1.5)],'#e98a6b',2.2);
  for(const x of[.3,.7]){const[a,b]=P(x,.88,H-8);glass([[a-2,b-2.500],[a+2,b-2.500],[a+2,b+2],[a-2,b+2]],'#ffe9b0')}beam(.5,.7,10,32,.45)},
 beffroi(l,t){const x=.33,w=.34,z=66;cast(x,x,w,w,.14);box(x-.03,x-.03,w+.06,w+.06,0,6,'#cdbfa8','#8f7f6c','#b8a88f');box(x,x,w,w,6,z-6,'#f3e7d0','#b9a384','#eadcc4');for(const h of[24,44])box(x-.015,x-.015,w+.03,w+.03,h,2,'#e0cfb3','#a08a6c','#cdb896');
  for(const h of[12,30]){winL(x+.13,x+w,h,.08,9,'#4a6a80');winR(x+w,x+.13,h,.08,9,'#5f8fa8')}winL(x+.11,x+w,0,.12,10,'#7d4d26');
  const clock=S.clock%DAY.len/DAY.len*12.566,face=(A)=>{const[m,n]=A(.5,.5);c.beginPath();for(let i=0;i<=20;i++){const g=i*.314;c.lineTo(...A(.5+Math.cos(g)*.42,.5+Math.sin(g)*.42))}c.closePath();c.fillStyle='#6b4a34';c.fill();glass(Array.from({length:18},(_,i)=>A(.5+Math.cos(i*.349)*.34,.5+Math.sin(i*.349)*.34)),'#fff8ec');for(const[g,r]of[[clock,.18],[clock*12,.28]])line([[m,n],A(.5+Math.sin(g)*r,.5+Math.cos(g)*r)],'#35202c',1)};
  face((u,v)=>P(x+u*w,x+w,48+v*15));face((u,v)=>P(x+w,x+w-u*w,48+v*15));
  box(x-.04,x-.04,w+.08,w+.08,z,3,'#f3e7d0','#a08a6c','#d8c5a6');for(const[u,v]of[[0,0],[w,0],[0,w],[w,w]])line([P(x+u,x+v,z+3),P(x+u,x+v,z+15)],'#8a5f38',2);const[a,b]=P(.5,.5,z+14),s=Math.sin((t||0)*2)*1.400;line([[a,b-2],[a+s*.3,b+1]],'#6b4a34',1.300);c.beginPath();c.moveTo(a-1.500+s*.3,b);c.quadraticCurveTo(a-3+s,b+4,a-5+s,b+7.500);c.lineTo(a+5+s,b+7.500);c.quadraticCurveTo(a+3+s,b+4,a+1.500+s*.3,b);c.fillStyle='#e0a92e';c.fill();
  const R0=x-.05,R1=x+w+.05,T=P(.5,.5,z+41);poly([P(R0,R1,z+15),P(R1,R1,z+15),T],'#3d6b78');poly([P(R1,R1,z+15),P(R1,R0,z+15),T],'#5f9aa6');c.beginPath();c.arc(T[0],T[1]-1.500,2,0,7);c.fillStyle='#ffc53d';c.fill();beam(.6,.6,z-10,30,.7)},
 etal0(){stall(.24,.35,.52,.32,'#e34f3a',0)},etal1(){stall(.24,.35,.52,.32,'#f0a92e',1)},etal2(){stall(.24,.35,.52,.32,'#3f9ccb',2)},
 plaza(l,t){const d=c;for(const[k,x,y]of squareParts(3).sort((a,b)=>a[1]+a[2]+a[4]-b[1]-b[2]-b[4])){c.save();c.translate(...P(x,y));ART[k](3,0);c.restore()}}, // vignette
 guirlandes(x,y,t){const T=[.72,.72,50],a=[.1,1.9,25],b=[1.4,1.92,25],d=[2.7,1.92,25],e=[3.9,1.9,25];for(const[i,[top,z]]of[[T,a],[T,b],[T,d],[a,b],[b,d],[d,e]].entries()){const A=P(x+top[0],y+top[1],top[2]),Z=P(x+z[0],y+z[1],z[2]),n=9;c.beginPath();c.moveTo(...A);c.quadraticCurveTo((A[0]+Z[0])/2,(A[1]+Z[1])/2+18,...Z);c.strokeStyle='#5f4a44';c.lineWidth=.8;c.stroke();
   for(let k=1;k<n;k++){const v=k/n,a=A[0]+(Z[0]-A[0])*v,b=A[1]+(Z[1]-A[1])*v+36*v*(1-v),s=1.500;glass([[a-s,b],[a+s,b],[a+s,b+3.200],[a-s,b+3.200]],['#ffd97a','#ff8d6b','#8fd3d6','#f4b6cf'][(k+i)%4])}}},
 confettis(x,y,t){for(let i=0;i<46;i++){const k=(t*.28+i*.137)%1,[a,b]=P(x+(i*.618%1)*4,y+(i*.377%1)*2,72*(1-k));c.globalAlpha=Math.min(1,(1-k)*3)*.9;c.fillStyle=['#ffd97a','#ff8d6b','#8fd3d6','#f4b6cf','#a5d880'][i%5];c.save();c.translate(a+Math.sin(t*2+i)*4,b);c.rotate(t*3+i);c.fillRect(-1.600,-1,3.200,2);c.restore()}c.globalAlpha=1},
/* ================= PORT VOLANT ================= 3 × 3 cases : bâtiments au fond, piste devant, véhicules garés sur le côté */
 tarmac(){cast(.05,.05,2.9,2.9,.08);box(.03,.03,2.94,2.94,0,2,'#a9abb3','#5f5a66','#7d7a86');quad(.1,.1,2.8,.82,'#d9cdb8',2);for(let i=0;i<11;i++)line([P(.1+i*.255,.1,2),P(.1+i*.255,.92,2)],'#c4b59c',.8);
  quad(2.02,1,.06,1.9,'#f2f4f6',2);for(let i=0;i<4;i++)quad(2.14,1.06+i*.6,.72,.035,'#f2f4f6',2);for(let i=0;i<3;i++)quad(.35+i*.5,.94,.3,.05,'#ffc53d',2);c.save();c.translate(...P(0,1,1));ART.pad();c.restore();
  for(const[x,y]of[[2.93,1],[2.93,1.6],[2.93,2.2],[2.9,2.93],[2.3,2.93]]){const[m,n]=P(x,y,3);glass([[m-1.5,n-2],[m+1.5,n-2],[m+1.5,n+1],[m-1.500,n+1]],'#8fe3ff')}},
 terminal(l,t){cast(.1,.12,1.78,.66,.12);box(.1,.12,1.78,.66,2,15,'#f7efe2','#c9b596','#f3e7d0');for(let i=0;i<6;i++)winL(.2+i*.2,.78,5,.14,8,'#5fb4cc');winR(1.88,.24,5,.4,8,'#8fdbe8');
  box(.05,.07,1.88,.78,17,3,'#4f9aa6','#2f6d78','#3f8592');box(.3,.2,.9,.42,20,9,'#f7efe2','#c9b596','#f3e7d0');for(let i=0;i<4;i++)winL(.36+i*.2,.62,22,.14,5,'#5fb4cc');winR(1.2,.28,22,.24,5,'#8fdbe8');box(.26,.16,.98,.5,29,2.500,'#e9785a','#a8452f','#cf5f45');
  winL(1.5,.78,2,.2,11,'#35586a');poly([P(1.42,.78,15),P(1.78,.78,15),P(1.78,.98,13),P(1.42,.98,13)],'#e9785a');for(const[x,col]of[[.16,'#ff8fa8'],[.5,'#ffe08a'],[.84,'#fff']])shrub(x,.9,4,.7,col);
  const[a,b]=P(1.55,.45,20);line([[a,b],[a,b-14]],'#77717d',1.400);const q=Math.sin((t||0)*2)*1.500;poly([[a,b-14],[a+13,b-12+q],[a+13,b-9+q],[a,b-8]],'#ff8d4a');poly([[a+4.500,b-13.300+q*.3],[a+8.500,b-12.700+q*.6],[a+8.500,b-8.800+q*.6],[a+4.500,b-8.400+q*.3]],'#fff8ec');beam(1,.8,8,44,.5)},
 tour(l,t){const T=t||0;cast(.34,.34,.34,.34,.14);cyl(.5,.5,.2,2,5,'#8f96a1','#c3c8d2','#d9dde2');cyl(.5,.5,.12,7,36,'#c9b596','#f7efe2','#fff');for(const z of[16,28])cyl(.5,.5,.125,z,3,'#a8452f','#e9785a','#e9785a');cyl(.5,.5,.24,42,3,'#8f96a1','#d9dde2','#eef1f4');
  const[a,b]=P(.5,.5,45);glass([[a-10,b+2],[a-5,b+5],[a+5,b+5],[a+10,b+2],[a+11.500,b-8],[a-11.500,b-8]],'#5fb4cc');for(const x of[-5,0,5])line([[a+x,b+4.500],[a+x*1.150,b-7]],'#eef1f4',1);cyl(.5,.5,.27,53,3,'#2f6d78','#4f9aa6','#5fb0bc');const[m,n]=P(.5,.5,58),q=Math.cos(T*1.500);line([[m,n+2],[m,n-5]],'#77717d',1.500);c.beginPath();c.ellipse(m,n-7,7*Math.abs(q)+1,2.400,0,0,7);c.fillStyle='#f5f7f8';c.fill();c.beginPath();c.arc(m,n-10,1.700,0,7);c.fillStyle=Math.sin(T*4)>0?'#ff5340':'#8b2d24';c.fill();beam(.5,.5,48,24,.7)},
 voiture(k,t){const T=t||0,[a,b]=P(.5,.5,3),h=7+Math.sin(T*1.700+k*2)*1.100,[col,lo,hi]=[['#ffc53d','#cf8f1a','#ffe08a'],['#5fb0bc','#2f6d78','#a5dde4'],['#e9785a','#a8452f','#ffb49c'],['#b295c4','#7a5f92','#dcc8ea']][k%4];c.beginPath();c.ellipse(a,b+1,15,6,0,0,7);c.fillStyle='#2b1a2455';c.fill();
  c.save();c.translate(a,b-h);c.transform(1,.28,0,1,0,0);const Q=(x,y,w,h,q,f)=>{c.beginPath();c.roundRect(x,y,w,h,q);c.fillStyle=f;c.fill()};
  for(const x of[-10,7]){c.beginPath();c.ellipse(x+1.500,2.500,4,1.800,0,0,7);c.fillStyle='#9ff0ff';c.globalAlpha=.65+Math.sin(T*8+x)*.25;c.fill();c.globalAlpha=1;Q(x-2,-2,7,4.200,2,'#5f5a66')}
  Q(-16,-9,32,9.500,4.500,lo);Q(-16,-10,32,7,3.500,col);if(k%4===1){Q(-13,-18,25,10,3.500,hi);for(const x of[-10.500,-4,2.500])Q(x,-16,5,5,1,'#46708a');Q(8.500,-16,3,5,1,'#46708a')}else{c.beginPath();c.moveTo(-9,-9.500);c.quadraticCurveTo(-7,-18,0,-18);c.quadraticCurveTo(7,-17.500,10,-9.500);c.closePath();c.fillStyle='#46708a';c.fill();c.beginPath();c.moveTo(1,-16.500);c.quadraticCurveTo(6,-16,8,-10);c.lineTo(1,-10);c.closePath();c.fillStyle='#8fd3e6';c.fill();if(k%4===0)Q(-3,-21,7,3.500,1,'#fff8ec')}
  Q(-14,-6,27,1.300,.6,hi);if(k%4===2)poly([[-16,-9],[-20,-17],[-14,-17],[-10,-9]],lo);Q(13,-7.500,3,2.600,1.200,'#fff3c4');Q(-16,-7.500,2.200,2.600,1,'#ff5340');c.restore();beam(.7,.6,6,16,.5)},
 voiture0(l,t){ART.voiture(0,t)},voiture1(l,t){ART.voiture(1,t)},voiture2(l,t){ART.voiture(2,t)},
 port(l,t){for(const[k,x,y]of PORT){c.save();c.translate(...P(x,y));ART[k](1,t);c.restore()}}});
const PORT=[['tarmac',0,0,3,-1.2],['terminal',0,0,2,0,1],['tour',2,0,1,0,1],['voiture0',2,.8,1,0,1],['voiture1',2,1.4,1,0,1],['voiture2',2,2,1,0,1]]; // [dessin, x, y, taille, ordre, bouge]
/* le chantier : la base se replie sous les échafaudages, puis la place sort de terre */
function drawSquare(b,O){const q=b.x+b.y,p=b.site?b.site.t/b.site.d:0,same=(l,k,x,y)=>squareParts(l).some(z=>z[0]===k&&z[1]===x&&z[2]===y),add=(l,grow)=>{for(const[k,x,y,s,o,mv]of squareParts(l))if(grow?!same(b.l,k,x,y):!(p>.25&&b.l)||same(l+1,k,x,y)){const z={x:b.x+x,y:b.y+y,s,o:q+x+y+o,mv,key:'pl'+k,f:()=>ART[k](l,AT)};if(grow){const g=Math.max(.01,ease(0,1,grow)),f=z.f,h=TH*s;z.key='';z.f=()=>{if(s>1&&k[0]==='d'){c.globalAlpha=g;f();c.globalAlpha=1;return}c.translate(0,h);c.scale(1,g);c.translate(0,-h);f()}}O.push(z)}};
  if(b.l)add(b.l);if(b.l>2)O.push({wx:b.x+2,wy:b.y+1,abs:1,o:q+2.4,f:()=>ART.guirlandes(b.x,b.y,AT)});
  if(!b.site)return;const posts=(x,y,H)=>O.push({x:b.x+x,y:b.y+y,o:q+x+y+.02,f:()=>ART.posts(p,H,AT)});
  if(!b.l){if(p<.5)oldBase(O,1-ease(.08,.48,p));else add(1,(p-.5)*2);for(let x=0;x<4;x++)for(let y=0;y<2;y++)if((x+y)%2)posts(x,y,34)}
  else{if(p>.25)add(b.l+1,(p-.25)/.75);if(b.l<2)posts(1.5,.5,44);else{posts(2.9,0,46);posts(2.2,-.2,70)}}}
const oldBase=(O,k=1)=>{const f=(s,g)=>k<1?()=>{c.translate(0,TH*2);c.scale(1,Math.max(.01,k));c.translate(0,-TH*2);g()}:g;O.push({x:BX,y:BY,s:2,o:BX+BY+1,key:k<1?'':'base',mv:1,f:f(2,()=>ART.base(1,AT))},{x:BX+2,y:BY,s:2,o:BX+BY+2.05,f:f(2,()=>ART.pad())})};
