// Outils de dessin, bâtiments, personnages, terrain nu
/* ================= DESSIN ================= */
const TW=32,TH=16,cv=$('map'),cx=cv.getContext('2d');let c=cx,W=0,H=0,DPR=1,cam={lo:0,la:0,z:1.15};
/* la planète : RS = rayon en cases, RP = rayon en pixels ; VW = orientation de la caméra (voir monde.js) */
const RS=54,RP=RS*TW*Math.SQRT2,VW={lo:0,c:.5,s:.866,t:.5};let PZ=1; // PZ : face visible (> 0) du dernier point calculé
const geo=(x,y)=>[(x-y)*Math.SQRT1_2/RS,(2*MID-x-y)*Math.SQRT1_2/RS]; // case → longitude, latitude
const cellAt=(lo,la)=>[MID+(lo-la)*RS*Math.SQRT1_2,MID-(lo+la)*RS*Math.SQRT1_2];
let dom=true; // vrai : coordonnées du terrain, faux : coordonnées propres à un bâtiment
const P=(x,y,z=0)=>{if(!dom)return[(x-y)*TW,(x+y)*TH-z];const lo=(x-y)*Math.SQRT1_2/RS-VW.lo,la=(2*MID-x-y)*Math.SQRT1_2/RS,w=Math.cos(la),k=w*Math.cos(lo),v=Math.sin(la),h=RP+z*1.155;PZ=k*VW.c-v*VW.s;return[w*Math.sin(lo)*h,-(v*VW.c+k*VW.s)*h]};
const poly=(pts,col)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=col;c.fill()};
const line=(pts,col,w=1.5)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};
const quad=(x,y,w,d,col,z=0)=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],col);
// lumière venant de la droite : face droite claire, face gauche dans l'ombre
const box=(x,y,w,d,z,h,top,left,right)=>{poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],left);poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],right);quad(x,y,w,d,top,z+h)};
const cast=(x,y,w,d,k)=>poly([P(x,y),P(x+w,y),P(x+w,y+d),P(x+w-k,y+d+k),P(x-k,y+d+k),P(x-k,y+k)],'#5a1f2438');
const oval=(x,y,r,z,col)=>{const[a,b]=P(x,y,z);c.beginPath();c.ellipse(a,b,r*45,r*22.5,0,0,7);c.fillStyle=col;c.fill()};
const cyl=(x,y,r,z,h,dark,light,top)=>{const[a,b]=P(x,y,z),q=r*45,s=r*22.5;
  for(const[col,from,to]of[[dark,-q,q],[light,q*.1,q]]){c.save();c.beginPath();c.rect(a+from,b-h-s,to-from,h+3*s);c.clip();c.beginPath();c.ellipse(a,b,q,s,0,0,Math.PI);c.lineTo(a-q,b-h);c.ellipse(a,b-h,q,s,0,Math.PI,0,true);c.closePath();c.fillStyle=col;c.fill();c.restore()}
  oval(x,y,r,z+h,top)};
const dome=(x,y,r,z,h,col,shade,lite)=>{const[a,b]=P(x,y,z),q=r*45,s=r*22.5,shape=()=>{c.beginPath();c.ellipse(a,b,q,s,0,0,Math.PI);c.ellipse(a,b,q,h,0,Math.PI,0)};
  shape();c.fillStyle=col;c.fill();c.save();shape();c.clip();c.beginPath();c.ellipse(a-q*.75,b,q*.9,h*1.3,0,0,7);c.fillStyle=shade;c.fill();c.restore();
  c.beginPath();c.ellipse(a+q*.4,b-h*.55,q*.16,h*.2,.6,0,7);c.fillStyle=lite;c.fill()};
// calque de nuit : chaque objet y efface ce qu'il cache, seules les fenêtres et les projecteurs allumés s'y dessinent
const NIGHT=document.createElement('canvas'),nx=NIGHT.getContext('2d');let LIT=0; // 0 : éteint, 1 : pleine lumière, moins si l'énergie manque
const glass=(pts,col)=>{if(!LIT)return poly(pts,col);c.globalCompositeOperation='source-over';
  const u=pts.reduce((s,p)=>s+p[0],0)/pts.length,v=pts.reduce((s,p)=>s+p[1],0)/pts.length;c.globalAlpha=.42*LIT;c.drawImage(LAMP,u-15,v-12,30,24);c.globalAlpha=1;
  poly(pts,LIT<1?'#d9ae5c':'#ffe9a6');c.globalCompositeOperation='destination-out'};
const winL=(x,y,z,w,h,col)=>glass([P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],col); // fenêtre, face gauche
const winR=(x,y,z,w,h,col)=>glass([P(x,y,z),P(x,y+w,z),P(x,y+w,z+h),P(x,y,z+h)],col); // fenêtre, face droite
const beam=(x,y,z,q,a)=>{if(!LIT)return;const[u,v]=P(x,y,z);c.globalCompositeOperation='source-over';c.globalAlpha=a*LIT;c.drawImage(LAMP,u-q,v-q*.7,q*2,q*1.4);c.globalAlpha=1;c.globalCompositeOperation='destination-out'}; // lumière diffuse
const spotlight=(x,y,u,v,z)=>{const[a,b]=P(x,y),h=b-6,[m,o]=P(u,v,z); // petit projecteur au ras du sol, tourné vers (u,v,z) : terne le jour, faisceau la nuit
  line([[a-2,b],[a,h+1],[a+2,b]],'#6b4a4c',.9);c.beginPath();c.arc(a,h,1.7,0,7);c.fillStyle='#75595a';c.fill();
  if(!LIT)return;c.globalCompositeOperation='source-over';
  const dx=m-a,dy=o-h,l=Math.hypot(dx,dy)||1,w=9,px=-dy/l*w,py=dx/l*w,g=c.createLinearGradient(a,h,m+dx*.35,o+dy*.35);g.addColorStop(0,'#fff0c4d0');g.addColorStop(.45,'#ffe0a066');g.addColorStop(1,'#ffd58a00');
  c.globalAlpha=LIT;c.beginPath();c.moveTo(a,h);c.lineTo(m+dx*.35+px*1.35,o+dy*.35+py*1.35);c.lineTo(m+dx*.35-px*1.35,o+dy*.35-py*1.35);c.closePath();c.fillStyle=g;c.fill();
  c.drawImage(LAMP,a-6,h-6,12,12);c.beginPath();c.arc(a,h,1.7,0,7);c.fillStyle='#fffbe8';c.fill();c.globalAlpha=1;c.globalCompositeOperation='destination-out'};
const puff=(x,y,z,t,col)=>{for(let i=0;i<3;i++){const p=(t*.35+i/3)%1,[a,b]=P(x,y,z+p*26);c.globalAlpha=(1-p)*.6;c.beginPath();c.arc(a-p*9,b,2.5+p*5,0,7);c.fillStyle=col;c.fill()}c.globalAlpha=1};

const gable=(x,y,w,d,h,k,wall,shade,[r1,r2,r3])=>{box(x,y,w,d,0,h,wall,shade,wall);const e=.045,m=y+d/2,q=h+k; // petit bâtiment à toit pointu
  poly([P(x+w,y,h),P(x+w,y+d,h),P(x+w,m,q)],wall);poly([P(x-e,y-e,h-1),P(x+w+e,y-e,h-1),P(x+w+e,m,q+1),P(x-e,m,q+1)],r3);poly([P(x-e,y+d+e,h-2),P(x+w+e,y+d+e,h-2),P(x+w+e,m,q+1),P(x-e,m,q+1)],r2);line([P(x-e,m,q+1),P(x+w+e,m,q+1)],r1,1.8)};
