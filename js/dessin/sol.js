// Sol vivant et dessous de la planète
/* le sol vivant : peint par-dessus le terrain quand une case change */
let living=document.createElement('canvas'),spareLife=document.createElement('canvas'),painted=0,row=-1;
const hue=(a,b,t)=>{const n=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),x=n(a),y=n(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const part=(v,a)=>Math.max(0,Math.min(1,v-a));
function lifeRow(y){ // une rangée de cases du sol vivant
  const cell=(x,y,col,a)=>{if(a>0){c.globalAlpha=a;quad(x-.01,y-.01,1.02,1.02,col);c.globalAlpha=1}};
  for(let x=0;x<N;x++){const k=key(x,y),q=S.soil[k];if(!q||!inside(x,y))continue;const g=G[k],h=part(q,0),w=part(q,1),e=part(q,2),i=S.sick[k],a=g.k==='fault'?.35:g.k==='ore'?.55:1;
    if(g.k==='ice'){cell(x,y,['#4fa6cf','#58aed4'][g.v*2|0],h);if(h<1||e<1){c.globalAlpha=1-e*.7;quad(x+.2,y+.25,.3*(1.6-h),.25*(1.6-h),'#dff4fb');c.globalAlpha=1}c.globalAlpha=h;line([P(x+.2,y+.7),P(x+.45,y+.66),P(x+.7,y+.72)],'#bfe8f7',1.3);c.globalAlpha=1;continue}
    cell(x,y,['#c4825a','#bf7c55','#c98a61','#ba7750'][g.v*4|0],h*.9*a);cell(x,y,['#7d5140','#84563f','#775043','#8a5b45'][g.v*4|0],w*.9*a);
    const G1=['#6fae4f','#7ab957','#65a448','#84c061'][g.v*4|0],col=hue(hue(G1,['#5b9c41','#67a94a','#549639','#70b04f'][g.v*4|0],part(q,4)*.8),'#cdb55a',i);cell(x,y,col,e*a);
    if(!g.k&&g.v<.12&&w>0){c.globalAlpha=w;oval(x+.5,y+.5,.2+w*.16,0,'#3f93bd');oval(x+.47,y+.47,.14+w*.13,0,'#6cc0e2');c.globalAlpha=1}
    else if(e>.3&&!g.k){c.globalAlpha=e;const d=hue('#4c8a38','#a48c3e',i),l=hue('#a5d880','#e6d488',i);
      const F1=part(q,4),tufts=3+Math.round(F1*4);for(let n=0;n<tufts;n++){const u=x+.15+(g.v*7+n*.27)%.75,v=y+.15+(g.w*9+n*.41)%.75,[m,o]=P(u,v);line([[m-2,o-3.5],[m,o],[m+2,o-4]],n%2?d:l,1.3)}
      if(g.w>.55&&g.w<.7&&i<.5){for(let n=0;n<3;n++)oval(x+.25+n*.24,y+.3+(g.v*5+n*.37)%.5,.032,2,['#fff','#ffe08a','#f4b6cf'][n])}
      if(F1>.15&&g.w>.12&&g.w<=.5&&i<.5){const m=1+Math.round(F1*4);for(let n=0;n<m;n++)oval(x+.14+(g.w*11+n*.31)%.72,y+.14+(g.v*13+n*.43)%.72,.042,2,[['#fff','#ffe9b0'],['#f4b6cf','#fff'],['#c9b6ee','#fff'],['#ffe08a','#fff']][g.v*4|0][n%2])}c.globalAlpha=1}}
}
function lifeOn(cv2,fn){c=cv2.getContext('2d');const was=dom;dom=true;c.setTransform(GS,0,0,GS,GX*GS,GY*GS);c.save();trace(ring(RIM,90));c.clip();fn();c.restore();dom=was;c=cx}
const clean=cv2=>{if(cv2.width!==ground.width||cv2.height!==ground.height){cv2.width=ground.width;cv2.height=ground.height}else{const q=cv2.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,cv2.width,cv2.height)}};
/* le reste de la planète suit ce qu'on voit au sol : l'eau ouvre des mers, l'herbe fait naître des continents */
const LANDS=[[1.45,.54,.13],[.62,.56,.13],[2.35,.55,.14],[1.95,.72,.1],[1.02,.7,.11],[2.84,.56,.12],[.27,.55,.11],[1.5,.77,.08],[.72,.77,.07],[2.5,.74,.09],[1.72,.6,.07]];
const vigor=()=>Math.min(1,(S.air*.4+LV.wet*.3+LV.green*.3)/75); // couleur du ciel : l'air, mais aussi l'eau et l'herbe
function belly(cv2){const wet=LV.wet/100,green=LV.green/100;if(!LV.temp&&!wet)return;
  const m=c,was=dom;c=cv2.getContext('2d');dom=true;c.setTransform(GS,0,0,GS,GX*GS,GY*GS);const y0=P(MID+RIM*Math.SQRT1_2,MID-RIM*Math.SQRT1_2)[1];
  const blob=(u,h,q,seed,col)=>{if(q<=.004)return;const x=Math.cos(u)*RX,y=y0+Math.sin(u)*h*RX,tilt=Math.atan2(-Math.cos(u)*h,Math.sin(u))*-1,n=22,pt=[];for(let i=0;i<n;i++){const a=i/n*6.283,k=q*RX*(1+.17*Math.sin(a*3+seed*2.3)+.09*Math.sin(a*5+seed*4.1)),X=Math.cos(a)*k*1.55,Y=Math.sin(a)*k*.8;pt.push([x+X*Math.cos(tilt)-Y*Math.sin(tilt),y+X*Math.sin(tilt)+Y*Math.cos(tilt)])}
    c.beginPath();pt.forEach((p,i)=>{const z=pt[(i+1)%n],mx=(p[0]+z[0])/2,my=(p[1]+z[1])/2;i?c.quadraticCurveTo(...p,mx,my):c.moveTo(mx,my)});const p=pt[0],z=pt[1];c.quadraticCurveTo(...p,(p[0]+z[0])/2,(p[1]+z[1])/2);c.closePath();c.fillStyle=col;c.fill()};
  c.save();c.beginPath();c.ellipse(0,y0,RX,RX*.8,0,0,Math.PI);c.closePath();c.clip();c.beginPath();c.rect(-RX*2,-RX*2,RX*4,RX*6);ring(RIM,90).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip('evenodd'); // jamais sur le terrain
  const seas=(grow,col)=>{for(let i=0;i<10;i++)blob(.12+i*.322,.6+(i*7%5)*.045,Math.max(0,wet**.8*.25-(i*3%7)*.012)*grow,i,col)};
  if(wet>0){seas(1.12,'#8fd0ea');seas(1,'#3f93bd');const full=ease(.55,.95,wet);if(full>0){c.globalAlpha=full;c.fillStyle='#3f93bd';c.fillRect(-RX,y0-5,RX*2,RX);c.globalAlpha=1}seas(.72,'#4da3cc')}
  LANDS.forEach(([u,h,q],i)=>{const k=ease(0,1,green*1.5-i/LANDS.length*.5);blob(u,h,q*k*1.12,i,'#d9c98a');blob(u,h,q*k,i,'#6fae4f');blob(u-.03,h-.02,q*k*.62,i+2,'#82bf5d')});
  c.globalAlpha=Math.min(1,wet*3);c.beginPath();c.ellipse(-RX*.62,y0+RX*.1,RX*.72,RX*.95,.35,0,7);c.fillStyle='#12305a4a';c.fill(); // ombre et lumière du dessous
  c.beginPath();c.ellipse(-RX*.16,y0,RX*1.12,RX*.76,-.08,0,Math.PI);c.rect(RX,y0-9,-RX*2,RX);c.fillStyle='#d8f4ff2b';c.fill('evenodd');c.globalAlpha=1;c.restore();
  c.save();trace(ring(RIM,90));c.clip(); // le bord du terrain prend la couleur des cases voisines
  for(let y=-1;y<=N;y++)for(let x=-1;x<=N;x++){if(inside(x,y)||Math.hypot(x+.5-MID,y+.5-MID)>MID+1.6)continue;let q=0,n=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(inside(x+i,y+j)){q+=S.soil[key(x+i,y+j)];n++}if(!n)continue;q/=n;
    for(const[a,col]of[[part(q,0)*.9,'#c4825a'],[part(q,1)*.9,'#7d5140'],[part(q,2),(x+y)%2?'#6fae4f':'#65a448']])if(a>0){c.globalAlpha=a;quad(x-.01,y-.01,1.02,1.02,col)}}
  c.globalAlpha=1;c.restore();
  if(green>0){c.globalAlpha=Math.min(1,green*1.3);line(ring(RIM).filter(p=>p[1]>=y0-1).sort((a,b)=>a[0]-b[0]),'#b5dd8c',3);c.globalAlpha=1}
  dom=was;c=m}
function paintLife(){dirty=false;row=-1;clean(living);belly(living);lifeOn(living,()=>{for(let y=0;y<N;y++)lifeRow(y)})}
function growLife(t){ // deux rangées par image, sur une copie, puis échange : aucun à-coup
  if(row<0){if(!dirty||t-painted<1.2)return;dirty=false;row=0;clean(spareLife);belly(spareLife);return}
  lifeOn(spareLife,()=>{lifeRow(row);if(row+1<N)lifeRow(row+1)});if((row+=2)>=N){[living,spareLife]=[spareLife,living];row=-1;painted=t}}

