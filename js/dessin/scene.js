// Image du jeu, ciel, météo, nuit
const IC={up:'M12 2l9 9h-5v9H8v-9H3z',wood:'M3 9.5 17 4l4 3.500v5L8 19l-5-4.500zM6.200 11a2.800 3 0 1 0 0 6 2.800 3 0 0 0 0-6z',metal:'M7 5h10l5 13H2zm1.500 2.500L6 14h12l-2.500-6.500z',glass:'M4 2h16v20H4zM7 13l7-8h3L7 17zM12 18l5-6v3l-2.500 3z',money:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z',energy:'M13 1 4 14h6l-1 9 10-13h-7z',water:'M12 2q7 9 7 13a7 7 0 0 1-14 0q0-4 7-13z',food:'M20 4C8 4 4 10 5 17l-3 4 2 1 3-3c9 1 14-4 13-15z',pop:'M12 2.5a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4zM3 21q0-8 9-8t9 8z',tool:'M21.500 7.500l-4 2.500-3-3L17 3a5.800 5.800 0 0 0-8 7.300L2.500 17a2.900 2.900 0 0 0 4.200 4.200l6.700-6.600a5.800 5.800 0 0 0 8.100-7.100z',road:'M9 3h6l4 18H5zM11 6v3h2V6zm-.5 6v5h3v-5z'};
const ICOL={up:'#2f7d3b',tool:'#1c7fb0',wood:'#96602c',money:'#c98a10',energy:'#c26a00',metal:'#5b6978',glass:'#1c9a6c',water:'#1c7fb0',food:'#2f7d3b',pop:'#b3402c',road:'#b3301f'},P2={};for(const k in IC)P2[k]=new Path2D(IC[k]);
const ico=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" fill="${ICOL[k]}" d="${IC[k]}"/></svg>`;
const trouble=b=>{if(!linked(b))return'road';const d=B[b.t];if(d.use&&F.pw<.99)return'energy';if(d.drink&&S.water<=0)return'water';return''};
function badge(x,y,z,k,t,s=1){const[a,b]=P(x+.5,y+.5,z+Math.sin(t*3)*2);c.save();c.translate(a*(1-s),b*(1-s));c.scale(s,s);c.beginPath();c.arc(a,b,10,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle=ICOL[k];c.stroke();c.save();c.translate(a-7,b-7);c.scale(.58,.58);c.fillStyle=ICOL[k];c.fill(P2[k],'evenodd');c.restore();c.restore()}

const mid=()=>{const a=$('hud').offsetHeight+10,b=$('dock').offsetHeight;return a+(H-a-b)/2};
let midY=0;
const LAMP=document.createElement('canvas');{LAMP.width=LAMP.height=64;const q=LAMP.getContext('2d'),g=q.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#ffd98a');g.addColorStop(.35,'#ffb95a88');g.addColorStop(1,'#ff9a3c00');q.fillStyle=g;q.fillRect(0,0,64,64)}
const VEIL=document.createElement('canvas'),vx=VEIL.getContext('2d');
function aurora(t,k){ // voiles verts et violets, peints en petit puis agrandis pour rester doux
  const w=VEIL.width=Math.max(30,Math.round(W/9)),h=VEIL.height=Math.round(H/9);
  for(const[y0,l0,a,b,s,q]of[[.16,.36,'#2fe0a0','#4f7bff',.2,0],[.36,.36,'#6a5cff','#c04cf0',.15,2.1],[.56,.32,'#2fd6b0','#4aa0ff',.18,4.2]])for(let x=0;x<w;x++){const X=x*9,u=h*y0+Math.sin(X*.011+t*s*2+q)*5+Math.sin(X*.023-t*s*3+q)*2.5,l=h*l0*(.75+.25*Math.sin(X*.013+t*s*2.4+q)),g=vx.createLinearGradient(0,u-l*.35,0,u+l*.65);
    g.addColorStop(0,b+'00');g.addColorStop(.35,b+'80');g.addColorStop(.6,a+'a0');g.addColorStop(1,a+'00');vx.globalAlpha=.5+.3*Math.sin(X*.02+t*.8+q)+.15*Math.sin(X*.051-t*1.3+q);vx.fillStyle=g;vx.fillRect(x,u-l*.35,1,l)}
  c.setTransform(DPR,0,0,DPR,0,0);c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.globalAlpha=k*.75;c.drawImage(VEIL,0,0,W,H);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
let PUFF=null;function cloudImg(){const e=document.createElement('canvas');e.width=360;e.height=170;const q=e.getContext('2d');for(const[dy,col]of[[7,'#7d8ba3'],[0,'#c3cddb'],[-8,'#e6ecf3']])for(const[x,y,z]of[[70,105,42],[120,80,54],[180,70,60],[240,84,52],[292,106,40],[180,112,48]]){q.beginPath();q.arc(x,y+dy,z*(dy<0?.8:1),0,7);q.fillStyle=col;q.fill()}return e}
const frac=v=>v-Math.floor(v), hash=(a,b)=>frac(Math.sin(a*127.1+b*311.7)*43758.5453);
function weather(t,Z){const s=SKY(),b=RAIN,T=b.t;
  if(!b.soft&&T<11){const[x,y]=P(b.x+.76,b.y+.36,64);c.lineWidth=2.5;for(let i=0;i<4;i++){const k=frac(T*.55+i/4);c.globalAlpha=(1-k)*.8*(1-ease(8,11,T))*ease(0,.6,T);c.beginPath();c.ellipse(x,y-k*70,6+k*34,3+k*15,0,0,7);c.strokeStyle='#bdeaff';c.stroke()}c.globalAlpha=1}
  if(!b.soft&&T>RAINT.drop-1.3&&T<RAINT.drop+1){const h=S.folk.find(f=>f.id===b.id);if(h){const k=(T-RAINT.drop+1.3)/1.3;if(k<1){const[x,y]=P(h.x,h.y,26+(1-k*k)*150);c.fillStyle='#8fd4f5';c.beginPath();c.moveTo(x,y-9);c.quadraticCurveTo(x+6,y,x,y+3);c.quadraticCurveTo(x-6,y,x,y-9);c.fill()}else{const[x,y]=P(h.x,h.y,25),q=T-RAINT.drop;c.globalAlpha=1-q;c.strokeStyle='#d8f2ff';c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,3+q*16,1.5+q*7,0,0,7);c.stroke();for(let i=0;i<5;i++){c.beginPath();c.arc(x+(i-2)*q*9,y-Math.sin(q*3)*9+Math.abs(i-2)*3*q,1.3,0,7);c.fillStyle='#8fd4f5';c.fill()}c.globalAlpha=1}}}
  if(s.fall>.02){c.strokeStyle='#e3f6ff';c.lineWidth=1.3;const m=Math.round(70*s.fall);for(let i=0;i<m;i++){const v=t*1.7+i*.377,n=Math.floor(v),k=v-n,x=hash(i,n)*N,y=hash(n,i+9)*N;if(!inside(Math.floor(x),Math.floor(y)))continue;const[a,o]=P(x,y);c.globalAlpha=(1-k)*.7*s.fall;c.beginPath();c.ellipse(a,o,1.5+k*7,.8+k*3.4,0,0,7);c.stroke()}c.globalAlpha=1}
  c.setTransform(DPR,0,0,DPR,0,0);
  if(s.cloud>.01){c.globalCompositeOperation='multiply';c.fillStyle=hue('#ffffff','#a3b1cc',s.cloud);c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}
  if(s.bow>.01){const R=Math.min(W*.75,H*.42),x=W*.5,y=H*.2+R,w=Math.max(6,R*.026);c.lineWidth=w+.6;c.lineCap='butt';['#ff7a6b','#ffb35c','#ffe66b','#7fd97a','#6bbcf2','#a48bea'].forEach((col,i)=>{const g=c.createLinearGradient(0,y-R,0,y-R*.12);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=s.bow*.55;c.strokeStyle=g;c.beginPath();c.arc(x,y,R-i*w,Math.PI,0);c.stroke()});c.globalAlpha=1}
  if(s.fall>.02){c.beginPath();const m=Math.round(Math.min(190,W*.3+60)*s.fall);for(let i=0;i<m;i++){const v=t*(1.5+hash(i,3)*.6)+hash(i,1),n=Math.floor(v),k=v-n,l=14+hash(i,2)*14,x=hash(i,n)*(W+80)-20-k*26,y=k*(H+60)-30;c.moveTo(x,y);c.lineTo(x-l*.09,y+l)}c.strokeStyle='#e6f6ff';c.globalAlpha=.55;c.lineWidth=1.4;c.lineCap='round';c.stroke();c.globalAlpha=1}
  if(s.cloud>.01){PUFF??=cloudImg();const w=Math.max(230,W*.6);for(let i=0;i<9;i++){const side=i%2?1:-1,home=W*((i*.29+.08)%1),k=s.cloud,x=home+side*(1-k)*(W*.9+w)+Math.sin(t*.25+i)*8,y=H*(-.03+(i%3)*.055)+Math.sin(t*.3+i*2)*4,q=w*(.75+hash(i,5)*.45);c.globalAlpha=Math.min(1,k*1.5)*(b.soft?.8:.96);c.drawImage(PUFF,x-q/2,y-q*.24,q,q*.47)}c.globalAlpha=1}
  lens()}
function haze(t,k){ // tempête : voile orange et poussière qui file
  c.setTransform(DPR,0,0,DPR,0,0);c.globalAlpha=k*.42;c.fillStyle='#d97b3c';c.fillRect(0,0,W,H);
  for(let i=0;i<5;i++){const w=W*.9,x=((i*263+t*(150+i*30))%(W+w))-w,y=H*(.12+i*.17)+Math.sin(t+i)*14,g=c.createRadialGradient(x+w/2,y,10,x+w/2,y,w/2);g.addColorStop(0,'#f2b27a');g.addColorStop(1,'#f2b27a00');c.globalAlpha=k*.5;c.fillStyle=g;c.save();c.translate(0,y*.68);c.scale(1,.32);c.fillRect(x,y-w/2,w,w);c.restore()}
  c.lineCap='round';for(let i=0;i<46;i++){const v=320+(i*71%260),x=((i*137+t*v)%(W+120))-60,y=(i*197)%H+Math.sin(t*2+i)*6,l=14+(i%5)*7;c.globalAlpha=k*(.25+(i%4)*.12);c.strokeStyle=i%3?'#ffd9ae':'#b5562f';c.lineWidth=1+(i%3)*.5;c.beginPath();c.moveTo(x,y);c.lineTo(x-l,y+l*.12);c.stroke()}c.globalAlpha=1}
/* images des bâtiments : dessinées une fois, partagées entre bâtiments identiques, rafraîchies 10 fois par seconde quand elles bougent */
const SPR=new Map(),BW=64,BT=100,BB=52;let LQ=0,age=0;
function sprite(id,fn,moves,lit,s2){const z=Math.max(.4,Math.min(5,1.25**Math.ceil(Math.log(cam.z*DPR)/Math.log(1.25)-.05))),k=s2>2?1.9:s2>1?1.6:1,kk=id+'|'+z.toFixed(2);let e=SPR.get(kk);
  if(!e){e={at:-9,nt:-9,z,k,l:0,c:document.createElement('canvas')};SPR.set(kk,e)}e.use=age;
  const paint=(cv2,night)=>{const w=Math.ceil(BW*2*k*z),h=Math.ceil((BT+BB*k)*z);if(cv2.width!==w||cv2.height!==h){cv2.width=w;cv2.height=h}const m=c,d=dom;c=cv2.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,w,h);c.setTransform(z,0,0,z,BW*k*z,BT*z);dom=false;if(night){c.globalCompositeOperation='destination-out';LIT=lit}fn();LIT=0;c.globalCompositeOperation='source-over';c=m;dom=d};
  if(e.at<0||moves&&AT-e.at>.1){paint(e.c,false);e.at=AT}
  if(lit&&(e.nt<0||e.l!==lit||moves&&AT-e.nt>.2)){e.n??=document.createElement('canvas');paint(e.n,true);e.nt=AT;e.l=lit}
  return e}
const stamp=(e,cv2,sway)=>{const w=BW*2*e.k,h=BT+BB*e.k;if(sway){c.save();c.transform(1,0,sway,1,-sway*16,0);c.drawImage(cv2,-w/2,-BT,w,h);c.restore()}else c.drawImage(cv2,-w/2,-BT,w,h)};
const tidy=()=>{for(const[k,e]of SPR)if(age-e.use>240)SPR.delete(k)};
const W2=.055; // demi-largeur d'une route
function buildRoads(){const mk=(set,w)=>{const p=new Path2D();for(const g of set){const n=g>>1,x=nx_(n),y=ny_(n),h=g&1?[2*w,1+2*w]:[1+2*w,2*w],q=[[x-w,y-w],[x-w+h[0],y-w],[x-w+h[0],y-w+h[1]],[x-w,y-w+h[1]]].map(a=>P(...a));p.moveTo(...q[0]);for(const a of q.slice(1))p.lineTo(...a);p.closePath()}return p};const off=[...R].filter(g=>!LS.has(g)),on=[...LS,...RIMS];
  ROADS=[[mk([...on,...off],W2+.032),'#a8553a'],[mk(off,W2),'#9a6a60'],[mk(on,W2),'#ecd0b0']];
  const BR=on.concat(off).filter(wet);if(BR.length){const side=new Path2D(),deck=new Path2D(),wood=new Path2D(),L=(p,a,b)=>{p.moveTo(...P(...a));p.lineTo(...P(...b))}; // ponts : tablier, planches et rambardes
    for(const g of BR){const n=g>>1,x=nx_(n),y=ny_(n),h=g&1,w=.13,q=(u,v,z)=>h?[x+v,y+u,z]:[x+u,y+v,z],r=[[-.06,-w],[1.06,-w],[1.06,w],[-.06,w]].map(([u,v])=>P(...q(u,v,3)));deck.moveTo(...r[0]);for(const p of r.slice(1))deck.lineTo(...p);deck.closePath();for(let i=0;i<8;i++)L(wood,q(i/7,-w,3),q(i/7,w,3));for(const v of[-w,w]){L(side,q(-.06,v,9),q(1.06,v,9));for(const u of[0,.5,1])L(side,q(u,v,2),q(u,v,9))}}
    ROADS.push([deck,'#c98f4e'],[wood,'#94602f',1],[side,'#7d5130',1.6])}}
const pathOf=p=>{const q=new Path2D();const n=p.map(g=>[g>>1,(g>>1)+(g&1?M:1)]);for(const[a,b]of n){q.moveTo(...P(nx_(a),ny_(a)));q.lineTo(...P(nx_(b),ny_(b)))}return q};
let POP=null,AT=0; // POP : bâtiment tout juste posé ; AT : horloge des animations, arrêtée en pause
function frame(t){
  midY+=(mid()-midY)*(midY?.2:1);aimCam();
  const Z=cam.z,top=CY-RP*Z,g=c.createLinearGradient(0,0,0,Math.max(H*.3,top+30));c.setTransform(DPR,0,0,DPR,0,0);const air=vigor(),n=night()*(1-sv),dusk=4*n*(1-n);
  const sky=[['#c9583f','#a582b8','#5aa9dc','#17163a'],['#f0a067','#efb7ad','#a4d6ee','#33305f'],['#f7c98d','#fadcc0','#e4f2ea','#5d4d7a']].map(([a,m,b,d],i)=>hue(hue(air<.5?hue(a,m,air*2):hue(m,b,air*2-1),['#d9694f','#f7a765','#ffd08c'][i],dusk*.7),d,n));
  sky.forEach((q,i)=>g.addColorStop([0,.55,1][i],q));c.fillStyle=g;c.fillRect(0,0,W,H);
  if(sv){c.globalAlpha=sv;c.fillStyle='#1d1026';c.fillRect(0,0,W,H);c.globalAlpha=1}
  const st=Math.max(n,sv);if(st>.05){c.fillStyle='#fff3d6';for(const[x,y,q,o]of GL.star){c.globalAlpha=st*(.5+Math.sin(t+o)*.3);c.beginPath();c.arc(x*W,y*H,q,0,7);c.fill()}c.globalAlpha=1}
  growLife(t);drawWorld(hue(sky[1],hue('#f59a64','#8fcdf2',air),sv));lens();dom=true;
  age++;if(age%240===0)tidy();
  const aim=mode==='place'?{...ghost,l:1}:sel?.t?sel:null; // zone d'action, montrée seulement pour le bâtiment choisi
  if(aim&&(B[aim.t].cut||range(aim)||B[aim.t].joy||B[aim.t].learn||B[aim.t].care||B[aim.t].bread)){const h=B[aim.t].heat,joy=B[aim.t].joy||B[aim.t].learn||B[aim.t].care||B[aim.t].bread;zone(aim,B[aim.t].cut||range(aim)||joy[aim.l],k=>{if(B[aim.t].cut){if(G[k].f&&treeUp(k)){c.globalAlpha=.6;quad(k%N+.04,(k/N|0)+.04,.92,.92,'#ffe08a')}return}if(joy){c.globalAlpha=.34;quad(k%N+.04,(k/N|0)+.04,.92,.92,B[aim.t].learn?'#bcdcff':B[aim.t].care?'#bff0dc':B[aim.t].bread?'#ffdca0':'#ffc0d6');return}c.globalAlpha=h?.34:S.soil[k]>=1?.5:.2;quad(k%N+.04,(k/N|0)+.04,.92,.92,h?'#ffb14a':S.soil[k]>=1?'#8fe06a':'#fff')});c.globalAlpha=1}
  const see=[VW.lo,VW.c,VW.s].join();if(!ROADS||ROADS.see!==see){buildRoads();ROADS.see=see}for(const[q,col,w]of ROADS){if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(q)}else{c.fillStyle=col;c.fill(q)}}
  if(sel?.road){c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';c.stroke(pathOf([sel.s]))}
  if(sel&&!sel.base&&!sel.road){const[w,d]=sel.t?dim(sel.t):[1,1];quad(sel.x,sel.y,w,d,'#ffffff70')};if(sel?.base)quad(BX-.1,BY-.1,4.2,2.2,'#ffffff70');
  const O=[],PL=plaza(),PO=port(),[dx,dy]=dock();if(PL)drawSquare(PL,O);else oldBase(O);
  if(PO){const k=trouble(PO)==='road';for(const[p,x,y,s,o,mv]of PORT)O.push({x:PO.x+x,y:PO.y+y,s,o:PO.x+PO.y+x+y+o,mv:mv&&!k,dark:k,key:'port'+p+(k?'x':''),f:()=>ART[p](1,k?0:AT)})}
  if(S.ship!==null)O.push({x:dx,y:dy,s:2,o:dx+dy+1.06,f:()=>ART.ship(S.ship)});
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=G[key(x,y)];if((q.k==='rock'||q.k==='ore')&&inside(x,y)&&!at(x,y)){const v=(q.v*8|0)/8;O.push({x,y,o:x+y,key:q.k+v,f:()=>ART[q.k](v)})}}
  for(let k=0;k<N*N;k++)if(S.soil[k]>3.05&&!G[k].f&&G[k].w>.74&&!G[k].k&&G[k].v>=.12){const x=k%N,y=k/N|0;if(!at(x,y)){const v=(G[k].v*6|0)/6+.08,w=G[k].w>.86?.9:.8,q=Math.round(part(S.soil[k],3)*5)/5,i=Math.round(S.sick[k]*4)/4;O.push({x,y,o:x+y,key:`bush${v}${w}${q}:${i}`,sw:Math.sin(AT*1.2+k)*.035,f:()=>ART.bush({v,w},q,i,0)})}}
  for(let k=0;k<N*N;k++)if(S.soil[k]>5.05&&!G[k].f&&G[k].w>.56&&G[k].w<=.74&&!G[k].k&&G[k].v>=.12){const x=k%N,y=k/N|0;if(!at(x,y)){const q=Math.ceil(part(S.soil[k],5)*5)/5,i=S.sick[k]>.5,v=G[k].v*3|0;O.push({x,y,o:x+y,key:`young${q}${i}${v}`,sw:Math.sin(AT*1.1+k)*.03,f:()=>ART.tree(.42+v*.1,.5,6+q*13,2.5+q*6,0)})}}
  if(S.wide)for(const k of FOR){const x=k%N,y=k/N|0;if(at(x,y))continue;const g=S.cut[k],i=(G[k].v*5|0)/5;if(g===undefined)O.push({x,y,o:x+y,key:'pin'+i,sw:Math.sin(AT*1.1+k)*.02,f:()=>ART.pine(i,1)});else{const q=Math.ceil(g*7);O.push({x,y,o:x+y,key:'pousse'+i+q,f:()=>ART.pine(i,q>1?q/8:0,1)})}}
  for(const f of FELL){const x=f.k%N,y=f.k/N|0,i=(G[f.k].v*5|0)/5;O.push({x,y,o:x+y+.01,f:()=>{const[a,b]=P(.25+i*.6,.75-i*.6);c.globalAlpha=Math.min(1,(1.6-f.t)*3);c.translate(a,b);c.rotate(Math.min(1.45,f.t*f.t*1.6));c.translate(-a,-b);ART.trunk(i,1);c.globalAlpha=1}})}
  for(const b of S.b)if(dim(b.t)[0]<2){const k=trouble(b)==='road',d=B[b.t],n=d.jobs||0,w=b.w||0,q=cargo(b)?Math.min(9,Math.ceil((b.q||0)/3-.3)):0,h=b.l>3||b.site&&b.l===3;
    O.push({x:b.x,y:b.y,o:b.x+b.y,dark:k,mv:!k||!!b.site,key:`${b.t}${b.l}${b.pump?'P':''}${h?'v'+(b.x*3+b.y*5)%4:''}${k?'x':''}w${n?w:''}p${q}${d.cap?'e'+Math.round((b.e||0)/d.cap/MULT[b.l]*16):''}${b.t==='kiln'?'s'+Math.round(Math.min(1,(b.s??6)/full(b))*8):''}${b.site?'#'+b.x+','+b.y:''}`,
      f:()=>{b.site?ART.site(b,AT):ART[b.t](b.l,k?0:AT,b);if(!k)for(let i=w;i<n;i++)ART.who(AT,i);if(q>0)ART.pile(q,cargo(b))}})}
  const near=1-ease(.14,.28,Z);if(near<1)for(const o of WILD)if(!o.t||o.d+7<front(LV.green)){o.a=1-near;O.push(o)}
  if(Z>.28)for(const o of S.bots)if(o.pts){const[x,y]=where(o);O.push({o:x+y-.99,abs:1,wx:x,wy:y,f:()=>ART.bot(o,AT)})}
  if(Z>.28)for(const f of all())if(f.act!=='in'&&f.act!=='exit')O.push({o:f.x+f.y-(at(Math.floor(f.x),Math.floor(f.y))?.t==='park'&&f.y%1>.1?.45:.99),abs:1,wx:f.x,wy:f.y,f:()=>ART.astro(f,AT+f.id)});
  if(Z>.5)for(const z of ZOO)O.push({o:z.act==='fly'?997:z.k==='oiseau'?z.c[0]+z.c[1]+.5:z.x+z.y-(z.k==='papillon'?.7:.99),abs:1,wx:z.x,wy:z.y,f:()=>ART.pet(z,AT)});
  for(const l of S.loot)O.push({x:l.x,y:l.y,o:l.x+l.y-.02,key:'loot'+l.x%3,mv:1,f:()=>ART.loot(l,AT)});
  const ev=S.ev;if(ev?.k==='party'&&ev.sq)O.push({wx:BX+2,wy:BY+1,abs:1,o:BX+BY+6,f:()=>ART.confettis(BX,BY,AT)});else if(ev?.k==='party')O.push({x:ev.x,y:ev.y,o:ev.x+ev.y,f:()=>ART.party(AT)});if(ev?.k==='wreck')O.push({x:ev.x,y:ev.y,o:ev.x+ev.y+.05,f:()=>ART.wreck(ev,AT)});if(ev?.k==='meteor')for(const m of ev.l)O.push({o:998,abs:1,f:()=>ART.fall(m,ev.t)});
  for(const f of FLY)O.push({o:999,abs:1,f:()=>ART.drone(f,AT)});
  O.sort((a,b)=>a.o-b.o);const dark=n>.01;
  const NQ=.7*DPR;if(dark){const w=Math.ceil(W*NQ),h=Math.ceil(H*NQ);if(NIGHT.width!==w||NIGHT.height!==h){NIGHT.width=w;NIGHT.height=h}
    nx.setTransform(1,0,0,1,0,0);nx.globalCompositeOperation='source-over';nx.clearRect(0,0,w,h);lens(NQ)}
  const lit=F.pw<.99?.6:1;
  const put=o=>{if(o.abs)return o.f();c.save();plant(c,o.m||stand(o.x,o.y,o.s));dom=false;o.f();dom=true;c.restore()};
  for(const o of O){
    if(o.wx!==undefined||o.x!==undefined){let u,v;if(o.abs)[u,v]=P(o.wx,o.wy);else{o.m=stand(o.x,o.y,o.s);u=o.m[4];v=o.m[5]}const e=o.abs&&!o.key&&PL&&o.wx===BX+2?130:o.s?o.s*32:0;u=u*Z+W/2;v=v*Z+CY;if(PZ<-.03||u<-(75+e)*Z||u>W+(75+e)*Z||v<-(50+e)*Z||v>H+(130+e)*Z)continue} // hors de l'écran ou derrière l'horizon
    if(o.key){const e=sprite(o.key,o.f,o.mv&&speed&&Z>.3,dark&&!o.dark&&o.mv?lit:0,o.s);if(o.a<1)c.globalAlpha=o.a;c.save();plant(c,o.m);stamp(e,e.c,o.sw);c.restore();c.globalAlpha=1;
      if(dark){const m=c;c=nx;c.save();plant(c,o.m);c.globalCompositeOperation='destination-out';stamp(e,e.c,o.sw);c.globalCompositeOperation='source-over';if(!o.dark&&o.mv&&e.n)stamp(e,e.n);c.restore();c=m}continue}
    put(o);if(!dark)continue;const main=c;c=nx;c.globalCompositeOperation='destination-out';LIT=o.dark?0:lit;put(o);LIT=0;c.globalCompositeOperation='source-over';c=main}
  if(n>.01){ // nuit : la scène bleuit, puis les fenêtres et les lampes s'allument
    c.setTransform(DPR,0,0,DPR,0,0);c.globalCompositeOperation='multiply';c.globalAlpha=1;c.fillStyle=hue(hue('#ffffff','#ffd2a0',dusk*.8),'#7f86cf',n);c.fillRect(0,0,W,H);
    lens();c.globalCompositeOperation='lighter';
    const glow=(x,y,z,q,a)=>{const[u,v]=P(x,y,z);c.globalAlpha=n*a;c.drawImage(LAMP,u-q,v-q*.8,q*2,q*1.6)};
    for(const b of S.b)if(trouble(b)!=='road'&&b.t!=='solar'){const[w,d]=dim(b.t),g=w>1;glow(b.x+(g?w/2:.55),b.y+(g?d/2:.6),9,g?95:b.t==='module'?40:30,g?.2:b.t==='module'?.5:.4)}
    if(S.belly?.ph){const[x,y]=S.belly.h;glow(x+.5,y+.8,14,50+Math.sin(AT*2.2)*6,.7);glow(x+.5,y+.9,12,24,.8)}
    if(!PL){glow(BX+1,BY+1,12,58,.4);glow(BX+3,BY+1,3,48,.35)}for(const f of all())if(f.act!=='in'&&f.act!=='exit')glow(f.x,f.y,18,15,.7*(1-(f.o||0)*.75));for(const o of S.bots)if(o.pts){const[x,y]=where(o);glow(x,y,8,10,.5)}
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=n;c.drawImage(NIGHT,0,0,cv.width,cv.height);
    c.globalCompositeOperation='lighter';c.globalAlpha=n*.25;c.drawImage(NIGHT,0,0,cv.width,cv.height);
    lens();c.globalCompositeOperation='source-over';c.globalAlpha=1}
  if(ev?.k==='aurora')aurora(t,ease(0,5,ev.t)*(1-ease(24,30,ev.t)));const du=dust();if(du>.01)haze(t,du);
  if(du>.01||ev?.k==='aurora')lens();
  if(RAIN)weather(t,Z);
  const mark=(x,y,col,w,k=0,[s,d]=[1,1])=>{c.beginPath();[[x-k,y-k],[x+s+k,y-k],[x+s+k,y+d+k],[x-k,y+d+k]].forEach((q,i)=>c[i?'lineTo':'moveTo'](...P(...q)));c.closePath();c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.stroke()};
  if(mode){c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#21122a';c.globalAlpha=mode==='place'?.42:mode==='road'?.2:.34;c.fillRect(0,0,W,H);c.globalAlpha=1;lens()}
  if(mode==='place'||mode==='road'||GROW&&GROW.t<5){const q=(GROW?RAYS[0]+(RAY-RAYS[0])*ease(.3,3,GROW.t):RAY)+.2;c.beginPath();for(let i=0;i<=90;i++)c.lineTo(...P(MID+Math.cos(i/45*Math.PI)*q,MID+Math.sin(i/45*Math.PI)*q));c.strokeStyle='#ffffffb0';c.lineWidth=2;c.setLineDash([8,8]);c.stroke();c.setLineDash([])} // limite du terrain constructible
  if(mode==='place'){const no=stop(),col=!no?'#6fe07c':short(no)?'#ffd24a':'#ff5b48',on=B[ghost.t].on,gs=dim(ghost.t),p=.5+.5*Math.sin(t*4);
    if(on)for(let k=0;k<N*N;k++){const x=k%N,y=k/N|0;if(G[k].k===on&&inside(x,y)&&!at(x,y)){c.globalAlpha=.3+p*.25;quad(x+.06,y+.06,.88,.88,'#fff');c.globalAlpha=1}}
    const g=plot().p.filter(q=>!R.has(q)&&!RIMS.has(q));if(!no||short(no)){c.lineCap='round';const q=pathOf(g);c.strokeStyle='#21122a';c.lineWidth=7;c.stroke(q);c.strokeStyle='#fff';c.lineWidth=4;c.setLineDash([7,7]);c.lineDashOffset=-t*14;c.stroke(q);c.setLineDash([])}
    c.globalAlpha=.55+p*.25;quad(ghost.x,ghost.y,...gs,col);c.globalAlpha=1;mark(ghost.x,ghost.y,'#fff',3.5,.02,gs);mark(ghost.x,ghost.y,col,3,.09+p*.1,gs);put({x:ghost.x,y:ghost.y,s:gs[0],f:()=>ART[ghost.t](1,0,ghost.t==='drill'?{pump:melted(ghost)}:undefined)});
    const[a,b]=P(ghost.x+gs[0]/2,ghost.y+gs[1]/2,72+p*7);c.beginPath();c.moveTo(a-9,b-9);c.lineTo(a+9,b-9);c.lineTo(a,b+3);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();
    if(!no||short(no)){const m=`Route ${plot().n} métal${plot().w?`, pont ${plot().w} bois`:''}`,[u,v]=P(ghost.x+gs[0],ghost.y+gs[1]);c.font='800 15px "Baloo 2",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';const w=c.measureText(m).width+18;c.fillStyle='#fff';c.beginPath();c.roundRect(u-w/2,v+7,w,24,12);c.fill();c.fillStyle=short(no)?'#b3301f':'#2f7d3b';c.fillText(m,u,v+20)}}
  if(mode==='road'){const dot=n=>{const[a,b]=P(nx_(n),ny_(n));c.beginPath();c.ellipse(a,b,9,5,0,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#0b7476';c.lineWidth=2.5;c.stroke()};if(path){c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=5;c.stroke(pathOf(path));dot(rb)}if(ra!==null)dot(ra)}
  if(POP){POP.t0??=t;const k=(t-POP.t0)/1.5;if(k>=1)POP=null;else{c.globalAlpha=(1-k)*.55;quad(POP.x,POP.y,1,1,'#fff');c.globalAlpha=1-k;mark(POP.x,POP.y,'#fff',4*(1-k)+1,k*.9);mark(POP.x,POP.y,'#ffd76a',3*(1-k)+1,Math.max(0,k*.9-.25));c.globalAlpha=1}}
  if(SPROUT.length){SPROUT=SPROUT.filter(q=>{q.t0??=t+hash(q.x,q.y)*.8;const k=(t-q.t0)/2.2;if(k<0)return true;if(k>=1)return false;c.globalAlpha=(1-k)*.5;quad(q.x,q.y,1,1,'#c8f59a');c.globalAlpha=Math.min(1,(1-k)*2);const[a,b]=P(q.x+.5,q.y+.5);
    for(let i=0;i<6;i++){const v=i*1.05+q.x,x=a+Math.cos(v)*(8+k*16)+Math.sin(k*7+i)*3,y=b+Math.sin(v)*(4+k*7)-k*(24+i%3*8);c.save();c.translate(x,y);c.rotate(v+k*4);c.beginPath();c.ellipse(0,0,4,2,0,0,7);c.fillStyle=i%2?'#8fe06a':'#4fa34a';c.fill();c.restore()}c.globalAlpha=1;return true})}
  if(ev?.k==='wreck'&&ev.t>=4&&!ev.go)badge(ev.x,ev.y,58,'pop',t);
  if(!S.rained&&!RAIN&&LV.all>=RAINY){const b=tower();if(b){mark(b.x,b.y,'#bdeaff',3,.04+(.5+.5*Math.sin(t*4))*.1);badge(b.x,b.y,78,'water',t)}}
  if(mode==='boost'){const l=S.b.filter(ready);for(const b of l)mark(b.x,b.y,'#8ff09a',3,.02+(.5+.5*Math.sin(t*4))*.06,dim(b.t));for(const b of l){const[x,y]=heart(b);badge(x,y,48,worn(b)?'tool':'up',t+b.x,1.5)}}
  let shown=0; // une panne générale n'affiche que 3 alertes, un défaut de route les affiche toutes
  if(mode!=='boost')for(const b of S.b){const k=trouble(b);if(k&&(k==='road'||shown++<3))badge(b.x,b.y,58,k,t);else if(!k&&worn(b)&&!b.site)badge(b.x,b.y,50,'tool',t+b.x)}
  for(const b of sites()){const[a,o]=P(b.x+dim(b.t)[0]/2,b.y+dim(b.t)[1]/2,trouble(b)?78:SCAF(b)+20);c.beginPath();c.roundRect(a-17,o-4,34,8,4);c.fillStyle='#35202c';c.fill();c.beginPath();c.roundRect(a-15,o-2,Math.max(4,30*Math.min(1,b.site.t/b.site.d)),4,2);c.fillStyle='#ffc53d';c.fill()}
  c.font='800 15px "Baloo 2",system-ui,sans-serif';c.textAlign='center';c.lineJoin='round';
  for(const q of COINS)if(q.t>0){const k=Math.min(1,q.t*4),[a,b]=P(q.x+.5,q.y+.5,34+(1-(1-Math.min(1,q.t/2))**2)*18),w=Math.abs(Math.cos(q.t*5))*.75+.25;c.globalAlpha=Math.min(1,(3-q.t)*2);
    c.beginPath();c.ellipse(a,b-20,11*w*k,11*k,0,0,7);c.fillStyle='#ffcf4a';c.fill();c.strokeStyle='#a86a12';c.lineWidth=2;c.stroke();c.beginPath();c.ellipse(a,b-20,6.5*w*k,6.5*k,0,0,7);c.strokeStyle='#fff0b8';c.stroke();
    c.lineWidth=4;c.strokeStyle='#35202c';c.fillStyle='#ffd76a';c.strokeText(`+${f0(q.n)} €`,a,b+2);c.fillText(`+${f0(q.n)} €`,a,b+2)}
  for(const f of FX){const[a,b]=f.m?P(f.x+.5,f.y+.5,56+f.t*24):P(MID,MID,(f.res==='ice'?84:f.res==='wood'?106:62)+f.t*24);c.globalAlpha=Math.min(1,(1.8-f.t)*2);c.lineWidth=4;c.strokeStyle='#35202c';c.fillStyle=f.col||{metal:'#e6edf2',glass:'#a9f0c4',ice:'#9fdcff',wood:'#e8bd86'}[f.res];const m=f.m||`+${f.n} ${WORD[stock(f.res)]}`,x=f.m||f.res==='ice'||f.res==='wood'?a:a+(f.res==='metal'?-38:38);c.strokeText(m,x,b);c.fillText(m,x,b)}c.globalAlpha=1;
  if(sv&&S.name){dom=true;const[a,b]=onScreen(...P(MID,MID,0));if(PZ>.15){c.setTransform(DPR,0,0,DPR,0,0);c.globalAlpha=sv;c.font='800 15px "Baloo 2",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';const w=c.measureText(S.name).width+20,y=b-RP*Z*.19-14;c.fillStyle='#fff';c.beginPath();c.roundRect(a-w/2,y-12,w,24,12);c.fill();c.fillStyle='#35202c';c.fillText(S.name,a,y+1);c.globalAlpha=1}}
}
function thumb(el,t){const q=el.getContext('2d');el.width=216;el.height=180;c=q;const[w,d]=dim(t),z=w>1?1.02:t==='tower'?2:2.6;c.setTransform(z,0,0,z,108-(w-d)*16*z,w>3?92:w>1?74:t==='tower'?126:92);dom=false;ART[t](1,0,t==='drill'&&S.rained?{pump:1}:undefined);dom=true;c=cx}