const ART={
 school(l,t){quad(.03,.03,.94,.94,'#ead2ad');quad(.03,.72,.94,.25,'#8cc968');quad(.4,.6,.16,.38,'#f4e3c6');cast(.08,.1,.84,.56,.14);const roof=['#8db8dd','#5b8fc4','#3d6796'],w='#fff6e6',h=l>1?25:14;
  gable(.08,.1,.8,.46,h,12,w,'#d9c4a8',roof);for(let f=0;f<(l>1?2:1);f++){for(const x of[.13,.26,.62,.75])winL(x,.56,4+f*11,.09,6,'#4fb6c9');winR(.88,.2,4+f*11,.1,6,'#7fd6e2');winR(.88,.38,4+f*11,.1,6,'#7fd6e2')}
  box(.38,.42,.2,.2,0,h+14,'#fff6e6','#d9c4a8','#fff6e6');winL(.43,.62,0,.1,10,'#b3402c');const[a,b]=P(.48,.62,h+5);c.beginPath();c.ellipse(a,b-1,3.4,3.8,0,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#5f5a66';c.lineWidth=1;c.stroke();line([[a,b-3.4],[a,b-1],[a+1.7,b-.4]],'#35202c',.9);
  const z=h+14,T=P(.48,.52,z+12);for(const[q,col]of[[[P(.36,.64,z),P(.6,.64,z),T],roof[1]],[[P(.6,.64,z),P(.6,.4,z),T],roof[0]]])poly(q,col);c.beginPath();c.arc(T[0],T[1]-1,1.6,0,7);c.fillStyle='#ffc53d';c.fill();
  for(let i=0;i<4;i++)quad(.66+(i%2)*.09,.8+(i/2|0)*.08,.075,.065,['#fff','#ffd97a','#f4b6cf','#bcdcff'][i],.5);
  if(l>1){const A=P(.1,.78),Z=P(.1,.78,24),f=Math.sin(t*3)*1.2;line([A,Z],'#8f96a1',1.5);poly([Z,[Z[0]+11,Z[1]+2.5+f],[Z[0],Z[1]+7]],'#e9634a')}
  if(l>2){const u=.2,v=.86,s=Math.sin(t*2.2)*4;line([P(u,v),P(u+.04,v,13),P(u+.08,v)],'#e9ab35',1.6);line([P(u+.2,v),P(u+.24,v,13),P(u+.28,v)],'#e9ab35',1.6);line([P(u+.04,v,13),P(u+.24,v,13)],'#e9ab35',1.6);const[m,n]=P(u+.14,v,13);line([[m-2,n],[m-2+s,n+9],[m+2+s,n+10],[m+2,n]],'#5f5a66',.9);line([[m-2.6+s,n+9],[m+2.6+s,n+10.4]],'#b3402c',1.8)}},
 clinic(l,t){quad(.03,.03,.94,.94,'#d8dde2');quad(.03,.8,.94,.17,'#8cc968');quad(.36,.7,.18,.28,'#f4f6f8');cast(.08,.1,.84,.6,.14);const h=l>1?28:16,g='#3fae84';
  box(.08,.1,.62,.6,0,h,'#f7fafb','#c3cdd2','#fff');box(.06,.08,.66,.64,h,2.500,'#e4ecef','#2d8a68',g);for(let f=0;f<(l>1?2:1);f++){for(const x of[.13,f?.36:9,.56])if(x<1)winL(x,.7,5+f*12,.1,6,'#4fb6c9');for(const y of[.2,.42])winR(.7,y,5+f*12,.13,6,'#7fd6e2')}
  winL(.35,.7,0,.15,11,'#2f7f78');poly([P(.32,.7,13),P(.53,.7,13),P(.53,.8,11),P(.32,.8,11)],g);
  box(.7,.36,.22,.34,0,12,'#f7fafb','#c3cdd2','#fff');winR(.92,.44,4,.16,5,'#ffd97a');
  const[a,b]=P(.39,.4,h+13);line([P(.39,.4,h+2),[a,b+6]],'#8f96a1',1.8);c.beginPath();c.arc(a,b,8,0,7);c.fillStyle='#fff';c.fill();const col=g;glass([[a-1.900,b-5.200],[a+1.900,b-5.200],[a+1.900,b+5.200],[a-1.900,b+5.200]],col);glass([[a-5.200,b-1.900],[a+5.200,b-1.900],[a+5.200,b+1.900],[a-5.200,b+1.900]],col);
  if(l>2){box(.14,.16,.2,.2,h+2.500,7,'#e4ecef','#9fb0b8','#c3cdd2');line([P(.24,.26,h+9),P(.24,.26,h+20)],'#5f5a66',1.3);const p=P(.24,.26,h+21);c.beginPath();c.arc(...p,1.9,0,7);c.fillStyle=Math.sin(t*4)>0?'#6fdc7a':'#2d8a68';c.fill();ART.tree(.84,.14,9,5.500,t)}
  for(const[x,y]of[[.12,.88],[.24,.92],[.7,.88],[.84,.92]]){const[m,n]=P(x,y,2);c.beginPath();c.arc(m,n,3,0,7);c.fillStyle='#4f9a3f';c.fill();c.beginPath();c.arc(m+.8,n-1,1.6,0,7);c.fillStyle='#8cc968';c.fill()}},
 loot(l,t){oval(.5,.5,.27,0,'#7a3428');oval(.52,.53,.2,-1,'#4a2028');const[a,b]=P(.5,.52,3);poly([[a-7,b+2],[a-4,b-6],[a+1,b-1],[a,b+5]],'#566474');poly([[a-4,b-6],[a+4,b-7],[a+8,b],[a+1,b-1]],'#e4edf3');poly([[a+1,b-1],[a+8,b],[a+5,b+5],[a,b+5]],'#93a1af');
  const k=(t*.6+l.x*.3)%1,q=Math.sin(Math.min(1,k*2.5)*Math.PI)*4;if(q>.2){const x=a+3,y=b-6;poly([[x,y-q*1.5],[x+q*.3,y-q*.3],[x+q*1.5,y],[x+q*.3,y+q*.3],[x,y+q*1.5],[x-q*.3,y+q*.3],[x-q*1.5,y],[x-q*.3,y-q*.3]],'#fff')}},
 fall(m,t){const k=(m.t-t)/.9;if(k>0&&k<1){const[a,b]=P(m.x+.5,m.y+.5),x=a+k*190,y=b-k*330,g=c.createLinearGradient(x,y,x+75,y-130);g.addColorStop(0,'#fff3c4');g.addColorStop(.3,'#ff9a3ccc');g.addColorStop(1,'#ff5a2a00');c.beginPath();c.moveTo(x-5.5,y+1);c.lineTo(x+75,y-130);c.lineTo(x+6,y+3);c.closePath();c.fillStyle=g;c.fill();c.beginPath();c.arc(x,y,6,0,7);c.fillStyle='#fff3c4';c.fill()}
  else if(k<=0&&k>-.8){const q=-k/.8,[a,b]=P(m.x+.5,m.y+.5);c.globalAlpha=1-q;c.beginPath();c.ellipse(a,b,10+q*24,5+q*12,0,0,7);c.strokeStyle='#ffe0a8';c.lineWidth=3*(1-q)+.5;c.stroke();for(let i=0;i<7;i++){const w=i*.9;c.beginPath();c.arc(a+Math.cos(w)*q*22,b+Math.sin(w)*q*9-Math.sin(q*3.1)*14,3+q*4,0,7);c.fillStyle='#d99a72';c.fill()}c.globalAlpha=1}},
 station(l,t){quad(.03,.03,.94,.94,'#cfd6dc');quad(.1,.78,.8,.16,'#8cc968');cast(.1,.12,.8,.6,.16);box(.1,.14,.56,.54,0,15,'#f4f7f9','#bcc8d0','#fff');box(.08,.12,.6,.58,15,2.5,'#e2eaef','#1c7fb0','#3f9ccb');for(const x of[.16,.4])winL(x,.68,5,.16,6,'#4fb6c9');winR(.66,.28,4,.22,6,'#ffd97a');
  const m=P(.76,.36),h=P(.76,.36,62);for(const[x,y]of[[.66,.5],[.9,.42],[.76,.22]])line([P(x,y),P(.76,.36,30)],'#8f9aa5',1.4);line([m,h],'#dfe5ea',2.6);line([P(.76,.36,20),P(.76,.36,44)],'#d9583c',2.6);
  for(let i=0;i<3;i++){const a=t*2.4+i*2.094,u=h[0]+Math.cos(a)*9,v=h[1]+Math.sin(a)*3.6;line([h,[u,v]],'#7d8894',1.3);c.beginPath();c.arc(u,v,2.6,0,7);c.fillStyle='#3f9ccb';c.fill()}
  const d=P(.36,.4,27),w=Math.cos(t*.5)*.5;line([P(.36,.4,17),d],'#8f9aa5',2.4);c.save();c.translate(d[0],d[1]-4);c.rotate(-.5+w*.4);c.beginPath();c.ellipse(0,0,10,5.5,0,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#b7c2cb';c.lineWidth=1.4;c.stroke();line([[0,0],[0,-8]],'#7d8894',1.3);c.beginPath();c.arc(0,-8,1.8,0,7);c.fillStyle='#d9583c';c.fill();c.restore();c.beginPath();c.arc(h[0],h[1]-3,2,0,7);c.fillStyle=Math.sin(t*4)>0?'#ff6a4a':'#a8412c';c.fill()},
 party(t){quad(.05,.05,.9,.9,'#ffffff22');const A=[P(.05,.05,30),P(.95,.05,30),P(.95,.95,30),P(.05,.95,30)];[[.05,.05],[.95,.05],[.95,.95],[.05,.95]].forEach((p,i)=>line([P(...p),A[i]],'#8a5530',1.6));
  oval(.5,.5,.2,0,'#5a1f2433');cyl(.5,.5,.17,0,8,'#d9c4a8','#fff6e6','#fff');cyl(.5,.5,.08,8,5,'#e8a0b8','#f8cbd8','#fff0f4');const[u,v]=P(.5,.5,13);line([[u,v],[u,v-4]],'#5b8fc4',1.3);c.beginPath();c.arc(u,v-5.5+Math.sin(t*9)*.4,1.5,0,7);c.fillStyle='#ffb03a';c.fill();
  A.forEach((p,i)=>{const q=A[(i+1)%4];c.beginPath();c.moveTo(...p);c.quadraticCurveTo((p[0]+q[0])/2,(p[1]+q[1])/2+10,...q);c.strokeStyle='#5f5a66';c.lineWidth=.9;c.stroke();for(let n=1;n<6;n++){const k=n/6,x=p[0]+(q[0]-p[0])*k,y=p[1]+(q[1]-p[1])*k+20*k*(1-k);poly([[x-2.4,y],[x+2.4,y],[x,y+5]],['#ffd97a','#ff8d6b','#8fd3d6','#f4b6cf'][(n+i)%4])}});
  for(let i=0;i<10;i++){const k=(t*.35+i*.137)%1,x=u+Math.sin(i*2.3+t)*24;c.globalAlpha=1-k*.6;c.fillStyle=['#ffd97a','#ff8d6b','#8fd3d6','#f4b6cf'][i%4];c.fillRect(x,v-34+k*40,2.2,2.2)}c.globalAlpha=1;beam(.5,.5,10,30,.7)},
 wreck(e,t){const go=e.go||0,mend=e.how==='mend',z=e.t<4?240*(1-e.t/4)**2:mend&&go>1.5?((go-1.5)/3.5)**2*320:0,fade=e.how==='host'?Math.max(0,1-go/4):Math.min(1,(330-z)/60);c.globalAlpha=Math.max(.1,1-z/240)*fade;oval(.5,.5,.3,0,'#2b1a2466');c.globalAlpha=fade;
  const[a,b]=P(.5,.5,z+4),F2=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))};c.save();c.translate(a,b);c.scale(.62,.62);c.rotate(mend?.22*Math.max(0,1-go):.22+(e.t<4?Math.sin(e.t*9)*.06:0));
  if(z>1)F2(`M-8-2Q0 ${16+Math.sin(e.t*40+go*40)*5} 8-2z`,'#ff9a2e');
  F2('M-14-20-26 6h9l6-12z','#3d6796');F2('M14-20 26 6h-9l-6-12z','#8db8dd');F2('M0-66Q18-48 17-24 17-8 12-2h-24q-5-6-5-22 0-26 17-42z','#eef1f4');F2('M0-66Q-17-48-17-24-17-8-12-2h7q-9-32 5-64z','#b7bfca');F2('M0-66q8 8 12 18h-24q4-10 12-18z','#5b8fc4');
  c.beginPath();c.arc(1,-34,7,0,7);c.fillStyle='#35202c';c.fill();c.beginPath();c.arc(1,-34,5,0,7);c.fillStyle='#ffd97a';c.fill();if(!mend){F2('M6-22l7 3-2 7-6-2z','#5a4a50');line([[-12,-20],[-6,-15],[-10,-11]],'#5f5a66',1.6)}c.restore();
  if(t&&!mend&&e.t>3){c.save();puff(.6,.42,24,t,'#6d5a60');puff(.62,.42,24,t+1.5,'#8b7a80');c.restore()}c.globalAlpha=1},
 solar(l,t){cast(.12,.2,.76,.6,.12);const n=l,w=.8/n;
  for(let i=0;i<n;i++){const x=.1+i*w,h=l>1?22:19;line([P(x+w/2,.5,0),P(x+w/2,.5,12)],'#8b7f88',3);
   const q=[P(x,.86,6),P(x+w-.05,.86,6),P(x+w-.05,.2,h),P(x,.2,h)];poly(q.map(([a,b])=>[a,b+2.5]),'#dfe6ea');poly(q,l>2?'#1d56b8':'#2465a8');
   const m=(u,v)=>P(x+(w-.05)*u,.86-.66*v,6+(h-6)*v);poly([m(.55,0),m(1,0),m(1,1),m(.8,1)],'#4b93d6');
   for(const v of[.33,.66])line([m(0,v),m(1,v)],'#bfe0f5',1);line([m(.5,0),m(.5,1)],'#bfe0f5',1)}
  if(l>2)box(.42,.86,.16,.1,0,7,'#fff','#c9ced6','#eef1f4')},
 mine(l,t){cast(.15,.15,.7,.7,.2);oval(.5,.52,.4,0,'#6d2f35');oval(.52,.55,.29,-2,'#43202b');
  if(l>1){box(.08,.1,.34,.3,0,17,'#f2b134','#b9731c','#e09a26');winL(.14,.4,5,.12,6,'#4a2b33')}
  if(l>2){cyl(.8,.22,.14,0,25,'#8d949f','#cdd3da','#e9edf0');winR(.42,.18,5,.12,6,'#ffe08a')}
  const top=l>1?42:36,A=P(.55,.5,top);for(const[p,col]of[[[.3,.55],'#7c858f'],[[.6,.8],'#7c858f'],[[.82,.5],'#d5dbe0']])line([P(...p),A],col,3);
  line([P(.42,.52,top/2),P(.58,.65,top/2),P(.69,.5,top/2)],'#9aa3ac',2);
  const s=Math.sin(t*3)*4;line([A,P(.55,.55,8+s)],'#35202c',1.6);const[a,b]=P(.55,.55,6+s);c.fillStyle='#e8a02c';c.fillRect(a-4,b-3,8,7);
  c.beginPath();c.arc(...A,3.6,0,7);c.fillStyle='#e34f3a';c.fill();
  poly([P(.74,.94),P(.98,.72),P(.86,.83,11)],'#566474');poly([P(.86,.83,11),P(.98,.72),P(.9,.93)],'#c9d5de');
  beam(.52,.58,1,27,.5);spotlight(.06,.9,.5,.55,13);spotlight(.97,.42,.58,.52,15);
  if(t)puff(l>2?.8:.25,.22,l>2?28:18,t,'#7b5a63')},
 drill(l,t){cast(.2,.2,.6,.6,.2);oval(.45,.55,.33,0,'#6fb6d6');oval(.45,.55,.17,0,'#2f7396');
  for(let i=0;i<l;i++)cyl(.82-i*.27,.17,.12,0,15+l*3,'#2a7fa8','#66bfe0','#a9e2f2');
  const A=P(.45,.55,38);for(const[x,y,col]of[[.17,.58,'#8a939e'],[.48,.86,'#8a939e'],[.74,.5,'#dce2e7']])line([P(x,y),A],col,3);
  const[a,b]=P(.45,.55,0),s=(t*9)%6;line([[a,b],[a,b-34]],'#5b6470',4.5);for(let z=4;z<30;z+=6)line([[a-4,b-z-s+2],[a+4,b-z-s-1]],'#f4f7f9',2);
  box(.36,.46,.18,.18,34,8,'#ff8d6b','#b3402c','#e9634a');beam(.47,.58,1,27,.5);spotlight(.06,.92,.42,.58,13);spotlight(.95,.72,.5,.55,15)},
 green(l,t){cast(.1,.1,.8,.8,.16);const n=l>2?2:1,h=l>1?17:12;box(.08,.08,.84,.84,0,4,'#e9edf0','#a9b0ba','#d8dde2');quad(.13,.13,.74,.74,'#6b3f2c',4);
  for(let r=0;r<3;r++)for(let i=0;i<4;i++){const[a,b]=P(.23+i*.18,.24+r*.25,5+Math.sin(t*1.5+i+r)*.4);c.beginPath();c.arc(a,b-3,4+l*.6,0,7);c.fillStyle=(i+r)%2?'#3f9a46':'#66bb52';c.fill();if(l>1&&(i+r)%3===0){c.beginPath();c.arc(a+1,b-4,1.7,0,7);c.fillStyle='#e8402f';c.fill()}}
  for(let k=0;k<n;k++){const y=.1+k*.4,d=.8/n,m=y+d/2,x=.1,e=.9;
   poly([P(x,y,h+4),P(e,y,h+4),P(e,m,h+15),P(x,m,h+15)],'#c9f3ee66');poly([P(x,y+d,h+4),P(e,y+d,h+4),P(e,m,h+15),P(x,m,h+15)],'#a5e3e070');
   if(k===n-1)poly([P(x,y+d,4),P(e,y+d,4),P(e,y+d,h+4),P(x,y+d,h+4)],'#8fd3d655');poly([P(e,y,4),P(e,y+d,4),P(e,y+d,h+4),P(e,m,h+15),P(e,y,h+4)],'#e4fffb70');
   line([P(x,m,h+15),P(e,m,h+15)],'#fff',2);for(const i of[0,.33,.66,1])line([P(x+(e-x)*i,y+d,k===n-1?4:h+4),P(x+(e-x)*i,y+d,h+4),P(x+(e-x)*i,m,h+15)],'#ffffffcc',1.3);line([P(e,y+d,h+4),P(e,m,h+15),P(e,y,h+4),P(e,y,4)],'#fff',1.5)}beam(.5,.5,9,34,.85);beam(.5,.6,6,18,.6)},
 kiln(l,t,b){cast(.1,.1,.8,.8,.2);const h=15+l*3;box(.1,.12,.56,.66,0,h,'#d98a5a','#7d3a2e','#b85c40');
  poly([P(.1,.12,h),P(.66,.12,h),P(.66,.45,h+11),P(.1,.45,h+11)],'#8f98a5');poly([P(.1,.78,h),P(.66,.78,h),P(.66,.45,h+11),P(.1,.45,h+11)],'#69727f');poly([P(.66,.12,h),P(.66,.78,h),P(.66,.45,h+11)],'#b85c40');
  winL(.2,.78,0,.26,11,'#4a1f22');winL(.24,.78,1,.18,7+Math.sin(t*6),'#ff9a2e');winL(.29,.78,1,.08,4,'#ffe08a');winR(.66,.3,6,.2,7,'#ffb347');
  for(let i=0;i<Math.min(2,l);i++){cyl(.24+i*.26,.26,.075,h,22,'#8f3f31','#d4775a','#4a1f22')}if(t)puff(.24,.26,h+24,t,'#d8b9a8');
  for(let i=0;i<l+1;i++){const x=.94-i*.07;poly([P(x,.3,0),P(x,.62,0),P(x,.62,15),P(x,.3,15)],i%2?'#8fdcaecc':'#cdf5dccc');line([P(x,.3,15),P(x,.62,15),P(x,.62,0)],'#fff',1)}
  const q=b?Math.min(1,(b.s??6)/full(b)):.8;if(q>.03){const w=.07+q*.1;oval(.82,.88,w,0,'#c98f4e');poly([P(.82-w*.8,.88+w*.4),P(.82,.88+w*.7),P(.82,.88,5+q*10)],'#d99f55');poly([P(.82,.88+w*.7),P(.82+w*.8,.88-w*.4),P(.82,.88,5+q*10)],'#f7d294')}if(l>2){box(.72,.08,.2,.2,0,26,'#cdf5dc','#4fa878','#8fdcae');line([P(.72,.28,13),P(.92,.28,13),P(.92,.08,13)],'#fff',1.3)}},
 module(l,t,b){if(l>3)return ART.house(b,t);const one=(x,y,w,d,f)=>{box(x,y,w,d,0,4,'#8d8790','#5f5a66','#77717d');for(let i=0;i<f;i++){const z=4+i*13;box(x+.03,y+.03,w-.06,d-.06,z,12,'#fff','#c3c8d2','#f2f4f6');winL(x+.12,y+d-.03,z+4,w*.26,5,'#4fb6c9');winL(x+w*.6,y+d-.03,z+4,w*.22,5,'#ffd97a');winR(x+w-.03,y+d*.3,z+4,d*.35,5,'#7fd6e2')}
   const z=4+f*13;box(x+.06,y+.06,w-.12,d-.12,z-1,4,'#ff8d6b','#b3402c','#e9634a')};
  cast(.12,.12,.76,.76,.16+l*.05);
  if(l===1)one(.18,.18,.64,.64,1);if(l===2)one(.14,.14,.72,.72,2);
  if(l===3){one(.08,.08,.46,.84,3);one(.55,.36,.38,.56,2);line([P(.3,.3,46),P(.3,.3,60)],'#5f5a66',1.5);c.beginPath();c.arc(...P(.3,.3,61),2,0,7);c.fillStyle=Math.sin(t*4)>0?'#ff5340':'#8b2d24';c.fill()}},
 house(b,t){const v=b?(b.x*3+b.y*5)%4:0,[r1,r2,r3]=[['#ff8d6b','#e9634a','#b3402c'],['#8db8dd','#5b8fc4','#3d6796'],['#ffd06a','#e9ab35','#b67c1d'],['#93cf9a','#5fa36a','#3f7a4c']][v],wall=['#fff6e6','#fff','#fdeee2','#f6f7ee'][v];
  quad(.03,.03,.94,.94,'#7ab957');quad(.03,.03,.94,.94,'#8cc96855');quad(.3,.62,.13,.35,'#ead2ad');quad(.43,.86,.4,.11,'#ead2ad');cast(.1,.12,.8,.7,.12);
  const home=(x,y,w,d,h,k)=>gable(x,y,w,d,h,k,wall,'#cdbfb4',[r1,r2,r3]);
  home(.12,.1,.46,.5,25,13);winL(.18,.6,15,.11,6,'#4fb6c9');winL(.4,.6,15,.11,6,'#ffd97a');winL(.18,.6,4,.11,6,'#7fd6e2');poly([P(.33,.6,0),P(.45,.6,0),P(.45,.6,10),P(.33,.6,10)],r3);
  winR(.58,.2,16,.12,6,'#7fd6e2');box(.2,.2,.07,.07,32,11,'#d9a88a','#8f5b45','#b97c60');if(t)puff(.23,.23,44,t*.7,'#f4e9e0');
  home(.56,.4,.34,.38,12,9);winL(.63,.78,4,.17,5,'#ffd97a');winR(.9,.5,4,.17,5,'#7fd6e2');
  for(const[x,y,q]of[[.12,.76,4],[.2,.84,3.2],[.1,.9,3.4],[.92,.88,3.6]]){const[a,o]=P(x,y,2);c.beginPath();c.arc(a,o,q,0,7);c.fillStyle='#4f9a3f';c.fill();c.beginPath();c.arc(a+1,o-1.2,q*.55,0,7);c.fillStyle='#8cc968';c.fill()}
  for(const[x,y,col]of[[.18,.93,'#fff'],[.24,.95,'#ffe08a'],[.52,.82,'#f4b6cf'],[.6,.83,'#fff'],[.88,.95,'#ffe08a']])oval(x,y,.028,2,col)},
 tree(x,y,h,q,t){const[a,b]=P(x,y),w=Math.sin(t*1.2+x*9)*.7;c.beginPath();c.ellipse(a-2,b+1,q*1.1,q*.5,0,0,7);c.fillStyle='#2f1f2438';c.fill();line([[a,b],[a+w*.4,b-h]],'#6b4a34',2.4);for(const[i,j,s,col]of[[-.5,0,.85,'#3f7d35'],[.5,-.1,.85,'#5a9d44'],[0,-.75,.95,'#5a9d44'],[.25,-1,.5,'#8cc968']]){c.beginPath();c.arc(a+i*q+w,b-h+j*q,s*q,0,7);c.fillStyle=col;c.fill()}},
 pine(v,g,cut){ // un coin de forêt : l'arbre à couper (ou sa souche et sa pousse) entre deux voisins qui restent
  ART.fir(.2+v*.2,.16,v,.62);ART.trunk(v,g,cut);ART.fir(.78,.52+v*.2,1-v,.55);ART.fir(.24,.84-v*.1,(v+.4)%1,.5)},
 trunk(v,g,cut){const s=.1+g*.72,x=.25+v*.6,y=1-x;
  if(cut){const[m,n]=P(x-.1,y);c.beginPath();c.ellipse(m,n,3.6,1.9,0,0,7);c.fillStyle='#6b4a34';c.fill();c.fillRect(m-3.6,n-3,7.2,3);c.beginPath();c.ellipse(m,n-3,3.6,1.9,0,0,7);c.fillStyle='#e8bd86';c.fill();c.beginPath();c.ellipse(m,n-3,1.7,.9,0,0,7);c.fillStyle='#c98f4e';c.fill();if(!g)return}
  ART.fir(x+(cut?.1:0),y,v,s)},
 fir(x,y,v,s){const[a,b]=P(x,y);c.save();c.translate(a,b);c.scale(s,s);c.beginPath();c.ellipse(-2,1,10,4.5,0,0,7);c.fillStyle='#2f1f2438';c.fill();line([[0,0],[0,-10]],'#6b4a34',3.4);const lo=['#2f6d3b','#37753a','#3f7d35'][v*3|0],hi=['#4c9150','#559a4c','#5f9f48'][v*3|0];
  for(const[y,w,h]of[[-7,12,15],[-17,9.5,14],[-27,6.5,13]]){c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(0,y+5,w,y);c.lineTo(0,y-h);c.closePath();c.fillStyle=lo;c.fill();c.beginPath();c.moveTo(1,y+2.4);c.quadraticCurveTo(w*.6,y+2,w,y);c.lineTo(0,y-h);c.closePath();c.fillStyle=hi;c.fill()}c.restore()},
 saw(l,t,b){quad(.03,.03,.94,.94,'#b99564');cast(.08,.1,.6,.56,.16);const h=12+l*3;gable(.08,.1,.58,.5,h,11,'#d9a066','#8f5b2e',['#6fa35a','#4f8a44','#35683a']);
  for(let i=1;i<5;i++)line([P(.08,.6,i*h/5),P(.66,.6,i*h/5)],'#7d4d26',.8);winL(.14,.6,0,.18,10,'#4a2c22');winL(.42,.6,5,.14,6,'#ffd97a');winR(.66,.24,5,.18,6,'#7fd6e2');
  const[m,n]=P(.82,.5,9),q=t?t*9:0;box(.7,.36,.24,.28,0,6,'#aeb5bf','#5f5a66','#8f96a1');c.beginPath();for(let i=0;i<20;i++){const a=i*.314+q,r=i%2?7.5:6;c.lineTo(m+Math.cos(a)*r,n+Math.sin(a)*r*.95)}c.closePath();c.fillStyle='#dfe7ee';c.fill();c.beginPath();c.arc(m,n,1.8,0,7);c.fillStyle='#b3402c';c.fill();
  const log=(x,y,z)=>{const A=P(x,y,z),Z=P(x+.3,y,z);line([A,Z],'#8a5530',5.4);line([[A[0],A[1]-1.2],[Z[0],Z[1]-1.2]],'#a86f3c',2.4);c.beginPath();c.arc(...Z,2.7,0,7);c.fillStyle='#e8bd86';c.fill();c.beginPath();c.arc(...Z,1.2,0,7);c.strokeStyle='#b07a45';c.lineWidth=.7;c.stroke()};
  log(.14,.74,2.5);log(.14,.84,2.5);if(l>1){log(.14,.79,7);log(.5,.8,2.5)}if(l>2){log(.5,.9,2.5);log(.5,.85,7)}if(t)for(let i=0;i<4;i++){const k=(t*1.7+i/4)%1;c.globalAlpha=1-k;c.beginPath();c.arc(m+5+k*9,n+2-Math.sin(k*3)*5+k*6,1,0,7);c.fillStyle='#f3d9a8';c.fill()}c.globalAlpha=1;beam(.4,.66,6,22,.6)},
 plaza(l,t,b,part){const on=p=>!part||part===p; // place du village, 2 × 2 cases : sol, lampes, fontaine, étals
  if(on('sol')){quad(.04,.04,1.92,1.92,'#a8927c');quad(.08,.08,1.84,1.84,'#dccbb2');for(let y=0;y<8;y++)for(let x=0;x<8;x++)quad(.1+x*.226,.1+y*.226,.2,.2,['#e9dcc6','#dfcfb6','#e4d5bd','#d6c4a8'][(x*3+y*5+x*y)%4]);
   for(const[r,col]of[[.56,'#b98d68'],[.5,'#efe3cf']])oval(1,1,r,0,col);if(l<2){oval(1,1,.3,0,'#c9a27c');oval(1,1,.24,0,'#e9dcc6');for(let i=0;i<8;i++)line([P(1,1),P(1+Math.cos(i*.785)*.23,1+Math.sin(i*.785)*.23)],'#c9a27c',1.4)}
   for(const[x,y]of[[.14,.14],[1.7,.14],[.14,1.7],[1.7,1.7]]){box(x,y,.16,.16,0,5,'#6b4a34','#7d5130','#b07a45');const[m,n]=P(x+.08,y+.08,8);for(const[i,j,s,col]of[[-2.5,0,3.6,'#4f9a3f'],[2.5,0,3.6,'#5fa84a'],[0,-3,3.8,'#7ab957']]){c.beginPath();c.arc(m+i,n+j,s,0,7);c.fillStyle=col;c.fill()}}
   if(l<3){ART.bench(.9,.24);ART.bench(.3,.95)}}
  if(on('lampes'))for(const[x,y]of[[.45,.12],[1.55,.12],[.12,1.1],[1.88,1.1],[1.1,1.88]]){line([P(x,y),P(x,y,21)],'#4a4048',1.6);const[m,n]=P(x,y,23);glass([[m-2.4,n-2.5],[m+2.4,n-2.5],[m+1.8,n+2.5],[m-1.8,n+2.5]],'#ffe9b0');line([[m-3,n-3],[m+3,n-3]],'#4a4048',1.5)}
  if(l>1&&on('eau')){oval(1,1,.36,1,'#8f96a1');cyl(1,1,.34,0,6,'#aeb5bf','#dfe3e8','#eef1f4');oval(1,1,.29,6,'#58b0d8');cyl(1,1,.06,6,11,'#aeb5bf','#eef1f4','#fff');oval(1,1,.15,17,'#dfe3e8');oval(1,1,.12,18,'#7cc6e4');const[m,n]=P(1,1,24);for(let i=0;i<14;i++){const p=((t||.3)*.8+i/14*3)%1,a=i*.449;c.globalAlpha=1-p*.6;c.beginPath();c.arc(m+Math.cos(a)*p*12,n+Math.sin(a)*p*5+p*p*20-p*8,1.25,0,7);c.fillStyle='#e6f8ff';c.fill()}c.globalAlpha=1;beam(1,1,8,34,.7)}
  [[.34,.12,'#e34f3a'],[1.06,.12,'#f0a92e'],[.12,.62,'#3f9ccb']].forEach(([x,y,col],i)=>{if(l<3||!on('etal'+i))return;const w=i<2?.52:.3,d=i<2?.3:.52;cast(x,y,w,d,.06);box(x,y,w,d,0,7,'#d9a066','#8f5b2e','#bd8348');for(let k=0;k<6;k++){const[m,n]=i<2?P(x+.07+k*.076,y+d*.62,9):P(x+w*.62,y+.07+k*.076,9);c.beginPath();c.arc(m,n,2,0,7);c.fillStyle=['#e8402f','#ffb03a','#6dbb4e','#f4d35e','#b36bc9','#ff8d6b'][(k+i*2)%6];c.fill()}
   for(const[u,v]of[[0,0],[w,0],[0,d],[w,d]])line([P(x+u,y+v,6),P(x+u,y+v,22)],'#8a5530',1.2);const n=6;for(let k=0;k<n;k++){const f=k%2?'#fff':col;if(i<2){const a=x-.03+k*(w+.06)/n,e=(w+.06)/n;poly([P(a,y-.03,26),P(a+e,y-.03,26),P(a+e,y+d+.06,20),P(a,y+d+.06,20)],f);poly([P(a,y+d+.06,20),P(a+e,y+d+.06,20),P(a+e,y+d+.06,17),P(a,y+d+.06,17)],f)}else{const a=y-.03+k*(d+.06)/n,e=(d+.06)/n;poly([P(x-.03,a,26),P(x-.03,a+e,26),P(x+w+.06,a+e,20),P(x+w+.06,a,20)],f);poly([P(x+w+.06,a,20),P(x+w+.06,a+e,20),P(x+w+.06,a+e,17),P(x+w+.06,a,17)],f)}}})},
 bench(x,y){box(x,y,.2,.07,3,1.5,'#d9a066','#8f5b2e','#bd8348');line([P(x+.02,y+.07),P(x+.02,y+.07,3)],'#5f5a66',1.2);line([P(x+.18,y+.07),P(x+.18,y+.07,3)],'#5f5a66',1.2)},
 park(l,t){quad(.02,.02,.96,.96,'#5f9f48');quad(.05,.05,.9,.9,'#7ab957');quad(.42,.05,.16,.9,'#ead2ad');quad(.05,.42,.9,.16,'#ead2ad');oval(.5,.5,.24,0,'#ead2ad');
  ART.tree(.2,.2,13,7,t);if(l>2)ART.tree(.8,.16,11,6,t+1);
  if(l>1){oval(.5,.5,.2,2,'#c3c8d2');oval(.5,.5,.16,3,'#58b0d8');cyl(.5,.5,.045,3,7,'#aeb5bf','#eef1f4','#fff');const[a,b]=P(.5,.5,11);if(t)for(let i=0;i<8;i++){const p=(t*.8+i/8)%1,q=i*.785;c.globalAlpha=1-p*.7;c.beginPath();c.arc(a+Math.cos(q)*p*7,b+Math.sin(q)*p*3.4+p*p*12-p*7,1.1,0,7);c.fillStyle='#dff6ff';c.fill()}c.globalAlpha=1}
  else{oval(.5,.5,.13,1,'#5b3a2a');for(let i=0;i<7;i++)oval(.5+Math.cos(i*.9)*.075,.5+Math.sin(i*.9)*.075,.03,3,['#f4b6cf','#ffe08a','#fff'][i%3])}
  for(let i=0;i<6;i++)oval(.66+(i%3)*.09,.68+(i/3|0)*.09,.03,2,['#f4b6cf','#ffe08a','#fff'][i%3]);
  ART.bench(.68,.33);if(l>1)ART.bench(.12,.66);ART.tree(.2,.86,10,5.5,t+2);
  if(l>2){const A=P(.08,.6,20),Z=P(.92,.6,20);for(const x of[.08,.92])line([P(x,.6),P(x,.6,20)],'#8a5530',1.6);c.beginPath();c.moveTo(...A);c.quadraticCurveTo((A[0]+Z[0])/2,(A[1]+Z[1])/2+9,...Z);c.strokeStyle='#5f5a66';c.lineWidth=1;c.stroke();for(let i=1;i<6;i++){const k=i/6,x=A[0]+(Z[0]-A[0])*k,y=A[1]+(Z[1]-A[1])*k+18*k*(1-k)+2;glass([[x-1.6,y],[x+1.6,y],[x+1.6,y+3],[x-1.6,y+3]],['#ffd97a','#ff8d6b','#8fd3d6'][i%3])}}
  beam(.5,.5,4,26,.55)},
 site(b,t){ // chantier : l'échafaudage monte, le nouveau bâtiment remplace l'ancien de bas en haut, puis tout se démonte
  const p=b.site.t/b.site.d,H=SCAF(b),z=(H+8)*ease(.3,.85,p),cut=40-z*(48+H)/(H+8),part=(l,y,h)=>{c.save();c.beginPath();c.rect(-60,y,120,h);c.clip();ART[b.t](l,t,b);c.restore()};
  if(z<=0)ART[b.t](b.l,t,b);else{part(b.l,-140,cut+140);part(b.l+1,cut,60)}
  ART.posts(p,H,t)},
 posts(p,H,t){const h=(H+4)*Math.min(ease(0,.22,p),1-ease(.9,1,p)),w='#c98f4e',d='#94602f';if(h<2)return;
  const posts=[[.03,1],[.35,1],[.68,1],[1,1],[1,.68],[1,.35],[1,.03]];for(const[x,y]of posts)line([P(x,y),P(x,y,h)],y<1?w:d,1.7);
  for(let q=11;q<h+1;q+=12){line([P(.03,1,q),P(1,1,q)],d,2.6);line([P(1,1,q),P(1,.03,q)],w,2.6);line([P(.03,1,q+5),P(1,1,q+5),P(1,.03,q+5)],'#e8bd86',.9)}
  for(let q=0;q+11<h;q+=12){const i=q/12%2;line([P(.03+i*.32,1,q),P(.35+i*.33,1,q+11)],d,1);line([P(1,.68-i*.33,q),P(1,.35-i*.32,q+11)],w,1)}
  if(t&&p<.92)for(let i=0;i<2;i++){const k=(t*.7+i*.5)%1,[a,o]=P(.15+i*.6,1.02,2);c.globalAlpha=(1-k)*.45;c.beginPath();c.arc(a+k*6,o-k*9,2+k*4,0,7);c.fillStyle='#ecd2b4';c.fill();c.globalAlpha=1}},
 shop(l,t){cast(.1,.1,.8,.8,.2);box(.1,.1,.62,.62,0,16+l*6,'#ffe3b3','#b8843f','#efbb6c');const h=16+l*6;
  winL(.18,.72,3,.18,11,'#5a3040');winR(.72,.2,5,.4,9,'#7fd6e2');
  for(let i=0;i<5;i++)poly([P(.1+i*.124,.72,17),P(.224+i*.124,.72,17),P(.224+i*.124,.9,11),P(.1+i*.124,.9,11)],i%2?'#fff':'#e34f3a');
  if(l>1){box(.18,.18,.42,.42,h,11,'#e34f3a','#8f2b20','#cf4633');for(const x of[.24,.42])winL(x,.6,h+3,.1,5,'#ffd97a')}
  if(l>2){const z=h+11,[a,b]=P(.39,.39,z);line([[a,b],[a,b-14]],'#5f5a66',2);c.beginPath();c.arc(a,b-20,8,0,7);c.fillStyle='#ffc53d';c.fill();c.beginPath();c.arc(a,b-20,4.5,0,7);c.strokeStyle='#b9731c';c.lineWidth=1.8;c.stroke()}
  box(.78,.5,.16,.16,0,8,'#d9a066','#8f5b2e','#bd8348');box(.76,.72,.18,.18,0,10,'#d3dde4','#6c7988','#a3b0bc');if(l>1)box(.8,.3,.14,.14,0,9,'#d9a066','#8f5b2e','#bd8348')},
 base(l,t){cast(.2,.2,1.6,1.6,.25);box(.08,.08,1.84,1.84,0,4,'#d9dde2','#8f96a1','#b9c0c9');quad(.2,.2,1.6,1.6,'#c8cdd4',4);
  for(const[x,y]of[[.2,.2],[1.62,.2],[.2,1.62],[1.62,1.62]])quad(x,y,.18,.18,'#ffc53d',4.2);
  box(.3,.75,.5,.5,4,15,'#fff','#c3c8d2','#f2f4f6');box(.75,.3,.5,.5,4,15,'#fff','#c3c8d2','#f2f4f6');
  cyl(1,1,.5,4,15,'#c3c8d2','#f5f7f8','#fff');dome(1,1,.44,19,31,'#7fd6e2','#3f9fb4','#ffffffcc');
  const[a,b]=P(1,1,19);c.beginPath();c.ellipse(a,b,20,9,0,Math.PI*.05,Math.PI*.95);c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();c.beginPath();c.ellipse(a,b,9,30,0,Math.PI,0);c.strokeStyle='#ffffff99';c.lineWidth=1.3;c.stroke();
  const[p,q]=P(1,1,4);for(const o of[-14,-5,9])glass([[p+o,q+1],[p+o+7,q+1],[p+o+7,q+7],[p+o,q+7]],o>0?'#ffd97a':'#4fb6c9');
  box(1.3,.95,.42,.5,4,10,'#ff8d6b','#b3402c','#e9634a');winL(1.42,1.45,4,.18,8,'#5a2430');
  line([P(.5,.95,19),P(.5,.95,52)],'#77717d',2);const[m,n]=P(.5,.95,52);c.beginPath();c.ellipse(m,n,8,4,-.6+Math.sin(t*.6)*.4,0,7);c.fillStyle='#f2f4f6';c.fill();c.beginPath();c.arc(m,n-6,2,0,7);c.fillStyle=Math.sin(t*3)>0?'#ff5340':'#8b2d24';c.fill()},
 pad(){box(0.06,.06,1.88,1.88,0,3,'#8b8590','#5a5460','#726c78');oval(1,1,.82,3,'#f2f4f6');oval(1,1,.74,3,'#77717d');for(const[a,b,w,d]of[[.7,.68,.12,.64],[1.18,.68,.12,.64],[.8,.94,.4,.12]])quad(a,b,w,d,'#ffc53d',3);for(const[a,b]of[[.12,.12],[1.8,.12],[.12,1.8],[1.8,1.8]])quad(a,b,.09,.09,'#ff5340',3.3)},
 ship(s){const down=s<DOCK.land,z=down?300*(1-s/DOCK.land)**2:s>DOCK.go?300*((s-DOCK.go)/(DOCK.end-DOCK.go))**2:0,fire=down?s<3.9:s>DOCK.go-.3,open=!down&&s<DOCK.go-.6;c.globalAlpha=Math.max(.2,1-z/300);oval(1,1,.3,3,'#2b1a2466');c.globalAlpha=1;
  const[a,b]=P(1,1,z+12),shape=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))};c.save();c.translate(a,b);
  if(fire){shape(`M-9-4Q0 ${22+Math.sin(s*40)*6} 9-4z`,'#ff9a2e');shape(`M-5-4Q0 ${12+Math.sin(s*50)*4} 5-4z`,'#fff0b0')}
  shape('M-14-22-26 6h9l6-14zM14-22 26 6h-9l-6-14z','#b3402c');shape('M14-22 26 6h-9l-6-14z','#e9634a');
  shape('M0-72Q18-54 17-26 17-10 12-3h-24q-5-7-5-23 0-28 17-46z','#f5f7f8');shape('M0-72Q-17-54-17-26-17-10-12-3h7q-9-34 5-69z','#bfc6d0');shape('M0-72q8 8 12 19h-24q4-11 12-19z','#e9634a');shape('M0-72q-8 8-12 19h6q1-10 6-19z','#b3402c');
  c.beginPath();c.arc(1,-38,7,0,7);c.fillStyle='#35202c';c.fill();c.beginPath();c.arc(1,-38,5,0,7);c.fillStyle='#7fd6e2';c.fill();shape('M-5-20h11v17h-11z',open?'#ffd97a':'#8f96a1');if(open)shape('M-5-3h11l5 13h-17z','#aeb5bf');c.restore()},
 who(t,i){const[a,b]=P(.34+i*.34,1.03),k=Math.abs(Math.sin(t*4+i*2))*1.3;c.beginPath();c.ellipse(a,b,5,2.2,0,0,7);c.fillStyle='#5a1f2455';c.fill();c.save();c.translate(a,b-k);c.scale(.82,.82);
  const R=(x,y,w,h,q,col)=>{c.beginPath();c.roundRect(x,y,w,h,q);c.fillStyle=col;c.fill()};
  R(-5,-3,10,3,1.5,'#3d3f4a');R(-4.5,-10,9,7,2,'#e3b04a');R(-4.5,-10,3,7,1.5,'#b98527');R(-3.5,-15,7,4.5,1.5,'#8f96a1');R(-1.5,-14,4,2.2,1,'#9fdfe8');c.restore()},
 astro(f,t){const mo=f.ill?-1:mood(f),o=f.o||0,hop=f.act==='party'?Math.sin(t*2.3+f.id*1.7)>-.3:mo>0&&f.act==='look'&&Math.sin(t*.9+f.id*1.7)>.45,lead=SCENE&&SCENE.ids[0]===f.id?SCENE.t:-1,[a,b]=P(f.x,f.y),go=f.act==='go',ph=f.d*9+f.id,sw=go?Math.sin(ph):0,bob=go?Math.abs(Math.cos(ph))*(mo>0?2.6:mo<0?.4:1.3):hop?Math.abs(Math.sin(t*7+f.id))*4:mo<0?0:f.act==='work'?Math.abs(Math.sin(t*5+f.id))*.8:Math.sin(t*2+f.id)*.4;
  const suit=SUITS[f.suit],job=f.act==='build'?'build':f.act==='work'&&f.j?at(...f.j)?.t:'',kind=job==='nursery'?'green':job==='oxygen'?'drill':job;
  if(sel?.folk===f.id){c.beginPath();c.ellipse(a,b,11,5,0,0,7);c.fillStyle='#ffffffb0';c.fill()}
  c.beginPath();c.ellipse(a,b,6.4,2.7,0,0,7);c.fillStyle='#5a1f2466';c.fill();
  c.save();c.translate(a,b);const ta=TALL*(f.kid?.7:1);c.scale(f.dir<0?-ta:ta,ta);
  const R=(x,y,w,h,q,col)=>{c.beginPath();c.roundRect(x,y,w,h,q);c.fillStyle=col;c.fill()},limb=(x,y,u,v,w,col)=>line([[x,y],[u,v]],col,w);
  limb(-2,-7,-2-sw*3.4,-1,3.6,'#c9cfd8');limb(2.2,-7,2.2+sw*3.4,-1,3.6,'#f2f4f6');
  c.translate(0,-bob);
  const e=o*o*(3-2*o),shell=()=>{c.save();c.translate(.4-8.6*e,-22+9*e-Math.sin(e*Math.PI)*9);c.scale(1-.36*e,1-.36*e);c.beginPath();c.arc(0,0,6.6,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(-2,.4,5.4,1.8,4.6);c.fillStyle='#d3dae2';c.fill();
    R(-3.2,-3.8,9.2,7.6,3.6,'#46566a');R(-3.2,.6,9.2,3.2,2.4,'#36445a');limb(-1,-1.8,1.4,-2.3,1.5,'#c3d9e4');c.restore()};
  R(-7.5,-17,4.5,9,1.8,'#aab2bd');if(o>.55)shell(); // sac à dos, casque accroché derrière
  const back=go?-sw*3:0;limb(-3.4,-14,-5-back,-8.5,3,'#c9cfd8');
  R(-5,-17,10,11.5,3.4,suit);R(-5,-17,3.4,11.5,2.4,'#00000026');R(-5,-10,10,2,0,'#fff');if(f.ed>=1){R(-5,-12.6,10,2.2,0,'#6fa3cf')}R(.8,-15,2.8,2.4,.8,'#fff');
  c.save();if(mo<0){c.translate(1.6,2.6);c.translate(0,-18);c.rotate(.28);c.translate(0,18)} // tête basse
  if(o>0){const sk=SKINS[f.id*7%4],ha=HAIR[f.id*3%5],st=f.id%4;if(st===2){c.beginPath();c.ellipse(-2.6,-19.5,3.6,5,0,0,7);c.fillStyle=ha;c.fill()}
    c.beginPath();c.arc(.6,-21.6,5.3,0,7);c.fillStyle=sk;c.fill();c.beginPath();c.arc(.2,-22.4,5.7,2.75,st===1?5.6:6.05);c.quadraticCurveTo(1.5,-23.2,-5,-20.2);c.fillStyle=ha;c.fill();
    if(st===3){c.beginPath();c.arc(-1.4,-28.6,2.5,0,7);c.fillStyle=ha;c.fill()}if(st===1){for(const[x,y]of[[-3,-26.4],[0,-27.6],[3,-26.6]]){c.beginPath();c.arc(x,y,2.2,0,7);c.fillStyle=ha;c.fill()}}
    const shut=lead>2.6&&lead<4.4;for(const x of[1.6,4.3])if(shut)limb(x-.7,-21.2,x+.7,-21.2,.8,'#3a2a2c');else R(x-.55,-22,1.1,1.6,.55,'#3a2a2c');
    c.beginPath();if(mo<0)c.arc(3,-17.2,1.2,3.6,5.8);else c.arc(3,-19.4,mo>0?1.5:1.2,.35,2.8);c.strokeStyle='#7a4a40';c.lineWidth=.8;c.stroke()}
  if(o<=.55)shell();c.restore();
  const hand=(x,y)=>limb(3.6,-14,x,y,3,'#f2f4f6');
  if(kind==='mine'||kind==='saw'){const q=Math.sin(t*6+f.id);c.save();c.translate(5,-12);c.rotate(-.5+q*.75);limb(0,0,10,-3,1.6,'#8a5530');c.beginPath();c.moveTo(8,-9);c.quadraticCurveTo(13,-3,9,3);c.strokeStyle='#6c7988';c.lineWidth=2.2;c.stroke();c.restore();hand(6,-11)}
  else if(kind==='build'){const q=Math.max(-.2,Math.sin(t*7+f.id*2));c.save();c.translate(5,-13);c.rotate(-.9+q*.9);limb(0,0,8,-2,1.6,'#8a5530');R(6.4,-6,4,7,1,'#6c7988');c.restore();hand(6,-12.5);R(-5.5,-27.5,11,3.6,1.8,'#ffc53d')}
  else if(kind==='green'){hand(8,-12);R(7,-14,6,5,1.2,'#2f8fd6');limb(13,-12,16,-14,1.4,'#2f8fd6');for(let i=0;i<3;i++){const q=(t*1.4+i/3)%1;c.globalAlpha=1-q;R(15.5+i*1.2,-13+q*12,1.3,2.4,.6,'#8fdcff')}c.globalAlpha=1}
  else if(kind==='kiln'){hand(8,-12+Math.sin(t*2)*.6);limb(6,-12,17,-9,1.4,'#5f5a66');c.beginPath();c.arc(18.5,-8.5,2.8+Math.sin(t*2.4+f.id)*1.1,0,7);c.fillStyle='#ffab3d';c.fill();c.beginPath();c.arc(19.2,-9.3,1,0,7);c.fillStyle='#fff0b0';c.fill()}
  else if(kind==='drill'){const q=Math.sin(t*4+f.id)*4;hand(9,-11+q);limb(9,-3,9,-12+q,1.8,'#5f5a66');c.beginPath();c.arc(9,-12+q,2,0,7);c.fillStyle='#e34f3a';c.fill()}
  else if(kind==='shop'){hand(8,-10);R(4,-15-Math.abs(Math.sin(t*3))*1.5,9,8,1,'#d9a066');R(7,-15-Math.abs(Math.sin(t*3))*1.5,2.4,8,0,'#a8703a')}
  else if(lead>.5&&lead<2.2)hand(6.2,-20+Math.sin(t*5)*.6);
  else if(lead>2.6&&lead<4.4){hand(10,-14.5);limb(-3.4,-14,-9.5,-14.5,3,'#c9cfd8')}
  else if(hop){hand(8,-21+Math.sin(t*9+f.id)*2)}
  else if(f.act==='wave'){hand(8.5,-22+Math.sin(t*9+f.id)*2.4)}
  else hand(4.6+(go?-sw*3:0),-8.5);
  if(f.act==='chat'&&Math.sin(t*1.6+f.dir*1.5)>0){R(5,-39,15,9,4,'#fff');for(let i=0;i<3;i++)R(8+i*3.4,-35.5+Math.sin(t*6+i)*.7,1.9,1.9,.9,'#6d5661')}
  c.restore();
  if(sel?.folk===f.id){c.font='800 13px "Baloo 2",system-ui,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#35202c';c.fillStyle='#fff';c.strokeText(f.name,a,b-30);c.fillText(f.name,a,b-30)}},
 pile(n,res){const col={metal:['#c9d5de','#566474','#93a1af'],glass:['#cdf5dc','#4fa878','#8fdcae'],ice:['#eefaff','#5fa9d0','#a5dcf3'],wood:['#e8bd86','#8a5530','#c98f4e']}[res];for(let i=0;i<n;i++)box(.9,.12+(i%3)*.17,.13,.13,(i/3|0)*6,6,...col)},
 bot(o,t){const[x,y,dir]=where(o),[a,b]=P(x,y),dig=o.ph===1,k=dig?Math.abs(Math.sin(t*9))*2:Math.abs(Math.sin(t*7+o.len))*.9;
  c.beginPath();c.ellipse(a,b,6.5,2.8,0,0,7);c.fillStyle='#5a1f2455';c.fill();
  if(dig&&o.k!=='haul')for(let i=0;i<4;i++){const p=(t*1.6+i/4)%1;c.globalAlpha=(1-p)*.7;c.beginPath();c.arc(a+9+(i-1.5)*3*p,b-p*9,1.5+p*2.5,0,7);c.fillStyle=o.res==='metal'?'#a3b0bc':'#f0c480';c.fill()}c.globalAlpha=1;
  c.save();c.translate(a,b);c.scale(dir<0?-.76:.76,.76);
  const Q=(x,y,w,h,q,col)=>{c.beginPath();c.roundRect(x,y,w,h,q);c.fillStyle=col;c.fill()};
  Q(-8,-5,16,5,2.5,'#3d3f4a');for(const w of[-5,0,5]){c.beginPath();c.arc(w,-2.5,1.5,0,7);c.fillStyle='#9aa3ac';c.fill()}
  c.translate(0,-k);Q(-7,-12,14,7.500,2.500,'#ffc53d');Q(-7,-12,4,7.500,2,'#cf8f1a');Q(1,-18.500,7,7,2,'#8f96a1');Q(3.500,-17,4.500,3.200,1.500,'#7ff0ff');line([[4,-18],[4,-22]],'#5f5a66',1.200);c.beginPath();c.arc(4,-22.500,1.500,0,7);c.fillStyle='#ff5340';c.fill();
  if(dig)line([[6,-9],[12,-3-k]],'#5f5a66',2.200);
  if(o.n){const m=o.res==='glass'&&o.k==='scout'?'sand':o.res;Q(-8,-20,8.500,8.500,1.500,{metal:'#93a1af',glass:'#8fdcae',ice:'#8fcdee',sand:'#d99f55',wood:'#a86f3c'}[m]);Q(-8,-20,8.500,3,1.500,{metal:'#dbe4ea',glass:'#dcf9e6',ice:'#eefaff',sand:'#f7d294',wood:'#e8bd86'}[m])}
  c.restore()},
 drone(f,t){const up=f.t<CRATE.pick?(1-Math.min(1,f.t/(CRATE.pick-.3)))**2*150:((f.t-CRATE.pick)/(CRATE.end-CRATE.pick))**1.7*230,side=f.sold?up*.55:-up*.3,[a,b]=P(f.x+.86,f.y+.86,0),y=b-34-up+Math.sin(t*6)*1.2;
  c.globalAlpha=Math.max(0,1-up/230)*.35;c.beginPath();c.ellipse(a+side,b,11,5,0,0,7);c.fillStyle='#5a1f24';c.fill();c.globalAlpha=Math.min(1,(230-up)/70,1.6-up/110);
  c.save();c.translate(a+side,y);const Q=(x,y,w,h,q,col)=>{c.beginPath();c.roundRect(x,y,w,h,q);c.fillStyle=col;c.fill()};
  if(f.n){line([[-5,2],[-7,11]],'#5f5a66',1.2);line([[5,2],[7,11]],'#5f5a66',1.2);Q(-9,11,18,14,1.5,'#d9a066');Q(-9,11,6,14,1.5,'#a8703a');Q(-9,11,18,3,1,'#efc08a');Q(-2,14,7,8,1,f.glass>(f.metal||0)?'#8fdcae':'#c9d5de')}
  line([[-14,-3],[14,-3]],'#77717d',2.4);for(const x of[-14,14]){c.beginPath();c.ellipse(x,-6,4+Math.abs(Math.sin(t*22+x))*5,1.7,0,0,7);c.fillStyle='#ffffffb0';c.fill();Q(x-1.5,-6,3,5,1,'#5f5a66')}
  Q(-8,-7,16,9,4,'#f5f7f8');Q(-8,-7,6,9,3,'#bfc6d0');Q(1,-4.500,5,3.200,1.500,'#0b7476');c.restore();c.globalAlpha=1},
 battery(l,t,b){cast(.16,.2,.68,.6,.16);const n=l,h=16+l*4,q=b?Math.min(1,(b.e||0)/(B.battery.cap*MULT[l])):.7;box(.14,.2,.72,.6,0,4,'#d9dde2','#8f96a1','#b9c0c9');
  for(let i=0;i<n;i++){const w=.6/n,x=.2+i*w;box(x,.28,w-.05,.44,4,h,'#5b6470','#343c48','#46505d');const z=h-4;const g=(h,col)=>poly([P(x+w*.16,.72,6),P(x+w*.66,.72,6),P(x+w*.66,.72,6+h),P(x+w*.16,.72,6+h)],col);g(z,'#1f2530');if(q>.02){const col=q>.25?'#6fdc7a':'#ffb03a';if(LIT)c.globalCompositeOperation='source-over';g(z*q,col);if(LIT)c.globalCompositeOperation='destination-out'}box(x+w*.25,.42,w*.3,.14,4+h,3,'#ffd97a','#b9841c','#e0a92e')}},
 heater(l,t){cast(.12,.15,.76,.7,.2);box(.12,.12,.76,.76,0,5,'#d9dde2','#8f96a1','#b9c0c9');oval(.5,.5,.36,5,'#5a2430');oval(.5,.5,.31,5,Math.sin(t*2)>0?'#ff8a2e':'#ff9d3c');const h=14+l*6;
  for(let i=0;i<l;i++){const x=[.18,.72,.18][i],y=[.7,.2,.2][i];box(x,y,.13,.13,5,10+l*3,'#ffb27a','#a8502f','#e07c4c')}
  cyl(.5,.5,.22,5,h,'#a83c2b','#e9634a','#ff8d6b');for(let z=9;z<h;z+=7){const[a,b]=P(.5,.5,z+3);c.beginPath();c.ellipse(a,b,10.2,5.1,0,.1,Math.PI-.1);c.strokeStyle='#ffd0a0';c.lineWidth=1.8;c.stroke()}
  oval(.5,.5,.14,5+h,'#ffe08a');beam(.5,.5,6+h,24,1);beam(.5,.6,6,34,.6);if(t){puff(.5,.5,h+8,t,'#ffd9b8');if(l>1)puff(.52,.48,h+8,t+1.3,'#ffe9d6')}},
 oxygen(l,t){cast(.1,.12,.8,.76,.18);box(.08,.08,.84,.84,0,4,'#eef1f4','#a9b0ba','#d8dde2');
  const tank=(x,y,q,h)=>{cyl(x,y,q,4,h,'#8fb4c9','#d6ecf5','#eef8fc');dome(x,y,q*.94,4+h,q*44,'#a9def0','#6fb3d0','#ffffffcc');for(let i=0;i<3;i++){const p=(t*.5+i/3)%1,[a,b]=P(x,y,6+p*h);c.globalAlpha=1-p*.6;c.beginPath();c.arc(a+(i-1)*4,b+4,1.6+i*.4,0,7);c.fillStyle='#fff';c.fill()}c.globalAlpha=1};
  if(l>1)tank(.3,.28,.2,8+l*4);if(l>2)tank(.72,.3,.17,14);tank(l>1?.36:.42,l>1?.7:.52,.25,8+l*3);box(.68,.58,.2,.26,4,11,'#7fd6c8','#2f7f78','#4fb3a6');
  const[a,b]=P(.78,.71,16);for(let i=0;i<3;i++){const q=t*5+i*2.1;line([[a,b-2],[a+Math.cos(q)*7,b-2+Math.sin(q)*3.2]],'#fff',2)}if(t)puff(.78,.7,20,t,'#e6f8ff');winL(.7,.84,7,.14,5,'#2f7f78');beam(.42,.55,12,24,.7)},
 nursery(l,t){cast(.08,.1,.84,.8,.14);box(.06,.06,.88,.88,0,5,'#c99a63','#7d5530','#a8763f');quad(.12,.12,.76,.76,'#5b3a2a',5);const n=3;
  for(let r=0;r<n;r++)for(let i=0;i<n;i++){const[a,b]=P(.24+i*.26,.24+r*.26,5),h=5+l*3+((i*2+r)%3)*1.5,w=Math.sin(t*1.6+i+r)*.8;line([[a,b],[a+w*.5,b-h]],'#6b4a2c',1.6);c.beginPath();c.arc(a+w,b-h-2,2.6+l*.9,0,7);c.fillStyle=(i+r)%2?'#4f9a3f':'#6dbb4e';c.fill();c.beginPath();c.arc(a+w+1,b-h-3.4,1.2+l*.4,0,7);c.fillStyle='#a5d880';c.fill()}
  const[a,b]=P(.5,.5,8+l*3);line([[a,b+6],[a,b-10]],'#8f96a1',2);c.beginPath();c.arc(a,b-11,2.6,0,7);c.fillStyle='#2f8fd6';c.fill();if(t)for(let i=0;i<8;i++){const p=(t*.9+i/8)%1,q=i*.785;c.globalAlpha=1-p;c.beginPath();c.arc(a+Math.cos(q)*p*20,b-12+Math.sin(q)*p*8+p*p*14-p*7,1.2,0,7);c.fillStyle='#8fdcff';c.fill()}c.globalAlpha=1},
 bush(g,q,i,t){const v=g.v,k=.4+q*.6,[a,b]=P(.35+v*.3,.4+g.w*.2),lo=hue('#3f7d35','#9a8238',i),mi=hue('#5a9d44','#bda24a',i),hi=hue('#8cc968','#e0cb7c',i),sw=Math.sin(t*1.2+v*9)*.7;
  c.beginPath();c.ellipse(a-2,b+1,9*k,4*k,0,0,7);c.fillStyle='#2f1f2438';c.fill();
  if(g.w>.86){const h=17*k;line([[a,b],[a+sw*.4,b-h]],'#6b4a34',3*k);for(const[x,y,s,col]of[[-4,-h-2,7,lo],[4,-h-3,7,mi],[0,-h-8,7.5,mi],[2,-h-10,4.5,hi]]){c.beginPath();c.arc(a+x*k+sw,b+y,s*k,0,7);c.fillStyle=col;c.fill()}}
  else for(const[x,y,s,col]of[[-4,-3,5,lo],[4,-3,5,mi],[0,-6,5.5,mi],[2,-8,3,hi]]){c.beginPath();c.arc(a+x*k+sw*.5,b+y*k,s*k,0,7);c.fillStyle=col;c.fill()}},
 rock(v){cast(.2,.25,.6,.5,.2);const h=18+v*20,a=P(.45,.45,h),b=P(.12,.55),d=P(.5,.9),e=P(.9,.5),f=P(.6,.3,h*.7);poly([b,a,P(.52,.62,h*.5),d],'#86333a');poly([d,P(.52,.62,h*.5),a,f,e],'#c8604a');poly([a,f,P(.52,.62,h*.5)],'#e98a63')},
 ore(v){for(const[x,y,h]of[[.3,.4,10+v*6],[.62,.32,7],[.55,.7,13]]){const q=.11,a=P(x,y,h);poly([P(x-q,y+q*.4),a,P(x+.02,y+q)],'#566474');poly([P(x+.02,y+q),a,P(x+q,y-q*.4)],'#c9d5de')}}};

const SCAF=b=>({saw:36,plaza:30,solar:24,mine:44,kiln:42,drill:46,green:32,battery:30,heater:36,oxygen:34,nursery:26,shop:38,park:22,school:52,clinic:46}[b.t]||[0,30,46,50][b.l]);
